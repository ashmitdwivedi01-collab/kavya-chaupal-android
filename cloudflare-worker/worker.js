// KC_BUILD_2026_12_10_V1_0_0_PLAYSTORE_READY
let _tk="",_tkExp=0,_tkInf=null;async function fTo(u,o={},ms=4500){const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),ms);try{return await fetch(u,Object.assign({},o,{signal:ac.signal}));}finally{clearTimeout(tm);}}
const _mc={core:{b:"",t:0},extra:{b:"",t:0}},_inf={core:null,extra:null},MEM_TTL=45e3,EDGE_TTL=45;
const CORS={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET, HEAD, POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type, Authorization, X-KC-App","Content-Type":"application/json; charset=utf-8"};
const jr=(o,s=200,h)=>new Response(JSON.stringify(o),{status:s,headers:Object.assign({},CORS,h||{})});
const ne=e=>String(e||"").trim().toLowerCase();
const fsBase=p=>`https://firestore.googleapis.com/v1/projects/${p}/databases/(default)/documents/`;
const b64u=x=>{const a=typeof x==="string"?new TextEncoder().encode(x):x instanceof ArrayBuffer?new Uint8Array(x):x;let s="";for(let i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"");};
const pemBuf=p=>{const b=atob(String(p||"").replace(/-----BEGIN [A-Z ]+-----/g,"").replace(/-----END [A-Z ]+-----/g,"").replace(/\s+/g,"")),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer;};
function getSA(env){const r=env&&env.FIREBASE_SA_JSON?String(env.FIREBASE_SA_JSON).trim():"";if(!r)throw new Error("FIREBASE_SA_JSON secret missing");const s=JSON.parse(r);if(!s.project_id||!s.client_email||!s.private_key)throw new Error("Invalid FIREBASE_SA_JSON");return s;}
async function getTok(sa){
  const now=Date.now();if(_tk&&now<_tkExp-12e4)return _tk;
  if(_tkInf)return await _tkInf;
  _tkInf=(async()=>{
    try{
      const n2=Date.now(),sec=Math.floor(n2/1e3),inp=b64u(JSON.stringify({alg:"RS256",typ:"JWT"}))+"."+b64u(JSON.stringify({iss:sa.client_email,scope:"https://www.googleapis.com/auth/firebase.messaging https://www.googleapis.com/auth/datastore",aud:"https://oauth2.googleapis.com/token",iat:sec,exp:sec+3500}));
      const k=await crypto.subtle.importKey("pkcs8",pemBuf(sa.private_key),{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["sign"]);
      const sig=await crypto.subtle.sign("RSASSA-PKCS1-v1_5",k,new TextEncoder().encode(inp));
      const r=await fTo("https://oauth2.googleapis.com/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:`grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${encodeURIComponent(inp+"."+b64u(sig))}`},8000);
      const d=await r.json().catch(()=>({}));if(!r.ok||!d.access_token)throw new Error("OAuth2 failed ("+r.status+"): "+JSON.stringify(d));
      _tk=d.access_token;_tkExp=n2+Number(d.expires_in||3500)*1e3;return _tk;
    }finally{_tkInf=null;}
  })();
  return await _tkInf;
}
function fromFV(v){
  if(!v||typeof v!=="object")return null;
  if("stringValue"in v)return v.stringValue;
  if("integerValue"in v)return Number(v.integerValue);
  if("doubleValue"in v)return Number(v.doubleValue);
  if("booleanValue"in v)return Boolean(v.booleanValue);
  if("nullValue"in v)return null;
  if("timestampValue"in v)return v.timestampValue;
  if("arrayValue"in v)return((v.arrayValue&&Array.isArray(v.arrayValue.values))?v.arrayValue.values:[]).map(fromFV);
  if("mapValue"in v){const o={},f=(v.mapValue&&v.mapValue.fields)||{};for(const[k,x]of Object.entries(f))o[k]=fromFV(x);return o;}
  return null;
}
const toObj=d=>{if(!d||!d.name)return null;const p=String(d.name).split("/"),o={id:p[p.length-1]||""};for(const[k,v]of Object.entries(d.fields||{}))o[k]=fromFV(v);return o;};
const gs=(f,k)=>f&&f[k]?String(f[k].stringValue||"").trim():"";
const gn=(f,k)=>f&&f[k]?Number(f[k].integerValue||f[k].doubleValue||0)||0:0;
async function getDoc(p,t,dp){const r=await fTo(fsBase(p)+dp,{headers:{Authorization:`Bearer ${t}`}},9000);return r.ok?toObj(await r.json().catch(()=>null)):null;}
async function listDocs(p,t,dp,mp=2,el=null,ps=300){
  const all=[];let pt="";
  for(let i=0;i<mp;i++){
    const r=await fTo(`${fsBase(p)}${dp}?pageSize=${ps}${pt?"&pageToken="+encodeURIComponent(pt):""}`,{headers:{Authorization:`Bearer ${t}`}},9000);
    if(!r.ok){if(Array.isArray(el))el.push(`${dp} HTTP ${r.status}`);break;}
    const d=await r.json().catch(()=>({}));if(Array.isArray(d.documents))all.push(...d.documents);
    pt=d.nextPageToken||"";if(!pt)break;
  }
  return all;
}
const listPlain=async(p,t,dp,mp=2,ps=300,el=null)=>(await listDocs(p,t,dp,mp,el,ps)).map(toObj).filter(Boolean);
async function qEmailIn(p,t,parent,fld,emails,el=null){
  const cl=[...new Set((emails||[]).map(ne).filter(Boolean))];if(!cl.length)return{ok:true,docs:[]};
  const all=[];
  for(let i=0;i<cl.length;i+=30){
    const r=await fTo(`${fsBase(p)}${parent}:runQuery`,{method:"POST",headers:{Authorization:`Bearer ${t}`,"Content-Type":"application/json"},body:JSON.stringify({structuredQuery:{from:[{collectionId:"items"}],where:{fieldFilter:{field:{fieldPath:fld},op:"IN",value:{arrayValue:{values:cl.slice(i,i+30).map(e=>({stringValue:e}))}}}},limit:80}})},9000);
    if(!r.ok){if(Array.isArray(el))el.push(`${parent}:runQuery HTTP ${r.status}`);return{ok:false,docs:[]};}
    const rows=await r.json().catch(()=>[]);if(Array.isArray(rows))for(const row of rows)if(row&&row.document&&row.document.fields)all.push(row.document);
  }
  return{ok:true,docs:all};
}
async function handleCatalog(part,req,env,ctx){
  const fresh=new URL(req.url).searchParams.get("fresh")==="1",cu=new URL(req.url);cu.pathname=`/catalog/${part}`;cu.search="";
  const ck=new Request(cu.toString(),{method:"GET"}),now=Date.now(),cc=fresh?"no-store, max-age=0":`public, max-age=15, s-maxage=45, stale-while-revalidate=60`;
  const mk=(b,x)=>new Response(b,{status:200,headers:Object.assign({},CORS,{"Cache-Control":cc,"X-KC-Cache":x})});
  if(!fresh&&_mc[part].b&&(now-_mc[part].t)<MEM_TTL)return mk(_mc[part].b,"HIT-MEM");
  let ec=null;try{ec=caches.default;}catch(e){}
  if(!fresh&&ec){const h=await ec.match(ck);if(h){const txt=await h.text();_mc[part]={b:txt,t:now};return mk(txt,"HIT-EDGE");}}
  if(!fresh&&_inf[part]){const sb=await _inf[part];if(sb)return mk(sb,"HIT-COALESCED");}
  let resF=null;if(!fresh)_inf[part]=new Promise(r=>{resF=r;});
  const fin=v=>{if(resF){try{resF(v);}catch(e){}resF=null;}_inf[part]=null;};
  try{
    const sa=getSA(env),tk=await getTok(sa),p=sa.project_id,fe=[];let pay=null;
    if(part==="core"){
      const[settings,poems,poets,admins,analyticsStats,analyticsDaily,customRiddles,customSahityakars]=await Promise.all([
        getDoc(p,tk,"kavya_chaupal_data/settings").catch(()=>null),
        listPlain(p,tk,"kavya_chaupal_data/poems/items",10,300,fe).catch(()=>[]),
        listPlain(p,tk,"kavya_chaupal_data/poets/items",10,300,fe).catch(()=>[]),
        listPlain(p,tk,"kavya_chaupal_data/admins/items",2,150,fe).catch(()=>[]),
        getDoc(p,tk,"kavya_chaupal_data/analytics_stats").catch(()=>null),
        listPlain(p,tk,"kavya_chaupal_data/analytics_daily/days",5,300,fe).catch(()=>[]),
        listPlain(p,tk,"kavya_chaupal_data/custom_riddles/items",1,120,fe).catch(()=>[]),
        listPlain(p,tk,"kavya_chaupal_data/custom_sahityakars/items",1,120,fe).catch(()=>[])
      ]);
      if(fe.length&&!poems.length&&!poets.length)return _mc.core.b?mk(_mc.core.b,"STALE-ON-ERR"):jr({ok:false,error:"firestore_unavailable",details:fe.slice(0,3)},503);
      pay={ok:true,part:"core",cachedAt:now,settings:settings||null,poems,poets,admins,analyticsStats:analyticsStats||null,analyticsDaily,customRiddles,customSahityakars};
    }else{
      const[events,videos,ebooks,competition,comments,follows,socialUsers,customChhands,studioMusic,aroozLexicon,shabdakosh]=await Promise.all([
        listPlain(p,tk,"kavya_chaupal_data/events/items",1,120,fe).catch(()=>[]),
        listPlain(p,tk,"kavya_chaupal_data/videos/items",2,200,fe).catch(()=>[]),
        listPlain(p,tk,"kavya_chaupal_data/ebooks/items",2,200,fe).catch(()=>[]),
        getDoc(p,tk,"kavya_chaupal_data/competition").catch(()=>null),
        listPlain(p,tk,"kavya_chaupal_data/comments/items",4,300,fe).catch(()=>[]),
        listPlain(p,tk,"kavya_chaupal_data/follows/items",4,300,fe).catch(()=>[]),
        listPlain(p,tk,"kavya_chaupal_data/social_users/items",4,300,fe).catch(()=>[]),
        listPlain(p,tk,"kavya_chaupal_data/custom_chhands/items",2,150,fe).catch(()=>[]),
        listPlain(p,tk,"kavya_chaupal_data/studio_music/items",1,100,fe).catch(()=>[]),
        listPlain(p,tk,"kavya_chaupal_data/arooz_lexicon/items",2,300,fe).catch(()=>[]),
        listPlain(p,tk,"kavya_chaupal_data/shabdakosh/items",3,300,fe).catch(()=>[])
      ]);
      if(fe.length>=3&&!events.length&&!videos.length&&!socialUsers.length)return _mc.extra.b?mk(_mc.extra.b,"STALE-ON-ERR"):jr({ok:false,error:"firestore_unavailable",details:fe.slice(0,3)},503);
      pay={ok:true,part:"extra",cachedAt:now,events,videos,ebooks,competition:competition||null,comments,follows,socialUsers,customChhands,studioMusic,aroozLexicon,shabdakosh};
    }
    const bs=JSON.stringify(pay);_mc[part]={b:bs,t:now};const resp=mk(bs,"MISS-REFRESHED");
    const cResp=new Response(bs,{status:200,headers:Object.assign({},CORS,{"Cache-Control":"public, max-age=15, s-maxage=45, stale-while-revalidate=60","X-KC-Cache":"EDGE-STORED"})});
    if(ec&&ctx&&typeof ctx.waitUntil==="function")ctx.waitUntil(ec.put(ck,cResp));
    fin(bs);return resp;
  }catch(e){fin("");if(_mc[part].b)return mk(_mc[part].b,"STALE-ON-ERR");throw e;}finally{fin("");}
}
async function handlePurge(req){
  let tgt="both";try{const b=await req.json();if(b&&(b.part==="core"||b.part==="extra"||b.part==="both"))tgt=b.part;}catch(e){}
  const base=new URL(req.url).origin;let ec=null;try{ec=caches.default;}catch(e){}
  const ps=tgt==="both"?["core","extra"]:[tgt];
  for(const p of ps){_mc[p]={b:"",t:0};if(ec)await ec.delete(new Request(`${base}/catalog/${p}`,{method:"GET"})).catch(()=>{});}
  return jr({ok:true,purged:ps,ts:Date.now()});
}
async function cleanupGuests(env){
  const sa=getSA(env),tk=await getTok(sa),docs=await listDocs(sa.project_id,tk,"kavya_chaupal_data/fcm_tokens/items",2,null,300),gsL=[];
  for(const d of docs){const f=d&&d.fields;if(!f)continue;const em=ne(gs(f,"email")||gs(f,"ownerEmail"));if((!em||em==="guest")&&d.name)gsL.push(d.name);}
  const del=gsL.slice(0,35);
  await Promise.all(del.map(n=>fTo(`https://firestore.googleapis.com/v1/${n}`,{method:"DELETE",headers:{Authorization:`Bearer ${tk}`}},6000).catch(()=>{})));
  return jr({ok:true,deletedGuests:del.length,remainingGuests:Math.max(0,gsL.length-del.length)});
}
async function getFairTokens(p,tk,emails,direct,fe){
  const ce=[...new Set((emails||[]).map(ne).filter(Boolean))],ts=new Set(ce),byT=new Map(),sEm=ce.length===1?ce[0]:"";
  for(const x of(direct||[])){const c=String(x||"").trim();if(c.length>15&&!byT.has(c))byT.set(c,{docName:"",socialDocName:"",token:c,email:sEm,updatedAt:1,source:"direct"});}
  if(ts.size){
    const[fq,sq]=await Promise.all([qEmailIn(p,tk,"kavya_chaupal_data/fcm_tokens","email",ce,fe),qEmailIn(p,tk,"kavya_chaupal_data/social_users","email",ce,fe)]);
    const fDocs=fq.ok?fq.docs:await listDocs(p,tk,"kavya_chaupal_data/fcm_tokens/items",2,fe);
    const sDocs=sq.ok?sq.docs:await listDocs(p,tk,"kavya_chaupal_data/social_users/items",2,fe);
    for(const d of fDocs){
      const f=d&&d.fields;if(!f)continue;const t=gs(f,"token");if(t.length<=15)continue;
      const m=[ne(gs(f,"email")),ne(gs(f,"ownerEmail")),ne(gs(f,"userEmail"))].find(x=>ts.has(x))||"";
      if(m){const u=gn(f,"updatedAt")||2,pr=byT.get(t);if(!pr||u>=pr.updatedAt||!pr.docName)byT.set(t,{docName:d.name||(pr?pr.docName:""),socialDocName:pr?pr.socialDocName:"",token:t,email:m,updatedAt:Math.max(u,pr?pr.updatedAt:0),source:"fcm_tokens"});}
    }
    for(const d of sDocs){
      const f=d&&d.fields;if(!f)continue;const t=gs(f,"fcmToken")||gs(f,"token");if(t.length<=15)continue;
      const m=[ne(gs(f,"email")),ne(gs(f,"ownerEmail"))].find(x=>ts.has(x))||"";
      if(m){const u=gn(f,"fcmUpdatedAt")||gn(f,"updatedAt")||2,pr=byT.get(t);if(!pr)byT.set(t,{docName:"",socialDocName:d.name||"",token:t,email:m,updatedAt:u,source:"social_users"});else{if(!pr.socialDocName)pr.socialDocName=d.name||"";if(!pr.email)pr.email=m;}}
    }
  }
  const bk=new Map(),un=[];
  for(const e of byT.values()){if(e.email){if(!bk.has(e.email))bk.set(e.email,[]);bk.get(e.email).push(e);}else un.push(e);}
  for(const a of bk.values())a.sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));
  const out=[],ks=[...bk.keys()];
  for(let r=0;r<3&&out.length<36;r++)for(const k of ks){const a=bk.get(k);if(a&&a[r]&&out.length<36)out.push(a[r]);}
  for(const u of un)if(out.length<36)out.push(u);
  return out;
}
async function sendFcm(p,tk,msg){
  const r=await fTo(`https://fcm.googleapis.com/v1/projects/${p}/messages:send`,{method:"POST",headers:{Authorization:`Bearer ${tk}`,"Content-Type":"application/json"},body:JSON.stringify({message:msg})},8000);
  return{ok:r.ok,status:r.status,data:await r.json().catch(()=>({}))};
}
async function resolveFb(req){
  const raw=(new URL(req.url).searchParams.get("url")||"").trim();
  if(!raw||!/^https?:\/\/(?:[a-z0-9-]+\.)?(?:facebook\.com|fb\.watch|fb\.com)\//i.test(raw))return jr({ok:false,error:"invalid_facebook_url"},400);
  try{const ck=new Request("https://kc-fb-cache-v2.internal/"+encodeURIComponent(raw));const hit=await caches.default.match(ck);if(hit)return hit;}catch(e){}
  let resolvedUrl=raw,thumb="",title="",directUrl="",videoId="";
  const cleanVal=v=>String(v||"").replace(/\\u0025/g,"%").replace(/\\u0026/g,"&").replace(/\\\//g,"/").replace(/&amp;/g,"&").trim();
  const parseHtml=(h)=>{
    if(!h)return;
    const mc=h.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i)||h.match(/<meta[^>]+property=["']og:url["'][^>]+content=["']([^"']+)["']/i);
    if(mc&&mc[1]&&/facebook\.com\//i.test(mc[1])&&!/\/login/i.test(mc[1]))resolvedUrl=cleanVal(mc[1]);
    if(!thumb){const mi=h.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)||h.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);if(mi&&mi[1])thumb=cleanVal(mi[1]);}
    if(!title){const mt=h.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i);if(mt&&mt[1])title=cleanVal(mt[1]);}
    if(!videoId){const idm=(resolvedUrl+" "+h.slice(0,25000)).match(/(?:\/videos\/|\/reel\/|[?&]v=|video_id["':=\\]+)(\d{8,20})/);if(idm&&idm[1])videoId=idm[1];}
    if(!directUrl){
      const mv=h.match(/"playable_url_quality_hd"\s*:\s*"(https?:[^"]+)"/i)||h.match(/"playable_url"\s*:\s*"(https?:[^"]+)"/i)||h.match(/"browser_native_hd_url"\s*:\s*"(https?:[^"]+)"/i)||h.match(/"browser_native_sd_url"\s*:\s*"(https?:[^"]+)"/i)||h.match(/"hd_src(?:_no_ratelimit)?"\s*:\s*"(https?:[^"]+)"/i)||h.match(/"sd_src(?:_no_ratelimit)?"\s*:\s*"(https?:[^"]+)"/i)||h.match(/<meta[^>]+property=["']og:video(?::secure_url|:url)?["'][^>]+content=["'](https?:[^"']+)["']/i);
      if(mv&&mv[1]){const u=cleanVal(mv[1]);if(/^https?:\/\//i.test(u)&&!/facebook\.com\/login/i.test(u))directUrl=u;}
    }
  };
  try{
    const r1=await fTo(raw,{redirect:"follow",headers:{"User-Agent":"facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)","Accept":"text/html,application/xhtml+xml","Accept-Language":"hi-IN,hi;q=0.9,en;q=0.8"}},3800);
    if(r1&&r1.url&&/^https?:\/\//i.test(r1.url)&&!/\/login/i.test(r1.url))resolvedUrl=r1.url.replace(/^(https?:\/\/)(?:m|mbasic|touch)\.facebook\.com/i,"$1www.facebook.com");
    parseHtml(await r1.text().catch(()=>""));
  }catch(e){}
  if(!directUrl){
    try{
      const target2=resolvedUrl.replace(/^(https?:\/\/)(?:m|mbasic|touch)\.facebook\.com/i,"$1www.facebook.com");
      const r2=await fTo(target2,{redirect:"follow",headers:{"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36","Accept":"text/html,application/xhtml+xml","Accept-Language":"hi-IN,hi;q=0.9,en;q=0.8","Sec-Fetch-Mode":"navigate"}},3800);
      if(r2&&r2.url&&/^https?:\/\//i.test(r2.url)&&!/\/login/i.test(r2.url))resolvedUrl=r2.url;
      parseHtml(await r2.text().catch(()=>""));
    }catch(e){}
  }
  const isReel=/\/reel\/|\/reels\/|\/share\/r\//i.test(resolvedUrl)||/\/reel\/|\/share\/r\//i.test(raw);
  const canonicalEmbedUrl=videoId?(isReel?`https://www.facebook.com/reel/${videoId}/`:`https://www.facebook.com/watch/?v=${videoId}`):resolvedUrl;
  const resp=jr({ok:true,rawUrl:raw,resolvedUrl,canonicalEmbedUrl,videoId,directUrl,thumb,title,isReel},200,{"Cache-Control":"public, max-age=1800"});
  try{const ck=new Request("https://kc-fb-cache-v2.internal/"+encodeURIComponent(raw));await caches.default.put(ck,resp.clone());}catch(e){}
  return resp;
}
async function uploadR2(req,env){
  if(!env||!env.KC_MEDIA_BUCKET)return jr({ok:false,error:"r2_not_bound"},501);if(!req.body)return jr({ok:false,error:"empty_body"},400);
  const u=new URL(req.url),fl=(u.searchParams.get("folder")||"media").replace(/[^a-zA-Z0-9_/-]/g,"").replace(/^\/+|\/+$/g,"")||"media",nm=(u.searchParams.get("name")||("file_"+Date.now())).replace(/[^a-zA-Z0-9._-]/g,"_"),ct=req.headers.get("Content-Type")||"application/octet-stream";
  if(Number(req.headers.get("Content-Length")||0)>99614720)return jr({ok:false,error:"file_too_large_max_95mb"},413);
  const key=`${fl}/${Date.now()}_${nm}`;await env.KC_MEDIA_BUCKET.put(key,req.body,{httpMetadata:{contentType:ct}});
  return jr({ok:true,mode:"r2",key,url:`${u.origin}/media/${key}`,contentType:ct});
}
async function serveR2(req,env,kp){
  if(!env||!env.KC_MEDIA_BUCKET)return jr({ok:false,error:"r2_not_bound"},404);
  let ck="";try{ck=decodeURIComponent(String(kp||"").replace(/^\/+/,""));}catch(e){return jr({ok:false,error:"invalid_key"},400);}if(!ck||ck.includes(".."))return jr({ok:false,error:"invalid_key"},400);
  const bH={"Access-Control-Allow-Origin":"*","Accept-Ranges":"bytes","Cache-Control":"public, max-age=31536000, immutable"};
  if(req.method==="HEAD"){
    const ho=await env.KC_MEDIA_BUCKET.head(ck);if(!ho)return new Response(null,{status:404,headers:{"Access-Control-Allow-Origin":"*"}});
    return new Response(null,{status:200,headers:Object.assign({},bH,{"Content-Type":(ho.httpMetadata&&ho.httpMetadata.contentType)||"application/octet-stream","Content-Length":String(ho.size)})});
  }
  const rh=req.headers.get("Range"),H=new Headers(bH);let obj=null,st=200;
  if(rh){
    const m=rh.match(/bytes=(\d*)-(\d*)/);
    if(m&&(m[1]||m[2])){
      const ho=await env.KC_MEDIA_BUCKET.head(ck);if(!ho)return new Response("Not Found",{status:404,headers:{"Access-Control-Allow-Origin":"*"}});
      const tot=ho.size;let s=0,e=0;
      if(!m[1]&&m[2]){const suf=parseInt(m[2],10);s=suf>0?Math.max(0,tot-suf):tot;e=tot-1;}
      else{s=parseInt(m[1],10);e=m[2]?Math.min(parseInt(m[2],10),tot-1):Math.min(s+2097151,tot-1);}
      if(tot<=0||s>=tot||s>e)return new Response(null,{status:416,headers:{"Content-Range":`bytes */${tot}`,"Access-Control-Allow-Origin":"*"}});
      obj=await env.KC_MEDIA_BUCKET.get(ck,{range:{offset:s,length:e-s+1}});st=206;H.set("Content-Range",`bytes ${s}-${e}/${tot}`);H.set("Content-Length",String(e-s+1));
    }
  }
  if(!obj){obj=await env.KC_MEDIA_BUCKET.get(ck);if(!obj)return new Response("Not Found",{status:404,headers:{"Access-Control-Allow-Origin":"*"}});H.set("Content-Length",String(obj.size));}
  H.set("Content-Type",(obj.httpMetadata&&obj.httpMetadata.contentType)||"application/octet-stream");
  return new Response(obj.body,{status:st,headers:H});
}
const normNuq=s=>String(s||"").replace(/\u0958/g,"क\u093C").replace(/\u0959/g,"ख\u093C").replace(/\u095A/g,"ग\u093C").replace(/\u095B/g,"ज\u093C").replace(/\u095C/g,"ड\u093C").replace(/\u095D/g,"ढ\u093C").replace(/\u095E/g,"फ\u093C").replace(/\u095F/g,"य\u093C");const isUrduW=w=>/(?:[कखगजफ]\u093C|[\u0958\u0959\u095A\u095B\u095E])/.test(String(w||""))||/(?:ियत|दारी|नामा|ख़ाना|मंद|बख़्श|पसंद|शनास|आबाद|ज़ार|स्तान|स्ताँ|गीर)$/.test(normNuq(w));
const cleanWM=r=>String(r||"").replace(/<!--[\s\S]*?-->/g," ").replace(/\{\{[^{}]*\}\}/g,m=>{const p=m.slice(2,-2).split("|");return p[0]&&/^(l|m|syn|alt|ux|t|t\+|lb|gloss|non-gloss|अर्थ)/i.test(p[0].trim())?(p[p.length-1]||""):"";}).replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g,"$1").replace(/'''?/g,"").replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim();
function parseHiWt(wt,allowStar=false){
  if(!wt)return null;const defs=[],syns=[],ants=[];let mode="d";
  for(const ln of String(wt).split("\n")){
    const t=ln.trim();
    if(/^==+.*(?:पर्यायवाची|समानार्थी|समानार्थक).*==+/.test(t)){mode="s";continue;}
    if(/^==+.*(?:विलोम|विपरीतार्थी).*==+/.test(t)){mode="a";continue;}
    if(/^==+.*(?:अनुवाद|उच्चारण|संदर्भ|सन्दर्भ|व्युत्पत्ति).*==+/.test(t)){mode="x";continue;}
    if(/^==+/.test(t)){mode="d";continue;}
    if(mode==="d"&&(/^#(?![*:#])/.test(t)||(allowStar&&/^\*(?!\*)/.test(t)))&&defs.length<4){const c=cleanWM(t.replace(/^[#*]+\s*/,""));if(c.length>=2&&c.length<=220&&/[ऀ-ॿ]/.test(c))defs.push(c);}
    else if((mode==="s"||mode==="a")&&(t.startsWith("*")||t.includes("[["))){
      for(const m of t.matchAll(/\[\[(?:[^|\]]*\|)?([^\]#]+)\]\]/g)){const w=String(m[1]||"").trim();if(w&&w.length<=24&&/[ऀ-ॿ]/.test(w)){if(mode==="s"&&!syns.includes(w)&&syns.length<10)syns.push(w);if(mode==="a"&&!ants.includes(w)&&ants.length<4)ants.push(w);}}
    }
  }
  return(!defs.length&&!syns.length)?null:{meaning:defs.slice(0,3).join("; "),origin:/(?:उर्दू|फ़ारसी|अरबी|तुर्की)/i.test(wt)?"उ":(/(?:अवधी|ब्रज|भोजपुरी|देशज)/i.test(wt)?"अव":"हिं"),syns,antonym:ants.slice(0,2).join(" / "),source:"काव्य चौपाल महा-शब्दकोश"};
}
function parseEnWt(wt){
  if(!wt)return null;const sm=wt.match(/==\s*(?:Hindi|Urdu|Awadhi|Braj|Sanskrit|Hindustani|English)\s*==[\s\S]*?(?=\n==[^=]|$)/i),bl=sm?sm[0]:wt.slice(0,3500),defs=[],syns=[];
  for(const ln of bl.split("\n")){
    const t=ln.trim();
    if(t.startsWith("# ")&&defs.length<3){const c=cleanWM(t.replace(/^#+\s*/,""));if(c.length>=2&&c.length<=160)defs.push(c);}
    else if(/\{\{syn\|(?:hi|ur|awa|bra)\|/.test(t)){const m=t.match(/\{\{syn\|(?:hi|ur|awa|bra)\|([^}]+)\}\}/);if(m)for(const x of m[1].split("|")){const w=x.replace(/<.*?>/g,"").trim();if(w&&!w.includes("=")&&/[ऀ-ॿ]/.test(w)&&!syns.includes(w)&&syns.length<10)syns.push(w);}}
  }
  const orig=/==\s*Urdu\s*==|Borrowed from\s+\{\{bor\|hi\|(?:fa|ar|ur)/i.test(bl)?"उ":(/==\s*(?:Awadhi|Braj)\s*==/i.test(bl)?"अव":"हिं");
  return defs.length?{enMeaning:defs.join("; "),origin:orig,syns,source:"काव्य चौपाल विश्व शब्दकोश"}:null;
}
async function getWt(host,t,allowSearch=false){
  const hdr={"User-Agent":"KavyaChaupalDict/1.0.0"};
  const grab=async(title)=>{
    const r=await fTo(`https://${host}/w/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&redirects=1&titles=${encodeURIComponent(title)}`,{headers:hdr},4200);
    if(!r.ok)return"";const d=await r.json().catch(()=>null),pg=d&&d.query&&d.query.pages;if(!pg)return"";
    for(const k of Object.keys(pg)){if(k==="-1")continue;const rv=pg[k]&&pg[k].revisions&&pg[k].revisions[0];if(rv)return(rv.slots&&rv.slots.main&&rv.slots.main["*"])||rv["*"]||"";}
    return"";
  };
  let wt=await grab(t);
  if(!wt&&allowSearch){
    const sr=await fTo(`https://${host}/w/api.php?action=query&list=search&srlimit=2&format=json&srsearch=${encodeURIComponent(t)}`,{headers:hdr},3500);
    if(sr.ok){const sd=await sr.json().catch(()=>null),hits=(sd&&sd.query&&sd.query.search)||[];if(hits[0]&&hits[0].title)wt=await grab(hits[0].title);}
  }
  return wt;
}
async function getHiWiki(t){
  const r=await fTo(`https://hi.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&redirects=1&format=json&titles=${encodeURIComponent(t)}`,{headers:{"User-Agent":"KavyaChaupalDict/1.0.0"}},4200);
  if(!r.ok)return"";const d=await r.json().catch(()=>null),pg=d&&d.query&&d.query.pages;if(!pg)return"";
  for(const k of Object.keys(pg)){
    if(k==="-1")continue;const ex=pg[k]&&pg[k].extract?String(pg[k].extract).trim():"";
    if(!ex||/बहुविकल्पी|संदर्भित कर सकता/.test(ex))continue;
    const s=ex.split("।").slice(0,2).join("।").trim();return s?(s+"।").slice(0,260):"";
  }
  return"";
}
async function trGTX(txt,sl="en",tl="hi"){
  const c=String(txt||"").trim().slice(0,260);if(!c)return"";
  try{
    const r=await fTo(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(tl)}&dt=t&q=${encodeURIComponent(c)}`,{},4000);
    if(r.ok){const d=await r.json().catch(()=>null);if(Array.isArray(d)&&Array.isArray(d[0])){const out=d[0].map(x=>x&&x[0]?String(x[0]):"").join("").trim();if(out&&out.toLowerCase()!==c.toLowerCase())return out;}}
  }catch(e){}
  try{
    const r2=await fTo(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(c)}&langpair=${encodeURIComponent(sl)}|${encodeURIComponent(tl)}`,{},4000);
    if(r2.ok){const d2=await r2.json().catch(()=>null),tr=d2&&d2.responseData&&d2.responseData.translatedText?String(d2.responseData.translatedText).trim():"";if(tr&&tr.toLowerCase()!==c.toLowerCase()&&!/MYMEMORY WARNING/i.test(tr))return tr;}
  }catch(e){}
  return"";
}
const stemHiUr=w=>{const s=String(w||"").trim();if(s.length<4)return"";for(const sf of["इयों","ियाँ","यों","याँ","ाओं","ाएँ","ओं","ें","कर","ता","ती","ते","ना","नी","ने"]){if(s.endsWith(sf)&&s.length-sf.length>=2)return s.slice(0,-sf.length);}return"";};
async function getFreeDictApi(lang,w){
  try{
    const r=await fTo(`https://freedictionaryapi.com/api/v1/entries/${lang}/${encodeURIComponent(w)}`,{headers:{"User-Agent":"KavyaChaupalDict/1.0.0"}},3800);
    if(!r.ok)return null;const d=await r.json().catch(()=>null);if(!d||!Array.isArray(d.entries)||!d.entries.length)return null;
    const defs=[],syns=[];
    for(const e of d.entries){for(const s of(e.senses||[])){if(s&&s.definition&&defs.length<3)defs.push(String(s.definition).trim());for(const sy of(s.synonyms||[]))if(sy&&syns.length<10)syns.push(String(sy).trim());}}
    return defs.length?{enMeaning:defs.join("; "),syns}:null;
  }catch(e){return null;}
}
async function handleOtaBundle(req,ctx){
  const fresh=new URL(req.url).searchParams.get("fresh")==="1",cu=new URL(req.url);cu.pathname="/ota-bundle";cu.search="";
  const ck=new Request(cu.toString(),{method:"GET"});let ec=null;try{ec=caches.default;}catch(e){}
  if(!fresh&&ec){const h=await ec.match(ck);if(h)return new Response(await h.text(),{status:200,headers:Object.assign({},CORS,{"Content-Type":"text/html; charset=utf-8","Cache-Control":"public, max-age=120, s-maxage=120","X-KC-Ota-Cache":"HIT-EDGE"})});}
  const repo="ashmitdwivedi01-collab/kavya-chaupal-android";
  let html="";
  try{
    const r=await fTo(`https://github.com/${repo}/releases/download/latest-apk/ota-bundle.html?t=${Date.now()}`,{redirect:"follow",headers:{"User-Agent":"KavyaChaupal-OTA/1.0.0"}},18000);
    if(r.ok)html=await r.text();
  }catch(e){}
  if(!html||html.length<300000||!html.includes("<!DOCTYPE html>")||!html.includes("KC_BUILD_EPOCH")||!html.toLowerCase().includes("</html>"))return jr({ok:false,error:"ota_bundle_invalid_or_unavailable"},502);
  const resp=new Response(html,{status:200,headers:Object.assign({},CORS,{"Content-Type":"text/html; charset=utf-8","Cache-Control":fresh?"no-store, max-age=0":"public, max-age=120, s-maxage=120","X-KC-Ota-Cache":"MISS-GITHUB"})});
  if(ec&&ctx)ctx.waitUntil(ec.put(ck,new Response(html,{status:200,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"public, max-age=120, s-maxage=120"}})).catch(()=>{}));
  return resp;
}
async function handleApkManifest(req,ctx){
  const fresh=new URL(req.url).searchParams.get("fresh")==="1",cu=new URL(req.url);cu.pathname="/apk-manifest";cu.search="";
  const ck=new Request(cu.toString(),{method:"GET"});let ec=null;try{ec=caches.default;}catch(e){}
  if(!fresh&&ec){const h=await ec.match(ck);if(h)return new Response(await h.text(),{status:200,headers:Object.assign({},CORS,{"Cache-Control":"public, max-age=60, s-maxage=60","X-KC-Upd-Cache":"HIT-EDGE"})});}
  const repo="ashmitdwivedi01-collab/kavya-chaupal-android";let data=null;
  try{
    const r=await fTo(`https://github.com/${repo}/releases/download/latest-apk/update-manifest.json?t=${Date.now()}`,{redirect:"follow",headers:{"User-Agent":"KavyaChaupal-Updater/1.0.0"}},6500);
    if(r.ok)data=await r.json().catch(()=>null);
  }catch(e){}
  if(!data){
    try{
      const r2=await fTo(`https://api.github.com/repos/${repo}/releases/tags/latest-apk`,{headers:{"User-Agent":"KavyaChaupal-Updater/1.0.0","Accept":"application/vnd.github+json"}},6500);
      if(r2.ok){
        const rel=await r2.json().catch(()=>null);
        const mv=rel&&rel.name?rel.name.match(/v?(\d+\.\d+)/):null;
        const mn=rel&&rel.body?rel.body.match(/NativeRev\s*(\d+)/i):null;
        if(rel)data={appVersion:(mv&&mv[1])||"",nativeRev:(mn&&Number(mn[1]))||0,buildEpoch:0,apkUrl:`https://github.com/${repo}/releases/download/latest-apk/KavyaChaupal-latest.apk`,otaUrl:`https://github.com/${repo}/releases/download/latest-apk/ota-bundle.html`,updatedAt:rel.published_at||""};
      }
    }catch(e){}
  }
  const bodyObj=Object.assign({ok:Boolean(data)},data||{});
  const resp=jr(bodyObj,200,{"Cache-Control":fresh?"no-store, max-age=0":"public, max-age=60, s-maxage=60","X-KC-Upd-Cache":fresh?"FRESH-PURGED":"MISS-FRESH"});
  if(ec&&data&&ctx&&typeof ctx.waitUntil==="function"){
    const cacheResp=jr(bodyObj,200,{"Cache-Control":"public, max-age=60, s-maxage=60","X-KC-Upd-Cache":"EDGE-STORED"});
    ctx.waitUntil(ec.put(ck,cacheResp));
  }
  return resp;
}
async function lookupDict(req,env,ctx){
  const q=normNuq(new URL(req.url).searchParams.get("q")||"").replace(/[।॥,|!?;:"“”‘’()—–\[\]\/\\.]+/g,"").trim().slice(0,60);
  if(!q)return jr({ok:false,error:"empty_query"},400);
  const cu=new URL(req.url);cu.pathname="/dict/lookup";cu.search="?v=7&q="+encodeURIComponent(q.toLowerCase());
  const ck=new Request(cu.toString(),{method:"GET"});let ec=null;try{ec=caches.default;}catch(e){}
  if(ec){const h=await ec.match(ck);if(h)return new Response(await h.text(),{status:200,headers:Object.assign({},CORS,{"Cache-Control":"public, max-age=86400, s-maxage=604800","X-KC-Dict-Cache":"HIT-EDGE"})});}
  const nn=normNuq(q).replace(/\u093C/g,""),isLat=/^[a-zA-Z\s'-]+$/.test(q),isAr=/[\u0600-\u06FF]/.test(q),stem=stemHiUr(q);
  try{
    const sa=getSA(env),tk=await getTok(sa),fd=await getDoc(sa.project_id,tk,`kavya_chaupal_data/shabdakosh/items/${encodeURIComponent(q)}`).catch(()=>null);
    if(fd&&fd.meaning){
      const rp=jr({ok:true,found:true,word:fd.word||q,meaning:fd.meaning,origin:fd.origin||"हिं",hindiSyns:Array.isArray(fd.hindiSyns)?fd.hindiSyns:[],urduSyns:Array.isArray(fd.urduSyns)?fd.urduSyns:[],antonym:fd.antonym||"",wazan:fd.wazan||"",source:"काव्य चौपाल क्लाउड शब्दकोश"},200,{"Cache-Control":"public, max-age=3600, s-maxage=86400","X-KC-Dict-Cache":"CLOUD-FS"});
      if(ec&&ctx&&typeof ctx.waitUntil==="function")ctx.waitUntil(ec.put(ck,rp.clone()));
      return rp;
    }
  }catch(e){}
  const[w1,w2,urW,saW,ew,wk,fda]=await Promise.all([
    !isAr?getWt("hi.wiktionary.org",q,true).catch(()=>""):Promise.resolve(""),
    (!isAr&&nn!==q)?getWt("hi.wiktionary.org",nn).catch(()=>""):Promise.resolve(""),
    isAr?getWt("ur.wiktionary.org",q,true).catch(()=>""):Promise.resolve(""),
    (!isLat&&!isAr)?getWt("sa.wiktionary.org",q,true).catch(()=>""):Promise.resolve(""),
    getWt("en.wiktionary.org",q).catch(()=>""),
    (!isLat&&!isAr)?getHiWiki(q).catch(()=>""):Promise.resolve(""),
    getFreeDictApi(isLat?"en":(isAr?"ur":"hi"),q).catch(()=>null)
  ]);
  const ph=parseHiWt(w1||w2,false),psa=parseHiWt(saW,true),pe=parseEnWt(ew);
  let meaning=(ph&&ph.meaning)||(psa&&psa.meaning)||"",origin=(ph&&ph.origin)||(psa?"हिं":"")||(pe&&pe.origin)||(isAr||isUrduW(q)?"उ":"हिं"),source=(ph&&ph.source)||(psa?"संस्कृत विक्शनरी (CC BY-SA)":""),antonym=(ph&&ph.antonym)||(psa&&psa.antonym)||"";
  const syns=[...new Set([...((ph&&ph.syns)||[]),...((psa&&psa.syns)||[]),...((pe&&pe.syns)||[]),...((fda&&fda.syns)||[])].filter(w=>w&&w!==q&&/[ऀ-ॿ]/.test(w)))].slice(0,12);
  if(!meaning&&urW){
    const urTr=await trGTX(cleanWM(urW.slice(0,400)),"ur","hi").catch(()=>"");
    if(urTr&&/[ऀ-ॿ]/.test(urTr)){meaning=urTr.slice(0,220);origin="उ";source="उर्दू विक्शनरी (CC BY-SA)";}
  }
  if(!meaning&&wk){meaning=wk;source="हिंदी विकिपीडिया साहित्य कोश (CC BY-SA)";}
  const enDef=(pe&&pe.enMeaning)||(fda&&fda.enMeaning)||"";
  if(!meaning&&enDef){
    const ht=await trGTX(enDef,"en","hi").catch(()=>"");
    if(ht&&/[ऀ-ॿ]/.test(ht)){meaning=ht;source=pe?"अंग्रेज़ी विक्शनरी (CC BY-SA)":"FreeDictionaryAPI / Wiktionary (CC BY-SA)";}
  }
  if(!meaning&&stem&&!isLat&&!isAr){
    const stW=await getWt("hi.wiktionary.org",stem,false).catch(()=>"");
    const pst=parseHiWt(stW,false);
    if(pst&&pst.meaning){meaning=`(मूल रूप ‘${stem}’): ${pst.meaning}`;source="हिंदी विक्शनरी रूप-मूल (CC BY-SA)";}
  }
  if(!meaning&&(isLat||isAr)){const hd=await trGTX(q,isAr?"ur":"en","hi").catch(()=>"");if(hd&&/[ऀ-ॿ]/.test(hd)){meaning=hd;origin=isAr?"उ":"अं→हिं";source="विश्व द्विभाषी शब्दकोश";}}
  if(!meaning&&!isLat&&!isAr){
    const enT=await trGTX(q,"hi","en").catch(()=>"");
    if(enT&&!/[ऀ-ॿ]/.test(enT)){
      const hb=await trGTX(enT,"en","hi").catch(()=>"");
      if(hb&&/[ऀ-ॿ]/.test(hb)&&hb!==q){meaning=hb;source="विश्व हिंदी–उर्दू अनुवाद कोश";}
    }
  }
  const urduSyns=syns.filter(w=>isUrduW(w)).slice(0,8),hindiSyns=syns.filter(w=>!isUrduW(w)).slice(0,8);
  const out={ok:true,found:Boolean(meaning),word:q,meaning:meaning||"",origin,hindiSyns,urduSyns,antonym,source:source||"काव्य चौपाल विश्व शब्दकोश (CC BY-SA)"};
  const rp=jr(out,200,{"Cache-Control":out.found?"public, max-age=86400, s-maxage=604800":"public, max-age=1800, s-maxage=3600","X-KC-Dict-Cache":"MISS-LIVE"});
  if(ec&&out.found&&ctx&&typeof ctx.waitUntil==="function")ctx.waitUntil(ec.put(ck,rp.clone()));
  return rp;
}

// ================= v1.0.0 SMART DEEP-LINK GATEWAY, ANDROID APP LINKS & GOOGLE PLAY LEGAL PAGES =================
const KC_PKG = "com.kavyachaupal.app";
const KC_DEBUG_SHA256 = "FD:47:26:6E:D2:0E:3C:64:15:37:38:9E:45:19:F0:29:82:00:77:57:ED:3F:60:E1:A1:6F:4C:71:0B:47:14:1D";
const KC_APK_URL = "https://github.com/ashmitdwivedi01-collab/kavya-chaupal-android/releases/download/latest-apk/KavyaChaupal-latest.apk";
const KC_PLAY_URL_DEFAULT = "https://play.google.com/store/apps/details?id=com.kavyachaupal.app";
const KC_ICON_RAW_URL = "https://raw.githubusercontent.com/ashmitdwivedi01-collab/kavya-chaupal-android/main/www/icon-512.png";

function kcEscHtml(s) {
  return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function handleAssetLinks(env) {
  const fps = [KC_DEBUG_SHA256];
  const extra = String((env && (env.PLAY_APP_SIGNING_SHA256 || env.APP_LINK_SHA256)) || "").split(",");
  for (const raw of extra) {
    const clean = raw.trim().toUpperCase();
    if (clean.length >= 60 && !fps.includes(clean)) fps.push(clean);
  }
  const payload = [{
    relation: ["delegate_permission/common.handle_all_urls"],
    target: {
      namespace: "android_app",
      package_name: KC_PKG,
      sha256_cert_fingerprints: fps
    }
  }];
  return new Response(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      "Access-Control-Allow-Origin": "*"
    }
  });
}

async function handleAppIcon(req, ctx) {
  try {
    const r = await fTo(KC_ICON_RAW_URL, { headers: { "User-Agent": "KavyaChaupal-Edge/1.0.0" } }, 7000);
    if (r.ok) {
      return new Response(r.body, {
        status: 200,
        headers: {
          "Content-Type": "image/png",
          "Cache-Control": "public, max-age=86400, s-maxage=604800",
          "Access-Control-Allow-Origin": "*"
        }
      });
    }
  } catch (_) {}
  return Response.redirect(KC_ICON_RAW_URL, 302);
}

async function fetchDeepLinkMetaFromFirestore(env, dlType, dlId) {
  if (!dlId || !env) return null;
  try {
    const sa = getSA(env);
    const tk = await getTok(sa);
    const p = sa.project_id;
    let docPath = "";
    if (dlType === "poem") docPath = `kavya_chaupal_data/poems/items/${encodeURIComponent(dlId)}`;
    else if (dlType === "swarsabha") docPath = `kavya_chaupal_data/swarsabha_rooms/items/${encodeURIComponent(dlId)}`;
    else if (dlType === "video") docPath = `kavya_chaupal_data/videos/items/${encodeURIComponent(dlId)}`;
    else if (dlType === "ebook") docPath = `kavya_chaupal_data/ebooks/items/${encodeURIComponent(dlId)}`;
    else if (dlType === "event") docPath = `kavya_chaupal_data/events/items/${encodeURIComponent(dlId)}`;
    if (!docPath) return null;
    const r = await fTo(`${fsBase(p)}${docPath}`, { headers: { Authorization: `Bearer ${tk}` } }, 2800);
    if (!r.ok) return null;
    const j = await r.json();
    const f = (j && j.fields) || {};
    const sv = k => (f[k] && (f[k].stringValue || "")) || "";
    return {
      title: sv("title") || sv("name") || "",
      sub: sv("poet") || sv("hostName") || sv("author") || sv("lowerThirdPoet") || sv("category") || "",
      excerpt: sv("content") || sv("description") || ""
    };
  } catch (_) { return null; }
}

async function handleSmartDeepLinkPage(req, env, path) {
  const u = new URL(req.url);
  const sp = u.searchParams;
  let dlType = (sp.get("type") || sp.get("kind") || "").trim().toLowerCase();
  let dlId = (sp.get("id") || sp.get("roomId") || sp.get("poemId") || "").trim();
  let dlMode = (sp.get("m") || sp.get("mode") || "").trim().toLowerCase();
  let dlTitle = (sp.get("t") || sp.get("title") || "").trim();
  let dlSub = (sp.get("sub") || sp.get("poet") || sp.get("host") || "").trim();
  const isFallback = sp.get("fallback") === "1";

  // Support clean short paths: /p/:id, /s/:id, /poet/:id, /v/:id, /b/:id, /e/:id
  if (!dlType) {
    if (path.startsWith("/p/")) { dlType = "poem"; dlId = decodeURIComponent(path.slice(3)); }
    else if (path.startsWith("/s/")) { dlType = "swarsabha"; dlId = decodeURIComponent(path.slice(3)); }
    else if (path.startsWith("/poet/")) { dlType = "poet"; dlId = decodeURIComponent(path.slice(6)); }
    else if (path.startsWith("/v/")) { dlType = "video"; dlId = decodeURIComponent(path.slice(3)); }
    else if (path.startsWith("/b/")) { dlType = "ebook"; dlId = decodeURIComponent(path.slice(3)); }
    else if (path.startsWith("/e/")) { dlType = "event"; dlId = decodeURIComponent(path.slice(3)); }
    else if (path === "/install" || path === "/download") { dlType = "app"; }
  }
  if (!dlType) dlType = "app";

  let liveExcerpt = "";
  if (dlId && (!dlTitle || dlType === "poem")) {
    const fsMeta = await fetchDeepLinkMetaFromFirestore(env, dlType, dlId);
    if (fsMeta) {
      if (!dlTitle && fsMeta.title) dlTitle = fsMeta.title;
      if (!dlSub && fsMeta.sub) dlSub = fsMeta.sub;
      if (fsMeta.excerpt) liveExcerpt = fsMeta.excerpt.replace(/\s+/g, " ").slice(0, 140);
    }
  }

  const labelMap = {
    poem: { badge: "📜 काव्य रचना", defTitle: "काव्य चौपाल पर शाही कविता पढ़ें", cta: "📖 ऐप में कविता खोलें" },
    swarsabha: { badge: dlMode === "replay" ? "🎧 स्वर-सभा रिप्ले" : "🔴 सजीव स्वर-सभा", defTitle: "काव्य चौपाल स्वर-सभा आमंत्रण", cta: dlMode === "replay" ? "🎧 ऐप में रिप्ले सुनें" : "🎙️ स्वर-सभा में जुड़ें" },
    poet: { badge: "✒️ कवि परिचय", defTitle: dlId || "काव्य चौपाल के रचनाकार", cta: "👤 ऐप में कवि प्रोफ़ाइल खोलें" },
    video: { badge: "🎬 काव्य प्रस्तुति", defTitle: "काव्य चौपाल वीडियो मंच", cta: "▶️ ऐप में वीडियो देखें" },
    ebook: { badge: "📚 पुस्तक / PDF", defTitle: "काव्य चौपाल पुस्तक लाइब्रेरी", cta: "📖 ऐप में पुस्तक पढ़ें" },
    event: { badge: "📅 साहित्यिक कार्यक्रम", defTitle: "काव्य चौपाल आगामी आयोजन", cta: "📅 ऐप में कार्यक्रम देखें" },
    studio: { badge: "🎙️ चौपाल लाइव स्टूडियो", defTitle: "लाइव मंच अतिथि निमंत्रण", cta: "🎙️ स्टूडियो में जुड़ें" },
    jayanti: { badge: "🪔 साहित्यकार जयंती", defTitle: "आज के विशेष साहित्यकार", cta: "🪔 ऐप में शुभकामना देखें" },
    competition: { badge: "🏆 काव्य प्रतियोगिता", defTitle: "स्वरचित काव्यपाठ प्रतियोगिता", cta: "🏆 प्रतियोगिता में जुड़ें" },
    app: { badge: "🪔 काव्य चौपाल ऐप", defTitle: "हिंदी साहित्य का शाही डिजिटल मंच", cta: "🚀 काव्य चौपाल ऐप खोलें" }
  };
  const cfg = labelMap[dlType] || labelMap.app;
  const pageTitle = dlTitle ? `${dlTitle} — काव्य चौपाल` : `${cfg.defTitle} — काव्य चौपाल`;
  const pageDesc = liveExcerpt
    || (dlSub ? `${cfg.badge} • ${dlSub} — काव्य चौपाल ऐप पर सीधे पढ़ें, सुनें व जुड़ें।` : `${cfg.badge} — हिंदी साहित्य, छंद-मात्रा गणक, स्वर-सभा व काव्य मंच का आधिकारिक ऐप।`);

  const qParams = new URLSearchParams();
  qParams.set("type", dlType);
  if (dlId) qParams.set("id", dlId);
  if (dlMode) qParams.set("m", dlMode);
  if (dlTitle) qParams.set("t", dlTitle.slice(0, 90));
  if (dlSub) qParams.set("sub", dlSub.slice(0, 60));

  const canonicalOpenUrl = `${u.origin}/open?${qParams.toString()}`;
  const fallbackParams = new URLSearchParams(qParams.toString());
  fallbackParams.set("fallback", "1");
  const fallbackPageUrl = `${u.origin}/open?${fallbackParams.toString()}`;

  const customSchemeUrl = `kavyachaupal://open?${qParams.toString()}`;
  const androidIntentUrl = `intent://open?${qParams.toString()}#Intent;scheme=kavyachaupal;package=${KC_PKG};S.browser_fallback_url=${encodeURIComponent(fallbackPageUrl)};end`;

  const playStoreUrl = String((env && env.PLAY_STORE_URL) || KC_PLAY_URL_DEFAULT).trim();
  const isPlayLive = Boolean(env && (String(env.PLAY_STORE_LIVE || "") === "1" || (env.PLAY_STORE_URL && String(env.PLAY_STORE_URL).trim().length > 10)));
  const primaryInstallUrl = isPlayLive ? playStoreUrl : KC_APK_URL;
  const primaryInstallLabel = isPlayLive ? "▶️ Google Play Store से इंस्टॉल करें" : "⬇️ काव्य चौपाल Android ऐप इंस्टॉल करें";
  const secondaryInstallHtml = isPlayLive
    ? `<a class="btn-sec" href="${kcEscHtml(KC_APK_URL)}">📦 आधिकारिक APK डाउनलोड (वैकल्पिक)</a>`
    : `<a class="btn-sec" href="${kcEscHtml(playStoreUrl)}" target="_blank" rel="noopener">▶️ Google Play Store पेज</a>`;

  const ogImageUrl = `${u.origin}/app-icon.png`;

  const html = `<!DOCTYPE html>
<html lang="hi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#5B1118" />
  <title>${kcEscHtml(pageTitle)}</title>
  <meta name="description" content="${kcEscHtml(pageDesc)}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="काव्य चौपाल" />
  <meta property="og:title" content="${kcEscHtml(pageTitle)}" />
  <meta property="og:description" content="${kcEscHtml(pageDesc)}" />
  <meta property="og:image" content="${kcEscHtml(ogImageUrl)}" />
  <meta property="og:url" content="${kcEscHtml(canonicalOpenUrl)}" />
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content="${kcEscHtml(pageTitle)}" />
  <meta name="twitter:description" content="${kcEscHtml(pageDesc)}" />
  <meta name="twitter:image" content="${kcEscHtml(ogImageUrl)}" />
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:system-ui,-apple-system,"Noto Sans Devanagari",sans-serif;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:18px;background:radial-gradient(circle at 50% 10%,rgba(247,220,139,.25),transparent 52%),linear-gradient(155deg,#5B1118 0%,#2B070D 56%,#120408 100%);color:#FFF9EC}
    .card{width:100%;max-width:440px;background:rgba(32,9,14,.92);border:2px solid #F3D47E;border-radius:26px;padding:24px 20px 20px;text-align:center;box-shadow:0 22px 54px rgba(0,0,0,.55)}
    .logo{width:84px;height:84px;border-radius:50%;border:2.5px solid #F7DC8B;object-fit:cover;margin:0 auto 12px;display:block;background:#4A0B12;box-shadow:0 8px 24px rgba(0,0,0,.4)}
    .badge{display:inline-block;padding:4px 13px;border-radius:999px;background:rgba(247,220,139,.16);border:1px solid rgba(247,220,139,.65);color:#FCE49C;font-size:12px;font-weight:800;margin-bottom:10px}
    h1{font-size:22px;line-height:1.35;color:#FFFDF7;margin-bottom:6px}
    .sub{font-size:13.5px;color:#F7DC8B;font-weight:700;margin-bottom:10px}
    .desc{font-size:13px;line-height:1.65;color:rgba(255,249,236,.86);background:rgba(255,255,255,.06);border:1px dashed rgba(247,220,139,.35);border-radius:14px;padding:10px 12px;margin-bottom:16px}
    .status{font-size:12px;color:#86EFAC;margin-bottom:12px;min-height:18px}
    .btn-open{display:block;width:100%;padding:13px 16px;border-radius:15px;border:none;background:linear-gradient(135deg,#F6DA86 0%,#C6922C 100%);color:#26070B;font-size:15px;font-weight:800;text-decoration:none;cursor:pointer;margin-bottom:10px;box-shadow:0 10px 24px rgba(198,146,44,.32)}
    .btn-install{display:block;width:100%;padding:13px 16px;border-radius:15px;border:1.5px solid #86EFAC;background:linear-gradient(135deg,#15803D 0%,#166534 100%);color:#FFFFFF;font-size:14.5px;font-weight:800;text-decoration:none;cursor:pointer;margin-bottom:10px}
    .btn-sec{display:block;width:100%;padding:10px 14px;border-radius:13px;border:1px solid rgba(247,220,139,.45);background:rgba(255,255,255,.08);color:#FCE49C;font-size:12.5px;font-weight:700;text-decoration:none;margin-bottom:8px}
    .hint{font-size:11.5px;color:rgba(255,249,236,.72);line-height:1.5;margin-top:8px}
    .foot{margin-top:16px;padding-top:12px;border-top:1px solid rgba(247,220,139,.25);display:flex;justify-content:center;gap:12px;flex-wrap:wrap;font-size:11.5px}
    .foot a{color:#F7DC8B;text-decoration:none}
  </style>
</head>
<body>
  <main class="card">
    <img class="logo" src="${kcEscHtml(ogImageUrl)}" alt="काव्य चौपाल लोगो" />
    <div class="badge">${kcEscHtml(cfg.badge)}</div>
    <h1>${kcEscHtml(dlTitle || cfg.defTitle)}</h1>
    ${dlSub ? `<div class="sub">✒️ ${kcEscHtml(dlSub)}</div>` : ""}
    <div class="desc">${kcEscHtml(pageDesc)}</div>
    <div class="status" id="kc-dl-status">${isFallback ? "यदि ऐप इंस्टॉल नहीं है, तो नीचे से 1 क्लिक में इंस्टॉल करें।" : "काव्य चौपाल ऐप में सीधे खोला जा रहा है…"}</div>
    <a class="btn-open" id="kc-btn-open" href="${kcEscHtml(androidIntentUrl)}">${kcEscHtml(cfg.cta)}</a>
    <a class="btn-install" id="kc-btn-install" href="${kcEscHtml(primaryInstallUrl)}">${kcEscHtml(primaryInstallLabel)}</a>
    ${secondaryInstallHtml}
    <div class="hint">जिनके फ़ोन में <strong>काव्य चौपाल</strong> इंस्टॉल है, यह लिंक सीधे ऐप खोलकर इसी सामग्री पर ले जाता है।</div>
    <footer class="foot">
      <a href="${kcEscHtml(u.origin)}/privacy">गोपनीयता नीति</a>
      <a href="${kcEscHtml(u.origin)}/terms">सेवा की शर्तें</a>
      <a href="${kcEscHtml(u.origin)}/delete-account">खाता हटाएँ</a>
      <a href="${kcEscHtml(u.origin)}/child-safety">बाल सुरक्षा</a>
    </footer>
  </main>
  <script>
    (function(){
      var isAndroid = /Android/i.test(navigator.userAgent || "");
      var isFallback = ${isFallback ? "true" : "false"};
      var intentUrl = ${JSON.stringify(androidIntentUrl)};
      var schemeUrl = ${JSON.stringify(customSchemeUrl)};
      var openBtn = document.getElementById("kc-btn-open");
      var stEl = document.getElementById("kc-dl-status");
      if (!isAndroid && openBtn) openBtn.href = schemeUrl;
      if (isAndroid && !isFallback) {
        setTimeout(function(){
          try { window.location.replace(intentUrl); } catch(e) { window.location.href = schemeUrl; }
        }, 120);
        setTimeout(function(){
          if (stEl) stEl.textContent = "ऐप नहीं खुला? नीचे से सीधे काव्य चौपाल इंस्टॉल करें या 'ऐप में खोलें' दबाएँ।";
        }, 2200);
      }
    })();
  </script>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=60",
      "X-Robots-Tag": "index, follow"
    }
  });
}

function handleLegalPage(req, env, kind) {
  const u = new URL(req.url);
  const supportEmail = String((env && env.SUPPORT_EMAIL) || "ashmitdwivedi01@gmail.com").trim();
  const titleMap = {
    privacy: "गोपनीयता नीति (Privacy Policy) — काव्य चौपाल",
    terms: "सेवा की शर्तें एवं सामुदायिक दिशानिर्देश — काव्य चौपाल",
    delete: "खाता एवं डेटा स्थायी रूप से हटाने की प्रक्रिया — काव्य चौपाल",
    child_safety: "बाल सुरक्षा मानक (Child Safety & CSAE Policy) — काव्य चौपाल"
  };
  let bodyHtml = "";
  if (kind === "privacy") {
    bodyHtml = `
      <h1>📜 गोपनीयता नीति (Privacy Policy)</h1>
      <p class="meta">अंतिम अद्यतन: दिसम्बर 2026 • पैकेज: <code>com.kavyachaupal.app</code> • मंच: काव्य चौपाल (लखनऊ, उत्तर प्रदेश, भारत)</p>
      <h2>1. हम कौन-सी जानकारी एकत्र करते हैं</h2>
      <ul>
        <li><strong>खाता जानकारी:</strong> जब आप Google साइन-इन या ईमेल से लॉगिन करते हैं, तो आपका नाम, ईमेल पता और प्रोफ़ाइल फ़ोटो केवल आपके कवि/सदस्य परिचय और रचना प्रकाशन हेतु सहेजी जाती है।</li>
        <li><strong>सदस्य-प्रदत्त सामग्री (UGC):</strong> आपके द्वारा प्रकाशित कविताएँ, टिप्पणियाँ, स्वर-सभा संवाद, चैट संदेश और स्टूडियो वीडियो।</li>
        <li><strong>सूचना टोकन (FCM Token):</strong> केवल नई कविता, टिप्पणी, स्वर-सभा या इनकमिंग कॉल की सूचना देने के लिए सुरक्षित Firebase Cloud Messaging टोकन।</li>
      </ul>
      <h2>2. कैमरा, माइक्रोफ़ोन और स्टोरेज अनुमतियाँ</h2>
      <ul>
        <li><strong>कैमरा व माइक्रोफ़ोन:</strong> केवल तब उपयोग होता है जब आप स्वयं <em>चौपाल स्टूडियो</em>, <em>स्वर-सभा</em> या <em>ऑडियो/वीडियो कॉल</em> शुरू करते हैं। पृष्ठभूमि में कोई गुप्त रिकॉर्डिंग नहीं होती।</li>
        <li><strong>फ़ोटो / मीडिया सेव:</strong> केवल तब उपयोग होता है जब आप स्वयं भाव-कार्ड, वीडियो या ऑडियो को अपने फ़ोन की गैलरी में सेव या अपलोड करते हैं।</li>
      </ul>
      <h2>3. डेटा सुरक्षा व तृतीय-पक्ष साझाकरण</h2>
      <p>हम आपका व्यक्तिगत डेटा किसी भी विज्ञापनदाता या तृतीय-पक्ष को कभी नहीं बेचते। संपूर्ण संचार HTTPS (TLS एन्क्रिप्शन) के माध्यम से Google Firebase व Cloudflare के सुरक्षित सर्वर पर होता है।</p>
      <h2>4. बाल सुरक्षा (Child Safety)</h2>
      <p>काव्य चौपाल एक स्वच्छ, परिवार-अनुकूल हिंदी साहित्यिक मंच है। किसी भी प्रकार की आपत्तिजनक, अश्लील या बाल-शोषण सामग्री पर पूर्ण प्रतिबंध है।</p>
      <h2>5. खाता व डेटा हटाने का अधिकार</h2>
      <p>आप किसी भी समय ऐप के <strong>परिचय / मेरा कॉर्नर → 🗑️ मेरा खाता स्थायी रूप से हटाएँ</strong> विकल्प से या <a href="${kcEscHtml(u.origin)}/delete-account">ऑनलाइन खाता हटाने के पेज</a> से अपना खाता और व्यक्तिगत डेटा स्थायी रूप से हटा सकते हैं।</p>
      <h2>6. संपर्क सूत्र</h2>
      <p>किसी भी गोपनीयता प्रश्न या सहायता हेतु संपर्क करें: <strong>${kcEscHtml(supportEmail)}</strong> (प्रबंधक: राहुल द्विवेदी 'स्मित', काव्य चौपाल)।</p>`;
  } else if (kind === "terms") {
    bodyHtml = `
      <h1>⚖️ सेवा की शर्तें एवं सामुदायिक दिशानिर्देश</h1>
      <p class="meta">काव्य चौपाल साहित्य परिवार • Google Play सामुदायिक सुरक्षा मानक</p>
      <h2>1. मौलिक रचना एवं कॉपीराइट</h2>
      <p>सदस्य केवल अपनी स्वरचित रचनाएँ या उचित श्रेय के साथ सार्वजनिक साहित्यिक सामग्री ही साझा करें। किसी अन्य लेखक की रचना बिना अनुमति अपने नाम से प्रकाशित करना वर्जित है।</p>
      <h2>2. गरिमामय व्यवहार (Zero Tolerance Policy)</h2>
      <p>गाली-गलौज, अभद्र भाषा, उत्पीड़न, स्पैम, नफ़रत फैलाने वाली सामग्री या अनुचित चित्र/वीडियो पर सख्त प्रतिबंध है।</p>
      <h2>3. रिपोर्टिंग और मॉडरेशन (24 घंटे के भीतर कार्रवाई)</h2>
      <p>किसी भी कविता, टिप्पणी या सदस्य पर मौजूद <strong>🚩 रिपोर्ट करें</strong> या <strong>🚫 ब्लॉक करें</strong> विकल्प से आप अनुचित सामग्री की सूचना दे सकते हैं। एडमिन मंडल 24 घंटे के भीतर जांच कर आपत्तिजनक सामग्री हटाता है।</p>`;
  } else if (kind === "child_safety") {
    bodyHtml = `
      <h1>👶 बाल सुरक्षा मानक (Child Safety & CSAE Zero-Tolerance Policy)</h1>
      <p class="meta">Google Play Child Safety Standards • पैकेज: <code>com.kavyachaupal.app</code> • काव्य चौपाल</p>
      <h2>1. बाल शोषण एवं दुर्व्यवहार (CSAE / CSAM) के प्रति शून्य सहिष्णुता</h2>
      <p>काव्य चौपाल एक स्वच्छ, परिवार-अनुकूल हिंदी साहित्यिक मंच है। हमारे ऐप पर किसी भी प्रकार के बाल यौन शोषण, दुर्व्यवहार (CSAE), बाल अश्लील सामग्री (CSAM), ग्रूमिंग या नाबालिगों को नुकसान पहुँचाने वाली किसी भी सामग्री या व्यवहार पर <strong>पूर्ण एवं कठोर प्रतिबंध (Zero Tolerance)</strong> है।</p>
      <h2>2. इन-ऐप रिपोर्टिंग एवं त्वरित कार्रवाई</h2>
      <ul>
        <li>हर कविता, टिप्पणी, वीडियो, कवि प्रोफ़ाइल और स्वर-सभा में <strong>🚩 रिपोर्ट करें</strong> और <strong>🚫 ब्लॉक करें</strong> की तत्काल सुविधा उपलब्ध है।</li>
        <li>किसी भी बाल सुरक्षा उल्लंघन की सूचना मिलते ही सामग्री को तुरंत हटाया जाता है, दोषी खाते को स्थायी रूप से प्रतिबंधित किया जाता है, तथा कानून के अनुसार भारतीय साइबर अपराध पोर्टल (cybercrime.gov.in) व NCMEC को सूचित किया जाता है।</li>
      </ul>
      <h2>3. बाल सुरक्षा संपर्क अधिकारी (Designated Point of Contact)</h2>
      <p>बाल सुरक्षा से संबंधित किसी भी त्वरित शिकायत या कानूनी पत्राचार हेतु सीधे संपर्क करें: <strong>${kcEscHtml(supportEmail)}</strong> (प्रबंधक: राहुल द्विवेदी 'स्मित', काव्य चौपाल, लखनऊ, उत्तर प्रदेश, भारत)।</p>`;
  } else {
    bodyHtml = `
      <h1>🗑️ खाता एवं डेटा स्थायी रूप से हटाएँ</h1>
      <p class="meta">Google Play डेटा सुरक्षा मानक • पैकेज: <code>com.kavyachaupal.app</code></p>
      <h2>विधि 1 — ऐप के भीतर से तुरंत हटाएँ (1 क्लिक)</h2>
      <ol>
        <li>अपने फ़ोन में <strong>काव्य चौपाल</strong> ऐप खोलें और अपने खाते से लॉगिन रहें।</li>
        <li><strong>परिचय (About)</strong> टैब या ऊपर दाएँ <strong>मेन्यू (☰)</strong> में जाएँ।</li>
        <li><strong>🔒 गोपनीयता एवं खाता नियंत्रण</strong> अनुभाग में <strong>🗑️ मेरा खाता स्थायी रूप से हटाएँ</strong> बटन दबाएँ और पुष्टि करें।</li>
      </ol>
      <h2>विधि 2 — ईमेल द्वारा अनुरोध (यदि ऐप अनइंस्टॉल कर दिया है)</h2>
      <p>अपने पंजीकृत ईमेल से <strong>${kcEscHtml(supportEmail)}</strong> पर विषय <code>Delete Kavya Chaupal Account</code> लिखकर भेजें। 7 कार्यदिवसों के भीतर आपका खाता व व्यक्तिगत डेटा स्थायी रूप से हटा दिया जाएगा।</p>
      <h2>क्या डेटा हटाया जाता है?</h2>
      <ul>
        <li>आपका सदस्य लॉगिन प्रोफ़ाइल, ईमेल, प्रोफ़ाइल फ़ोटो, पुश नोटिफ़िकेशन (FCM) टोकन, ऑनलाइन उपस्थिति और व्यक्तिगत संदेश स्थायी रूप से हटा दिए जाते हैं।</li>
      </ul>`;
  }
  const pageHtml = `<!DOCTYPE html><html lang="hi"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width,initial-scale=1.0" /><title>${kcEscHtml(titleMap[kind] || "काव्य चौपाल")}</title><style>*{box-sizing:border-box}body{font-family:system-ui,-apple-system,"Noto Sans Devanagari",sans-serif;background:#FCF6E8;color:#26160D;margin:0;padding:18px;line-height:1.75}.wrap{max-width:740px;margin:0 auto;background:#FFFDF7;border:1.5px solid #CC840C;border-radius:20px;padding:24px 20px;box-shadow:0 12px 32px rgba(90,17,24,.1)}h1{color:#7B1620;font-size:23px;margin:0 0 6px}h2{color:#8C4A08;font-size:17px;margin:18px 0 6px}.meta{font-size:12.5px;color:#6B5342;margin-bottom:14px;padding-bottom:10px;border-bottom:1px dashed rgba(204,132,12,.4)}ul,ol{padding-left:20px}a{color:#7B1620;font-weight:700}.nav{margin-top:22px;padding-top:14px;border-top:1px solid rgba(204,132,12,.3);display:flex;gap:14px;flex-wrap:wrap;font-size:13px}</style></head><body><main class="wrap">${bodyHtml}<div class="nav"><a href="${kcEscHtml(u.origin)}/open">🪔 काव्य चौपाल ऐप खोलें</a><a href="${kcEscHtml(u.origin)}/privacy">गोपनीयता नीति</a><a href="${kcEscHtml(u.origin)}/terms">सेवा की शर्तें</a><a href="${kcEscHtml(u.origin)}/delete-account">खाता हटाएँ</a><a href="${kcEscHtml(u.origin)}/child-safety">बाल सुरक्षा (CSAE)</a></div></main></body></html>`;
  return new Response(pageHtml, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}

export default{
  async fetch(req,env,ctx){
    if(req.method==="OPTIONS")return new Response(null,{status:204,headers:CORS});
    const path=new URL(req.url).pathname.replace(/\/+$/,"")||"/";
    try{
      if((req.method==="GET"||req.method==="HEAD")&&path==="/.well-known/assetlinks.json")return handleAssetLinks(env);
      if((req.method==="GET"||req.method==="HEAD")&&path==="/app-icon.png")return await handleAppIcon(req,ctx);
      if((req.method==="GET"||req.method==="HEAD")&&path==="/privacy")return handleLegalPage(req,env,"privacy");
      if((req.method==="GET"||req.method==="HEAD")&&path==="/terms")return handleLegalPage(req,env,"terms");
      if((req.method==="GET"||req.method==="HEAD")&&path==="/delete-account")return handleLegalPage(req,env,"delete");
      if((req.method==="GET"||req.method==="HEAD")&&path==="/child-safety")return handleLegalPage(req,env,"child_safety");
      if((req.method==="GET"||req.method==="HEAD")&&(path==="/open"||path==="/install"||path==="/download"||path.startsWith("/p/")||path.startsWith("/s/")||path.startsWith("/poet/")||path.startsWith("/v/")||path.startsWith("/b/")||path.startsWith("/e/")))return await handleSmartDeepLinkPage(req,env,path);
      if(req.method==="POST"&&path==="/media/upload")return await uploadR2(req,env);
      if((req.method==="GET"||req.method==="HEAD")&&path.startsWith("/media/"))return await serveR2(req,env,path.slice(7));
      if((req.method==="GET"||req.method==="HEAD")&&path==="/apk-manifest")return await handleApkManifest(req,ctx);
      if((req.method==="GET"||req.method==="HEAD")&&path==="/ota-bundle")return await handleOtaBundle(req,ctx);
      if(req.method==="GET"&&path==="/dict/lookup")return await lookupDict(req,env,ctx);
      if(req.method==="GET"&&path==="/resolve-fb")return await resolveFb(req);
      if(req.method==="GET"&&(path==="/catalog/core"||path==="/catalog/extra"))return await handleCatalog(path==="/catalog/core"?"core":"extra",req,env,ctx);
      if(req.method==="POST"&&path==="/catalog/purge")return await handlePurge(req);
      if(req.method==="POST"&&path==="/admin/cleanup-guests")return await cleanupGuests(env);
      if(req.method==="GET"){
        let configured=false,projectId="",errMsg="";try{const sa=getSA(env);configured=true;projectId=sa.project_id;}catch(e){errMsg=e.message;}
        return jr({ok:true,service:"kavya-chaupal-free-push-v1-0-0",edgeCatalog:true,r2MediaVault:Boolean(env&&env.KC_MEDIA_BUCKET),configured,projectId,error:errMsg||undefined});
      }
      if(req.method!=="POST")return jr({ok:false,error:"Method not allowed"},405);
      let b=null;try{b=await req.json();}catch(e){return jr({ok:false,error:"invalid_json"},400);}if(!b||typeof b!=="object")return jr({ok:false,error:"invalid_json"},400);const sa=getSA(env),tk=await getTok(sa),p=sa.project_id;
      let type=String(b.type||b.kind||"info").trim();if(type==="call"||b.kind==="incoming_call")type="incoming_call";
      const isCallCtrl=type==="call_ended"||type==="call_cancelled"||type==="call_answered";const android={priority:"HIGH",ttl:type==="incoming_call"?"45s":isCallCtrl?"20s":"86400s"};
      const data={type,roomId:String(b.roomId||""),callerName:String(b.callerName||""),callerEmail:ne(b.callerEmail),callType:String(b.callType||"audio"),title:String(b.title||""),body:String(b.body||"").slice(0,220),targetId:String(b.targetId||b.notifId||""),excludeEmail:ne(b.excludeEmail),ts:String(Date.now())};
      if(b.broadcastAll===true&&type!=="incoming_call"&&!isCallCtrl){
        const r=await sendFcm(p,tk,{topic:"kc_all_users",android,data});
        return jr({ok:r.ok,mode:"topic",topic:"kc_all_users",sent:r.ok?1:0,result:r.data});
      }
      const dTks=Array.isArray(b.tokens)?b.tokens.filter(t=>typeof t==="string"&&t.trim().length>15):[];
      const ems=Array.isArray(b.targetEmails)?b.targetEmails:Array.isArray(b.targets)?b.targets:b.targetEmail?[b.targetEmail]:[];
      const ce=[...new Set(ems.map(ne).filter(Boolean))],fe=[],entries=await getFairTokens(p,tk,ce,dTks,fe);
      if(!entries.length)return jr({ok:true,mode:"targeted",targetEmails:ce,deliveredEmails:[],missingEmails:ce,matchedTokens:0,sent:0,failed:0,firestoreErrors:fe.length?fe:undefined,note:"No registered device tokens found"});
      const delSet=new Set(),errs=[];
      const res=await Promise.all(entries.map(async e=>{
        const r=await sendFcm(p,tk,{token:e.token,android,data});
        if(r.ok){if(e.email)delSet.add(e.email);}else{
          const es=JSON.stringify(r.data||"");errs.push({status:r.status,email:e.email||"",source:e.source,msg:es.slice(0,140)});
          if(r.status===404||es.includes("UNREGISTERED")||es.includes("NotRegistered")||es.includes("NOT_FOUND")){
            const cl=[];
            if(e.docName)cl.push(fTo(`https://firestore.googleapis.com/v1/${e.docName}`,{method:"DELETE",headers:{Authorization:`Bearer ${tk}`}},6000).catch(()=>{}));
            if(e.socialDocName)cl.push(fTo(`https://firestore.googleapis.com/v1/${e.socialDocName}?updateMask.fieldPaths=fcmToken`,{method:"PATCH",headers:{Authorization:`Bearer ${tk}`,"Content-Type":"application/json"},body:JSON.stringify({fields:{fcmToken:{stringValue:""}}})},6000).catch(()=>{}));
            if(cl.length)await Promise.all(cl);
          }
        }
        return r.ok;
      }));
      const sent=res.filter(Boolean).length;
      return jr({ok:true,mode:"targeted",targetEmails:ce,deliveredEmails:ce.filter(x=>delSet.has(x)),missingEmails:ce.filter(x=>!delSet.has(x)),matchedTokens:entries.length,sent,failed:entries.length-sent,firestoreErrors:fe.length?fe:undefined,errors:errs.length?errs.slice(0,5):undefined});
    }catch(err){return jr({ok:false,error:String((err&&err.message)||err)},500);}
  }
};
