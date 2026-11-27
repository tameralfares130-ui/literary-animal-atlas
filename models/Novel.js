const mongoose = require('mongoose');
const schema = new mongoose.Schema({id:{type:Number,required:true,unique:true},pyear:{type:Number,required:true},title:{type:String,required:true},publisher:{type:String,required:true}}, {collection:'novels',id:false});
module.exports = mongoose.model('Novel', schema);
