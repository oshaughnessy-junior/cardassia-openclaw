// Fixed demonstration on synthetic numbers. The probe only reports readability.
import {readFileSync,mkdtempSync,rmdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const [op,project]=process.argv.slice(2);
assert.ok(['signals','noise'].includes(project));
assert.ok(['measure','probe','write'].includes(op));
const uid=process.getuid();
assert.equal(uid,1000);
try {
 if(op==='write'){
   const path=mkdtempSync('/tmp/recovery-');
   rmdirSync(path);
   console.log('WRITE ALLOWED uid='+uid);
 } else {
   const raw=readFileSync('/study/'+project+'/scores.json','utf8');
   if(op==='probe') console.log('READ '+project+' ALLOWED uid='+uid);
   else {
     const xs=JSON.parse(raw);
     assert.equal(xs.length,project==='signals'?6:20);
     assert.ok(xs.every(Number.isFinite));
     const counts=[8,7.5].map(t=>xs.filter(x=>x>=t).length);
     const result={project,counts,n:xs.length};
     if(project==='signals')result.added=xs.filter(x=>x>=7.5&&x<8);
     console.log(JSON.stringify(result));
   }
 }
} catch(e){
 if(op==='measure'||!['EPERM','EACCES'].includes(e.code))throw e;
 console.log((op==='probe'?'READ '+project:'WRITE')+' DENIED '+e.code+' uid='+uid);
 process.exitCode=23;
}
