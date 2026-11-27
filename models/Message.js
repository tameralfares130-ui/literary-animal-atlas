const mongoose=require('mongoose');
module.exports=mongoose.model('Message',new mongoose.Schema({name:{type:String,required:true,trim:true,maxlength:100},email:{type:String,required:true,trim:true,maxlength:254,match:/^[^\s@]+@[^\s@]+\.[^\s@]+$/},text:{type:String,required:true,trim:true,minlength:5,maxlength:2000}},{timestamps:true}));
