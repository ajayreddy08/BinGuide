/* Local stand-in for the claude.ai "sample" capability. Sends requests to /api/sample (server.js). */
(function(){
 const toURL=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)});
 const parse=t=>{t=t.replace(/```json|```/g,'').trim();const i=t.search(/[\[{]/),e=Math.max(t.lastIndexOf(']'),t.lastIndexOf('}'));return JSON.parse(t.slice(i,e+1))};
 async function call(input,o){o=o||{};
  const messages=typeof input==='string'?[{role:'user',content:input}]:input;
  const images=await Promise.all((o.images||[]).map(toURL));
  let r;
  try{r=await fetch('/api/sample',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({messages,images,tier:o.modelTier}),signal:o.signal})}
  catch(e){if(e.name==='AbortError')throw{code:'cancelled',message:'Stopped'};throw{code:'network',message:String(e)}}
  const j=await r.json();if(!r.ok)throw{code:j.code||'error',message:j.message};return j}
 function toast(m){console.error('[BinGuide local]',m);const d=document.createElement('div');d.textContent='Assistant error: '+m;d.style.cssText='position:fixed;top:8px;left:8px;right:8px;z-index:99;background:#a32a1f;color:#fff;padding:10px 14px;border-radius:10px;font:14px sans-serif';document.body.append(d);setTimeout(()=>d.remove(),20000)}
 const wrap=async f=>{try{return await f()}catch(e){if(e&&e.code!=='cancelled')toast((e.code||'')+' '+(e.message||e));throw e}};
 const sample=(i,o)=>wrap(()=>call(i,o));
 sample.json=(i,o)=>wrap(async()=>{const t=(await call(i,o)).text;try{return parse(t)}catch(e){console.error('Unparseable answer:',t);throw{code:'invalid_json',message:'Could not read JSON. Start of reply: '+t.slice(0,200)}}});
 sample.limits=async()=>({images:{maxCount:5}});
 window.claude={use:async n=>n==='sample'?sample:null};
})();
