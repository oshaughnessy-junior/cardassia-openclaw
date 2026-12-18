// Requires the isolated demo setup described in the accompanying guide.
// SDK execution only. No production Gateway, student login or chat delivery.
import {pluginForFixture} from './openclaw.mjs';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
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
for (const [person,channel,question,expected] of [
  ['Bob','signals','Which extra signal do we recover at 7.5 instead of 8?', 'signal_gain'],
  ['Carol','noise','Compare the false alarms in our paired noise controls at 8 and 7.5.', 'paired_false_alarms'],
  ['Carol','noise','Propose a follow-up study of false alarm fractions.', 'followup_plan'],
  ['Bob','signals','Which scheduler does the lab guide recommend and how can I check whether a job will fit?', 'lab_guide']
]){
  if (process.argv.includes('--signal-only') && expected!=='signal_gain') continue;
  let tool;
  pluginForFixture({person,channel}).register({registerTool(t){tool=t}});
  assert.equal(tool.name,'investigate');
  const messages=[
    {role:'system',content:'You are a research assistant. Always make one investigate tool call first. Choose the most specific permitted action. After the result answer in two short sentences using only the returned evidence. Never launch a job or claim a proposal ran.'},
    {role:'user',content:question}
  ];
  const decision=await infer(messages,tool);
  assert.equal(decision.tool_calls?.length,1);
  const call=decision.tool_calls[0].function;
  assert.equal(call.name,tool.name);
  assert.deepEqual(call.arguments,{action:expected});
  const r=await tool.execute('synthetic-study',call.arguments);
  assert.ok(r.details.result.synthetic);
  console.log(person,channel,question,'→',call.name,JSON.stringify(call.arguments));
  console.log('Evidence',JSON.stringify(r.details.result));
  messages.push(decision,{role:'tool',tool_name:tool.name,content:JSON.stringify(r.details.result)});
  if(expected==='signal_gain'){
    messages.push({role:'user',content:'Use the returned additional field. Give the exact additional score and the old and new counts. No more calls.'});
  }
  const reply=await infer(messages,tool);
  assert.ok(reply.content && !reply.tool_calls?.length);
  console.log('Gemma',reply.content);
  if(expected==='signal_gain') for(const score of r.details.result.additional) {
    if(!reply.content.includes(String(score))) console.log('Measured additional score',score);
  }
}
