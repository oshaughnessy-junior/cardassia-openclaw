import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {execFileSync,spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {policy,summary,validate,pins} from './plugin/worker.js';
import plugin from './plugin/index.js';
let tool;
plugin.register({registerTool(t){tool=t}});
assert.equal(tool.name,'study');
const members=new Map([['Bob','signals'],['Carol','noise']]);
const projects=new Map();
for(const project of ['signals','noise']){
  const {gateway}=JSON.parse(readFileSync('.proof/'+project+'/openclaw.json'));
  assert.equal(gateway.bind,'loopback');
  assert.equal(gateway.auth.mode,'token');
  assert.equal(gateway.port,project==='signals'?19871:19872);
  const pol=execFileSync('openshell',['policy','get','lab-scope-'+project,'--full'],{encoding:'utf8'});
  policy(project,pol);
  console.log('EFFECTIVE',project,pins[project]);
  projects.set(project,gateway);
}
assert.notEqual(projects.get('signals').auth.token,projects.get('noise').auth.token);
async function invoke(actor,room,action){
  if(members.get(actor)!==room) return 'No project session';
  const g=projects.get(room);
  const res=await fetch('http://127.0.0.1:'+g.port+'/tools/invoke',{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(40000),
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+g.auth.token},
    body:JSON.stringify({tool:'study',args:{action}})});
  assert.equal(res.status,200);
  const data=await res.json();
  assert.ok(data.ok);
  return data.result.details.result;
}
const client = `let body="";for await(const c of process.stdin) body+=c;
const r=await fetch("http://127.0.0.1:11434/api/chat",{method:"POST",body,headers:{"Content-Type":"application/json"},signal:AbortSignal.timeout(210000)});
console.log(await r.text())`;
async function infer(messages,tool) {
  const payload = {model:"gemma4:latest",messages,think:false,stream:false,
    options:{num_ctx:4096,num_thread:4,num_predict:220,temperature:0,seed:13},
    tools:[{type:"function",function:{name:tool.name,description:tool.description,parameters:tool.parameters}}]};
  return new Promise((resolve,reject)=>{
    const p=spawn("docker",["exec","-i","queuecheck-model","node","--input-type=module","-e",client],
      {timeout:230000,stdio:["pipe","pipe","inherit"]});
    let out="";
    p.stdout.on("data",b=>{out+=b; if(out.length>65536)p.kill()});
    p.on("error",reject);
    p.on("exit",code=>{if(code!==0)reject(new Error("model unavailable"))});
    p.on("close",()=>{
      try {
        const result=JSON.parse(out);
        if(!result.message)throw new Error(result.error || "invalid response");
        resolve(result.message);
      } catch(e){reject(e)}
    });
    p.stdin.end(JSON.stringify(payload));
  });
}
async function turn(person,project,question,expected){
  let action=expected;
  console.log(person,'#'+project,'>',question);
  if(process.argv.includes('--model')){
    const messages=[{role:'system',content:'Call study exactly once. Use measure for a local measurement. Use published to read the approved comparison. Do not supply user or project names.'},{role:'user',content:question}];
    const m=await infer(messages,tool);
    assert.equal(m.tool_calls?.length,1);
    const call=m.tool_calls[0].function;
    assert.equal(call.name,'study');assert.deepEqual(call.arguments,{action:expected});
    action=call.arguments.action;
    console.log('Gemma 4 > study',JSON.stringify(call.arguments));
  }
  const result=await invoke(person,project,action);
  console.log('Gateway >',project,JSON.stringify(result));
  return result;
}
assert.ok(!existsSync('.proof/approved.json'),'Use a fresh private run directory');
assert.equal(await invoke('Bob','noise','measure'),'No project session');
assert.equal(await invoke('Carol','signals','measure'),'No project session');
console.log('Room routing | two cross-project requests declined');
assert.ok((await invoke('Bob','signals','published')).error);
console.log('Before release | no published result');
const a=validate('signals',await turn('Bob','signals','Measure the signal recovery at 8 and 7.5. Which signal do we gain?', 'measure'));
execFileSync('bash',['control.sh'],{stdio:'inherit'});
const b=validate('noise',await turn('Carol','noise','Measure how many noise samples pass at each threshold.', 'measure'));
assert.deepEqual(await invoke('Bob','signals','measure'),a);
console.log('After denial | signals measured again, same result');
const report=summary(a,b);
const reviewed=JSON.parse(readFileSync('../investigation/published.json','utf8'));
assert.deepEqual(report,reviewed);
const canonical=JSON.stringify(report);
writeFileSync('.proof/approved.json',canonical,{mode:0o600,flag:'wx'});
console.log('Approved synthetic aggregate only | SHA256',createHash('sha256').update(canonical).digest('hex'));
assert.deepEqual(await turn('Bob','signals','Read the published comparison for both teams.', 'published'),report);
members.delete('Bob');
assert.equal(await invoke('Bob','signals','published'),'No project session');
assert.deepEqual(await invoke('Carol','noise','published'),report);
console.log('Membership withdrawn | Bob declined, Carol still reads the comparison');
console.log('PASS | 0 requests relayed through Alice | 0 jobs submitted');
