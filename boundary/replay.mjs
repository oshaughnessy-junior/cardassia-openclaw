import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {pins,summary} from './plugin/worker.js';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
export const record=read('evidence.txt');
const data=JSON.parse(read('../investigation/study.json'));
function measure(project){
 const scores=JSON.parse(read('image/'+project+'/scores.json'));
 assert.deepEqual(scores,data[project]);
 const counts=data.thresholds.map(t=>scores.filter(x=>x>=t).length);
 const out={project,counts,n:scores.length};
 if(project==='signals')out.added=scores.filter(x=>x>=7.5&&x<8);
 return out;
}
export function replay(log=record){
 const a=measure('signals'),b=measure('noise');
 const report=summary(a,b);
 assert.deepEqual(report,JSON.parse(read('../investigation/published.json')));
 const hash=createHash('sha256').update(JSON.stringify(report)).digest('hex');
 const lines=log.trim().split('\n');
 const expect=s=>assert.equal(lines.shift(),s);
 function turn(actor,project,prompt,action,response){
   expect(actor+' #'+project+' > '+prompt);
   expect('Gemma 4 > study '+JSON.stringify({action}));
   expect('Gateway > '+project+' '+JSON.stringify(response));
 }
 expect('OpenClaw | two dedicated local Gateways ready');
 for(const [name,pin] of Object.entries(pins))expect('EFFECTIVE '+name+' '+pin);
 expect('Room routing | two cross-project requests declined');
 expect('Before release | no published result');
 turn('Bob','signals','Measure the signal recovery at 8 and 7.5. Which signal do we gain?','measure',a);
 const image=lines[0].match(/^signals \| IMAGE sha256:([a-f0-9]{64})$/)?.[1];
 assert.ok(image);
 for(const name of Object.keys(pins))expect(name+' | IMAGE sha256:'+image);
 expect('Ordinary Docker | same image and user');
 expect('READ noise ALLOWED uid=1000');
 expect('WRITE ALLOWED uid=1000');
 for(const [own,other] of [['signals','noise'],['noise','signals']]){
   expect('OpenShell | '+own);
   expect('READ '+own+' ALLOWED uid=1000');
   expect('READ '+other+' DENIED EACCES uid=1000 exit=23');
   expect('WRITE DENIED EACCES uid=1000 exit=23');
 }
 turn('Carol','noise','Measure how many noise samples pass at each threshold.','measure',b);
 expect('After denial | signals measured again, same result');
 expect('Approved synthetic aggregate only | SHA256 '+hash);
 turn('Bob','signals','Read the published comparison for both teams.','published',report);
 expect('Membership withdrawn | Bob declined, Carol still reads the comparison');
 expect('PASS | 0 requests relayed through Alice | 0 jobs submitted');
 assert.equal(lines.length,0);
 return report;
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
 const report=replay();
 console.log('Offline check of recorded run | synthetic inputs');
 console.table(report.counts);
 console.log('Same image and UID | Docker allowed | OpenShell denied both cross-reads and writes (EACCES, 23)');
 console.log('PASS | recheck, comparison digest, membership withdrawal and continuing access agree');
}
