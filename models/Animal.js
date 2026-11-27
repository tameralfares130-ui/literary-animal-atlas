const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  id: {type:Number, required:true, unique:true, min:1, validate:Number.isInteger},
  aname: {type:String, required:true, trim:true, maxlength:200},
  species: {type:String, required:true, trim:true, maxlength:200}
}, {collection:'animals',id:false});
module.exports = mongoose.model('Animal', schema);
