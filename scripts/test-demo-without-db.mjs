// Regression: the public fictional demo is available even when registry
// PostgreSQL is absent; real patient APIs must remain unavailable.
import {spawn} from 'node:child_process';
const port='4178';
const child=spawn(process.execPath,['server.mjs'],{
 env:{...process.env,PORT:port,DATABASE_URL:'',REGISTRY_ORIGIN:'https://example.invalid',COOLIFY_FQDN:'',COOLIFY_URL:''},
 stdio:['ignore','pipe','pipe']
});
let output='';
child.stdout.on('data',d=>output+=String(d));
child.stderr.on('data',d=>output+=String(d));
const base='http://127.0.0.1:'+port;
async function check(path,status){
 const response=await fetch(base+path,{signal:AbortSignal.timeout(3000)});
 if(response.status!==status)throw Error(path+' returned HTTP '+response.status+' instead of '+status);
 console.log('PASS '+path+' -> HTTP '+status);
}
try{
 let live=false;
 for(let i=0;i<35;i++){
   if(child.exitCode!==null)throw Error('Node server exited before startup: '+output);
   try{await check('/health/live',200);live=true;break;}catch{}
   await new Promise(resolve=>setTimeout(resolve,200));
 }
 if(!live)throw Error('HTTP listener unavailable without database: '+output);
 await check('/demo',200);
 await check('/health/ready',503);
 await check('/api/registry/session',503);
 console.log('PASS public preview available while registry remains fail-closed');
}finally{
 child.kill('SIGTERM');
}
