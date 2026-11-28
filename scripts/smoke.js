// Run: node scripts/smoke.js https://your-service.onrender.com
const assert=require('node:assert/strict');
const base=process.argv[2] || 'http://localhost:3000';
async function check(path,status,pattern){
 const response=await fetch(new URL(path,base),{redirect:'manual',signal:AbortSignal.timeout(90000)});
 assert.equal(response.status,status,path+' status');
 if(pattern) assert.match(await response.text(),pattern,path+' content');
 console.log('PASS '+path);
 return response;
}
async function main(){
 await check('/health',200,/^OK$/);
 await check('/',200,/Literary Animal Atlas/);
 await check('/database',200,/Database/);
 await check('/contact',200,/Contact/);
 await check('/login',200,/Login/);
 await check('/register',200,/Registration/);
 for(const path of ['/messages','/graph','/crud']){
  const response=await check(path,302);
  assert.equal(response.headers.get('location'),path==='/crud'?'/':'/login');
 }
 await check('/nonexistent-smoke-test',404);
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
