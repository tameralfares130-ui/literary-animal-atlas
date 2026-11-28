require('dotenv').config();
require('./config/dns');
const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const connectDB = require('./config/db');
const mongoose = require('mongoose');
const path = require('path');
const crypto = require('crypto');
const app = express();
if (!process.env.MONGO_URI || !process.env.SESSION_SECRET) {
 console.error('MONGO_URI and SESSION_SECRET must be configured.');
 process.exit(1);
}
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({extended:false}));
app.use(express.static(path.join(__dirname,'public')));
app.get('/health',(req,res)=>{
 const ready=mongoose.connection.readyState===1;
 res.status(ready?200:503).type('text').send(ready?'OK':'Database unavailable');
});
app.use(session({secret:process.env.SESSION_SECRET,resave:false,saveUninitialized:false,store:MongoStore.create({mongoUrl:process.env.SESSION_MONGO_URI || process.env.MONGO_URI}),cookie:{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production'}}));
app.use((req,res,next)=>{
 res.locals.user=req.session.user;
 res.locals.message=req.session.message || '';
 res.locals.creators=process.env.CREATORS || 'Name One (NEPTUN1) | Name Two (NEPTUN2)';
 if(req.session.message) delete req.session.message;
 if(!req.session.csrf) req.session.csrf=crypto.randomBytes(32).toString('hex');
 res.locals.csrf=req.session.csrf;
 if(req.method==='POST' && req.body?._csrf!==req.session.csrf) return res.status(403).send('Invalid form token. Reload the page.');
 next();
});
app.use('/',require('./routes/mainRouter'));
app.use((req,res)=>res.status(404).render('error',{title:'Not found',detail:'Page not found.'}));
app.use((err,req,res,next)=>{console.error(err);res.status(500).render('error',{title:'Error',detail:'An unexpected error occurred.'});});
connectDB().then(()=>app.listen(process.env.PORT || 3000,'0.0.0.0',()=>console.log('Server started.'))).catch(err=>{console.error(err);process.exit(1);});
