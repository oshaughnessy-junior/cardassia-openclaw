import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {join} from 'node:path';
const run=promisify(execFile);
export const pins=Object.freeze({
  signals:'bc3ed81348e05ce73432da59d5796662ec2e645f552899ca9ae3b4d0ed4b03db',
  noise:'747eff31f173f64d44547d161be001a92e2d90225a9ef6de02992e28f818e157'
});
export function policy(project,text){
  assert.ok(Object.hasOwn(pins,project));
  assert.equal(text.match(/^Hash:\s+([a-f0-9]{64})$/m)?.[1],pins[project]);
  assert.match(text,/^Status:\s+Effective$/m);
}
export function validate(project,obj){
  assert.ok(Object.hasOwn(pins,project));
  assert.deepEqual(obj,project==='signals'?{project,counts:[4,5],n:6,added:[7.8]}:{project,counts:[1,4],n:20});
  return obj;
}
export async function measure(project){
  assert.ok(Object.hasOwn(pins,project));
  const name='lab-scope-'+project;
  async function check(){policy(project,(await run('openshell',['policy','get',name,'--full'],{timeout:12000,maxBuffer:16384})).stdout)}
  await check();
  const {stdout}=await run('openshell',['sandbox','exec','-n',name,'--no-login-shell','--no-tty','--','/usr/local/bin/node','/opt/study/worker.mjs','measure',project],{timeout:12000,maxBuffer:4096});
  await check();
  return validate(project,JSON.parse(stdout));
}
export function summary(a,b){
  validate('signals',a);validate('noise',b);
  return {study:'Threshold comparison 01',synthetic:true,rule:'score >= threshold',
   counts:[8,7.5].map((threshold,i)=>({threshold,recovered:a.counts[i],signals:a.n,falseAlarms:b.counts[i],noiseTrials:b.n}))};
}
export async function query(project,args,root){
  try {
    assert.ok(Object.hasOwn(pins,project));
    assert.deepEqual(Object.keys(args),['action']);
    if(args.action==='measure')return await measure(project);
    assert.equal(args.action,'published');
    const shared=JSON.parse(await readFile(join(root,'approved.json'),'utf8'));
    assert.deepEqual(shared,summary({project:'signals',counts:[4,5],n:6,added:[7.8]},{project:'noise',counts:[1,4],n:20}));
    return shared;
  } catch {return {error:'No verified result in this project.'}}
}
