const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

// Exercise the real controller with in-memory stand-ins for Mongoose models.
// These tests do not connect to Atlas or start Express.
function controller(overrides={}){
 const models={User:{},Animal:{},Novel:{},Connecting:{},Message:{},...overrides};
 const exports={};
 const source=fs.readFileSync(path.join(__dirname,'../controllers/mainController.js'),'utf8');
 const localRequire=name=>{
  if(name.startsWith('../models/'))return models[name.split('/').pop()];
  if(name==='bcrypt')return {hash:async()=> 'test-hash',compare:async()=>true};
  if(name==='mongoose')return {isValidObjectId:id=>id==='valid'};
  throw Error('Unexpected import '+name);
 };
 vm.runInNewContext(source,{exports,require:localRequire,Buffer,Map,Promise});
 return exports;
}
function response(){
 return {code:200,view:null,locals:null,location:null,status(code){this.code=code;return this;},render(view,locals){this.view=view;this.locals=locals;return this;},redirect(url){this.location=url;return this;},sendStatus(code){this.code=code;return this;}};
}
function table(name){
 const [header,...lines]=fs.readFileSync(path.join(__dirname,'../data',name+'.txt'),'utf8').trimEnd().split(/\r?\n/);
 const keys=header.split('\t');
 return lines.map(line=>Object.fromEntries(line.split('\t').map((v,i)=>[keys[i],v])));
}
test('approved dataset counts, unique IDs and valid foreign keys',()=>{
 const animals=table('animals'),novels=table('novels'),links=table('connecting');
 assert.equal(animals.length,200);assert.equal(novels.length,37);assert.equal(links.length,55);
 const a=new Set(animals.map(x=>x.id)),n=new Set(novels.map(x=>x.id));
 assert.equal(a.size,200);assert.equal(n.size,37);
 assert.ok(links.every(x=>a.has(x.animalid)&&n.has(x.novelid)));
 assert.equal(new Set(links.map(x=>x.animalid+':'+x.novelid)).size,55);
});
test('invalid contact form does not write a message',async()=>{
 let writes=0;const c=controller({Message:{create:async()=>{writes++;}}});
 const res=response();await c.contactPost({body:{name:'A',email:'bad',text:'short'},session:{}},res);
 assert.equal(res.code,400);assert.equal(res.view,'contact');assert.equal(res.locals.errors.length,3);assert.equal(writes,0);
});
test('valid contact form trims and saves data',async()=>{
 let saved;const c=controller({Message:{create:async v=>{saved=v;}}});
 const req={body:{name:' Test User ',email:'test@example.com',text:' A sample message. '},session:{}};
 const res=response();await c.contactPost(req,res);
 assert.equal(saved.name,'Test User');assert.equal(saved.text,'A sample message.');assert.equal(res.location,'/contact');
});
test('messages are requested newest-first with deterministic tie break',async()=>{
 let sort;const c=controller({Message:{find:()=>({sort:v=>{sort=v;return {lean:async()=>[]};}})}});
 const res=response();await c.messagesIndex({},res);
 assert.equal(sort.createdAt,-1);assert.equal(sort._id,-1);assert.equal(res.view,'messages');
});
test('graph uses MongoDB species aggregation and passes counts to EJS',async()=>{
 let pipeline;const c=controller({Animal:{aggregate:async p=>{pipeline=p;return [{_id:'dog',count:42},{_id:'fox',count:12}];}}});
 const res=response();await c.graphIndex({},res);
 assert.equal(pipeline[0].$group._id,'$species');assert.equal(pipeline[1].$sort.count,-1);
 assert.equal(res.locals.labels.join(','),'dog,fox');assert.equal(res.locals.counts.join(','),'42,12');
});
test('duplicate animal ID returns form validation error',async()=>{
 const c=controller({Animal:{create:async()=>{throw {code:11000};}}});
 const res=response();await c.createPost({body:{id:'1',aname:'Test',species:'dog'},session:{}},res);
 assert.equal(res.code,400);assert.equal(res.view,'animalForm');assert.match(res.locals.errors[0],/already exists/);
});
test('linked animal cannot be deleted',async()=>{
 let deleted=false;const c=controller({Animal:{findById:async()=>({id:1,deleteOne:async()=>{deleted=true;}})},Connecting:{exists:async()=>true}});
 const req={params:{id:'valid'},session:{}};const res=response();await c.deletePost(req,res);
 assert.equal(deleted,false);assert.equal(res.location,'/crud');assert.match(req.session.message,/cannot be deleted/);
});
test('unlinked animal can be deleted',async()=>{
 let deleted=false;const c=controller({Animal:{findById:async()=>({id:201,deleteOne:async()=>{deleted=true;}})},Connecting:{exists:async()=>false}});
 const res=response();await c.deletePost({params:{id:'valid'},session:{}},res);assert.equal(deleted,true);assert.equal(res.location,'/crud');
});
test('admin CRUD route middleware rejects guests and normal users',()=>{
 const registered=[];const router={get:(...args)=>registered.push(args),post:(...args)=>registered.push(args)};
 const source=fs.readFileSync(path.join(__dirname,'../routes/mainRouter.js'),'utf8');
 vm.runInNewContext(source,{module:{exports:{}},require:n=>n==='express'?{Router:()=>router}:controller()});
 const guard=registered.find(x=>x[0]==='/crud')[1];
 for(const user of [undefined,{role:'user'}]){let called=false;const res=response();guard({session:{user}},res,()=>{called=true;});assert.equal(called,false);assert.equal(res.location,'/');}
 let called=false;guard({session:{user:{role:'admin'}}},response(),()=>{called=true;});assert.equal(called,true);
 const logged=registered.find(x=>x[0]==='/messages')[1];const res=response();logged({session:{}},res,()=>assert.fail('guest admitted'));assert.equal(res.location,'/login');
});
