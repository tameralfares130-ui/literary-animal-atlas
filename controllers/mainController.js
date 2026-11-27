
const User=require('../models/User');
const Animal=require('../models/Animal');
const Novel=require('../models/Novel');
const Connecting=require('../models/Connecting');
const Message=require('../models/Message');
const bcrypt=require('bcrypt');
const mongoose=require('mongoose');

const flash=(req,res,url,message)=>{
 req.session.message=message;
 res.redirect(url);
};

const listAnimals=()=>Animal.find().sort('id').lean();

exports.homeIndex=(req,res)=>res.render('home',{
 title:'Mainpage'
});

exports.databaseIndex=async(req,res)=>{
 const [animals,novels,connections]=await Promise.all([
  listAnimals(),
  Novel.find().sort('id').lean(),
  Connecting.find().sort('animalid novelid').lean()
 ]);

 const animalNames=new Map(animals.map(a=>[a.id,a.aname]));
 const novelTitles=new Map(novels.map(n=>[n.id,n.title]));

 res.render('database',{
  title:'Database',
  animals,
  novels,
  connections,
  animalNames,
  novelTitles
 });
};

exports.registerGet=(req,res)=>res.render('register',{
 title:'Registration'
});

exports.registerPost=async(req,res)=>{
 const username=String(req.body.username||'').trim();
 const password=String(req.body.password||'');

 if(!/^[a-zA-Z0-9_.-]{3,40}$/.test(username)||
    password.length<8||
    Buffer.byteLength(password)>72){
  return flash(req,res,'/register',
   'Use a 3–40 character username and a password of at least 8 characters (maximum 72 bytes).'
  );
 }

 if(await User.findOne({username}))
  return flash(req,res,'/register','This user already exists!');

 try{
  await User.create({
   username,
   password:await bcrypt.hash(password,10),
   role:'user'
  });
 }catch(err){
  if(err.code===11000)
   return flash(req,res,'/register','This user already exists!');
  throw err;
 }

 flash(req,res,'/login','Successful registration! You can log in.');
};

exports.loginGet=(req,res)=>res.render('login',{
 title:'Login'
});

// Improved server-side login validation
exports.loginPost=async(req,res)=>{
 const username=String(req.body.username||'').trim();
 const password=String(req.body.password||'');

 if(!/^[a-zA-Z0-9_.-]{3,40}$/.test(username)||
    password.length<8||
    Buffer.byteLength(password)>72){
  return flash(req,res,'/login','Login failed!');
 }

 const user=await User.findOne({username});

 if(!user||!await bcrypt.compare(password,user.password)){
  return flash(req,res,'/login','Login failed!');
 }

 await new Promise((resolve,reject)=>
  req.session.regenerate(err=>err?reject(err):resolve())
 );

 req.session.user={
  id:user.id,
  username:user.username,
  role:user.role
 };

 res.redirect(user.role==='admin'?'/crud':'/messages');
};

exports.logout=(req,res,next)=>{
 req.session.destroy(err=>{
  if(err)return next(err);
  res.clearCookie('connect.sid');
  res.redirect('/');
 });
};

exports.contactGet=(req,res)=>res.render('contact',{
 title:'Contact',
 values:{},
 errors:[]
});

// Improved contact form server-side validation
exports.contactPost=async(req,res)=>{
 const values={
  name:String(req.body.name||'').trim(),
  email:String(req.body.email||'').trim(),
  text:String(req.body.text||'').trim()
 };

 const errors=[];

 if(values.name.length<2||values.name.length>100){
  errors.push('Name must contain 2–100 characters.');
 }

 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)){
  errors.push('Please enter a valid email address.');
 }

 if(values.text.length<10||values.text.length>2000){
  errors.push('Message must contain 10–2000 characters.');
 }

 if(errors.length>0){
  return res.status(400).render('contact',{
   title:'Contact',
   values,
   errors
  });
 }

 try{
  await Message.create(values);
 }catch(err){
  if(err.name==='ValidationError'){
   return res.status(400).render('contact',{
    title:'Contact',
    values,
    errors:Object.values(err.errors).map(e=>e.message)
   });
  }
  throw err;
 }

 flash(req,res,'/contact','Your message has been saved. Thank you!');
};

exports.messagesIndex=async(req,res)=>{
 res.render('messages',{
  title:'Messages',
  messages:await Message.find().sort({
   createdAt:-1,
   _id:-1
  }).lean()
 });
};

exports.graphIndex=async(req,res)=>{
 const groups=await Animal.aggregate([
  {$group:{_id:'$species',count:{$sum:1}}},
  {$sort:{count:-1,_id:1}}
 ]);

 res.render('graph',{
  title:'Graph',
  labels:groups.map(g=>g._id),
  counts:groups.map(g=>g.count)
 });
};

exports.crudIndex=async(req,res)=>{
 res.render('crud',{
  title:'CRUD',
  animals:await listAnimals()
 });
};

function form(res,animal,errors=[],status=200){
 return res.status(status).render('animalForm',{
  title:animal._id?'Edit animal':'Create animal',
  animal,
  errors
 });
}

exports.createGet=(req,res)=>form(res,{});

async function save(req,res,id){
 const animal={
  aname:String(req.body.aname||'').trim(),
  species:String(req.body.species||'').trim()
 };

 if(id)
  animal._id=id;
 else
  animal.id=Number(req.body.id);

 try{
  if(id){
   const updated=await Animal.findByIdAndUpdate(
    id,
    {
     aname:animal.aname,
     species:animal.species
    },
    {runValidators:true}
   );

   if(!updated)return res.sendStatus(404);
  }else{
   await Animal.create(animal);
  }
 }catch(err){
  if(err.code===11000){
   return form(res,animal,[
    'Animal ID already exists. Choose a unique positive integer.'
   ],400);
  }

  if(err.name==='ValidationError'){
   return form(
    res,
    animal,
    Object.values(err.errors).map(e=>e.message),
    400
   );
  }

  throw err;
 }

 flash(req,res,'/crud','Animal saved successfully.');
}

exports.createPost=(req,res)=>save(req,res);

exports.editGet=async(req,res)=>{
 if(!mongoose.isValidObjectId(req.params.id))
  return res.sendStatus(404);

 const animal=await Animal.findById(req.params.id).lean();

 return animal?form(res,animal):res.sendStatus(404);
};

exports.editPost=(req,res)=>{
 return mongoose.isValidObjectId(req.params.id)
  ?save(req,res,req.params.id)
  :res.sendStatus(404);
};

exports.deletePost=async(req,res)=>{
 if(!mongoose.isValidObjectId(req.params.id))
  return res.sendStatus(404);

 const animal=await Animal.findById(req.params.id);

 if(!animal)
  return res.sendStatus(404);

 if(await Connecting.exists({animalid:animal.id})){
  return flash(req,res,'/crud',
   'This animal is linked to a novel and cannot be deleted. Try an unlinked animal.'
  );
 }

 await animal.deleteOne();

 flash(req,res,'/crud','Animal deleted.');
};
