// Zero-dependency local server: serves ./public and proxies /api/sample to the Anthropic API.
// Needs Node 18+ and the ANTHROPIC_API_KEY environment variable (the key stays on your machine, never in the page).
const http=require('http'),fs=require('fs'),path=require('path');
const PORT=process.env.PORT||3000,KEY=process.env.ANTHROPIC_API_KEY;
const MODELS={quick:process.env.MODEL_QUICK||'claude-haiku-5-5',default:process.env.MODEL||'claude-sonnet-5-5',complex:process.env.MODEL_COMPLEX||'claude-opus-5-5'};
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css'};
const ROOT=path.join(__dirname,'public');
const send=(res,c,o)=>{res.writeHead(c,{'content-type':'application/json'});res.end(JSON.stringify(o))};
const read=req=>new Promise((ok,no)=>{let b='';req.on('data',d=>b+=d);req.on('end',()=>ok(b));req.on('error',no)});
http.createServer(async(req,res)=>{
 try{
  if(req.method==='POST'&&req.url==='/api/sample'){
   if(!KEY)return send(res,500,{code:'not_granted',message:'ANTHROPIC_API_KEY is not set'});
   const body=JSON.parse(await read(req));
   const msgs=body.messages.map(m=>({role:m.role,content:m.content}));
   const imgs=(body.images||[]).map(d=>{const m=/^data:(.+?);base64,(.+)$/.exec(d);return{type:'image',source:{type:'base64',media_type:m[1],data:m[2]}}});
   if(imgs.length){const f=msgs.findIndex(m=>m.role==='user');msgs[f]={role:'user',content:[...imgs,{type:'text',text:msgs[f].content}]}}
   const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':KEY,'anthropic-version':'2023-06-01'},body:JSON.stringify({model:MODELS[body.tier]||MODELS.default,max_tokens:4096,messages:msgs})});
   const j=await r.json();
   if(!r.ok){const msg=j.error&&j.error.message;console.error('[Anthropic API error]',r.status,JSON.stringify(j.error||j));
    const code=r.status===429?'rate_limited':(r.status===400&&/too long|too large/i.test(msg||''))?'prompt_too_large':'error';
    return send(res,r.status,{code,message:(r.status===401?'Invalid API key. ':r.status===404?'Model not found - set MODEL / MODEL_QUICK. ':'')+(msg||'')})}
   if(j.stop_reason==='max_tokens')console.error('[warn] answer cut off at max_tokens');
   return send(res,200,{text:j.content.filter(b=>b.type==='text').map(b=>b.text).join('')});
  }
  let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/')p='/index.html';
  const f=path.join(ROOT,path.normalize(p));
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end('Not found')}
  res.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);
 }catch(e){console.error('[server error]',e);send(res,500,{code:'error',message:String(e)})}
}).listen(PORT,()=>console.log(`BinGuide running at http://localhost:${PORT}  (assistant tab: ${KEY?'enabled':'disabled - set ANTHROPIC_API_KEY'})`));
