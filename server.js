const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const ROOT = __dirname;
const DATA = path.join(ROOT, 'data', 'store.json');
const PORT = Number(process.env.PORT) || 3000;
const products = [
  ['t1','Linen Resort Shirt','Roadster','Top',1299,'Casual','M','🧥','#dcefe4',['S','M','L','XL']],
  ['t2','Midnight Satin Blouse','DressBerry','Top',1899,'Party','F','👚','#e8dff5',['S','M','L']],
  ['t3','Classic Oxford Shirt','Mast & Harbour','Top',1599,'Office','M','👔','#dbe9fa',['S','M','L','XL']],
  ['t4','Embroidered Kurta','Anouk','Top',2199,'Ethnic','F','🥻','#f7e1d2',['S','M','L','XL']],
  ['t5','Pastel Everyday Tee','H&M','Top',799,'Casual','F','👕','#f5deec',['S','M','L','XL']],
  ['b1','Relaxed Straight Jeans','Roadster','Bottom',1799,'Casual','U','👖','#dce6f5',['S','M','L','XL']],
  ['b2','Tailored Wide Leg Pants','Tokyo Talkies','Bottom',1499,'Office','F','👖','#efe3d9',['S','M','L','XL']],
  ['b3','Pleated Celebration Skirt','Sangria','Bottom',1999,'Party','F','👗','#f3dfec',['S','M','L']],
  ['b4','Festive Palazzo Pants','Anouk','Bottom',1699,'Ethnic','F','👖','#f9e8ce',['S','M','L','XL']],
  ['b5','Essential Chinos','Mast & Harbour','Bottom',1299,'Office','M','👖','#dfe8d3',['S','M','L','XL']],
  ['f1','Everyday White Sneakers','HRX','Footwear',2299,'Casual','U','👟','#e4eaf3',['S','M','L','XL']],
  ['f2','Night-Out Block Heels','DressBerry','Footwear',2599,'Party','F','👠','#f4ddeb',['S','M','L']],
  ['f3','Leather Look Loafers','Mochi','Footwear',2899,'Office','U','👞','#eee0d5',['S','M','L','XL']],
  ['f4','Embellished Juttis','Anouk','Footwear',1499,'Ethnic','F','🥿','#f5e8d7',['S','M','L']],
  ['a1','Minimal Crossbody Bag','Lavie','Accessory',1399,'Casual','U','👜','#f7e4dd',[]],
  ['a2','Golden Statement Earrings','DressBerry','Accessory',699,'Party','U','✨','#fae7bc',[]],
  ['a3','Festive Bangles Set','Sangria','Accessory',899,'Ethnic','U','💍','#f8dcd9',[]],
  ['a4','Everyday Leather Belt','Mast & Harbour','Accessory',799,'Office','U','🧷','#e9e3dc',[]]
].map(([id,name,brand,category,price,occasion,gender,emoji,color,sizes])=>({id,name,brand,category,price,occasion,gender,emoji,color,sizes}));
const byId = new Map(products.map(p=>[p.id,p]));
const defaultStore = () => ({outfits:[],orders:[],feedback:[]});
function readStore(){try {return JSON.parse(fs.readFileSync(DATA,'utf8'));} catch {return defaultStore();}}
function writeStore(data){fs.mkdirSync(path.dirname(DATA),{recursive:true});const tmp=DATA+'.tmp';fs.writeFileSync(tmp,JSON.stringify(data,null,2));fs.renameSync(tmp,DATA);}
if(!fs.existsSync(DATA))writeStore(defaultStore());
function send(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Access-Control-Allow-Origin':'*'});res.end(JSON.stringify(data));}
function fail(res,error,status=400){send(res,status,{error});}
function parseBody(req){return new Promise((resolve,reject)=>{let body='';req.on('data',c=>{body+=c;if(body.length>100000){reject(new Error('Request too large'));req.destroy();}});req.on('end',()=>{try{resolve(JSON.parse(body||'{}'));}catch{reject(new Error('Invalid JSON'));}});req.on('error',reject);});}
function userId(req){const id=req.headers['x-user-id'];return typeof id==='string' && /^[a-zA-Z0-9_-]{6,70}$/.test(id)?id:null;}
function outfitItems(ids){if(!ids || !['Top','Bottom'].every((cat,index)=>byId.get(ids[index])?.category===cat))return null;const third=byId.get(ids[2]);if(!third||!['Footwear','Accessory'].includes(third.category))return null;return ids.map(id=>byId.get(id));}
function fitInfo(height,weight,fit){height=Number(height);weight=Number(weight);if(!Number.isFinite(height)||!Number.isFinite(weight)||height<120||height>220||weight<30||weight>200||!['Slim','Regular','Relaxed'].includes(fit))return null;
 // Heuristic demo only: real sizes require brand/product chest/waist charts and user measurements.
 const bmi=weight/((height/100)**2); let score= bmi<19?0:bmi<23?1:bmi<27?2:3;
 if(height>=184 && score<3)score++;if(height<158 && score>0)score--;if(fit==='Relaxed'&&score<3)score++;if(fit==='Slim'&&score>0)score--;
 const size=['S','M','L','XL'][score];const confidence=Math.max(55,Math.min(82,Math.round(78-Math.abs(bmi-23)*1.3-(fit==='Regular'?0:3))));
 return {size,confidence,disclaimer:'Prototype estimate only. Check brand measurements before purchasing footwear or clothing.'};}
function insights(store){const saved={};for(const o of store.outfits)saved[o.ids.join(',')]=(saved[o.ids.join(',')]||0)+1;
 const topOutfits=Object.entries(saved).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([key,count])=>({ids:key.split(','),names:key.split(',').map(id=>byId.get(id)?.name||'Unknown'),count}));
 const reasons={};for(const f of store.feedback)reasons[f.reason]=(reasons[f.reason]||0)+1;
 return {counts:{savedOutfits:store.outfits.length,orders:store.orders.length,feedback:store.feedback.length},topOutfits,issues:Object.entries(reasons).sort((a,b)=>b[1]-a[1]).map(([reason,count])=>({reason,count}))};}
async function api(req,res,url){const method=req.method;const route=url.pathname;const store=readStore(); const uid=userId(req);
 if(method==='GET'&&route==='/api/health'){return send(res,200,{ok:true,service:'fitverse-api',timestamp:new Date().toISOString()});}
 if(method==='GET'&&route==='/api/products'){
  let list=products;const q=url.searchParams;const search=(q.get('search')||'').toLowerCase();if(search)list=list.filter(p=>[p.name,p.brand,p.occasion,p.category].some(s=>s.toLowerCase().includes(search)));
  if(q.get('category'))list=list.filter(p=>p.category===q.get('category'));if(q.get('occasion'))list=list.filter(p=>p.occasion===q.get('occasion'));
  if(q.get('size'))list=list.filter(p=>p.sizes.includes(q.get('size')));if(q.has('maxPrice'))list=list.filter(p=>p.price<=Number(q.get('maxPrice')));
  send(res,200,{products:list,total:list.length});return;
 }
 if(method==='POST'&&route==='/api/fit'){const b=await parseBody(req);const result=fitInfo(b.height,b.weight,b.fit);if(!result)return fail(res,'Enter valid height (120-220 cm), weight (30-200 kg), and preferred fit.');return send(res,200,result);}
 if(method==='GET'&&route==='/api/outfits'){if(!uid)return fail(res,'Missing user identity',401);return send(res,200,{outfits:store.outfits.filter(x=>x.userId===uid).reverse()});}
 if(method==='POST'&&route==='/api/outfits'){if(!uid)return fail(res,'Missing user identity',401);const b=await parseBody(req);if(!Array.isArray(b.ids)||b.ids.length!==3||!outfitItems(b.ids))return fail(res,'Choose a top, bottom, and footwear/accessory.');const item={id:crypto.randomUUID(),userId:uid,ids:b.ids,name:String(b.name||'My curated look').slice(0,80),createdAt:new Date().toISOString()};store.outfits.push(item);writeStore(store);return send(res,201,{outfit:item});}
 if(method==='DELETE'&&route.startsWith('/api/outfits/')){if(!uid)return fail(res,'Missing user identity',401);const index=store.outfits.findIndex(o=>o.id===route.split('/').pop()&&o.userId===uid);if(index<0)return fail(res,'Outfit not found',404);store.outfits.splice(index,1);writeStore(store);return send(res,200,{ok:true});}
 if(method==='POST'&&route==='/api/orders'){if(!uid)return fail(res,'Missing user identity',401);const b=await parseBody(req);if(typeof b.name!=='string'||b.name.trim().length<2||typeof b.address!=='string'||b.address.trim().length<8||!Array.isArray(b.items)||!b.items.length||b.items.length>30)return fail(res,'Enter your name, address, and at least one cart item.');let total=0;const items=[];for(const row of b.items){const p=byId.get(row.id);const qty=Number(row.qty);if(!p||!Number.isInteger(qty)||qty<1||qty>10||p.sizes.length&&(!row.size||!p.sizes.includes(row.size)))return fail(res,'Invalid product, quantity, or size in cart.');items.push({id:p.id,name:p.name,size:p.sizes.length?row.size:'One Size',qty,price:p.price});total+=p.price*qty;}
 const order={id:'MY'+Date.now().toString(36).toUpperCase(),userId:uid,name:b.name.trim().slice(0,100),address:b.address.trim().slice(0,300),items,total,createdAt:new Date().toISOString()};store.orders.push(order);writeStore(store);return send(res,201,{order});}
 if(method==='GET'&&route==='/api/orders'){if(!uid)return fail(res,'Missing user identity',401);return send(res,200,{orders:store.orders.filter(o=>o.userId===uid).reverse().map(({address,...safe})=>safe)});}
 if(method==='POST'&&route==='/api/feedback'){if(!uid)return fail(res,'Missing user identity',401);const b=await parseBody(req);if(!['Perfect fit','Too small','Too large','Style mismatch','Quality issue','Other'].includes(b.reason))return fail(res,'Choose a feedback reason.');const order=store.orders.find(o=>o.id===b.orderId&&o.userId===uid);if(!order)return fail(res,'Order not found',404);if(store.feedback.some(x=>x.orderId===order.id))return fail(res,'Feedback already submitted for this order.');const entry={id:crypto.randomUUID(),userId:uid,orderId:order.id,reason:b.reason,note:String(b.note||'').slice(0,500),createdAt:new Date().toISOString()};store.feedback.push(entry);writeStore(store);return send(res,201,{feedback:entry});}
 if(method==='GET'&&route==='/api/insights')return send(res,200,insights(store));
 fail(res,'API endpoint not found',404);
}
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon'};
http.createServer(async(req,res)=>{res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');res.setHeader('X-Frame-Options','DENY');try{const url=new URL(req.url,'http://localhost');if(url.pathname.startsWith('/api/'))return await api(req,res,url);if(req.method!=='GET')return fail(res,'Method not allowed',405);const relative=url.pathname==='/'?'index.html':decodeURIComponent(url.pathname.slice(1));const file=path.resolve(ROOT,'public',relative);if(!file.startsWith(path.resolve(ROOT,'public')+path.sep))return fail(res,'Not found',404);fs.readFile(file,(err,buf)=>{if(err){res.writeHead(404);res.end('Not found');return;}res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(buf);});}catch(e){console.error(e);if(!res.headersSent)fail(res,e.message||'Server error',500);}}).listen(PORT,'0.0.0.0',()=>console.log(`FitVerse running on port ${PORT}`));
