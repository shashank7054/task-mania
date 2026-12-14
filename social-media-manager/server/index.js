import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 4000;
const DB_FILE = path.join(__dirname, 'data.json');
dotenv.config({path:path.join(__dirname,'..','.env')});
const otpStore = new Map();

app.use(cors());
app.use(express.json({ limit: '2mb' }));

const initial = {
  posts: [
    {id:1, platform:'Instagram', title:'A little behind the scenes ✨', caption:'A glimpse into what we have been creating. More coming soon!', status:'Published', date:'2026-12-10', time:'10:30', color:'purple'},
    {id:2, platform:'Facebook', title:'Winter collection launch', caption:'Meet the new collection. Tell us which one is your favourite!', status:'Scheduled', date:'2026-12-15', time:'12:00', color:'blue'},
    {id:3, platform:'LinkedIn', title:'What we learned this quarter', caption:'A few lessons from our team and the work we do.', status:'Draft', date:'2026-12-18', time:'09:00', color:'green'}
  ],
  tasks: [
    {id:1, title:'Review December content calendar', done:true},
    {id:2, title:'Prepare product launch creatives', done:false},
    {id:3, title:'Reply to community comments', done:false}
  ]
};
function readDB(){ try { return JSON.parse(fs.readFileSync(DB_FILE,'utf8')); } catch { fs.writeFileSync(DB_FILE, JSON.stringify(initial,null,2)); return initial; } }
function writeDB(data){ fs.writeFileSync(DB_FILE, JSON.stringify(data,null,2)); }

app.get('/api/health', (_,res)=>res.json({ok:true, name:'Task Mania API'}));
app.get('/api/auth/config',(_,res)=>res.json({
  emailConfigured:Boolean(process.env.SMTP_HOST&&process.env.SMTP_USER&&process.env.SMTP_PASS&&process.env.SMTP_FROM),
  smsConfigured:Boolean(process.env.TWILIO_ACCOUNT_SID&&process.env.TWILIO_AUTH_TOKEN&&process.env.TWILIO_FROM_NUMBER)
}));
app.get('/api/posts', (_,res)=>res.json(readDB().posts));
app.post('/api/posts', (req,res)=>{
  const db=readDB(); const post={id:Date.now(), status:'Draft', platform:'Instagram', date:new Date().toISOString().slice(0,10), time:'12:00', ...req.body};
  if(!post.title?.trim()) return res.status(400).json({error:'Post title is required'});
  db.posts.unshift(post); writeDB(db); res.status(201).json(post);
});
app.patch('/api/posts/:id', (req,res)=>{
  const db=readDB(); const i=db.posts.findIndex(p=>p.id===Number(req.params.id));
  if(i<0) return res.status(404).json({error:'Post not found'});
  db.posts[i]={...db.posts[i],...req.body}; writeDB(db); res.json(db.posts[i]);
});
app.delete('/api/posts/:id', (req,res)=>{
  const db=readDB(); db.posts=db.posts.filter(p=>p.id!==Number(req.params.id)); writeDB(db); res.json({ok:true});
});
app.get('/api/tasks', (_,res)=>res.json(readDB().tasks));
app.patch('/api/tasks/:id', (req,res)=>{
  const db=readDB(); const t=db.tasks.find(t=>t.id===Number(req.params.id));
  if(!t) return res.status(404).json({error:'Task not found'});
  t.done=!!req.body.done; writeDB(db); res.json(t);
});
app.post('/api/tasks', (req,res)=>{
  if(!req.body.title?.trim()) return res.status(400).json({error:'Task title is required'});
  const db=readDB(); const task={id:Date.now(),title:req.body.title.trim(),done:false}; db.tasks.push(task); writeDB(db); res.status(201).json(task);
});
app.delete('/api/tasks/:id', (req,res)=>{
  const db=readDB();
  const nextTasks=db.tasks.filter(task=>task.id!==Number(req.params.id));
  if(nextTasks.length===db.tasks.length) return res.status(404).json({error:'Task not found'});
  db.tasks=nextTasks; writeDB(db); res.json({ok:true});
});

app.post('/api/auth/request-otp', async (req,res)=>{
  const {name,email,mobile,method}=req.body;
  if(!name?.trim()) return res.status(400).json({error:'Name is required'});
  if(method==='email'&&!email?.trim()) return res.status(400).json({error:'Email is required'});
  if(method==='mobile'&&!mobile?.trim()) return res.status(400).json({error:'Mobile number is required'});
  if(method!=='email'&&method!=='mobile') return res.status(400).json({error:'Choose email or mobile verification'});

  const destination=method==='email'?email.trim():mobile.trim();
  const otp=String(crypto.randomInt(100000,1000000));
  const key=`${method}:${destination.toLowerCase()}`;
  otpStore.set(key,{otpHash:crypto.createHash('sha256').update(otp).digest('hex'),expiresAt:Date.now()+5*60*1000,attempts:0,name:name.trim(),method,destination});

  if(method==='email'){
    if((!process.env.SMTP_HOST||!process.env.SMTP_USER||!process.env.SMTP_PASS||!process.env.SMTP_FROM)&&process.env.NODE_ENV==='production'){
      return res.status(503).json({error:'Email OTP is not configured. Set SMTP_HOST, SMTP_USER, SMTP_PASS, and SMTP_FROM.'});
    }
  }
  if(method==='mobile'){
    if((!process.env.TWILIO_ACCOUNT_SID||!process.env.TWILIO_AUTH_TOKEN||!process.env.TWILIO_FROM_NUMBER)&&process.env.NODE_ENV==='production'){
      return res.status(503).json({error:'SMS OTP is not configured. Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_FROM_NUMBER.'});
    }
  }

  try{
    if(method==='email'){
      if(!process.env.SMTP_HOST||!process.env.SMTP_USER||!process.env.SMTP_PASS||!process.env.SMTP_FROM){
        return res.json({ok:true,destination,demo:true,code:otp});
      }
      const {default:nodemailer}=await import('nodemailer');
      const transporter=nodemailer.createTransport({
        host:process.env.SMTP_HOST,
        port:Number(process.env.SMTP_PORT||587),
        secure:String(process.env.SMTP_SECURE||'false').toLowerCase()==='true',
        auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}
      });
      await transporter.sendMail({
        from:process.env.SMTP_FROM,
        to:destination,
        subject:'Your Task Mania sign-in code',
        text:`Your Task Mania verification code is ${otp}. It expires in 5 minutes.`,
        html:`<p>Your Task Mania verification code is:</p><h2>${otp}</h2><p>This code expires in 5 minutes.</p>`
      });
    }else{
      if(!process.env.TWILIO_ACCOUNT_SID||!process.env.TWILIO_AUTH_TOKEN||!process.env.TWILIO_FROM_NUMBER){
        return res.json({ok:true,destination,demo:true,code:otp});
      }
      const {default:twilio}=await import('twilio');
      await twilio(process.env.TWILIO_ACCOUNT_SID,process.env.TWILIO_AUTH_TOKEN).messages.create({
        body:`Your Task Mania verification code is ${otp}. It expires in 5 minutes.`,
        from:process.env.TWILIO_FROM_NUMBER,
        to:destination
      });
    }
    res.json({ok:true,destination});
  }catch(error){
    otpStore.delete(key);
    res.status(502).json({error:`OTP delivery failed: ${error.message}`});
  }
});

app.post('/api/auth/verify-otp',(req,res)=>{
  const {email,mobile,method,code}=req.body;
  if(!code?.trim()) return res.status(400).json({error:'Enter the verification code'});
  if(method!=='email'&&method!=='mobile') return res.status(400).json({error:'Choose email or mobile verification'});
  const destination=method==='email'?email?.trim():mobile?.trim();
  if(!destination) return res.status(400).json({error:'Verification destination is missing'});
  const key=`${method}:${destination.toLowerCase()}`;
  const record=otpStore.get(key);
  if(!record) return res.status(400).json({error:'Request a new verification code'});
  if(Date.now()>record.expiresAt){otpStore.delete(key);return res.status(400).json({error:'Verification code expired'});}
  if(record.attempts>=5){otpStore.delete(key);return res.status(429).json({error:'Too many attempts. Request a new code'});}
  record.attempts++;
  const inputHash=crypto.createHash('sha256').update(code.trim()).digest('hex');
  if(!crypto.timingSafeEqual(Buffer.from(inputHash,'hex'),Buffer.from(record.otpHash,'hex'))){
    return res.status(400).json({error:'Incorrect verification code'});
  }
  otpStore.delete(key);
  res.json({ok:true,account:{name:record.name,email:method==='email'?destination:email?.trim()||'',mobile:method==='mobile'?destination:mobile?.trim()||''}});
});

if(process.env.VERCEL !== '1'){
  app.listen(PORT,()=>console.log(`Task Mania API running at http://localhost:${PORT}`));
}

export default app;
