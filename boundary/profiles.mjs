import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {randomBytes} from 'node:crypto';
for(const [project,port] of [['signals',19871],['noise',19872]]){
 const d=resolve('.proof',project);
 mkdirSync(d,{mode:0o700});
 mkdirSync(resolve(d,'workspace'),{mode:0o700});
 const config={
  gateway:{mode:'local',bind:'loopback',port,auth:{mode:'token',token:randomBytes(48).toString('base64url')},controlUi:{enabled:false}},
  discovery:{mdns:{mode:'off'}},
  agents:{defaults:{workspace:resolve(d,'workspace'),skipBootstrap:true}},
  tools:{allow:['study'],elevated:{enabled:false}},browser:{enabled:false},
  plugins:{allow:['lab-study'],load:{paths:[resolve('plugin')]},entries:{'lab-study':{enabled:true}}}
 };
 writeFileSync(resolve(d,'openclaw.json'),JSON.stringify(config),{mode:0o600,flag:'wx'});
}
