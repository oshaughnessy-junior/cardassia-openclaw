import assert from 'node:assert/strict';
import {test} from 'node:test';
import {mkdtempSync,writeFileSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {record,replay} from './replay.mjs';
import {pins,policy,query} from './plugin/worker.js';
test('independently calculated tradeoff agrees with recorded run',()=>{
 const [old,newer]=replay().counts;
 assert.equal(newer.recovered-old.recovered,1);
 assert.equal(newer.falseAlarms-old.falseAlarms,3);
});
test('reject altered evidence and missing checks',()=>{
 for(const [s,replace] of [['noise | IMAGE sha256:a','noise | IMAGE sha256:b'],['exit=23','exit=1'],['EACCES','timeout'],['After denial','missing'],['[7.8]','[7.9]'],['Bob declined','Bob allowed'],['SHA256 b','SHA256 c'],[pins.signals,pins.noise],['uid=1000','uid=0']]){
  assert.ok(record.includes(s));
  assert.throws(()=>replay(record.replace(s,replace)));
 }
});
test('distinct pinned effective policies only',()=>{
 for(const [p,other] of [['signals','noise'],['noise','signals']]){
   const doc='Hash: '+pins[p]+'\nStatus: Effective\n';
   policy(p,doc);
   assert.throws(()=>policy(other,doc));
   assert.throws(()=>policy(p,doc.replace('Effective','Pending')));
   const yaml=readFileSync(new URL(p+'.yaml',import.meta.url),'utf8');
   assert.ok(yaml.includes('/study/'+p)&&!yaml.includes('/study/'+other));
   for(const s of ['hard_requirement','read_write: []','network_policies: {}'])assert.ok(yaml.includes(s));
 }
});
test('scope and approval cannot be supplied by the model',async t=>{
 const root=mkdtempSync(join(tmpdir(),'study-'));
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 const ask=(args={action:'published'},project='signals')=>query(project,args,root);
 const approved=replay();
 assert.ok((await ask()).error);
 const set=obj=>writeFileSync(join(root,'approved.json'),JSON.stringify(obj));
 set({...approved,raw:[1]});
 assert.ok((await ask()).error);
 set(approved);
 assert.deepEqual(await ask(),approved);
 assert.deepEqual(await ask(undefined,'noise'),approved);
 assert.ok((await ask(undefined,'other')).error);
 for(const args of [{action:'measure',project:'noise'},{action:'published',user:'Bob'},{action:'probe'},{action:'write'},{action:'launch'},{action:'published',path:'unused'}])assert.ok((await ask(args)).error);
});
