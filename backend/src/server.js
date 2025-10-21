const express = require('express');
const cors = require('cors');
const knex = require('./db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const helmet = require('helmet');
const fs = require('fs');

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';
const PORT = process.env.PORT || 4000;

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());

// Simple auth
app.post('/api/register', async (req,res)=>{
  const {email,password} = req.body;
  if(!email || !password) return res.status(400).json({error:'missing'});
  const exists = await knex('users').where({email}).first();
  if(exists) return res.status(400).json({error:'exists'});
  const hash = await bcrypt.hash(password, 10);
  const [id] = await knex('users').insert({email,password_hash:hash});
  res.json({id,email});
});
app.post('/api/login', async (req,res)=>{
  const {email,password} = req.body;
  const user = await knex('users').where({email}).first();
  if(!user) return res.status(401).json({error:'invalid'});
  const ok = await bcrypt.compare(password, user.password_hash);
  if(!ok) return res.status(401).json({error:'invalid'});
  const token = jwt.sign({sub:user.id,email:user.email}, JWT_SECRET, {expiresIn:'7d'});
  res.json({token});
});

function auth(req,res,next){
  const h = req.headers.authorization;
  if(!h) return res.status(401).json({error:'noauth'});
  const token = h.split(' ')[1];
  try{
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload; next();
  }catch(e){ return res.status(401).json({error:'invalid'}) }
}

// Folders
app.get('/api/folders', auth, async (req,res)=>{
  const userId = req.user.sub;
  const folders = await knex('folders').where({user_id:userId}).orderBy('created_at','desc');
  res.json(folders);
});
app.post('/api/folders', auth, async (req,res)=>{
  const userId = req.user.sub;
  const {name} = req.body;
  const [id] = await knex('folders').insert({user_id:userId,name});
  const folder = await knex('folders').where({id}).first();
  res.json(folder);
});
app.put('/api/folders/:id', auth, async (req,res)=>{
  const id = req.params.id; const {name} = req.body;
  await knex('folders').where({id, user_id: req.user.sub}).update({name});
  const folder = await knex('folders').where({id}).first();
  res.json(folder);
});
app.delete('/api/folders/:id', auth, async (req,res)=>{
  const id = req.params.id;
  await knex('folders').where({id, user_id: req.user.sub}).del();
  res.json({ok:true});
});

// Links CRUD (per-user)
app.get('/api/links', auth, async (req,res)=>{
  const userId = req.user.sub;
  const links = await knex('links').where({user_id: userId}).orderBy('created_at','desc');
  const rows = await Promise.all(links.map(async l=>{
    const cnt = await knex('scans').where({link_id:l.id}).count('* as c').first();
    return {...l, scans: cnt.c};
  }));
  res.json(rows);
});

app.post('/api/links', auth, async (req,res)=>{
  const userId = req.user.sub;
  const {label,target,folder_id} = req.body;
  const code = uuidv4().slice(0,8);
  const [id] = await knex('links').insert({code,label,target,user_id:userId,folder_id,created_at:knex.fn.now()});
  const link = await knex('links').where({id}).first();
  res.json(link);
});

app.put('/api/links/:id', auth, async (req,res)=>{
  const id = req.params.id;
  const {label,target,folder_id} = req.body;
  await knex('links').where({id, user_id: req.user.sub}).update({label,target,folder_id,updated_at:knex.fn.now()});
  const link = await knex('links').where({id}).first();
  res.json(link);
});

app.delete('/api/links/:id', auth, async (req,res)=>{
  const id = req.params.id;
  await knex('links').where({id, user_id: req.user.sub}).del();
  res.json({ok:true});
});

// Stats
app.get('/api/links/:id/stats', auth, async (req,res)=>{
  const id = req.params.id;
  const rows = await knex('scans')
    .where({link_id:id})
    .select(knex.raw("date(created_at) as day"))
    .count('* as cnt')
    .groupBy('day')
    .orderBy('day','asc');
  res.json(rows);
});

// Export CSV for user's links
app.get('/api/export/links.csv', auth, async (req,res)=>{
  const userId = req.user.sub;
  const links = await knex('links').where({user_id:userId}).orderBy('created_at','desc');
  let csv = 'code,label,target,folder,created_at\n';
  for(const l of links){
    const folder = l.folder_id ? (await knex('folders').where({id:l.folder_id}).first()).name : '';
    csv += `${l.code},"${(l.label||'').replace(/"/g,'""')}","${(l.target||'').replace(/"/g,'""')}",${folder},${l.created_at}\n`;
  }
  res.header('Content-Type','text/csv');
  res.attachment('links.csv');
  res.send(csv);
});

// Redirect endpoint (public)
app.get('/r/:code', async (req,res)=>{
  const code = req.params.code;
  const link = await knex('links').where({code}).first();
  if(!link) return res.status(404).send('Not found');
  const ua = req.headers['user-agent'] || null;
  const ip = req.headers['x-forwarded-for'] || req.connection.remoteAddress || null;
  await knex('scans').insert({link_id: link.id, user_agent: ua, ip});
  res.redirect(302, link.target);
});

// health
app.get('/health', (req,res)=> res.json({ok:true}));

app.listen(PORT, ()=> console.log(`Server listening ${PORT}`));
