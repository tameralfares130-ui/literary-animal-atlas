const mongoose = require('mongoose');
const schema = new mongoose.Schema({animalid:{type:Number,required:true},novelid:{type:Number,required:true}}, {collection:'connecting'});
schema.index({animalid:1,novelid:1},{unique:true});
module.exports = mongoose.model('Connecting',schema);
