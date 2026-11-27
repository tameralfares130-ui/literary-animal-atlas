require('dotenv').config();
require('../config/dns');
const mongoose=require('mongoose');
const bcrypt=require('bcrypt');
const fs=require('fs');
const path=require('path');
const connectDB=require('../config/db');
const Animal=require('../models/Animal');
const Novel=require('../models/Novel');
const Connecting=require('../models/Connecting');
const User=require('../models/User');
function readTable(name, numeric){
 const [header,...lines]=fs.readFileSync(path.join(__dirname,'../data',name+'.txt'),'utf8').replace(/^\uFEFF/,'').trimEnd().split(/\r?\n/);
 const keys=header.split('\t');
 return lines.map(line=>Object.fromEntries(line.split('\t').map((v,i)=>[keys[i],numeric.includes(keys[i])?Number(v):v])));
}
async function seed(){
 const animals=readTable('animals',['id']);
 const novels=readTable('novels',['id','pyear']);
 const connections=readTable('connecting',['animalid','novelid']);
 if(animals.length!==200||novels.length!==37||connections.length!==55)throw Error('Unexpected source record counts');
 const aIds=new Set(animals.map(a=>a.id)), nIds=new Set(novels.map(n=>n.id));
 if(connections.some(c=>!aIds.has(c.animalid)||!nIds.has(c.novelid)))throw Error('Invalid source relationship');
 await connectDB();
 await Promise.all([Animal.init(),Novel.init(),Connecting.init(),User.init()]);
 for(const a of animals)await Animal.updateOne({id:a.id},{$setOnInsert:a},{upsert:true,runValidators:true});
 for(const n of novels)await Novel.updateOne({id:n.id},{$setOnInsert:n},{upsert:true,runValidators:true});
 for(const c of connections)await Connecting.updateOne(c,{$setOnInsert:c},{upsert:true,runValidators:true});
 const username=process.env.ADMIN_USERNAME,password=process.env.ADMIN_PASSWORD;
 if(username&&password&&password.length>=8&&Buffer.byteLength(password)<=72&&!password.startsWith('replace-')){
  const existing=await User.findOne({username});
  if(!existing)await User.create({username,password:await bcrypt.hash(password,10),role:'admin'});
  else if(existing.role==='admin'){existing.password=await bcrypt.hash(password,10);await existing.save();}
  else throw Error('Admin username belongs to a non-admin account. Choose a different username.');
 }else throw Error('Set ADMIN_USERNAME and a strong ADMIN_PASSWORD (8–72 bytes).');
 console.log('Seed complete: 200 animals, 37 novels, 55 connections processed.');
}
seed().catch(e=>{console.error(e.message);process.exitCode=1;}).finally(()=>mongoose.disconnect());
