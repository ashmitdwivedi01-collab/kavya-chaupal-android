// KC_BUILD_2026_12_10_V1_0_0_PLAYSTORE_READY
let _tk="",_tkExp=0,_tkInf=null;async function fTo(u,o={},ms=4500){const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),ms);try{return await fetch(u,Object.assign({},o,{signal:ac.signal}));}finally{clearTimeout(tm);}}
// [v140 INSTANT GLOBAL PROPAGATION]: 15s PoP RAM + 20s PoP Edge reads from global KV (4-hr Firestore shield stays intact -> 0 extra Firestore reads!)
const _mc={core:{b:"",t:0},extra:{b:"",t:0}},_inf={core:null,extra:null},MEM_TTL=15e3,EDGE_TTL=20;
const CORS={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET, HEAD, POST, PUT, OPTIONS","Access-Control-Allow-Headers":"Content-Type, Authorization, X-KC-App, X-KC-Host-Secret, If-None-Match","Access-Control-Expose-Headers":"ETag, X-KC-Cache","Content-Type":"application/json; charset=utf-8"};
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
async function listDocs(p,t,dp,mp=2,el=null,ps=300,meta=null){
  const all=[];let pt="",pages=0,failed=false,hit429=false;
  for(let i=0;i<mp;i++){
    const url=`${fsBase(p)}${dp}?pageSize=${ps}${pt?"&pageToken="+encodeURIComponent(pt):""}`;
    let r=await fTo(url,{headers:{Authorization:`Bearer ${t}`}},14000).catch(()=>null);
    // Single quick retry on transient network/5xx timeout (never retry 429 quota limit!)
    if(!r||(r.status>=500&&r.status<600)){
      await new Promise(res=>setTimeout(res,350));
      r=await fTo(url,{headers:{Authorization:`Bearer ${t}`}},14000).catch(()=>null);
    }
    if(!r||!r.ok){
      const st=r?r.status:0;
      if(st===429)hit429=true;
      if(Array.isArray(el))el.push(`${dp} HTTP ${st||"TIMEOUT"}`);
      failed=true;break;
    }
    pages++;
    const d=await r.json().catch(()=>({}));if(Array.isArray(d.documents))all.push(...d.documents);
    pt=d.nextPageToken||"";if(!pt)break;
  }
  if(meta&&typeof meta==="object"){meta.pages=pages;meta.truncated=Boolean(pt||failed);meta.hit429=hit429;meta.count=all.length;}
  return all;
}
const listPlain=async(p,t,dp,mp=2,ps=300,el=null,meta=null)=>(await listDocs(p,t,dp,mp,el,ps,meta)).map(toObj).filter(Boolean);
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
  const ck=new Request(cu.toString(),{method:"GET"}),staleUrl=new URL(req.url);staleUrl.pathname=`/catalog/${part}_backup`;staleUrl.search="";
  const staleCk=new Request(staleUrl.toString(),{method:"GET"}),now=Date.now();
  const cc=fresh?"no-store, max-age=0":`public, max-age=10, s-maxage=20, stale-while-revalidate=20`;
  const reqEtag=(!fresh&&req&&req.headers)?String(req.headers.get("If-None-Match")||"").trim():"";
  // [v141 ZERO-BANDWIDTH 304 ETAG]: Unchanged catalog fetches return 304 (0 bytes mobile data & 0 JSON parse!)
  const kcCatalogEtag=(b)=>{
    // [v145 FULL-PAYLOAD FNV-1a ETAG]: Hashes every character (<0.4ms in V8) so even a 1-char same-length spelling fix NEVER hits stale 304!
    const s=String(b||"");
    let h=2166136261;
    for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}
    return `W/"kc-${part}-${s.length}-${(h>>>0).toString(36)}"`;
  };
  const mk=(b,x)=>{
    const et=kcCatalogEtag(b);
    if(reqEtag&&reqEtag===et)return new Response(null,{status:304,headers:Object.assign({},CORS,{"Cache-Control":cc,"ETag":et,"X-KC-Cache":x+"-304"})});
    return new Response(b,{status:200,headers:Object.assign({},CORS,{"Cache-Control":cc,"ETag":et,"X-KC-Cache":x})});
  };
  if(!fresh&&_mc[part].b&&(now-_mc[part].t)<MEM_TTL)return mk(_mc[part].b,"HIT-MEM");
  // [v160 GLOBAL FRESH-REFRESH SHIELD]: Coalesce manual ?fresh=1 bursts across ALL Cloudflare POPs (30s RAM + 5-min KV cooldown so anonymous ?fresh=1 can NEVER drain Firestore quota!)
  // [v194 FRESH-CATALOG RATE LIMIT]: Cap ?fresh=1 per IP at 3 / 10min to prevent rebuild storms!
  if(fresh&&!kcCheckRateLimit("cat_fresh",req,3,600000))return jr({ok:false,error:"fresh_rate_limited"},429,{"Cache-Control":"no-store"});
  if(fresh&&_mc[part].b&&(now-_mc[part].t)<30000)return mk(_mc[part].b,"HIT-FRESH-COOLDOWN");
  if(fresh&&env&&env.KC_BHAV_KV){
    try{
      // [v181 AUTO-THUMB-RECOVER]: Schema-tagged catalog_meta triggers 1 clean Firestore rebuild after v181 deploy so ALL 195 saved thumbCovers appear immediately!
      const KC_CAT_META_VER="v181:";
      const parseMetaTs=(raw)=>(typeof raw==="string"&&raw.startsWith(KC_CAT_META_VER))?Number(raw.slice(KC_CAT_META_VER.length)):0;
      const mFreshRaw=await env.KC_BHAV_KV.get(`catalog_meta_${part}`);
      const mFreshTs=parseMetaTs(mFreshRaw);
      if(mFreshTs>0&&(now-mFreshTs)<300000){
        const kvFr=await env.KC_BHAV_KV.get(`catalog_backup_${part}`);
        if(kvFr&&kvFr.length>40){_mc[part]={b:kvFr,t:now};return mk(kvFr,"HIT-FRESH-COOLDOWN");}
      }
    }catch(eFrKv){}
  }
  let ec=null;try{ec=caches.default;}catch(e){}
  if(!fresh&&ec){const h=await ec.match(ck);if(h){const txt=await h.text();_mc[part]={b:txt,t:now};return mk(txt,"HIT-EDGE");}}
  // GLOBAL KV-FIRST SHIELD (4-hour TTL across ALL Cloudflare PoPs -> cuts 90%+ daily Firestore reads!)
  if(!fresh&&env&&env.KC_BHAV_KV){
    try{
      const metaRaw=await env.KC_BHAV_KV.get(`catalog_meta_${part}`);
      const metaTs=(typeof metaRaw==="string"&&metaRaw.startsWith("v181:"))?Number(metaRaw.slice(5)):0;
      if(metaTs>0&&(now-metaTs)<14400000){
        const kvFull=await env.KC_BHAV_KV.get(`catalog_backup_${part}`);
        if(kvFull&&kvFull.length>40){
          _mc[part]={b:kvFull,t:now};
          if(ec&&ctx&&typeof ctx.waitUntil==="function"){ctx.waitUntil(ec.put(ck,new Response(kvFull,{status:200,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":`public, max-age=10, s-maxage=${EDGE_TTL}`}})).catch(()=>{}));}
          return mk(kvFull,"HIT-KV-GLOBAL");
        }
      }
    }catch(eKvCat){}
  }
  if(_inf[part]){const sb=await _inf[part];if(sb)return mk(sb,"HIT-COALESCED");}
  const readBestBackup=async()=>{
    let best=null,bestCnt=-1,bestTag="";
    const consider=(txt,tag)=>{
      if(!txt||txt.length<40)return;
      try{
        const j=JSON.parse(txt);
        const cnt=part==="core"?(Array.isArray(j.poems)?j.poems.length:0):((Array.isArray(j.videos)?j.videos.length:0)+(Array.isArray(j.comments)?j.comments.length:0));
        if(cnt>bestCnt){best=txt;bestCnt=cnt;bestTag=tag;}
      }catch(e){}
    };
    // [v294 KV-FIRST ZERO-RESURRECTION BACKUP]: Prefer atomically-pruned KV backup over 24h STALE-EDGE so deleted poems NEVER resurrect!
    if(env&&env.KC_BHAV_KV){const kvB=await env.KC_BHAV_KV.get(`catalog_backup_${part}`).catch(()=>null);if(kvB&&kvB.length>40){consider(kvB,"STALE-KV");if(best)return{txt:best,cnt:bestCnt,tag:bestTag};}}
    consider(_mc[part].b,"STALE-MEM");
    if(ec){const sh=await ec.match(staleCk).catch(()=>null);if(sh)consider(await sh.text().catch(()=>""),"STALE-EDGE");}
    return best?{txt:best,cnt:bestCnt,tag:bestTag}:null;
  };
  const serveStaleOn429=async(fe)=>{
    const bk=await readBestBackup();
    if(bk){_mc[part]={b:bk.txt,t:now};return mk(bk.txt,bk.tag+"-ON-429");}
    return jr({ok:false,error:"firestore_quota_exceeded_429",details:fe.slice(0,4)},503);
  };
  let resF=null;_inf[part]=new Promise(r=>{resF=r;});
  const fin=v=>{if(resF){try{resF(v);}catch(e){}resF=null;}_inf[part]=null;};
  try{
    const sa=getSA(env),tk=await getTok(sa),p=sa.project_id,fe=[];let pay=null;
    let isTruncated=false;
    if(part==="core"){
      const poemsMeta={},poetsMeta={};
      // Prioritize poems, poets & admins FIRST so they NEVER get starved by Cloudflare's 50-subrequest limit!
      const[settings,poems,poets,admins]=await Promise.all([
        getDoc(p,tk,"kavya_chaupal_data/settings").catch(()=>null),
        listPlain(p,tk,"kavya_chaupal_data/poems/items",24,300,fe,poemsMeta).catch(()=>[]),
        listPlain(p,tk,"kavya_chaupal_data/poets/items",12,300,fe,poetsMeta).catch(()=>[]),
        listPlain(p,tk,"kavya_chaupal_data/admins/items",3,150,fe).catch(()=>[])
      ]);
      const[analyticsStats,analyticsDaily,customRiddles,customSahityakars]=await Promise.all([
        getDoc(p,tk,"kavya_chaupal_data/analytics_stats").catch(()=>null),
        listPlain(p,tk,"kavya_chaupal_data/analytics_daily/days",1,60,fe).catch(()=>[]),
        listPlain(p,tk,"kavya_chaupal_data/custom_riddles/items",1,60,fe).catch(()=>[]),
        listPlain(p,tk,"kavya_chaupal_data/custom_sahityakars/items",1,60,fe).catch(()=>[])
      ]);
      isTruncated=Boolean(poemsMeta.truncated||poetsMeta.truncated);
      // [ZERO-POEM-LOSS SHIELD] If Firestore hit 429 or truncated mid-way, NEVER serve a smaller partial catalog when a fuller backup exists!
      if(isTruncated||(!poems.length&&fe.length)){
        const bk=await readBestBackup();
        if(bk&&bk.cnt>=poems.length&&bk.cnt>0){
          _mc[part]={b:bk.txt,t:now};
          fin(bk.txt);
          return mk(bk.txt,bk.tag+"-ON-PARTIAL");
        }
        if(!poems.length&&!poets.length)return await serveStaleOn429(fe);
      }
      // Normalize permanent cover URLs & strip redundant SVG/duplicate base64 bloat so JSON stays light & fast!
      const hasPerm=(u)=>typeof u==="string"&&/^https?:\/\//i.test(u.trim())&&!u.includes("pollinations.ai")&&!u.includes("images.unsplash.com")&&!u.includes("upload.wikimedia.org");
      for(const pm of poems){
        if(!pm)continue;
        const curU=hasPerm(pm.customCover)?pm.customCover.trim():(hasPerm(pm.aiBhavImage)?pm.aiBhavImage.trim():(hasPerm(pm.bhavImage)?pm.bhavImage.trim():""));
        if(curU){
          if(!pm.aiBhavImage)pm.aiBhavImage=curU;
          if(!pm.bhavImage||String(pm.bhavImage).indexOf("data:image/")===0)pm.bhavImage=curU;
          if(typeof pm.customCover==="string"&&pm.customCover.indexOf("data:image/")===0)pm.customCover=curU;
        }else{
          if(typeof pm.bhavImage==="string"&&pm.bhavImage.indexOf("data:image/svg")===0)pm.bhavImage="";
          if(typeof pm.customCover==="string"&&pm.customCover.indexOf("data:image/")===0&&pm.bhavImage===pm.customCover)pm.bhavImage="";
        }
      }
      // [v160/v161 ZERO-SECRET-LEAK] + [v165 ZERO-PII-PIN-LEAK]: Strip server API keys + adminPin from settings AND private mobile numbers from public poets/admins!
      let safeSettings=settings?Object.assign({},settings):null;
      if(safeSettings){for(const sk of ["geminiApiKey","groqApiKey","hfApiTokens","hordeApiKey","sfuApiKey","adminPin"])delete safeSettings[sk];}
      const stripPrivMob=(arr)=>Array.isArray(arr)?arr.map(x=>{if(!x||typeof x!=="object"||!x.mobile)return x;const c=Object.assign({},x);delete c.mobile;return c;}):[];
      const safePoets=stripPrivMob(poets),safeAdmins=stripPrivMob(admins);
      pay={ok:true,part:"core",cachedAt:now,poemsCount:poems.length,poetsCount:safePoets.length,poemsComplete:!poemsMeta.truncated,poetsComplete:!poetsMeta.truncated,settings:safeSettings,poems,poets:safePoets,admins:safeAdmins,analyticsStats:analyticsStats||null,analyticsDaily,customRiddles,customSahityakars};
    }else{
      const[events,videos,ebooks,competition,comments,follows,socialUsers,customChhands,studioMusic,aroozLexicon,shabdakosh]=await Promise.all([
        listPlain(p,tk,"kavya_chaupal_data/events/items",2,120,fe).catch(()=>[]),
        listPlain(p,tk,"kavya_chaupal_data/videos/items",4,200,fe).catch(()=>[]),
        listPlain(p,tk,"kavya_chaupal_data/ebooks/items",4,200,fe).catch(()=>[]),
        getDoc(p,tk,"kavya_chaupal_data/competition").catch(()=>null),
        listPlain(p,tk,"kavya_chaupal_data/comments/items",6,300,fe).catch(()=>[]),
        listPlain(p,tk,"kavya_chaupal_data/follows/items",6,300,fe).catch(()=>[]),
        listPlain(p,tk,"kavya_chaupal_data/social_users/items",6,300,fe).catch(()=>[]),
        listPlain(p,tk,"kavya_chaupal_data/custom_chhands/items",3,150,fe).catch(()=>[]),
        listPlain(p,tk,"kavya_chaupal_data/studio_music/items",2,100,fe).catch(()=>[]),
        listPlain(p,tk,"kavya_chaupal_data/arooz_lexicon/items",4,300,fe).catch(()=>[]),
        listPlain(p,tk,"kavya_chaupal_data/shabdakosh/items",4,300,fe).catch(()=>[])
      ]);
      if(fe.length>=3&&!events.length&&!videos.length&&!socialUsers.length)return await serveStaleOn429(fe);
      // [v160 ZERO-FCM-TOKEN-LEAK]: Strip private device fcmToken from public /catalog/extra socialUsers!
      const safeSocialUsers=Array.isArray(socialUsers)?socialUsers.map(u=>{if(!u||typeof u!=="object")return u;if(!u.fcmToken)return u;const c=Object.assign({},u);delete c.fcmToken;return c;}):[];
      pay={ok:true,part:"extra",cachedAt:now,events,videos,ebooks,competition:competition||null,comments,follows,socialUsers:safeSocialUsers,customChhands,studioMusic,aroozLexicon,shabdakosh};
    }
    const bs=JSON.stringify(pay);
    const resp=mk(bs,isTruncated?"MISS-PARTIAL":"MISS-REFRESHED");
    if(!isTruncated){
      _mc[part]={b:bs,t:now};
      const cResp=new Response(bs,{status:200,headers:Object.assign({},CORS,{"Cache-Control":"public, max-age=10, s-maxage=20, stale-while-revalidate=20","X-KC-Cache":"EDGE-STORED"})});
      const bResp=new Response(bs,{status:200,headers:Object.assign({},CORS,{"Cache-Control":"public, max-age=86400, s-maxage=86400","X-KC-Cache":"EDGE-BACKUP"})});
      if(ec&&ctx&&typeof ctx.waitUntil==="function"){
        ctx.waitUntil(ec.put(ck,cResp).catch(()=>{}));
        ctx.waitUntil(ec.put(staleCk,bResp).catch(()=>{}));
      }
      if(env&&env.KC_BHAV_KV&&ctx&&typeof ctx.waitUntil==="function"&&bs.length<20000000){
        ctx.waitUntil((async()=>{
          try{
            if(part==="core"){
              const prevKv=await env.KC_BHAV_KV.get("catalog_backup_core").catch(()=>null);
              if(prevKv&&prevKv.length>40){
                const pj=JSON.parse(prevKv);
                const prevP=Array.isArray(pj.poems)?pj.poems.length:0;
                // Guard: never overwrite a full KV backup with a drastically shrunken list!
                if(prevP>20&&pay.poems.length<Math.floor(prevP*0.75))return;
              }
            }
            await env.KC_BHAV_KV.put(`catalog_backup_${part}`,bs);
            await env.KC_BHAV_KV.put(`catalog_meta_${part}`,"v181:"+String(Date.now()),{expirationTtl:14400});
          }catch(e){}
        })());
      }
    }
    fin(bs);return resp;
  }catch(e){fin("");return await serveStaleOn429([String((e&&e.message)||e)]);}finally{fin("");}
}

function kcJsToFsValue(v){
  if(v===null||v===undefined)return{nullValue:null};
  if(typeof v==="boolean")return{booleanValue:v};
  if(typeof v==="number"){
    if(!Number.isFinite(v))return{integerValue:"0"};
    if(Number.isInteger(v)&&Math.abs(v)<=9007199254740991)return{integerValue:String(v)};
    return{doubleValue:v};
  }
  if(typeof v==="string")return{stringValue:v};
  if(Array.isArray(v))return{arrayValue:{values:v.map(kcJsToFsValue)}};
  if(typeof v==="object"){
    const f={};
    for(const [k,val] of Object.entries(v)){
      if(val===undefined)continue;
      f[k]=kcJsToFsValue(val);
    }
    return{mapValue:{fields:f}};
  }
  return{stringValue:String(v)};
}

async function kcVerifyFirebaseIdTokenEmail(idToken, apiKey){
  if(!idToken||idToken.length<40||!apiKey)return"";
  try{
    const r=await fTo(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({idToken:String(idToken)})
    },6000);
    if(!r.ok)return"";
    const d=await r.json().catch(()=>null);
    const u=d&&Array.isArray(d.users)&&d.users[0];
    return u&&u.email?String(u.email).trim().toLowerCase():"";
  }catch(e){return"";}
}

const KC_ADMIN_SAVE_ALLOWED_SECS={poems:1,poets:1,videos:1,admins:1,events:1,ebooks:1,settings:1,competition:1,pending_poems:1,pending_poets:1,comments:1,messages:1,follows:1,swarsabha_rooms:1,studio_music:1,social_chats:1,custom_chhands:1,custom_riddles:1,custom_sahityakars:1,arooz_lexicon:1,shabdakosh:1};
const KC_CORE_CAT_SECS={settings:1,poems:1,poets:1,admins:1,custom_riddles:1,custom_sahityakars:1};
const KC_EXTRA_CAT_SECS={events:1,videos:1,ebooks:1,competition:1,comments:1,follows:1,social_users:1,custom_chhands:1,studio_music:1,arooz_lexicon:1,shabdakosh:1};
const kcCatalogPartForSection=s=>KC_CORE_CAT_SECS[s]?"core":(KC_EXTRA_CAT_SECS[s]?"extra":"");
const KC_MERGE_PATCH_SECS={settings:1,competition:1,poets:1,admins:1,social_users:1,poems:1,videos:1,events:1,ebooks:1};
const kcBuildMergeMaskQ=(sec,fObj)=>{if(!KC_MERGE_PATCH_SECS[sec])return"";const ks=Object.keys(fObj||{}).filter(k=>k&&!/[^a-zA-Z0-9_]/.test(k));return ks.length?("?"+ks.map(k=>"updateMask.fieldPaths="+encodeURIComponent(k)).join("&")):"";};

async function kcExtractVerifiedTokenEmail(req, env, bodyObj){
  const authHdr=(req&&req.headers&&req.headers.get("Authorization"))||"";
  const idTok=String((bodyObj&&bodyObj.idToken)||(authHdr.startsWith("Bearer ")?authHdr.slice(7):"")).trim();
  if(!idTok)return "";
  const fbApiKey=String((env&&env.FIREBASE_WEB_API_KEY)||"AIzaSyCnGLsegGezV0sgThrffn9lQnsrVTY6qQw").trim();
  return await kcVerifyFirebaseIdTokenEmail(idTok,fbApiKey).catch(()=>"");
}
// [v206 LOCKSCREEN CALL-DECLINE HMAC]: Compact HMAC-SHA256 signer/verifier for overnight Doze lockscreen declines!
async function kcSignDeclineHmac(secret, roomId, callerEmail, callTs){
  const kStr=String(secret||"").trim();
  if(!kStr||!roomId||!callerEmail||!callTs)return "";
  const enc=new TextEncoder();
  const key=await crypto.subtle.importKey("raw",enc.encode(kStr.slice(0,256)),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const sig=await crypto.subtle.sign("HMAC",key,enc.encode(`${String(roomId).trim()}|${ne(callerEmail)}|${String(callTs).trim()}`));
  return Array.from(new Uint8Array(sig).slice(0,16),x=>x.toString(16).padStart(2,"0")).join("");
}
function kcConstEq(a,b){
  const x=String(a||""),y=String(b||"");
  if(!x||x.length!==y.length)return false;
  let d=0;for(let i=0;i<x.length;i++)d|=x.charCodeAt(i)^y.charCodeAt(i);
  return d===0;
}
function kcGenHostSecret(){
  const a=new Uint8Array(24);crypto.getRandomValues(a);
  return Array.from(a,b=>b.toString(16).padStart(2,"0")).join("");
}
async function handleAdminSaveDoc(req,env,ctx){
  if(req.method!=="POST")return jr({ok:false,error:"POST required"},405);
  let b={};
  try{b=await req.json();}catch(e){return jr({ok:false,error:"invalid_json"},400);}
  const section=String(b.section||"").trim();
  const id=String(b.id||"").trim();
  const data=b.data;
  if(!KC_ADMIN_SAVE_ALLOWED_SECS[section]||!data||typeof data!=="object")return jr({ok:false,error:"invalid_section_or_data"},400);
  if(section!=="settings"&&section!=="competition"&&(!id||id.includes("/")))return jr({ok:false,error:"invalid_id"},400);

  const authHdr=req.headers.get("Authorization")||"";
  const idTok=String(b.idToken||(authHdr.startsWith("Bearer ")?authHdr.slice(7):"")).trim();
  const fbApiKey=String((env&&env.FIREBASE_WEB_API_KEY)||"AIzaSyCnGLsegGezV0sgThrffn9lQnsrVTY6qQw").trim();
  const verifiedEm=await kcVerifyFirebaseIdTokenEmail(idTok,fbApiKey);
  if(!verifiedEm||!(await kcVerifyAdminEmail(env,verifiedEm))){
    return jr({ok:false,error:"admin_auth_required"},403);
  }

  const sa=getSA(env),tk=await getTok(sa);
  const _secSetKeys={geminiApiKey:1,groqApiKey:1,hfApiTokens:1,hordeApiKey:1,sfuApiKey:1,adminPin:1};
  const fields={};
  for(const [k,v] of Object.entries(data)){
    if(v===undefined)continue;
    if(section==="settings"&&_secSetKeys[k]&&String(v||"").trim()==="")continue;
    if((section==="poets"||section==="admins")&&k==="mobile"&&String(v||"").trim()===""&&!data._mobileExplicitlyCleared)continue;
    if((section==="poets"||section==="admins")&&k==="photo"&&String(v||"").trim()===""&&!data._photoExplicitlyCleared)continue;
    fields[k]=kcJsToFsValue(v);
  }
  if(section==="settings"&&fields.adminPin)_adminPinCache={pin:"",t:0};
  const docPath=(section==="settings"||section==="competition")
    ?`kavya_chaupal_data/${section}`
    :`kavya_chaupal_data/${section}/items/${encodeURIComponent(id)}`;
  const maskQAdm=kcBuildMergeMaskQ(section,fields);
  const r=await fTo(`${fsBase(sa.project_id)}${docPath}${maskQAdm}`,{
    method:"PATCH",
    headers:{Authorization:`Bearer ${tk}`,"Content-Type":"application/json"},
    body:JSON.stringify({fields})
  },8000);
  if(!r.ok){
    const errTxt=await r.text().catch(()=>"");
    return jr({ok:false,error:"firestore_write_failed",status:r.status,detail:errTxt.slice(0,160)},502);
  }
  const part=kcCatalogPartForSection(section);
  if(part){
    const originBase=new URL(req.url).origin;
    _mc[part]={b:"",t:0};
    // [v298 LINEARIZABLE KV+EDGE SYNC]: Await KV upsert & Edge cache purge before returning 200 (zero stale read on immediate refresh!)
    try{const jobs=[];if(env&&env.KC_BHAV_KV){jobs.push((async()=>{const upOk=await kcUpsertDocInKvBackup(env,part,section,Object.assign({},data,{id}));if(!upOk)await env.KC_BHAV_KV.delete(`catalog_meta_${part}`).catch(()=>{});})());}const ec=caches.default;if(ec){jobs.push(ec.delete(new Request(`${originBase}/catalog/${part}`,{method:"GET"})).catch(()=>{}));jobs.push(ec.delete(new Request(`${originBase}/catalog/${part}_backup`,{method:"GET"})).catch(()=>{}));}if(jobs.length)await Promise.all(jobs);}catch(e){}
  }
  return jr({ok:true,section,id:id||section,verifiedBy:verifiedEm,via:"worker_admin_bridge"});
}


const KC_MEMBER_SAVE_ALLOWED_SECS={poems:1,poets:1,pending_poems:1,pending_poets:1,social_users:1,comments:1,messages:1,videos:1,follows:1,notifications:1};

async function handleAdminDeleteDoc(req,env,ctx){
  if(req.method!=="POST")return jr({ok:false,error:"POST required"},405);
  let b={};
  try{b=await req.json();}catch(e){return jr({ok:false,error:"invalid_json"},400);}
  const section=String(b.section||"").trim();
  const id=String(b.id||"").trim();
  if(!KC_ADMIN_SAVE_ALLOWED_SECS[section]||section==="settings"||section==="competition"||!id||id.includes("/")){
    return jr({ok:false,error:"invalid_section_or_id"},400);
  }
  const authHdr=req.headers.get("Authorization")||"";
  const idTok=String(b.idToken||(authHdr.startsWith("Bearer ")?authHdr.slice(7):"")).trim();
  const fbApiKey=String((env&&env.FIREBASE_WEB_API_KEY)||"AIzaSyCnGLsegGezV0sgThrffn9lQnsrVTY6qQw").trim();
  const verifiedEm=await kcVerifyFirebaseIdTokenEmail(idTok,fbApiKey);
  if(!verifiedEm||!(await kcVerifyAdminEmail(env,verifiedEm))){
    return jr({ok:false,error:"admin_auth_required"},403);
  }
  const sa=getSA(env),tk=await getTok(sa);
  const docPath=`kavya_chaupal_data/${section}/items/${encodeURIComponent(id)}`;
  const r=await fTo(`${fsBase(sa.project_id)}${docPath}`,{
    method:"DELETE",
    headers:{Authorization:`Bearer ${tk}`}
  },8000);
  if(!r.ok&&r.status!==404){
    const errTxt=await r.text().catch(()=>"");
    return jr({ok:false,error:"firestore_delete_failed",status:r.status,detail:errTxt.slice(0,160)},502);
  }
  const part=kcCatalogPartForSection(section);
  if(part){
    const originBase=new URL(req.url).origin;
    _mc[part]={b:"",t:0};
    try{const jobs=[];if(env&&env.KC_BHAV_KV){jobs.push((async()=>{const prOk=await kcPruneDeletedIdFromKvBackup(env,part,section,id);if(!prOk)await env.KC_BHAV_KV.delete(`catalog_meta_${part}`).catch(()=>{});})());}const ec=caches.default;if(ec){jobs.push(ec.delete(new Request(`${originBase}/catalog/${part}`,{method:"GET"})).catch(()=>{}));jobs.push(ec.delete(new Request(`${originBase}/catalog/${part}_backup`,{method:"GET"})).catch(()=>{}));}if(jobs.length)await Promise.all(jobs);}catch(e){}
  }
  return jr({ok:true,section,id,deleted:true,verifiedBy:verifiedEm,via:"worker_admin_delete"});
}

async function handleMemberSaveDoc(req,env,ctx){
  if(req.method!=="POST")return jr({ok:false,error:"POST required"},405);
  let b={};
  try{b=await req.json();}catch(e){return jr({ok:false,error:"invalid_json"},400);}
  const section=String(b.section||"").trim();
  const id=String(b.id||"").trim();
  const data=b.data;
  if(!KC_MEMBER_SAVE_ALLOWED_SECS[section]||!data||typeof data!=="object"||!id||id.includes("/"))return jr({ok:false,error:"invalid_request"},400);

  const authHdr=req.headers.get("Authorization")||"";
  const idTok=String(b.idToken||(authHdr.startsWith("Bearer ")?authHdr.slice(7):"")).trim();
  const fbApiKey=String((env&&env.FIREBASE_WEB_API_KEY)||"AIzaSyCnGLsegGezV0sgThrffn9lQnsrVTY6qQw").trim();
  const verifiedEm=await kcVerifyFirebaseIdTokenEmail(idTok,fbApiKey);
  if(!verifiedEm)return jr({ok:false,error:"auth_required"},403);

  if(section==="notifications"){
    const ntW=String(data.type||"").trim().toLowerCase();
    const allowedPersonalNotifs={comment:1,comment_reply:1,daad:1,like:1,follow:1,social_chat:1,social_group:1,reply:1,missed_call:1,message:1,ugc_report:1,swar_sabha_archive:1};
    const allowedMemberBcastNotifs={poem:1,poet_profile:1,swar_sabha:1,live_broadcast:1,video:1};
    const hasTgtW=Boolean(ne(data.targetEmail)||(Array.isArray(data.targetEmails)&&data.targetEmails.some(x=>ne(x))));
    if(!((allowedPersonalNotifs[ntW]&&hasTgtW)||allowedMemberBcastNotifs[ntW]))return jr({ok:false,error:"targeted_personal_notif_required"},403);
  }
  const claimedEm=ne(section==="social_users"?(data.email||data.ownerEmail):(section==="follows"?(data.followerEmail||data.ownerEmail):((section==="messages"||section==="notifications")?(data.senderEmail||data.ownerEmail||data.email):(data.ownerEmail||data.email||data.authorEmail))));
  const dataLinkedOk=Array.isArray(data.linkedEmails)&&data.linkedEmails.some(e=>ne(e)===verifiedEm);
  const sa=getSA(env),tk=await getTok(sa);
  // Helper: verify if verifiedEm is an admin-linked secondary email of targetPrimaryEm on the authoritative poets doc!
  const verifyPoetLinkedOwner=async(targetPrimaryEm)=>{
    if(!targetPrimaryEm||targetPrimaryEm===verifiedEm)return true;
    if(section!=="poems"&&section!=="pending_poems"&&section!=="poets")return false;
    try{
      const rQ=await fTo(`${fsBase(sa.project_id)}kavya_chaupal_data/poets:runQuery`,{
        method:"POST",
        headers:{Authorization:`Bearer ${tk}`,"Content-Type":"application/json"},
        body:JSON.stringify({structuredQuery:{from:[{collectionId:"items"}],where:{fieldFilter:{field:{fieldPath:"linkedEmails"},op:"ARRAY_CONTAINS",value:{stringValue:verifiedEm}}},limit:3}})
      },4500).catch(()=>null);
      if(!rQ||!rQ.ok)return false;
      const rows=await rQ.json().catch(()=>[]);
      return (Array.isArray(rows)?rows:[]).some(row=>{const pd=row&&row.document?toObj(row.document):null;return pd&&ne(pd.ownerEmail||pd.email)===targetPrimaryEm;});
    }catch(eLk){return false;}
  };
  let linkedPoemOwnerOk=false;
  if((!claimedEm||claimedEm!==verifiedEm)&&!dataLinkedOk){
    if(claimedEm)linkedPoemOwnerOk=await verifyPoetLinkedOwner(claimedEm);
    if(!linkedPoemOwnerOk)return jr({ok:false,error:"ownership_mismatch"},403);
  }

  const docPath=`kavya_chaupal_data/${section}/items/${encodeURIComponent(id)}`;
  // Verify we never overwrite another member's existing document (honoring admin-linked secondary emails safely!)
  const exDoc=await getDoc(sa.project_id,tk,docPath).catch(()=>null);
  let preservedOwner="";
  if(exDoc){
    // [v204 COMMENT/MESSAGE OWNER SEAL]: Check authorEmail & senderEmail so cross-user comment/message overwrite is impossible!
    const exOwner=ne(section==="social_users"?(exDoc.email||exDoc.ownerEmail):(section==="follows"?(exDoc.followerEmail||exDoc.ownerEmail):(section==="comments"?(exDoc.authorEmail||exDoc.ownerEmail||exDoc.email):(section==="messages"?(exDoc.senderEmail||exDoc.ownerEmail||exDoc.email):(exDoc.ownerEmail||exDoc.email||exDoc.authorEmail)))));
    const exLinkedOk=Array.isArray(exDoc.linkedEmails)&&exDoc.linkedEmails.some(e=>ne(e)===verifiedEm);
    if(exOwner&&exOwner!==verifiedEm&&!exLinkedOk){
      const exPoetLinkedOk=await verifyPoetLinkedOwner(exOwner);
      if(!exPoetLinkedOk)return jr({ok:false,error:"cannot_edit_other_member_doc"},403);
    }
    if(exOwner)preservedOwner=exOwner;
  }

  const safeCopy=Object.assign({},data);
  if(section==="social_users")safeCopy.email=verifiedEm;
  else if(section==="follows")safeCopy.followerEmail=verifiedEm;
  else safeCopy.ownerEmail=preservedOwner||verifiedEm;
  // [v204 ANTI-FORGED-COUNTER & PRIVILEGE STRIP]: Block client-forged counters/admin flags on existing docs; init safely on new docs!
  delete safeCopy.adminVerified; delete safeCopy.isAdmin;
  if(section==="poems"||section==="poets"||section==="videos"){
    if(exDoc){
      delete safeCopy.views; delete safeCopy.daad; delete safeCopy.likes; delete safeCopy.viewCount; delete safeCopy.coverLocked;
    } else {
      safeCopy.views=0;
      if(section==="poems")safeCopy.daad={wah:0,tali:0,phool:0};
      if(section==="videos")safeCopy.likes=0;
      delete safeCopy.coverLocked;
    }
  }
  safeCopy.updatedAt=Date.now();
  const fields={};
  for(const [k,v] of Object.entries(safeCopy)){
    if(v===undefined)continue;
    if(section==="poets"&&k==="mobile"&&String(v||"").trim()===""&&!safeCopy._mobileExplicitlyCleared)continue;
    if(section==="poets"&&k==="photo"&&String(v||"").trim()===""&&!safeCopy._photoExplicitlyCleared)continue;
    fields[k]=kcJsToFsValue(v);
  }
  const maskQMem=kcBuildMergeMaskQ(section,fields);
  const r=await fTo(`${fsBase(sa.project_id)}${docPath}${maskQMem}`,{
    method:"PATCH",
    headers:{Authorization:`Bearer ${tk}`,"Content-Type":"application/json"},
    body:JSON.stringify({fields})
  },8000);
  if(!r.ok){
    const errTxt=await r.text().catch(()=>"");
    return jr({ok:false,error:"firestore_write_failed",status:r.status,detail:errTxt.slice(0,160)},502);
  }
  const part=kcCatalogPartForSection(section);
  if(part){
    const originBase=new URL(req.url).origin;
    _mc[part]={b:"",t:0};
    try{const jobs=[];if(env&&env.KC_BHAV_KV){jobs.push((async()=>{const upOk=await kcUpsertDocInKvBackup(env,part,section,Object.assign({},safeCopy,{id}));if(!upOk)await env.KC_BHAV_KV.delete(`catalog_meta_${part}`).catch(()=>{});})());}const ec=caches.default;if(ec){jobs.push(ec.delete(new Request(`${originBase}/catalog/${part}`,{method:"GET"})).catch(()=>{}));jobs.push(ec.delete(new Request(`${originBase}/catalog/${part}_backup`,{method:"GET"})).catch(()=>{}));}if(jobs.length)await Promise.all(jobs);}catch(e){}
  }
  return jr({ok:true,section,id,verifiedBy:verifiedEm,via:"worker_member_bridge"});
}

async function kcVerifyPoetDocOwnership(sa, tk, verifiedEm, exDoc) {
  if (!verifiedEm || !exDoc) return false;
  const exOwner = ne(exDoc.ownerEmail || exDoc.email || exDoc.authorEmail);
  if (exOwner && exOwner === verifiedEm) return true;
  if (Array.isArray(exDoc.linkedEmails) && exDoc.linkedEmails.some(e => ne(e) === verifiedEm)) return true;
  try {
    const rQ = await fTo(`${fsBase(sa.project_id)}kavya_chaupal_data/poets:runQuery`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tk}`, "Content-Type": "application/json" },
      body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "items" }], where: { fieldFilter: { field: { fieldPath: "linkedEmails" }, op: "ARRAY_CONTAINS", value: { stringValue: verifiedEm } } }, limit: 3 } })
    }, 4500).catch(() => null);
    if (rQ && rQ.ok) {
      const rows = await rQ.json().catch(() => []);
      for (const row of (Array.isArray(rows) ? rows : [])) {
        const pd = row && row.document ? toObj(row.document) : null;
        if (pd && ((exOwner && ne(pd.ownerEmail || pd.email) === exOwner) || (exDoc.poet && pd.name && String(pd.name).trim() === String(exDoc.poet).trim()))) return true;
      }
    }
    if (!exOwner && exDoc.poet) {
      const rQ2 = await fTo(`${fsBase(sa.project_id)}kavya_chaupal_data/poets:runQuery`, {
        method: "POST",
        headers: { Authorization: `Bearer ${tk}`, "Content-Type": "application/json" },
        body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "items" }], where: { fieldFilter: { field: { fieldPath: "ownerEmail" }, op: "EQUAL", value: { stringValue: verifiedEm } } }, limit: 3 } })
      }, 4500).catch(() => null);
      if (rQ2 && rQ2.ok) {
        const rows2 = await rQ2.json().catch(() => []);
        for (const row of (Array.isArray(rows2) ? rows2 : [])) {
          const pd2 = row && row.document ? toObj(row.document) : null;
          if (pd2 && pd2.name && String(pd2.name).trim() === String(exDoc.poet).trim()) return true;
        }
      }
    }
  } catch (eOwn) {}
  return false;
}

// [v136 ZERO-POEM-LOSS INSTANT KV UPSERT]: Immediately merges newly saved poems/poets/etc. into KV backup & Edge RAM!
// Prevents posting 8-10 poems in a row from ever being hidden by a 4-hour stale KV catalog or 15s purge cooldown!
async function kcUpsertDocInKvBackup(env, part, section, docObj) {
  if (!part || !section || !docObj || typeof docObj !== "object") return false;
  // [v204 EXTENDED KV BACKUP UPSERT]: Handle singleton settings/competition + riddles/sahityakars/arooz/shabdakosh in-place (0 full rebuilds!)
  const isSingleton = (section === "settings" || section === "competition");
  if (!isSingleton && !docObj.id) return false;
  const secKeyMap = { poems: "poems", poets: "poets", admins: "admins", events: "events", videos: "videos", ebooks: "ebooks", comments: "comments", follows: "follows", social_users: "socialUsers", studio_music: "studioMusic", custom_chhands: "customChhands", custom_riddles: "customRiddles", custom_sahityakars: "customSahityakars", arooz_lexicon: "aroozLexicon", shabdakosh: "shabdakosh" };
  const arrK = isSingleton ? section : secKeyMap[section];
  if (!arrK) return false;
  const cleanDoc = Object.assign({}, docObj);
  // [v194 PRIVATE FIELD STRIP]: Never store sensitive tokens/PINs/mobiles/secrets inside public KV catalog backups!
  delete cleanDoc.adminPin; delete cleanDoc.fcmToken; delete cleanDoc.mobile;
  delete cleanDoc.deviceToken; delete cleanDoc.pushToken; delete cleanDoc.password; delete cleanDoc.hostSecret;
  if (section === "settings") {
    for (const sk of Object.keys(cleanDoc)) {
      if (/pin|secret|token|apikey|password|private/i.test(sk)) delete cleanDoc[sk];
    }
  }
  // [v153 COVER-SAFE UPSERT] + [v177 STALE-THUMB GUARD]: Preserve existing HD covers, and preserve thumbCover ONLY when HD cover did NOT change!
  const covKeys = ["bhavImage", "customCover", "aiBhavImage", "thumbCover"];
  const hdCovKeys = ["bhavImage", "customCover", "aiBhavImage"];
  for (const ck of covKeys) {
    if (typeof cleanDoc[ck] === "string" && cleanDoc[ck].startsWith("data:") && cleanDoc[ck].length > 4096) delete cleanDoc[ck];
  }
  const mergeArr = (arr) => {
    const list = Array.isArray(arr) ? arr.slice() : [];
    const idx = list.findIndex(x => x && x.id === cleanDoc.id);
    if (idx >= 0) {
      const prevDoc = list[idx] || {};
      const patched = Object.assign({}, cleanDoc);
      const prevHd = String(prevDoc.customCover || prevDoc.aiBhavImage || "").trim();
      const nextHd = String(patched.customCover || patched.aiBhavImage || "").trim();
      const hdChanged = Boolean(nextHd && prevHd && nextHd !== prevHd);
      if (!patched._coverExplicitlyCleared) {
        for (const ck of hdCovKeys) {
          if ((patched[ck] === "" || patched[ck] === undefined) && typeof prevDoc[ck] === "string" && /^https?:\/\//i.test(prevDoc[ck])) {
            patched[ck] = prevDoc[ck];
          }
        }
        if (!hdChanged && (patched.thumbCover === "" || patched.thumbCover === undefined) && typeof prevDoc.thumbCover === "string" && /^https?:\/\//i.test(prevDoc.thumbCover)) {
          patched.thumbCover = prevDoc.thumbCover;
        }
      }
      if ((section === "poets" || section === "admins") && !patched._photoExplicitlyCleared && (!patched.photo || !String(patched.photo).trim()) && typeof prevDoc.photo === "string" && prevDoc.photo.trim()) {
        patched.photo = prevDoc.photo;
      }
      list[idx] = Object.assign({}, prevDoc, patched);
    } else list.unshift(cleanDoc);
    return list;
  };
  try {
    if (_mc[part] && _mc[part].b && _mc[part].b.length > 40) {
      const memJ = JSON.parse(_mc[part].b);
      if (memJ) {
        if (isSingleton) {
          memJ[arrK] = Object.assign({}, (memJ[arrK] && typeof memJ[arrK] === "object") ? memJ[arrK] : {}, cleanDoc);
          _mc[part] = { b: JSON.stringify(memJ), t: Date.now() };
        } else if (Array.isArray(memJ[arrK])) {
          memJ[arrK] = mergeArr(memJ[arrK]);
          if (part === "core" && arrK === "poems") memJ.poemsCount = memJ.poems.length;
          if (part === "core" && arrK === "poets") memJ.poetsCount = memJ.poets.length;
          _mc[part] = { b: JSON.stringify(memJ), t: Date.now() };
        }
      }
    }
  } catch (eMemU) {}
  if (env && env.KC_BHAV_KV) {
    try {
      const rawBk = await env.KC_BHAV_KV.get(`catalog_backup_${part}`).catch(() => null);
      if (rawBk && rawBk.length > 40) {
        const bkJ = JSON.parse(rawBk);
        if (bkJ && isSingleton) {
          bkJ[arrK] = Object.assign({}, (bkJ[arrK] && typeof bkJ[arrK] === "object") ? bkJ[arrK] : {}, cleanDoc);
          let putOkS = true;
          await env.KC_BHAV_KV.put(`catalog_backup_${part}`, JSON.stringify(bkJ)).catch(() => { putOkS = false; });
          return putOkS;
        } else if (bkJ && Array.isArray(bkJ[arrK])) {
          bkJ[arrK] = mergeArr(bkJ[arrK]);
          if (part === "core" && arrK === "poems") bkJ.poemsCount = bkJ.poems.length;
          if (part === "core" && arrK === "poets") bkJ.poetsCount = bkJ.poets.length;
          let putOkA = true;
          await env.KC_BHAV_KV.put(`catalog_backup_${part}`, JSON.stringify(bkJ)).catch(() => { putOkA = false; });
          return putOkA;
        }
      }
    } catch (eKvU) {}
  }
  return false;
}

async function kcPruneDeletedIdFromKvBackup(env, part, section, deletedId) {
  if (!env || !env.KC_BHAV_KV || !part || !section || !deletedId) return false;
  // [v282 COMPLETE KV PRUNE MAP]: Include custom_riddles, custom_sahityakars, arooz_lexicon & shabdakosh so deleted entries NEVER resurrect from KV Edge Cache!
  const secKeyMap = { poems: "poems", poets: "poets", admins: "admins", events: "events", videos: "videos", ebooks: "ebooks", comments: "comments", follows: "follows", social_users: "socialUsers", studio_music: "studioMusic", custom_chhands: "customChhands", custom_riddles: "customRiddles", custom_sahityakars: "customSahityakars", arooz_lexicon: "aroozLexicon", shabdakosh: "shabdakosh" };
  const arrK = secKeyMap[section];
  if (!arrK) return false;
  try {
    const rawBk = await env.KC_BHAV_KV.get(`catalog_backup_${part}`).catch(() => null);
    if (rawBk && rawBk.length > 40) {
      const bkJ = JSON.parse(rawBk);
      if (bkJ && Array.isArray(bkJ[arrK])) {
        const beforeL = bkJ[arrK].length;
        bkJ[arrK] = bkJ[arrK].filter(x => x && x.id !== deletedId);
        if (part === "core" && arrK === "poems") bkJ.poemsCount = bkJ.poems.length;
        if (part === "core" && arrK === "poets") bkJ.poetsCount = bkJ.poets.length;
        if (bkJ[arrK].length !== beforeL) {
          let putOkP = true;
          await env.KC_BHAV_KV.put(`catalog_backup_${part}`, JSON.stringify(bkJ)).catch(() => { putOkP = false; });
          return putOkP;
        }
        return true;
      }
    }
  } catch (ePr) {}
  return false;
}

async function handleMemberDeletePending(req,env){
  if(req.method!=="POST")return jr({ok:false,error:"POST required"},405);
  let b={};
  try{b=await req.json();}catch(e){return jr({ok:false,error:"invalid_json"},400);}
  const section=String(b.section||"").trim();
  const id=String(b.id||"").trim();
  if((section!=="pending_poets"&&section!=="pending_poems")||!id||id.includes("/"))return jr({ok:false,error:"invalid_request"},400);
  const authHdr=req.headers.get("Authorization")||"";
  const idTok=String(b.idToken||(authHdr.startsWith("Bearer ")?authHdr.slice(7):"")).trim();
  const fbApiKey=String((env&&env.FIREBASE_WEB_API_KEY)||"AIzaSyCnGLsegGezV0sgThrffn9lQnsrVTY6qQw").trim();
  const verifiedEm=await kcVerifyFirebaseIdTokenEmail(idTok,fbApiKey);
  if(!verifiedEm)return jr({ok:false,error:"auth_required"},403);
  const sa=getSA(env),tk=await getTok(sa);
  const docPath=`kavya_chaupal_data/${section}/items/${encodeURIComponent(id)}`;
  const exDoc=await getDoc(sa.project_id,tk,docPath).catch(()=>null);
  if(!exDoc)return jr({ok:true,deleted:false});
  const isOwner = await kcVerifyPoetDocOwnership(sa, tk, verifiedEm, exDoc);
  if(!isOwner)return jr({ok:false,error:"ownership_mismatch"},403);
  await fTo(`${fsBase(sa.project_id)}${docPath}`,{method:"DELETE",headers:{Authorization:`Bearer ${tk}`}},6500).catch(()=>{});
  return jr({ok:true,deleted:true});
}

// [v123 POET FULL SOVEREIGNTY]: Verified poet can permanently delete their OWN published poem (strictly ownership-locked!)
async function handleMemberDeleteOwnPoem(req,env,ctx){
  if(req.method!=="POST")return jr({ok:false,error:"POST required"},405);
  let b={};
  try{b=await req.json();}catch(e){return jr({ok:false,error:"invalid_json"},400);}
  const id=String(b.id||"").trim();
  if(!id||id.includes("/"))return jr({ok:false,error:"invalid_id"},400);
  const authHdr=req.headers.get("Authorization")||"";
  const idTok=String(b.idToken||(authHdr.startsWith("Bearer ")?authHdr.slice(7):"")).trim();
  const fbApiKey=String((env&&env.FIREBASE_WEB_API_KEY)||"AIzaSyCnGLsegGezV0sgThrffn9lQnsrVTY6qQw").trim();
  const verifiedEm=await kcVerifyFirebaseIdTokenEmail(idTok,fbApiKey);
  if(!verifiedEm)return jr({ok:false,error:"auth_required"},403);
  const sa=getSA(env),tk=await getTok(sa);
  const docPath=`kavya_chaupal_data/poems/items/${encodeURIComponent(id)}`;
  const exDoc=await getDoc(sa.project_id,tk,docPath).catch(()=>null);
  if(!exDoc)return jr({ok:true,deleted:false,alreadyGone:true});
  const isOwner = await kcVerifyPoetDocOwnership(sa, tk, verifiedEm, exDoc);
  const isAdm = isOwner ? false : await kcVerifyAdminEmail(env, verifiedEm);
  if(!isOwner && !isAdm)return jr({ok:false,error:"ownership_mismatch"},403);
  const r=await fTo(`${fsBase(sa.project_id)}${docPath}`,{method:"DELETE",headers:{Authorization:`Bearer ${tk}`}},8000);
  if(!r.ok&&r.status!==404)return jr({ok:false,error:"firestore_delete_failed",status:r.status},502);
  const originBase=new URL(req.url).origin;
  _mc.core={b:"",t:0};
  try{const jobs=[];if(env&&env.KC_BHAV_KV){jobs.push((async()=>{const prOwnOk=await kcPruneDeletedIdFromKvBackup(env,"core","poems",id);if(!prOwnOk)await env.KC_BHAV_KV.delete("catalog_meta_core").catch(()=>{});})());}const ec=caches.default;if(ec){jobs.push(ec.delete(new Request(`${originBase}/catalog/core`,{method:"GET"})).catch(()=>{}));jobs.push(ec.delete(new Request(`${originBase}/catalog/core_backup`,{method:"GET"})).catch(()=>{}));}if(jobs.length)await Promise.all(jobs);}catch(e){}
  return jr({ok:true,section:"poems",id,deleted:true,verifiedBy:verifiedEm,via:"worker_member_delete_own_poem"});
}

const _lastPurgeKvAt={core:0,extra:0};
async function handlePurge(req,env,ctx){
  let tgt="both",delSec="",delId="",upDoc=null,b={};
  try{
    b=await req.json();
    if(b&&(b.part==="core"||b.part==="extra"||b.part==="both"))tgt=b.part;
    if(b&&typeof b.section==="string")delSec=b.section.trim();
    if(b&&typeof b.deletedId==="string")delId=b.deletedId.trim();
    if(b&&b.upsertDoc&&typeof b.upsertDoc==="object"&&b.upsertDoc.id)upDoc=b.upsertDoc;
  }catch(e){}
  // [v153 AUTH-HARDENED /catalog/purge]: Prevent unauthenticated KV cache poisoning or rebuild storms!
  const authHdr=req.headers.get("Authorization")||"";
  const idTok=String((b&&b.idToken)||(authHdr.startsWith("Bearer ")?authHdr.slice(7):"")).trim();
  const fbApiKey=String((env&&env.FIREBASE_WEB_API_KEY)||"AIzaSyCnGLsegGezV0sgThrffn9lQnsrVTY6qQw").trim();
  const verifiedEm=await kcVerifyFirebaseIdTokenEmail(idTok,fbApiKey);
  if(!verifiedEm)return jr({ok:false,error:"auth_required"},403);
  const isAdm=await kcVerifyAdminEmail(env,verifiedEm);
  // [v194 ADMIN-ONLY FULL PURGE & UPDOC CAP]: Non-admins CANNOT wipe catalog_meta without ownership-verified upDoc/delId!
  if(!isAdm&&!(delSec&&(upDoc||delId)))return jr({ok:false,error:"admin_full_purge_required"},403);
  if(upDoc){
    delete upDoc.adminPin;delete upDoc.fcmToken;delete upDoc.mobile;delete upDoc.deviceToken;delete upDoc.pushToken;delete upDoc.password;delete upDoc.hostSecret;
    if(!isAdm&&JSON.stringify(upDoc).length>32768)return jr({ok:false,error:"upsert_doc_too_large"},413);
  }
  if(!isAdm&&(delSec&&upDoc||delSec&&delId)){
    const memberMutSecs={poems:1,poets:1,videos:1,comments:1,follows:1,social_users:1};
    if(!memberMutSecs[delSec])return jr({ok:false,error:"admin_auth_required"},403);
    const ptCheck=kcCatalogPartForSection(delSec)||(tgt==="extra"?"extra":"core");
    const arrMapP={poems:"poems",poets:"poets",videos:"videos",comments:"comments",follows:"follows",social_users:"socialUsers"};
    if(upDoc){
      const claimedEm=ne(delSec==="social_users"?(upDoc.email||upDoc.ownerEmail):(delSec==="follows"?(upDoc.followerEmail||upDoc.ownerEmail):(upDoc.ownerEmail||upDoc.email||upDoc.authorEmail)));
      const linkedOk=Array.isArray(upDoc.linkedEmails)&&upDoc.linkedEmails.some(e=>ne(e)===verifiedEm);
      let ownerAllowed=(claimedEm===verifiedEm||linkedOk);
      // [v154 EXISTING-DOC OWNERSHIP CHECK]: Never allow a member to overwrite another poet's existing doc in KV backup via forged upDoc!
      try{
        const saU=getSA(env),tkU=await getTok(saU);
        const exFsU=await getDoc(saU.project_id,tkU,`kavya_chaupal_data/${delSec}/items/${encodeURIComponent(String(upDoc.id))}`).catch(()=>null);
        if(exFsU){
          ownerAllowed=await kcVerifyPoetDocOwnership(saU,tkU,verifiedEm,exFsU);
        } else if(env&&env.KC_BHAV_KV){
          const bkRawU=await env.KC_BHAV_KV.get(`catalog_backup_${ptCheck}`).catch(()=>null);
          if(bkRawU&&bkRawU.length>40){
            const bkObjU=JSON.parse(bkRawU);
            const listU=bkObjU&&arrMapP[delSec]&&Array.isArray(bkObjU[arrMapP[delSec]])?bkObjU[arrMapP[delSec]]:[];
            const exItemU=listU.find(x=>x&&x.id===upDoc.id);
            if(exItemU){
              const exEmU=ne(exItemU.ownerEmail||exItemU.email||exItemU.authorEmail);
              const exLkU=Array.isArray(exItemU.linkedEmails)&&exItemU.linkedEmails.some(e=>ne(e)===verifiedEm);
              ownerAllowed=(!exEmU||exEmU===verifiedEm||exLkU);
            }
          }
        }
      }catch(eChkU){return jr({ok:false,error:"verify_failed"},403);}
      if(!ownerAllowed)return jr({ok:false,error:"ownership_mismatch"},403);
    }
    if(delId){
      try{
        const saP=getSA(env),tkP=await getTok(saP);
        const fsDoc=await getDoc(saP.project_id,tkP,`kavya_chaupal_data/${delSec}/items/${encodeURIComponent(delId)}`).catch(()=>null);
        if(fsDoc){
          const ownOk=await kcVerifyPoetDocOwnership(saP,tkP,verifiedEm,fsDoc);
          if(!ownOk)return jr({ok:false,error:"ownership_mismatch"},403);
        } else if(env&&env.KC_BHAV_KV){
          const bkRaw=await env.KC_BHAV_KV.get(`catalog_backup_${ptCheck}`).catch(()=>null);
          if(bkRaw&&bkRaw.length>40){
            const bkObj=JSON.parse(bkRaw);
            const list=bkObj&&arrMapP[delSec]&&Array.isArray(bkObj[arrMapP[delSec]])?bkObj[arrMapP[delSec]]:[];
            const exItem=list.find(x=>x&&x.id===delId);
            if(exItem){
              const exEm=ne(exItem.ownerEmail||exItem.email||exItem.authorEmail);
              const exLk=Array.isArray(exItem.linkedEmails)&&exItem.linkedEmails.some(e=>ne(e)===verifiedEm);
              if(exEm&&exEm!==verifiedEm&&!exLk)return jr({ok:false,error:"ownership_mismatch"},403);
            }
          }
        }
      }catch(eChk){return jr({ok:false,error:"verify_failed"},403);}
    }
  }
  const base=new URL(req.url).origin;let ec=null;try{ec=caches.default;}catch(e){}
  const ps=tgt==="both"?["core","extra"]:[tgt];
  const nowP=Date.now();
  const secPart=delSec?kcCatalogPartForSection(delSec):"";
  for(const p of ps){
    if(secPart&&(upDoc||delId)&&secPart!==p)continue;
    let kvPatchedCleanly=false;
    if(env&&env.KC_BHAV_KV){
      if(delSec&&upDoc){
        kvPatchedCleanly=await kcUpsertDocInKvBackup(env,p,delSec,upDoc).catch(()=>false);
      }
      if(delSec&&delId){
        kvPatchedCleanly=await kcPruneDeletedIdFromKvBackup(env,p,delSec,delId).catch(()=>false);
      }
      // [v137 ZERO-REBUILD-QUOTA-BURN]: When KV backup was cleanly upserted/pruned in place, do NOT wipe catalog_meta!
      // Next visitor gets fresh KV backup at 0 Firestore reads instead of triggering a 300-600 read full rebuild!
      if(isAdm&&!kvPatchedCleanly&&(nowP-(_lastPurgeKvAt[p]||0))>15000){
        _lastPurgeKvAt[p]=nowP;
        await env.KC_BHAV_KV.delete(`catalog_meta_${p}`).catch(()=>{});
      }
    }
    // [v296 EXACT STALE_BACKUP PURGE & ISOLATE MEM CLEAR]: Clears both /catalog/${p} and /catalog/${p}_backup + RAM isolate!
    _mc[p]={b:"",t:0};
    if(ec){await ec.delete(new Request(`${base}/catalog/${p}`,{method:"GET"})).catch(()=>{});await ec.delete(new Request(`${base}/catalog/${p}_backup`,{method:"GET"})).catch(()=>{});}
  }
  return jr({ok:true,purged:ps,prunedId:delId||undefined,upsertedId:(upDoc&&upDoc.id)||undefined,ts:nowP});
}

// [v165 SERVER-SIDE ADMIN PIN VERIFICATION]: Never leaks adminPin in /catalog/core; 5 attempts / 15 min per IP!
let _adminPinCache = { pin: "", t: 0 };
async function handleAdminVerifyPin(req, env) {
  if (req.method !== "POST") return jr({ ok: false, error: "POST required" }, 405);
  if (!kcCheckRateLimit("adm_pin", req, 5, 900000)) {
    return jr({ ok: false, valid: false, error: "too_many_attempts" }, 429, { "Cache-Control": "no-store" });
  }
  let b = {};
  try { b = await req.json(); } catch (e) { return jr({ ok: false, valid: false, error: "invalid_json" }, 400); }
  const entered = String((b && b.pin) || "").trim();
  if (!entered || entered.length > 32) return jr({ ok: false, valid: false, error: "invalid_pin" }, 403, { "Cache-Control": "no-store" });
  const now = Date.now();
  let storedPin = (_adminPinCache.pin && (now - _adminPinCache.t) < 300000) ? _adminPinCache.pin : "";
  if (!storedPin) {
    try {
      const sa = getSA(env), tk = await getTok(sa);
      const doc = await getDoc(sa.project_id, tk, "kavya_chaupal_data/settings").catch(() => null);
      storedPin = String((doc && doc.adminPin) || "1234").trim();
      _adminPinCache = { pin: storedPin, t: now };
    } catch (ePin) {
      return jr({ ok: false, valid: false, error: "verify_unavailable" }, 503, { "Cache-Control": "no-store" });
    }
  }
  const ok = (entered === storedPin);
  return jr({ ok, valid: ok }, ok ? 200 : 403, { "Cache-Control": "no-store" });
}
async function cleanupGuests(req,env){
  // [v153 AUTH-HARDENED /admin/cleanup-guests]: Admin Firebase ID token required!
  let b={};try{b=await req.json();}catch(e){}
  const authHdr=req.headers.get("Authorization")||"";
  const idTok=String((b&&b.idToken)||(authHdr.startsWith("Bearer ")?authHdr.slice(7):"")).trim();
  const fbApiKey=String((env&&env.FIREBASE_WEB_API_KEY)||"AIzaSyCnGLsegGezV0sgThrffn9lQnsrVTY6qQw").trim();
  const verifiedEm=await kcVerifyFirebaseIdTokenEmail(idTok,fbApiKey);
  if(!verifiedEm||!(await kcVerifyAdminEmail(env,verifiedEm)))return jr({ok:false,error:"admin_auth_required"},403);
  const sa=getSA(env),tk=await getTok(sa),docs=await listDocs(sa.project_id,tk,"kavya_chaupal_data/fcm_tokens/items",2,null,300),gsL=[];
  for(const d of docs){const f=d&&d.fields;if(!f)continue;const em=ne(gs(f,"email")||gs(f,"ownerEmail"));if((!em||em==="guest")&&d.name)gsL.push(d.name);}
  const del=gsL.slice(0,35);
  await Promise.all(del.map(n=>fTo(`https://firestore.googleapis.com/v1/${n}`,{method:"DELETE",headers:{Authorization:`Bearer ${tk}`}},6000).catch(()=>{})));
  return jr({ok:true,deletedGuests:del.length,remainingGuests:Math.max(0,gsL.length-del.length)});
}
// [v122 MASTER ARCH — FREE CLOUDFLARE KV FCM CACHE]: Zero Firestore reads on calls/pushes + 0 redundant KV writes!
const _fcmKvMem = new Map();
function kcFcmKvKey(em) { return "fcm_em_v1_" + ne(em).replace(/[^a-z0-9@._\-+]/g, "_").slice(0, 96); }

async function kcSaveFcmTokenKv(env, email, token, name) {
  const em = ne(email);
  const tk = String(token || "").trim();
  if (!em || tk.length <= 15) return false;
  const now = Date.now();
  let arr = [];
  const mem = _fcmKvMem.get(em);
  if (mem && Array.isArray(mem.arr)) arr = mem.arr.slice();
  else if (env && env.KC_BHAV_KV) {
    try {
      const raw = await env.KC_BHAV_KV.get(kcFcmKvKey(em));
      if (raw) { const parsed = JSON.parse(raw); if (Array.isArray(parsed)) arr = parsed; }
    } catch (e) {}
  }
  const prevTop = arr[0];
  // Strictly skip KV write if same token already cached within 7 days (preserves Cloudflare 1,000 KV writes/day!)
  if (prevTop && prevTop.token === tk && (now - Number(prevTop.updatedAt || 0)) < 7 * 86400000) {
    _fcmKvMem.set(em, { arr, t: now });
    return true;
  }
  arr = arr.filter(x => x && x.token && x.token !== tk).slice(0, 2);
  arr.unshift({ token: tk, email: em, name: String(name || "").slice(0, 60), updatedAt: now });
  _fcmKvMem.set(em, { arr, t: now });
  if (_fcmKvMem.size > 400) { const fk = _fcmKvMem.keys().next().value; if (fk) _fcmKvMem.delete(fk); }
  if (env && env.KC_BHAV_KV) {
    try { await env.KC_BHAV_KV.put(kcFcmKvKey(em), JSON.stringify(arr), { expirationTtl: 60 * 86400 }); } catch (e) {}
  }
  return true;
}

async function handleFcmRegisterKv(req, env) {
  if (req.method !== "POST") return jr({ ok: false, error: "POST required" }, 405);
  if (!kcCheckRateLimit("fcm_reg", req, 12, 600000)) return jr({ ok: false, error: "rate_limited" }, 429);
  let b = {};
  try { b = await req.json(); } catch (e) { return jr({ ok: false, error: "invalid_json" }, 400); }
  // [v194 FCM TOKEN HIJACK PROTECTION]: Require verified Firebase ID token matching b.email!
  const verifiedEm = await kcExtractVerifiedTokenEmail(req, env, b);
  if (!verifiedEm) return jr({ ok: false, error: "auth_required" }, 403, { "Cache-Control": "no-store" });
  const reqEm = ne(b && b.email);
  if (!reqEm || reqEm !== verifiedEm) return jr({ ok: false, error: "email_mismatch" }, 403, { "Cache-Control": "no-store" });
  // [v204 FCM KV ACCOUNT-DELETE SUPPORT]: Allow authenticated user to wipe their KV FCM token on account deletion!
  if (b && b.remove === true) {
    _fcmKvMem.delete(verifiedEm);
    if (env && env.KC_BHAV_KV) {
      try { await env.KC_BHAV_KV.delete(kcFcmKvKey(verifiedEm)); } catch (eRmKv) {}
    }
    return jr({ ok: true, removed: true }, 200, { "Cache-Control": "no-store" });
  }
  const ok = await kcSaveFcmTokenKv(env, verifiedEm, b && b.token, b && b.name);
  return jr({ ok }, ok ? 200 : 400, { "Cache-Control": "no-store" });
}

async function getFairTokens(p,tk,emails,direct,fe,env){
  const ce=[...new Set((emails||[]).map(ne).filter(Boolean))],ts=new Set(ce),byT=new Map(),sEm=ce.length===1?ce[0]:"";
  for(const x of(direct||[])){const c=String(x||"").trim();if(c.length>15&&!byT.has(c))byT.set(c,{docName:"",socialDocName:"",token:c,email:sEm,updatedAt:1,source:"direct"});}
  const missingForFs=[];
  if(ts.size){
    const nowKv=Date.now();
    await Promise.all(ce.map(async em=>{
      const mem=_fcmKvMem.get(em);
      if(mem&&Array.isArray(mem.arr)&&mem.arr.length&&(nowKv-mem.t)<900000){
        for(const x of mem.arr){if(x&&x.token&&x.token.length>15&&!byT.has(x.token))byT.set(x.token,{docName:"",socialDocName:"",token:x.token,email:em,updatedAt:Number(x.updatedAt||2),source:"kv_mem"});}
        return;
      }
      if(env&&env.KC_BHAV_KV){
        try{
          const raw=await env.KC_BHAV_KV.get(kcFcmKvKey(em));
          if(raw){
            const arr=JSON.parse(raw);
            if(Array.isArray(arr)&&arr.length){
              _fcmKvMem.set(em,{arr,t:nowKv});
              for(const x of arr){if(x&&x.token&&x.token.length>15&&!byT.has(x.token))byT.set(x.token,{docName:"",socialDocName:"",token:x.token,email:em,updatedAt:Number(x.updatedAt||2),source:"kv_free"});}
              return;
            }
          }
        }catch(e){}
      }
      missingForFs.push(em);
    }));
  }
  if(missingForFs.length){
    const msSet=new Set(missingForFs);
    const[fq,sq]=await Promise.all([qEmailIn(p,tk,"kavya_chaupal_data/fcm_tokens","email",missingForFs,fe),qEmailIn(p,tk,"kavya_chaupal_data/social_users","email",missingForFs,fe)]);
    // [v122 ZERO-SCAN SHIELD]: NEVER fall back to 600-doc listDocs scan on error/429!
    const fDocs=fq.ok?fq.docs:[];
    const sDocs=sq.ok?sq.docs:[];
    for(const d of fDocs){
      const f=d&&d.fields;if(!f)continue;const t=gs(f,"token");if(t.length<=15)continue;
      const m=[ne(gs(f,"email")),ne(gs(f,"ownerEmail")),ne(gs(f,"userEmail"))].find(x=>msSet.has(x))||"";
      if(m){const u=gn(f,"updatedAt")||2,pr=byT.get(t);if(!pr||u>=pr.updatedAt||!pr.docName)byT.set(t,{docName:d.name||(pr?pr.docName:""),socialDocName:pr?pr.socialDocName:"",token:t,email:m,updatedAt:Math.max(u,pr?pr.updatedAt:0),source:"fcm_tokens"});kcSaveFcmTokenKv(env,m,t,gs(f,"name")).catch(()=>{});}
    }
    for(const d of sDocs){
      const f=d&&d.fields;if(!f)continue;const t=gs(f,"fcmToken")||gs(f,"token");if(t.length<=15)continue;
      const m=[ne(gs(f,"email")),ne(gs(f,"ownerEmail"))].find(x=>msSet.has(x))||"";
      if(m){const u=gn(f,"fcmUpdatedAt")||gn(f,"updatedAt")||2,pr=byT.get(t);if(!pr)byT.set(t,{docName:"",socialDocName:d.name||"",token:t,email:m,updatedAt:u,source:"social_users"});else{if(!pr.socialDocName)pr.socialDocName=d.name||"";if(!pr.email)pr.email=m;}kcSaveFcmTokenKv(env,m,t,gs(f,"name")).catch(()=>{});}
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
  if(!kcCheckRateLimit("res_fb",req,25,600000))return jr({ok:false,error:"rate_limited"},429);
  const raw=(new URL(req.url).searchParams.get("url")||"").trim();
  if(!raw||!/^https?:\/\/(?:[a-z0-9-]+\.)?(?:facebook\.com|fb\.watch|fb\.com)\//i.test(raw))return jr({ok:false,error:"invalid_facebook_url"},400);
  try{const ck=new Request("https://kc-fb-cache.internal/"+encodeURIComponent(raw));const hit=await caches.default.match(ck);if(hit)return hit;}catch(e){}
  let resolvedUrl=raw,thumb="",title="",directUrl="";
  try{
    const r=await fTo(raw,{redirect:"follow",headers:{"User-Agent":"Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/126.0.0.0 Mobile Safari/537.36","Accept":"text/html,application/xhtml+xml","Accept-Language":"hi-IN,hi;q=0.9,en;q=0.7"}},4500);
    if(r&&r.url&&/^https?:\/\//i.test(r.url))resolvedUrl=r.url.replace(/^(https?:\/\/)(?:m|mbasic|touch)\.facebook\.com/i,"$1www.facebook.com");
    const h=await r.text().catch(()=>"");
    if(h){
      const mc=h.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i)||h.match(/<meta[^>]+property=["']og:url["'][^>]+content=["']([^"']+)["']/i);
      if(mc&&mc[1]&&/facebook\.com\//i.test(mc[1])&&!/\/login/i.test(mc[1]))resolvedUrl=mc[1].replace(/&amp;/g,"&");
      const mi=h.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)||h.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
      if(mi&&mi[1])thumb=mi[1].replace(/&amp;/g,"&");
      const mt=h.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i);
      if(mt&&mt[1])title=mt[1].replace(/&amp;/g,"&").trim();
      const mv=h.match(/"playable_url_quality_hd"\s*:\s*"(https?:[^"]+)"/i)||h.match(/"playable_url"\s*:\s*"(https?:[^"]+)"/i)||h.match(/"browser_native_hd_url"\s*:\s*"(https?:[^"]+)"/i)||h.match(/"browser_native_sd_url"\s*:\s*"(https?:[^"]+)"/i)||h.match(/<meta[^>]+property=["']og:video(?::secure_url|:url)?["'][^>]+content=["'](https?:[^"']+)["']/i);
      if(mv&&mv[1]){directUrl=mv[1].replace(/\\u0025/g,"%").replace(/\\\//g,"/").replace(/&amp;/g,"&");}
    }
  }catch(e){}
  const resp=jr({ok:true,rawUrl:raw,resolvedUrl,directUrl,thumb,title,isReel:/\/reel\/|\/reels\/|\/share\/r\//i.test(resolvedUrl)||/\/reel\/|\/share\/r\//i.test(raw)},200,{"Cache-Control":"public, max-age=1800"});
  try{const ck=new Request("https://kc-fb-cache.internal/"+encodeURIComponent(raw));await caches.default.put(ck,resp.clone());}catch(e){}
  return resp;
}
// [v160 UNIFIED PER-IP RATE LIMITER]: Stops anonymous quota/neuron/spam drain without breaking any client or old APK!
const _kcGenericRateMaps = new Map();
function kcCheckRateLimit(bucket, req, maxHits, windowMs) {
  let mp = _kcGenericRateMaps.get(bucket);
  if (!mp) { mp = new Map(); _kcGenericRateMaps.set(bucket, mp); }
  const ip = String((req && (req.headers.get("CF-Connecting-IP") || req.headers.get("x-forwarded-for"))) || "anon").split(",")[0].trim().slice(0, 64);
  const now = Date.now();
  if (mp.size > 400) {
    for (const [k, v] of mp.entries()) { if (!v || (now - v.s) > windowMs) mp.delete(k); }
  }
  let ent = mp.get(ip);
  if (!ent || (now - ent.s) > windowMs) ent = { s: now, c: 0 };
  if (ent.c >= maxHits) return false;
  ent.c++;
  mp.set(ip, ent);
  return true;
}
function kcCheckRateLimitKey(bucket, rawKey, maxHits, windowMs) {
  let mp = _kcGenericRateMaps.get(bucket);
  if (!mp) { mp = new Map(); _kcGenericRateMaps.set(bucket, mp); }
  const kNorm = String(rawKey || "anon").trim().toLowerCase().slice(0, 96);
  const now = Date.now();
  if (mp.size > 400) { for (const [k, v] of mp.entries()) { if (!v || (now - v.s) > windowMs) mp.delete(k); } }
  let ent = mp.get(kNorm);
  if (!ent || (now - ent.s) > windowMs) ent = { s: now, c: 0 };
  if (ent.c >= maxHits) return false;
  ent.c++; mp.set(kNorm, ent);
  return true;
}
async function uploadR2(req,env){
  if(!kcCheckRateLimit("r2_up",req,25,600000))return jr({ok:false,error:"rate_limited"},429);
  // [v194 R2 AUTH & ANTI-XSS MIME GATE]: Require verified Firebase ID token & allowlist safe media MIME types only!
  const verifiedEm=await kcExtractVerifiedTokenEmail(req,env,null);
  if(!verifiedEm)return jr({ok:false,error:"auth_required"},403);
  if(!env||!env.KC_MEDIA_BUCKET)return jr({ok:false,error:"r2_not_bound"},501);if(!req.body)return jr({ok:false,error:"empty_body"},400);
  const u=new URL(req.url),fl=(u.searchParams.get("folder")||"media").replace(/[^a-zA-Z0-9_/-]/g,"").replace(/^\/+|\/+$/g,"")||"media",nm=(u.searchParams.get("name")||("file_"+Date.now())).replace(/[^a-zA-Z0-9._-]/g,"_"),ct=String(req.headers.get("Content-Type")||"").trim();
  const ctBase=ct.split(";")[0].trim().toLowerCase();
  const isSafeMime=(ctBase==="image/jpeg"||ctBase==="image/png"||ctBase==="image/webp"||ctBase==="image/gif"||ctBase==="application/pdf"||ctBase.startsWith("audio/")||ctBase.startsWith("video/"));
  if(!isSafeMime||/\.(?:html?|svg|js|mjs|xml)$/i.test(nm))return jr({ok:false,error:"unsupported_media_type"},415);
  if(Number(req.headers.get("Content-Length")||0)>99614720)return jr({ok:false,error:"file_too_large_max_95mb"},413);
  const key=`${fl}/${Date.now()}_${nm}`;await env.KC_MEDIA_BUCKET.put(key,req.body,{httpMetadata:{contentType:ctBase}});
  return jr({ok:true,mode:"r2",key,url:`${u.origin}/media/${key}`,contentType:ctBase});
}
async function serveR2(req,env,kp){
  if(!env||!env.KC_MEDIA_BUCKET)return jr({ok:false,error:"r2_not_bound"},404);
  let ck="";try{ck=decodeURIComponent(String(kp||"").replace(/^\/+/,""));}catch(e){return jr({ok:false,error:"invalid_key"},400);}if(!ck||ck.includes(".."))return jr({ok:false,error:"invalid_key"},400);
  // [v194 R2 NOSNIFF & STORED-XSS NEUTRALIZER]: Always send X-Content-Type-Options: nosniff & force attachment for legacy HTML/SVG/JS!
  const bH={"Access-Control-Allow-Origin":"*","Access-Control-Expose-Headers":"Content-Length","Accept-Ranges":"bytes","Cache-Control":"public, max-age=31536000, immutable","X-Content-Type-Options":"nosniff"};
  const kcSafeServeHeaders=(rawCt,hObj)=>{
    const ctLow=String(rawCt||"application/octet-stream").split(";")[0].trim().toLowerCase();
    const isDangerous=/^(?:text\/html|image\/svg\+xml|application\/xhtml\+xml|(?:text|application)\/javascript)$/.test(ctLow)||/\.(?:html?|svg|js|mjs)$/i.test(ck);
    if(isDangerous){hObj.set("Content-Type","application/octet-stream");hObj.set("Content-Disposition","attachment");}
    else{hObj.set("Content-Type",rawCt||"application/octet-stream");}
  };
  if(req.method==="HEAD"){
    const ho=await env.KC_MEDIA_BUCKET.head(ck);if(!ho)return new Response(null,{status:404,headers:{"Access-Control-Allow-Origin":"*"}});
    const hHead=new Headers(bH);hHead.set("Content-Length",String(ho.size));kcSafeServeHeaders(ho.httpMetadata&&ho.httpMetadata.contentType,hHead);
    return new Response(null,{status:200,headers:hHead});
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
  kcSafeServeHeaders(obj.httpMetadata&&obj.httpMetadata.contentType,H);
  return new Response(obj.body,{status:st,headers:H});
}
const normNuq=s=>String(s||"").replace(/\u0958/g,"क\u093C").replace(/\u0959/g,"ख\u093C").replace(/\u095A/g,"ग\u093C").replace(/\u095B/g,"ज\u093C").replace(/\u095C/g,"ड\u093C").replace(/\u095D/g,"ढ\u093C").replace(/\u095E/g,"फ\u093C").replace(/\u095F/g,"य\u093C");const isUrduW=w=>/(?:[कखगजफ]\u093C|[\u0958\u0959\u095A\u095B\u095E])/.test(String(w||""))||/(?:ियत|दारी|नामा|ख़ाना|मंद|बख़्श|पसंद|शनास|आबाद|ज़ार|स्तान|स्ताँ|गीर)$/.test(normNuq(w));
const cleanWM=r=>String(r||"").replace(/<!--[\s\S]*?-->/g," ").replace(/\{\{[^{}]*\}\}/g,m=>{const p=m.slice(2,-2).split("|");return p[0]&&/^(l|m|syn|alt|ux|t|t\+|lb|gloss|non-gloss|अर्थ)/i.test(p[0].trim())?(p[p.length-1]||""):"";}).replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g,"$1").replace(/'''?/g,"").replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim();
function parseHiWt(wt,allowStar=false){
  if(!wt)return null;const defs=[],syns=[],ants=[];let mode="d";
  for(const ln of String(wt).split("\n")){
    const t=ln.trim();
    if(/^==+.*(?:पर्यायवाची|समानार्थी|समानार्थक|पर्यायः).*==+/.test(t)){mode="s";continue;}
    if(/^==+.*(?:विलोम|विपरीतार्थी|विरुद्धार्थक).*==+/.test(t)){mode="a";continue;}
    if(/^==+.*(?:अनुवाद|उच्चारण|संदर्भ|सन्दर्भ|व्युत्पत्ति|अन्यभाषा|बाह्य|बाहरी|स्रोत|इन्हें भी|सम्बन्धित|उदाहरण|प्रयोग).*==+/.test(t)){mode="x";continue;}
    if(/^==+/.test(t)){mode="d";continue;}
    if(mode==="d"&&(/^#(?![*:#])/.test(t)||(allowStar&&/^\*(?!\*)/.test(t)))&&defs.length<4){
      if(/https?:\/\/|www\.|\.com|\.org|\.html|archive\.org/i.test(t))continue;
      const c=cleanWM(t.replace(/^[#*]+\s*/,"")).replace(/\[https?:\/\/[^\]]+\]/gi,"").trim();
      if(c.length>=2&&c.length<=220&&/[ऀ-ॿ]/.test(c)&&!/https?:\/\/|www\.|\.com|\.org/i.test(c))defs.push(c);
    }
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
    const sr=await fTo(`https://${host}/w/api.php?action=query&list=search&srlimit=5&format=json&srsearch=${encodeURIComponent(t)}`,{headers:hdr},3500);
    if(sr.ok){
      const sd=await sr.json().catch(()=>null),hits=(sd&&sd.query&&sd.query.search)||[];
      const tFlat=normNuq(t).replace(/\u093C/g,"").trim().toLowerCase();
      const exactHit=hits.find(h=>h&&h.title&&normNuq(h.title).replace(/\u093C/g,"").trim().toLowerCase()===tFlat);
      if(exactHit&&exactHit.title)wt=await grab(exactHit.title);
    }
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

// [v204 CLEANUP]: Removed unused dead getWikidataTrilingual()
const kcDictR2Key=k=>{
  let h=2166136261;const s=String(k||"").toLowerCase();
  for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}
  return `dict/v4/${(h>>>0).toString(36)}_${s.length}.json`;
};
async function handleDictShard(req,env,ctx,rawKey){
  if(!env||!env.KC_MEDIA_BUCKET)return jr({ok:false,error:"shards_not_hosted"},404);
  let sk="";try{sk=decodeURIComponent(String(rawKey||"").trim());}catch(e){return jr({ok:false,error:"invalid_key"},400);}
  if(!sk||sk.includes("..")||sk.includes("/")||sk.length>16)return jr({ok:false,error:"invalid_key"},400);
  const cu=new URL(req.url);cu.pathname=`/dict/shard/${encodeURIComponent(sk)}`;cu.search="";
  const ck=new Request(cu.toString(),{method:"GET"});let ec=null;try{ec=caches.default;}catch(e){}
  if(ec){const h=await ec.match(ck);if(h)return new Response(await h.text(),{status:200,headers:Object.assign({},CORS,{"Cache-Control":"public, max-age=604800, s-maxage=2592000","X-KC-Shard":"HIT-EDGE"})});}
  const obj=await env.KC_MEDIA_BUCKET.get(`dict/shards/${sk}.json`).catch(()=>null);
  if(!obj){
    const rp404=jr({ok:false,error:"shard_missing"},404,{"Cache-Control":"public, max-age=21600, s-maxage=21600","X-KC-Shard":"MISS-404-CACHED"});
    if(ec&&ctx&&typeof ctx.waitUntil==="function")ctx.waitUntil(ec.put(ck,rp404.clone()).catch(()=>{}));
    return rp404;
  }
  const txt=await obj.text();
  const rp=new Response(txt,{status:200,headers:Object.assign({},CORS,{"Cache-Control":"public, max-age=604800, s-maxage=2592000","X-KC-Shard":"HIT-R2"})});
  if(ec&&ctx&&typeof ctx.waitUntil==="function")ctx.waitUntil(ec.put(ck,rp.clone()).catch(()=>{}));
  return rp;
}
async function lookupDict(req,env,ctx){
  const q=normNuq(new URL(req.url).searchParams.get("q")||"").replace(/[।॥,|!?;:"“”‘’()—–\[\]\/\\.]+/g,"").trim().slice(0,60);
  if(!q)return jr({ok:false,error:"empty_query"},400);
  const qNorm=q.replace(/श्रृ/g,"शृ").replace(/ङ्(?=[कखगघ])/g,"ं").replace(/ञ्(?=[चछजझ])/g,"ं").replace(/ण्(?=[टठडढ])/g,"ं").replace(/न्(?=[तथदध])/g,"ं").replace(/म्(?=[पफबभ])/g,"ं");
  const cu=new URL(req.url);cu.pathname="/dict/lookup";cu.search="?v=15&q="+encodeURIComponent(qNorm.toLowerCase());
  const r2DictKey=kcDictR2Key(qNorm);
  const kvDictKey="dict_v3_"+qNorm.toLowerCase().slice(0,48);
  const kvDictKeyV1="dict_v1_"+qNorm.toLowerCase().slice(0,48);
  const ck=new Request(cu.toString(),{method:"GET"});let ec=null;try{ec=caches.default;}catch(e){}
  if(ec){const h=await ec.match(ck);if(h)return new Response(await h.text(),{status:200,headers:Object.assign({},CORS,{"Cache-Control":"public, max-age=604800, s-maxage=2592000","X-KC-Dict-Cache":"HIT-EDGE"})});}
  const nn=normNuq(qNorm).replace(/\u093C/g,""),isLat=/^[a-zA-Z\s'-]+$/.test(q),isAr=/[\u0600-\u06FF]/.test(q),stem=stemHiUr(qNorm);
  // [v149 PERMANENT R2 CACHE FIRST]: 10GB free, 1M writes/month -> ZERO KV daily write exhaustion!
  if(env&&env.KC_MEDIA_BUCKET){
    try{
      const r2Obj=await env.KC_MEDIA_BUCKET.get(r2DictKey);
      if(r2Obj){
        const parsedR2=JSON.parse(await r2Obj.text());
        if(parsedR2&&parsedR2.meaning){
          const rpR2=jr(Object.assign({ok:true,found:true,word:q},parsedR2),200,{"Cache-Control":"public, max-age=604800, s-maxage=2592000","X-KC-Dict-Cache":"HIT-R2"});
          if(ec&&ctx&&typeof ctx.waitUntil==="function")ctx.waitUntil(ec.put(ck,rpR2.clone()).catch(()=>{}));
          return rpR2;
        }
      }
    }catch(eR2D){}
  }
  if(env&&env.KC_BHAV_KV){
    try{
      const kvHit=(await env.KC_BHAV_KV.get(kvDictKey))||(await env.KC_BHAV_KV.get(kvDictKeyV1));
      if(kvHit){
        const parsedKv=JSON.parse(kvHit);
        if(parsedKv&&parsedKv.meaning&&!String(parsedKv.source||"").includes("विकीडेटा")){
          const rpKv=jr(Object.assign({ok:true,found:true,word:q,sanskritSyns:Array.isArray(parsedKv.sanskritSyns)?parsedKv.sanskritSyns:[]},parsedKv),200,{"Cache-Control":"public, max-age=604800, s-maxage=2592000","X-KC-Dict-Cache":"HIT-KV"});
          if(ec&&ctx&&typeof ctx.waitUntil==="function")ctx.waitUntil(ec.put(ck,rpKv.clone()).catch(()=>{}));
          return rpKv;
        }
      }
    }catch(eKvD){}
  }
  try{
    const sa=getSA(env),tk=await getTok(sa);
    const sanQ=String(q||"").trim().replace(/\//g,"_").replace(/^\.+$/g,m=>"dot_"+m.length).replace(/[\\#?%\[\]]+/g,"_").slice(0,120);
    let fd=await getDoc(sa.project_id,tk,`kavya_chaupal_data/shabdakosh/items/${encodeURIComponent(sanQ)}`).catch(()=>null);
    if(!fd&&sanQ!==q)fd=await getDoc(sa.project_id,tk,`kavya_chaupal_data/shabdakosh/items/${encodeURIComponent(q)}`).catch(()=>null);
    if(fd&&fd.meaning&&(!fd.autoDiscovered||fd.adminVerified)){
      const rp=jr({ok:true,found:true,word:fd.word||q,meaning:fd.meaning,origin:fd.origin||"हिं",sanskritSyns:Array.isArray(fd.sanskritSyns)?fd.sanskritSyns:[],hindiSyns:Array.isArray(fd.hindiSyns)?fd.hindiSyns:[],urduSyns:Array.isArray(fd.urduSyns)?fd.urduSyns:[],antonym:fd.antonym||"",wazan:fd.wazan||"",source:"काव्य चौपाल क्लाउड शब्दकोश"},200,{"Cache-Control":"public, max-age=3600, s-maxage=86400","X-KC-Dict-Cache":"CLOUD-FS"});
      if(ec&&ctx&&typeof ctx.waitUntil==="function")ctx.waitUntil(ec.put(ck,rp.clone()).catch(()=>{}));
      return rp;
    }
  }catch(e){}
  // [v159 ZERO-WASTE DICTIONARY LAYER]: Removed unused Wikidata double-fetch (saves 2 external subrequests & up to 6s per miss!)
  const[w1,w2,urW,saW,ew,wk,fda]=await Promise.all([
    !isAr?getWt("hi.wiktionary.org",qNorm,true).catch(()=>""):Promise.resolve(""),
    (!isAr&&nn!==qNorm)?getWt("hi.wiktionary.org",nn).catch(()=>""):Promise.resolve(""),
    isAr?getWt("ur.wiktionary.org",q,true).catch(()=>""):Promise.resolve(""),
    (!isLat&&!isAr)?getWt("sa.wiktionary.org",q,true).catch(()=>""):Promise.resolve(""),
    getWt("en.wiktionary.org",q).catch(()=>""),
    (!isLat&&!isAr)?getHiWiki(q).catch(()=>""):Promise.resolve(""),
    getFreeDictApi(isLat?"en":(isAr?"ur":"hi"),q).catch(()=>null)
  ]);
  // [v158 ZERO-WIKIDATA-POLLUTION DICTIONARY PRIORITY]: NEVER use Wikidata entity descriptions as word meanings!
  // True Dictionaries FIRST: hi.wiktionary (nuqta-aware) -> sa.wiktionary -> en.wiktionary -> FreeDictAPI -> ur.wiktionary -> stem -> R2-Permanent AI Lexicographer -> Wikipedia LAST!
  const ph=parseHiWt(w1||w2,false),psa=parseHiWt(saW,true),pe=parseEnWt(ew);
  let meaning=(ph&&ph.meaning)||(psa&&psa.meaning)||"",origin=(ph&&ph.origin)||(psa?"सं":"")||(pe&&pe.origin)||(isAr||isUrduW(q)?"उ":"हिं"),source=(ph&&ph.source)||(psa?"संस्कृत विक्शनरी (CC BY-SA)":""),antonym=(ph&&ph.antonym)||(psa&&psa.antonym)||"";
  const syns=[...new Set([...((ph&&ph.syns)||[]),...((psa&&psa.syns)||[]),...((pe&&pe.syns)||[]),...((fda&&fda.syns)||[])].filter(w=>w&&w!==q&&/[ऀ-ॿ]/.test(w)))].slice(0,12);
  let wdUr=[];
  const enDef=(pe&&pe.enMeaning)||(fda&&fda.enMeaning)||"";
  if(!meaning&&enDef){
    const ht=await trGTX(enDef,"en","hi").catch(()=>"");
    if(ht&&/[ऀ-ॿ]/.test(ht)){meaning=ht;source=pe?"अंग्रेज़ी विक्शनरी (CC BY-SA)":"FreeDictionaryAPI / Wiktionary (CC BY-SA)";}
  }
  if(!meaning&&urW){
    const urTr=await trGTX(cleanWM(urW.slice(0,400)),"ur","hi").catch(()=>"");
    if(urTr&&/[ऀ-ॿ]/.test(urTr)){meaning=urTr.slice(0,220);origin="उ";source="उर्दू विक्शनरी (CC BY-SA)";}
  }
  if(!meaning&&stem&&!isLat&&!isAr){
    const stW=await getWt("hi.wiktionary.org",stem,false).catch(()=>"");
    const pst=parseHiWt(stW,false);
    if(pst&&pst.meaning){meaning=`(मूल रूप ‘${stem}’): ${pst.meaning}`;source="हिंदी विक्शनरी रूप-मूल (CC BY-SA)";}
  }
  if(!meaning&&(isLat||isAr)){const hd=await trGTX(q,isAr?"ur":"en","hi").catch(()=>"");if(hd&&/[ऀ-ॿ]/.test(hd)){meaning=hd;origin=isAr?"उ":"अं→हिं";source="विश्व द्विभाषी शब्दकोश";}}
  // [v158 R2-PERMANENT AI LEXICOGRAPHER]: Runs when real dictionaries lacked meaning (cached permanently in R2 dict/v4/ -> 0 repeat burn!)
  let aiSynsSa=[], aiSynsHi=[], aiSynsUr=[];
  if(!meaning&&env&&env.AI&&!kcCfExhausted()){
    try{
      const sysLex="You are an authoritative Sanskrit, Hindi, and Urdu poetic lexicographer for Kavya Chaupal. Given ANY word, reply ONLY with compact valid JSON (no markdown, no extra text): {\"found\":true,\"meaning\":\"सटीक व प्रामाणिक शुद्ध हिन्दी अर्थ (1-2 स्पष्ट वाक्य)\",\"origin\":\"हिं\" or \"उ\" or \"सं\",\"sanskritSyns\":[\"संस्कृत शब्द 1\",\"संस्कृत शब्द 2\"],\"hindiSyns\":[\"हिन्दी पर्याय 1\",\"हिन्दी पर्याय 2\"],\"urduSyns\":[\"उर्दू शब्द 1\",\"उर्दू शब्द 2\"],\"antonym\":\"विलोम शब्द या खाली\"}. Use Devanagari with proper nuqta for Urdu words. Never confuse a word with a broader category. If gibberish, reply {\"found\":false}.";
      const aiRes=await env.AI.run("@cf/meta/llama-3.1-8b-instruct-fast",{
        messages:[{role:"system",content:sysLex},{role:"user",content:"शब्द: "+qNorm}],
        max_tokens:280,
        temperature:0.12
      });
      const rawAi=String((aiRes&&(aiRes.response||(aiRes.choices&&aiRes.choices[0]&&aiRes.choices[0].message&&aiRes.choices[0].message.content)))||"").trim();
      const jm=rawAi.match(/\{[\s\S]*\}/);
      if(jm){
        const jd=JSON.parse(jm[0]);
        if(jd&&jd.found!==false&&typeof jd.meaning==="string"&&jd.meaning.trim().length>=2&&/[ऀ-ॿ]/.test(jd.meaning)){
          meaning=jd.meaning.trim().slice(0,260);
          if(jd.origin==="उ"||jd.origin==="सं"||jd.origin==="हिं") origin=jd.origin;
          if(Array.isArray(jd.sanskritSyns)) aiSynsSa=jd.sanskritSyns.map(x=>String(x||"").trim()).filter(x=>x&&x!==q&&/[ऀ-ॿ]/.test(x)).slice(0,8);
          if(Array.isArray(jd.hindiSyns)) aiSynsHi=jd.hindiSyns.map(x=>String(x||"").trim()).filter(x=>x&&x!==q&&/[ऀ-ॿ]/.test(x)).slice(0,8);
          if(Array.isArray(jd.urduSyns)) aiSynsUr=jd.urduSyns.map(x=>String(x||"").trim()).filter(x=>x&&x!==q&&/[ऀ-ॿ]/.test(x)).slice(0,8);
          if(!antonym&&typeof jd.antonym==="string"&&/[ऀ-ॿ]/.test(jd.antonym)) antonym=jd.antonym.trim().slice(0,60);
          source="काव्य चौपाल साहित्यिक महाकोश (AI सत्यापित)";
        }
      }
    }catch(eAiLex){kcCheckCfQuota(eAiLex&&eAiLex.message);}
  }
  if(!meaning&&wk){meaning=wk;source="हिन्दी विकिपीडिया साहित्य कोश (CC BY-SA)";}
  const sanskritSyns=[...new Set([...((psa&&psa.syns)||[]),...aiSynsSa].filter(w=>w&&w!==q&&/[ऀ-ॿ]/.test(w)))].slice(0,8);
  const preUr=syns.filter(w=>isUrduW(w)), preHi=syns.filter(w=>!isUrduW(w));
  const urduSyns=[...new Set([...preUr,...wdUr.filter(w=>/[ऀ-ॿ]/.test(w)),...aiSynsUr])].slice(0,8);
  const hindiSyns=[...new Set([...preHi,...aiSynsHi])].slice(0,8);
  const out={ok:true,found:Boolean(meaning),word:q,meaning:meaning||"",origin,sanskritSyns,hindiSyns,urduSyns,antonym,source:source||"काव्य चौपाल विश्व शब्दकोश (CC BY-SA)"};
  const rp=jr(out,200,{"Cache-Control":out.found?"public, max-age=604800, s-maxage=2592000":"public, max-age=600, s-maxage=1200","X-KC-Dict-Cache":out.found?"MISS-LIVE":"MISS-EMPTY"});
  if(out.found){
    if(ec&&ctx&&typeof ctx.waitUntil==="function")ctx.waitUntil(ec.put(ck,rp.clone()).catch(()=>{}));
    const storeVal=JSON.stringify({word:q,meaning:out.meaning,origin:out.origin,sanskritSyns:out.sanskritSyns,hindiSyns:out.hindiSyns,urduSyns:out.urduSyns,antonym:out.antonym,source:out.source});
    if(env&&env.KC_MEDIA_BUCKET){
      const putR2=env.KC_MEDIA_BUCKET.put(r2DictKey,storeVal,{httpMetadata:{contentType:"application/json; charset=utf-8"}}).catch(()=>{});
      if(ctx&&typeof ctx.waitUntil==="function")ctx.waitUntil(putR2);
    } else if(env&&env.KC_BHAV_KV){
      const putKv=env.KC_BHAV_KV.put(kvDictKey,storeVal,{expirationTtl:365*86400}).catch(()=>{});
      if(ctx&&typeof ctx.waitUntil==="function")ctx.waitUntil(putKv);
    }
  }
  return rp;
}


// [v148 SCHOLARLY NEURO-AI CHAT ENDPOINT]: Direct accurate Hindi answers via Cloudflare Workers AI (+ Groq fallback) with 6-hr Edge cache!
const _aiChatRateMap = new Map();
// [v159 FULL-TEXT DUAL-FNV CACHE KEY]: Prevents Edge/R2 cache collisions on long prompts (e.g. AI Deep Spelling Review of different poems!)
function kcAiFullHash(str) {
  const s = String(str || "");
  let h1 = 2166136261, h2 = 33554467;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 ^= c; h1 = Math.imul(h1, 16777619);
    h2 ^= (c + (i & 255)); h2 = Math.imul(h2, 2654435761);
  }
  return `${(h1 >>> 0).toString(36)}_${(h2 >>> 0).toString(36)}_${s.length}`;
}
async function handleAiChat(req, env, ctx) {
  let b = {};
  try { b = await req.json(); } catch (e) { return jr({ ok: false, error: "invalid_json" }, 400); }
  const mode = String((b && b.mode) || "chat").trim().toLowerCase();
  const q = String(b.q || b.question || "").trim().slice(0, 2400);
  if (!q || q.length < 2) return jr({ ok: false, error: "empty_query" }, 400);
  const normQ = q.toLowerCase().replace(/\s+/g, " ").trim();
  const fullHash = kcAiFullHash(mode + "|" + normQ);
  const base = new URL(req.url).origin;
  const ck = new Request(`${base}/ai/chat?v=2&h=${encodeURIComponent(fullHash)}`, { method: "GET" });
  let ec = null; try { ec = caches.default; } catch (e) {}
  if (ec) {
    const hit = await ec.match(ck);
    if (hit) return new Response(await hit.text(), { status: 200, headers: Object.assign({}, CORS, { "Cache-Control": "public, max-age=2592000", "X-KC-AI-Cache": "HIT-EDGE" }) });
  }
  const r2AiKey = `ai_chat/v2/${fullHash}.json`;
  const allowR2Persist = (mode !== "proofread" && normQ.length <= 180);
  if (allowR2Persist && env && env.KC_MEDIA_BUCKET) {
    try {
      const r2Ai = await env.KC_MEDIA_BUCKET.get(r2AiKey);
      if (r2Ai) {
        const txtR2Ai = await r2Ai.text();
        if (txtR2Ai && txtR2Ai.length > 20) {
          const rpAiR2 = new Response(txtR2Ai, { status: 200, headers: Object.assign({}, CORS, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=2592000", "X-KC-AI-Cache": "HIT-R2" }) });
          if (ec && ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(ec.put(ck, rpAiR2.clone()).catch(() => {}));
          return rpAiR2;
        }
      }
    } catch (eR2Ai) {}
  }
  // [v153 NEURON-ABUSE RATE LIMIT]: Max 15 uncached AI questions per 10 min per IP (cached hits stay unlimited!)
  const ipKey = String(req.headers.get("CF-Connecting-IP") || req.headers.get("x-forwarded-for") || "anon").split(",")[0].trim().slice(0, 64);
  const nowRl = Date.now();
  if (_aiChatRateMap.size > 400) {
    for (const [k, v] of _aiChatRateMap.entries()) { if (!v || nowRl - v.s > 600000) _aiChatRateMap.delete(k); }
  }
  let rEnt = _aiChatRateMap.get(ipKey);
  if (!rEnt || (nowRl - rEnt.s) > 600000) rEnt = { s: nowRl, c: 0 };
  if (rEnt.c >= 15) return jr({ ok: false, error: "rate_limited" }, 429);
  rEnt.c++;
  _aiChatRateMap.set(ipKey, rEnt);
  const sysPrompt = (mode === "proofread")
    ? "तुम हिन्दी वर्तनी और देवनागरी साहित्य के प्रामाणिक प्रूफ़रीडर हो। दी गई कविता में केवल वास्तविक वर्तनी अशुद्धियाँ (स/श/ष, मात्रा, हलन्त, संयुक्ताक्षर त्रुटि) पहचानकर संक्षिप्त बिन्दुओं में 'अशुद्ध → शुद्ध (कारण)' बताओ। शुद्ध शब्दों या अवधी/ब्रज/उर्दू काव्य-प्रयोगों को गलत मत ठहराओ। यदि कोई अशुद्धि न हो तो 'कोई अशुद्धि नहीं मिली' लिखो।"
    : "तुम 'काव्य चौपाल' भारतीय साहित्य, इतिहास, संस्कृति, हिन्दी-संस्कृत-उर्दू भाषा और सामान्य ज्ञान के अत्यन्त विद्वान व प्रामाणिक AI सहायक हो। प्रश्न का सीधा, तथ्यपरक, सटीक और स्पष्ट उत्तर शुद्ध देवनागरी हिन्दी में (4 से 8 वाक्यों या संक्षिप्त बिन्दुओं में) दो। कोई अप्रासंगिक जानकारी या मनगढ़न्त बात कभी मत लिखो। यदि कोई शब्द-अर्थ पूछे तो उसका सटीक अर्थ तथा संस्कृत, हिन्दी व उर्दू समतुल्य शब्द भी बताओ। यदि कोई कविता/दोहा/मुक्तक लिखने को कहे तो सुन्दर, लयबद्ध और मौलिक काव्य रचो।";
  let answer = "";
  let engine = "";
  if (env && env.AI && !kcCfExhausted()) {
    const cfModels = ["@cf/meta/llama-3.1-8b-instruct-fast", "@cf/meta/llama-3.2-3b-instruct"];
    for (const mdl of cfModels) {
      if (answer || kcCfExhausted()) break;
      try {
        const rAi = await env.AI.run(mdl, {
          messages: [{ role: "system", content: sysPrompt }, { role: "user", content: q }],
          max_tokens: 480,
          temperature: 0.22
        });
        const txt = String((rAi && (rAi.response || (rAi.choices && rAi.choices[0] && rAi.choices[0].message && rAi.choices[0].message.content))) || "").trim();
        if (txt && txt.length >= 4) { answer = txt; engine = mdl; }
      } catch (eCfC) { kcCheckCfQuota(eCfC && eCfC.message); }
    }
  }
  if (!answer && env && env.GROQ_API_KEY) {
    try {
      const rG = await fTo("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${env.GROQ_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model: "llama-3.3-70b-versatile", messages: [{ role: "system", content: sysPrompt }, { role: "user", content: q }], max_tokens: 480, temperature: 0.25 })
      }, 9500);
      if (rG && rG.ok) {
        const dG = await rG.json().catch(() => null);
        const tG = String((dG && dG.choices && dG.choices[0] && dG.choices[0].message && dG.choices[0].message.content) || "").trim();
        if (tG && tG.length >= 8) { answer = tG; engine = "groq_llama"; }
      }
    } catch (eGr) {}
  }
  if (!answer) return jr({ ok: false, error: "ai_unavailable" }, 503);
  const resp = jr({ ok: true, answer, engine }, 200, { "Cache-Control": "public, max-age=2592000", "X-KC-AI-Cache": "MISS-LIVE" });
  if (ec && ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(ec.put(ck, resp.clone()).catch(() => {}));
  if (allowR2Persist && env && env.KC_MEDIA_BUCKET && ctx && typeof ctx.waitUntil === "function") {
    ctx.waitUntil(env.KC_MEDIA_BUCKET.put(r2AiKey, JSON.stringify({ ok: true, answer, engine }), { httpMetadata: { contentType: "application/json; charset=utf-8" } }).catch(() => {}));
  }
  return resp;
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

const KC_AUDIO_RAW_BASE = "https://raw.githubusercontent.com/ashmitdwivedi01-collab/kavya-chaupal-android/main/audio-library/";

async function handleStageAudio(req, ctx, fileName) {
  const safeName = String(fileName || "").replace(/[^a-zA-Z0-9._-]/g, "");
  if (!safeName || !/\.(?:m4a|mp3|ogg|wav)$/i.test(safeName)) {
    return new Response("Not Found", { status: 404, headers: { "Access-Control-Allow-Origin": "*" } });
  }
  const srcUrl = KC_AUDIO_RAW_BASE + encodeURIComponent(safeName);
  const rangeHdr = req.headers.get("Range") || "";
  const fetchHdrs = { "User-Agent": "KavyaChaupal-AudioEdge/1.0.4" };
  if (rangeHdr) fetchHdrs["Range"] = rangeHdr;
  const _saCtrl = (typeof AbortController !== "undefined") ? new AbortController() : null;
  const _saTmr = _saCtrl ? setTimeout(() => { try { _saCtrl.abort(); } catch (eAb) {} }, 8000) : null;
  try {
    const _saOpts = { method: req.method === "HEAD" ? "HEAD" : "GET", headers: fetchHdrs, cf: { cacheEverything: true, cacheTtl: 2592000 } };
    if (_saCtrl) _saOpts.signal = _saCtrl.signal;
    const upstream = await fetch(srcUrl, _saOpts);
    if (_saTmr) clearTimeout(_saTmr);
    if (!upstream.ok && upstream.status !== 206) {
      return new Response("Audio Not Found", { status: upstream.status, headers: { "Access-Control-Allow-Origin": "*" } });
    }
    const ct = safeName.endsWith(".mp3") ? "audio/mpeg" : (safeName.endsWith(".ogg") ? "audio/ogg" : "audio/mp4");
    const outH = new Headers({
      "Content-Type": ct,
      "Accept-Ranges": "bytes",
      "Cache-Control": "public, max-age=31536000, immutable",
      "Access-Control-Allow-Origin": "*"
    });
    const cl = upstream.headers.get("Content-Length");
    const cr = upstream.headers.get("Content-Range");
    if (cl) outH.set("Content-Length", cl);
    if (cr) outH.set("Content-Range", cr);
    return new Response(req.method === "HEAD" ? null : upstream.body, { status: upstream.status, headers: outH });
  } catch (e) {
    if (_saTmr) clearTimeout(_saTmr);
    return new Response("Audio Stream Error", { status: 502, headers: { "Access-Control-Allow-Origin": "*" } });
  }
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

// [v299 ZERO-QUOTA-LEAK DEEP-LINK META]: RAM -> KV catalog_backup -> Edge 10-min cache -> rate-limited FS fallback (0 bot quota burn!)
async function fetchDeepLinkMetaFromFirestore(env, dlType, dlId, req, ctx) {
  if (!dlId || !env) return null;
  try {
    if (dlType === "swarsabha") {
      const kvRm = await kcKvReadJson(env, SS_KV_ROOM_PREFIX + dlId);
      if (kvRm && (kvRm.title || kvRm.hostName)) {
        return { title: String(kvRm.title || ""), sub: String(kvRm.hostName || ""), excerpt: "" };
      }
    }
    const catMap = { poem: { part: "core", key: "poems" }, video: { part: "extra", key: "videos" }, ebook: { part: "extra", key: "ebooks" }, event: { part: "extra", key: "events" } };
    const cm = catMap[dlType];
    const extractMeta = (doc) => doc ? {
      title: String(doc.title || doc.name || ""),
      sub: String(doc.poet || doc.hostName || doc.author || doc.lowerThirdPoet || doc.category || ""),
      excerpt: String(doc.content || doc.description || "")
    } : null;
    if (cm) {
      if (_mc[cm.part] && _mc[cm.part].b && _mc[cm.part].b.length > 40) {
        try {
          const pj = JSON.parse(_mc[cm.part].b);
          const hit = Array.isArray(pj[cm.key]) ? pj[cm.key].find(x => x && String(x.id) === String(dlId)) : null;
          if (hit) return extractMeta(hit);
        } catch (_) {}
      }
      if (env.KC_BHAV_KV) {
        try {
          const rawKv = await env.KC_BHAV_KV.get(`catalog_backup_${cm.part}`).catch(() => null);
          if (rawKv && rawKv.length > 40) {
            const kj = JSON.parse(rawKv);
            const hitK = Array.isArray(kj[cm.key]) ? kj[cm.key].find(x => x && String(x.id) === String(dlId)) : null;
            if (hitK) return extractMeta(hitK);
          }
        } catch (_) {}
      }
    }
    let ec = null; try { ec = caches.default; } catch (_) {}
    const originUrl = req ? new URL(req.url).origin : "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev";
    const metaCk = new Request(`${originUrl}/dl-meta/${encodeURIComponent(dlType)}/${encodeURIComponent(dlId)}`, { method: "GET" });
    if (ec) {
      const mHit = await ec.match(metaCk).catch(() => null);
      if (mHit) {
        const mj = await mHit.json().catch(() => null);
        return (mj && mj._miss) ? null : mj;
      }
    }
    if (req && !kcCheckRateLimit("dl_meta", req, 20, 300000)) return null;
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
    if (!r.ok) {
      if (r.status === 404 && ec && ctx && typeof ctx.waitUntil === "function") {
        ctx.waitUntil(ec.put(metaCk, new Response(JSON.stringify({ _miss: true }), { status: 200, headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=120, s-maxage=120" } })).catch(() => {}));
      }
      return null;
    }
    const j = await r.json().catch(() => null);
    const f = (j && j.fields) || {};
    const sv = k => (f[k] && (f[k].stringValue || "")) || "";
    const metaOut = {
      title: sv("title") || sv("name") || "",
      sub: sv("poet") || sv("hostName") || sv("author") || sv("lowerThirdPoet") || sv("category") || "",
      excerpt: sv("content") || sv("description") || ""
    };
    if (ec && ctx && typeof ctx.waitUntil === "function") {
      ctx.waitUntil(ec.put(metaCk, new Response(JSON.stringify(metaOut), { status: 200, headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=600, s-maxage=600" } })).catch(() => {}));
    }
    return metaOut;
  } catch (_) { return null; }
}

async function handleSmartDeepLinkPage(req, env, path, ctx) {
  const u = new URL(req.url);
  const sp = u.searchParams;
  let dlType = (sp.get("type") || sp.get("kind") || "").trim().toLowerCase();
  let dlId = (sp.get("id") || sp.get("roomId") || sp.get("poemId") || "").trim();
  let dlMode = (sp.get("m") || sp.get("mode") || "").trim().toLowerCase();
  let dlTitle = (sp.get("t") || sp.get("title") || "").trim();
  let dlSub = (sp.get("sub") || sp.get("poet") || sp.get("host") || "").trim();
  const isFallback = sp.get("fallback") === "1";

  const kcSafeDecUri = s => { try { return decodeURIComponent(String(s || "")); } catch (e) { return String(s || ""); } };
  // Support clean short paths: /p/:id, /s/:id, /poet/:id, /v/:id, /b/:id, /e/:id
  if (!dlType) {
    if (path.startsWith("/p/")) { dlType = "poem"; dlId = kcSafeDecUri(path.slice(3)); }
    else if (path.startsWith("/s/")) { dlType = "swarsabha"; dlId = kcSafeDecUri(path.slice(3)); }
    else if (path.startsWith("/poet/")) { dlType = "poet"; dlId = kcSafeDecUri(path.slice(6)); }
    else if (path.startsWith("/v/")) { dlType = "video"; dlId = kcSafeDecUri(path.slice(3)); }
    else if (path.startsWith("/b/")) { dlType = "ebook"; dlId = kcSafeDecUri(path.slice(3)); }
    else if (path.startsWith("/e/")) { dlType = "event"; dlId = kcSafeDecUri(path.slice(3)); }
    else if (path === "/install" || path === "/download") { dlType = "app"; }
  }
  if (!dlType) dlType = "app";

  let liveExcerpt = "";
  if (dlId && (!dlTitle || dlType === "poem")) {
    const fsMeta = await fetchDeepLinkMetaFromFirestore(env, dlType, dlId, req, ctx);
    if (fsMeta) {
      if (!dlTitle && fsMeta.title) dlTitle = fsMeta.title;
      if (!dlSub && fsMeta.sub) dlSub = fsMeta.sub;
      if (fsMeta.excerpt) liveExcerpt = fsMeta.excerpt.replace(/\s+/g, " ").slice(0, 140);
    }
  }

  const labelMap = {
    poem: { badge: "📜 काव्य रचना", defTitle: "काव्य चौपाल पर सारस्वत कविता पढ़ें", cta: "📖 ऐप में कविता खोलें" },
    swarsabha: { badge: dlMode === "replay" ? "🎧 स्वर-सभा रिप्ले" : "🔴 सजीव स्वर-सभा", defTitle: "काव्य चौपाल स्वर-सभा आमंत्रण", cta: dlMode === "replay" ? "🎧 ऐप में रिप्ले सुनें" : "🎙️ स्वर-सभा में जुड़ें" },
    poet: { badge: "✒️ कवि परिचय", defTitle: dlId || "काव्य चौपाल के रचनाकार", cta: "👤 ऐप में कवि प्रोफ़ाइल खोलें" },
    video: { badge: "🎬 काव्य प्रस्तुति", defTitle: "काव्य चौपाल वीडियो मंच", cta: "▶️ ऐप में वीडियो देखें" },
    ebook: { badge: "📚 पुस्तक / PDF", defTitle: "काव्य चौपाल पुस्तक लाइब्रेरी", cta: "📖 ऐप में पुस्तक पढ़ें" },
    event: { badge: "📅 साहित्यिक कार्यक्रम", defTitle: "काव्य चौपाल आगामी आयोजन", cta: "📅 ऐप में कार्यक्रम देखें" },
    studio: { badge: "🎙️ चौपाल लाइव स्टूडियो", defTitle: "लाइव मंच अतिथि निमंत्रण", cta: "🎙️ स्टूडियो में जुड़ें" },
    jayanti: { badge: "🪔 साहित्यकार जयंती", defTitle: "आज के विशेष साहित्यकार", cta: "🪔 ऐप में शुभकामना देखें" },
    competition: { badge: "🏆 काव्य प्रतियोगिता", defTitle: "स्वरचित काव्यपाठ प्रतियोगिता", cta: "🏆 प्रतियोगिता में जुड़ें" },
    app: { badge: "🪔 काव्य चौपाल ऐप", defTitle: "हिंदी साहित्य का सारस्वत डिजिटल मंच", cta: "🚀 काव्य चौपाल ऐप खोलें" }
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

  // [v299 PLAY-STORE-LIVE-BY-DEFAULT + DEFERRED INSTALL REFERRER]:
  // Installed app -> opens exact poem/Swar-Sabha/feature directly.
  // Not installed -> redirects straight to Google Play Store WITH compact referrer= so first launch auto-opens that exact poem/Swar-Sabha!
  const playStoreUrl = String((env && env.PLAY_STORE_URL) || KC_PLAY_URL_DEFAULT).trim();
  const isPlayLive = String((env && env.PLAY_STORE_LIVE) || "1").trim() !== "0";
  const refParams = new URLSearchParams();
  if (dlType && dlType !== "app") {
    refParams.set("type", dlType);
    if (dlId) refParams.set("id", dlId.slice(0, 100));
    if (dlMode) refParams.set("m", dlMode.slice(0, 20));
  }
  const refStr = refParams.toString();
  const playStoreWithRef = refStr
    ? `${playStoreUrl}${playStoreUrl.includes("?") ? "&" : "?"}referrer=${encodeURIComponent(refStr)}`
    : playStoreUrl;

  const customSchemeUrl = `kavyachaupal://open?${qParams.toString()}`;
  const intentFallbackTarget = isPlayLive ? playStoreWithRef : fallbackPageUrl;
  const androidIntentUrl = `intent://open?${qParams.toString()}#Intent;scheme=kavyachaupal;package=${KC_PKG};S.browser_fallback_url=${encodeURIComponent(intentFallbackTarget)};end`;

  const primaryInstallUrl = isPlayLive ? playStoreWithRef : KC_APK_URL;
  const primaryInstallLabel = isPlayLive ? "▶️ Google Play Store से इंस्टॉल करें" : "⬇️ काव्य चौपाल Android ऐप इंस्टॉल करें";
  const secondaryInstallHtml = isPlayLive
    ? `<a class="btn-sec" href="${kcEscHtml(KC_APK_URL)}">📦 आधिकारिक APK डाउनलोड (वैकल्पिक)</a>`
    : `<a class="btn-sec" href="${kcEscHtml(playStoreWithRef)}" target="_blank" rel="noopener">▶️ Google Play Store पेज</a>`;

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


// ================= v1.0.0 SELF-RELIANT SARASWAT 2-LINE AI & 30-CATEGORY PERMANENT VAULT ENGINE =================
let _aiCfgCache = { t: 0, cfg: null };
let _cfQuotaDay = "";
const _vaultMem = { t: 0, items: [] };
const kcUtcDay = () => new Date().toISOString().slice(0, 10);
const kcCfExhausted = () => _cfQuotaDay === kcUtcDay();
// [v136 AI-COVER RELIABILITY]: NEVER mark the entire 24-hour day exhausted on a transient 5-second per-minute rate limit!
let _cfRatePauseUntil = 0;
const kcCheckCfQuota = (s) => {
  const txt = String(s || "");
  if (/4006|daily free allocation|exceeded.*free.*neurons|neurons.*limit|quota.?exhausted/i.test(txt)) { _cfQuotaDay = kcUtcDay(); return true; }
  if (/rate.?limit|429|too many requests/i.test(txt)) { _cfRatePauseUntil = Date.now() + 8000; return false; }
  return false;
};
const kcU8ToB64 = (u8) => {
  let b = "";
  for (let i = 0; i < u8.length; i += 0x8000) b += String.fromCharCode(...u8.subarray(i, i + 0x8000));
  return btoa(b);
};
const kcHash32 = (str) => {
  let h = 2166136261;
  const s = String(str || "kc");
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0);
};
const kcFirstTwoLines = (text) => String(text || "").split(/\r?\n/).map(s => s.trim()).filter(Boolean).slice(0, 2).join("\n");

// 30 Complete Hindi Poetry Categories (100% Self-Owned Permanent Vault + Bespoke Cloudflare FLUX AI Prompts — ZERO External APIs!)
const KC_GALLERY_SPEC = {
  kavi_lekhani: {
    group: "कवि, मंच एवं चिन्तन", label: "कवि, कविता एवं लेखनी",
    prompts: [
      "thoughtful Indian poet writing Hindi verses with a classic brass fountain pen on cream paper beside a softly glowing clay diya lamp at dusk",
      "close-up of an ornate fountain pen, open vintage poetry diary and brass inkpot in warm golden candlelight",
      "poet seated by a carved wooden window at dawn with notebook and cup of tea, soft misty light"
    ]
  },
  kavya_manch: {
    group: "कवि, मंच एवं चिन्तन", label: "भव्य काव्य-मंच एवं कविता पाठ",
    prompts: [
      "grand Indian literary poetry stage (Kavi Sammelan) bathed in warm golden spotlight on a vintage microphone, atmospheric audience silhouette",
      "dignified Indian poet reciting poetry passionately at a glowing cultural stage microphone with warm amber bokeh lights",
      "intimate traditional evening Hindi poetry gathering with glowing brass lamps and warm stage drapery"
    ]
  },
  vichar_chintan: {
    group: "कवि, मंच एवं चिन्तन", label: "विचार, चिन्तन एवं आत्ममंथन",
    prompts: [
      "contemplative Indian man looking thoughtfully out a heritage wooden window at twilight, warm shadows and golden dusk",
      "solitary Indian thinker sitting quietly on a stone terrace gazing at a vast twilight sky in deep philosophical reflection",
      "serene silhouette of a person meditating in quiet reflection beside calm water at sunset"
    ]
  },
  maa: {
    group: "नारी-संसार एवं परिवार", label: "माँ, ममता एवं मातृत्व",
    prompts: [
      "heartwarming realistic portrait of a gentle elderly Indian mother in a simple cotton saree smiling with deep compassion in a warm ancestral courtyard at golden hour",
      "tender emotional scene of a loving Indian mother cuddling and playing with her smiling young child in soft morning sunlight",
      "resilient hardworking rural Indian mother in a traditional saree carrying warmth and quiet dignity at sunset in a village courtyard",
      "poignant emotional scene of an elderly Indian mother lighting an evening clay diya at a wooden doorway with tearful loving eyes"
    ]
  },
  nari_peeda: {
    group: "नारी-संसार एवं परिवार", label: "नारी की पीड़ा एवं संवेदनाएँ",
    prompts: [
      "evocative emotional portrait of an Indian woman seated by a rain-streaked wooden window in moody blue-gold twilight expressing quiet inner depth",
      "poignant silhouette of a solitary Indian woman in a traditional saree looking into evening mist beside a flickering lamp",
      "soulful cinematic fine-art portrait of an Indian woman in quiet contemplation with gentle shadows and soft warm light"
    ]
  },
  lajjashil_nari: {
    group: "नारी-संसार एवं परिवार", label: "लज्जाशील एवं पारम्परिक भारतीय नारी",
    prompts: [
      "graceful traditional Indian woman in an embroidered crimson-gold silk saree with a modest veil and gentle shy smile in golden sunlight",
      "poetic portrait of a traditional Indian woman holding brass lamp in a heritage sandstone courtyard at twilight",
      "serene Indian woman adorned in traditional bangles and cotton saree looking gracefully downward in warm morning glow"
    ]
  },
  aadhunik_nari: {
    group: "नारी-संसार एवं परिवार", label: "आधुनिक, सशक्त एवं स्वाभिमानी नारी",
    prompts: [
      "confident dignified modern Indian woman looking ahead with quiet strength against a radiant golden sunrise horizon",
      "empowered young Indian woman standing gracefully on an open terrace at dawn with books and warm morning light",
      "inspiring silhouette of a strong woman standing atop a sunlit mountain ridge embracing the morning sky"
    ]
  },
  pita_beti: {
    group: "नारी-संसार एवं परिवार", label: "पिता, बेटी एवं परिवार",
    prompts: [
      "heartwarming cinematic scene of an Indian father gently holding his young daughter's hand walking along a golden sunset village path",
      "emotional portrait of a proud Indian father smiling warmly with his daughter in soft afternoon sunlight",
      "warm joyful Indian family together on a traditional courtyard veranda bathed in golden twilight"
    ]
  },
  bachpan: {
    group: "नारी-संसार एवं परिवार", label: "बचपन एवं नन्हे बच्चे",
    prompts: [
      "nostalgic joyful Indian children floating colorful paper boats in rain puddles in a sunlit village lane",
      "happy rural Indian children flying bright kites against a warm golden evening sky",
      "innocent smiling Indian schoolchild holding slate and books in soft morning village light"
    ]
  },
  satta_kranti: {
    group: "समाज, विद्रोह एवं कर्मयोगी जीवन", label: "सत्ता से प्रश्न, क्रान्ति एवं जन-आवाज़",
    prompts: [
      "dramatic cinematic scene of a courageous silhouette raising a bright flaming torch against stormy indigo-gold twilight clouds",
      "bold symbolic fine art of a lone fearless voice standing tall before towering marble pillars bathed in dramatic dawn light",
      "glowing ember and raised hand silhouette piercing deep darkness with radiant golden-orange light"
    ]
  },
  samajik_vyangya: {
    group: "समाज, विद्रोह एवं कर्मयोगी जीवन", label: "सामाजिक विद्रूपता, अन्याय एवं कटाक्ष",
    prompts: [
      "stark poetic cinematic scene of an antique brass balance scale of justice in dramatic chiaroscuro candlelight",
      "thought-provoking evening Indian city street contrasting towering illuminated glass buildings with a solitary glowing clay lamp below",
      "moody dramatic portrait of a weary elderly street vendor under a dim twilight streetlamp"
    ]
  },
  shramik_kisan: {
    group: "समाज, विद्रोह एवं कर्मयोगी जीवन", label: "किसान, रिक्शावाला, मज़दूर एवं कुम्हार",
    prompts: [
      "dignified Indian farmer standing proudly in lush golden mustard and wheat fields bathed in misty sunrise glow",
      "humble Indian cycle-rickshaw puller resting peacefully on a warm golden-hour street with serene dignified expression",
      "traditional Indian potter shaping glowing terracotta clay pots on a spinning wooden wheel in warm sunlit courtyard",
      "hardworking Indian laborer silhouetted against dramatic fiery golden sunset sky symbolizing resilience and honor"
    ]
  },
  jeevan_sangharsh: {
    group: "समाज, विद्रोह एवं कर्मयोगी जीवन", label: "जीवन-संघर्ष, प्रेरणा एवं आशा",
    prompts: [
      "lone determined traveler walking up a misty mountain trail toward a radiant golden sunrise breaking through dark clouds",
      "single steadfast clay diya lamp burning brightly in deep stormy twilight darkness with rising golden sparks",
      "majestic eagle soaring high above misty Himalayan peaks into brilliant morning light"
    ]
  },
  guru_mitrata: {
    group: "समाज, विद्रोह एवं कर्मयोगी जीवन", label: "गुरु, शिक्षक एवं मित्रता",
    prompts: [
      "serene Indian heritage study room with wise teacher, ancient bound books and glowing brass lamp in warm amber light",
      "two lifelong friends walking side by side along a peaceful riverfront path at golden sunset",
      "traditional Indian gurukul courtyard under a grand banyan tree in soft golden morning rays"
    ]
  },
  ganesh: {
    group: "सनातन आराध्य, भक्ति एवं आध्यात्म", label: "श्री गणेश जी (मंगलाचरण)",
    prompts: [
      "divine luminous Indian fine-art painting of Lord Ganesha surrounded by fresh marigold flowers and glowing golden temple lamps",
      "serene artistic sculpture of Lord Ganesha bathed in warm saffron sunrise light and gentle incense mist"
    ]
  },
  ram_sita: {
    group: "सनातन आराध्य, भक्ति एवं आध्यात्म", label: "प्रभु श्री राम एवं माता सीता",
    prompts: [
      "majestic luminous Indian fine-art painting of Lord Rama and Mata Sita bathed in sacred golden twilight glow of Ayodhya",
      "serene devotional fine art of sacred Ayodhya Sarayu river steps glowing with thousands of evening earthen lamps"
    ]
  },
  krishna_radha: {
    group: "सनातन आराध्य, भक्ति एवं आध्यात्म", label: "श्री कृष्ण एवं श्री राधा",
    prompts: [
      "ethereal moonlit Vrindavan fine-art painting of Lord Krishna playing bamboo flute beside Radha near calm luminous Yamuna waters",
      "divine artistic close-up of a vibrant peacock feather and bamboo flute resting on lotus petals in mystic blue-gold twilight"
    ]
  },
  shiv_parvati: {
    group: "सनातन आराध्य, भक्ति एवं आध्यात्म", label: "महादेव शिव एवं माता पार्वती",
    prompts: [
      "grand cinematic devotional art of Lord Shiva in serene Himalayan Kailash snow mist under a radiant crescent moon",
      "majestic sacred Kedarnath stone temple amid snow-capped Himalayan peaks glowing in golden dawn mist"
    ]
  },
  hanuman: {
    group: "सनातन आराध्य, भक्ति एवं आध्यात्म", label: "श्री हनुमान जी",
    prompts: [
      "mighty devotional Indian fine-art painting of Lord Hanuman soaring heroically through golden saffron clouds carrying Sanjeevani peak",
      "powerful serene statue of Lord Hanuman illuminated by warm sunrise rays and sacred saffron flags"
    ]
  },
  saraswati: {
    group: "सनातन आराध्य, भक्ति एवं आध्यात्म", label: "माँ सरस्वती (विद्या एवं वाणी)",
    prompts: [
      "luminous classical Indian fine-art painting of Goddess Saraswati playing veena seated on a pure white lotus with sacred swan in morning gold",
      "serene artistic still life of a traditional Indian veena resting beside pure white lotus blossoms and glowing brass lamp"
    ]
  },
  durga: {
    group: "सनातन आराध्य, भक्ति एवं आध्यात्म", label: "माँ दुर्गा एवं शक्ति",
    prompts: [
      "majestic devotional Indian fine-art painting of Goddess Durga bathed in radiant crimson-gold aura with noble lion",
      "grand artistic illumination of Goddess Durga amidst glowing festive lamps and incense smoke"
    ]
  },
  lakshmi: {
    group: "सनातन आराध्य, भक्ति एवं आध्यात्म", label: "माँ लक्ष्मी (समृद्धि एवं सौभाग्य)",
    prompts: [
      "radiant divine Indian fine-art painting of Goddess Lakshmi seated on a blooming pink lotus surrounded by glowing golden diyas",
      "luminous blooming pink lotus floating on tranquil golden waters encircled by warm festive earthen lamps"
    ]
  },
  mandir_aarti: {
    group: "सनातन आराध्य, भक्ति एवं आध्यात्म", label: "भव्य मंदिर, पूजा एवं गंगा आरती",
    prompts: [
      "breathtaking cinematic Varanasi evening Ganga Aarti with towering golden brass fire lamps and mist rising over ancient stone ghats",
      "magnificent ancient carved Indian stone temple silhouetted against a glowing saffron-gold sunrise sky",
      "glowing row of handmade clay oil lamps (diyas) on sacred river steps with warm shimmering water reflections at dusk"
    ]
  },
  rashtrabhakti: {
    group: "राष्ट्र, प्रेम, प्रकृति एवं पर्व", label: "राष्ट्रभक्ति, तिरंगा, सेना एवं शौर्य",
    prompts: [
      "grand cinematic Indian tricolor flag billowing majestically against dramatic golden sunrise over snow-capped Himalayan peaks",
      "iconic India Gate monument in New Delhi glowing warmly at twilight beneath a rich saffron and indigo sky",
      "heroic silhouette of brave Indian soldiers standing guard on misty Himalayan ridges at dawn"
    ]
  },
  prem_shringar: {
    group: "राष्ट्र, प्रेम, प्रकृति एवं पर्व", label: "प्रेम, मिलन एवं शृंगार",
    prompts: [
      "poetic romantic golden-hour silhouette of a traditional Indian couple standing beside tranquil lake reflections",
      "velvety crimson rose with glistening morning dewdrops resting in soft warm golden bokeh light",
      "dreamy moonlit sandstone balcony decorated with jasmine garlands and softly glowing brass lantern"
    ]
  },
  virah_tanhai: {
    group: "राष्ट्र, प्रेम, प्रकृति एवं पर्व", label: "विरह, तन्हाई, अश्रु एवं स्मृति",
    prompts: [
      "melancholic twilight Indian heritage courtyard with gentle raindrops on carved window glass and a single flickering clay lamp",
      "lonely wooden bench beneath an autumn tree in misty evening twilight evoking quiet longing",
      "single glowing candle flame beside a dried rose and folded handwritten letter in deep poetic shadow"
    ]
  },
  ghazal_raat: {
    group: "राष्ट्र, प्रेम, प्रकृति एवं पर्व", label: "ग़ज़ल, रात्रि महफ़िल एवं चाँदनी",
    prompts: [
      "luminous silver full moon glowing above carved Indian sandstone arches in a deep starry indigo night sky",
      "vintage glowing brass lantern resting on a moonlit heritage terrace with delicate shadows and poetic ambience",
      "serene starlit night sky reflected over a quiet palace lake with soft lantern glow"
    ]
  },
  prakriti_gaon: {
    group: "राष्ट्र, प्रेम, प्रकृति एवं पर्व", label: "प्रकृति, गाँव, खेत, नदी एवं पर्वत",
    prompts: [
      "breathtaking golden-hour North Indian village pathway bordered by blooming yellow mustard fields and distant banyan trees",
      "serene lone wooden boat floating on misty golden Ganga river waters at sunrise",
      "majestic snow-capped Himalayan mountain peaks illuminated by warm golden morning sunlight over a green valley"
    ]
  },
  sawan_ritu: {
    group: "राष्ट्र, प्रेम, प्रकृति एवं पर्व", label: "सावन, बारिश, वसन्त एवं ऋतुएँ",
    prompts: [
      "atmospheric Indian monsoon twilight with glistening raindrops on lush emerald green leaves and dramatic dark rain clouds",
      "serene spring Indian garden bursting with blooming lotus and marigold flowers bathed in soft morning mist",
      "poetic autumn forest pathway carpeted with golden fallen leaves in warm late-afternoon light"
    ]
  },
  parv_utsav: {
    group: "राष्ट्र, प्रेम, प्रकृति एवं पर्व", label: "भारतीय पर्व एवं लोक-उत्सव",
    prompts: [
      "vibrant cinematic Diwali night courtyard glowing with hundreds of warm flickering clay oil lamps and golden festive sparkles",
      "joyful artistic clouds of vibrant pink, yellow and saffron Holi gulal colors dancing in warm sunlight",
      "magical golden riverside evening celebration with floating paper lanterns drifting across calm dark waters"
    ]
  }
};

function kcCleanImgUrl(u) {
  return String(u || "").trim().replace(/'/g, "%27");
}

async function kcGetFreeAiCfg(env) {
  const now = Date.now();
  if (_aiCfgCache.cfg && (now - _aiCfgCache.t) < 1800000) return _aiCfgCache.cfg;
  const cld = [];
  const addCld = (n, p) => { n = String(n || "").trim(); p = String(p || "").trim(); if (n && p && !cld.some(x => x.name === n && x.preset === p)) cld.push({ name: n, preset: p }); };
  let geminiKey = String((env && env.GEMINI_API_KEY) || "").trim();
  let groqKey = String((env && env.GROQ_API_KEY) || "").trim();
  if (env) {
    addCld(env.CLOUDINARY_CLOUD_NAME, env.CLOUDINARY_UPLOAD_PRESET);
    addCld(env.CLOUDINARY_BACKUP_NAME, env.CLOUDINARY_BACKUP_PRESET);
  }
  try {
    const sa = getSA(env), tk = await getTok(sa);
    const doc = await getDoc(sa.project_id, tk, "kavya_chaupal_data/settings").catch(() => null);
    if (doc) {
      addCld(doc.cloudinaryCloudName, doc.cloudinaryUploadPreset);
      addCld(doc.cloudinaryBackupName, doc.cloudinaryBackupPreset);
      if (!geminiKey && doc.geminiApiKey) geminiKey = String(doc.geminiApiKey).trim();
      if (!groqKey && doc.groqApiKey) groqKey = String(doc.groqApiKey).trim();
    }
  } catch (e) {}
  const cfg = { cld, geminiKey, groqKey };
  _aiCfgCache = { t: now, cfg };
  return cfg;
}

// ==================== SELF-OWNED PERMANENT SARASWAT VAULT (FIRESTORE — 0% EXTERNAL DEPENDENCY) ====================
async function kcListVaultAll(env, forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && _vaultMem.items.length && (now - _vaultMem.t) < 60000) return _vaultMem.items;
  try {
    const sa = getSA(env), tk = await getTok(sa);
    const docs = await listPlain(sa.project_id, tk, "kavya_chaupal_data/saraswat_art_vault/items", 3, 300).catch(() => []);
    const clean = (docs || []).filter(d => d && d.url && d.cat && !d.deleted).sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
    _vaultMem.t = now;
    _vaultMem.items = clean;
    return clean;
  } catch (e) { return _vaultMem.items || []; }
}

async function kcVerifyAdminEmail(env, email) {
  const em = ne(email);
  if (!em) return false;
  const master = ne((env && env.SUPPORT_EMAIL) || "ashmitdwivedi01@gmail.com");
  if (em === master) return true;
  try {
    const sa = getSA(env), tk = await getTok(sa);
    const admins = await listPlain(sa.project_id, tk, "kavya_chaupal_data/admins/items", 1, 120).catch(() => []);
    return admins.some(a => a && (ne(a.email) === em || ne(a.ownerEmail) === em || (Array.isArray(a.linkedEmails) && a.linkedEmails.some(le => ne(le) === em))));
  } catch (e) { return false; }
}

async function handleBhavVault(req, env, ctx) {
  if (req.method !== "POST") return jr({ ok: false, error: "POST required" }, 405);
  let b = {};
  try { b = await req.json(); } catch (e) { return jr({ ok: false, error: "invalid_json" }, 400); }
  // [v165 AUTH-HARDENED VAULT]: Require cryptographically verified Firebase Admin ID token (blocks adminEmail spoofing!)
  const authHdrV = req.headers.get("Authorization") || "";
  const idTokV = String((b && b.idToken) || (authHdrV.startsWith("Bearer ") ? authHdrV.slice(7) : "")).trim();
  const fbKeyV = String((env && env.FIREBASE_WEB_API_KEY) || "AIzaSyCnGLsegGezV0sgThrffn9lQnsrVTY6qQw").trim();
  const verifiedAdmEm = await kcVerifyFirebaseIdTokenEmail(idTokV, fbKeyV);
  if (!verifiedAdmEm || !(await kcVerifyAdminEmail(env, verifiedAdmEm))) return jr({ ok: false, error: "केवल सत्यापित एडमिन ही स्थायी सारस्वत चित्र-कोष संपादित कर सकते हैं" }, 403);
  const adminEmail = verifiedAdmEm;

  const action = String(b.action || "save").trim().toLowerCase();
  const sa = getSA(env), tk = await getTok(sa);

  if (action === "delete") {
    const itemId = String(b.id || "").replace(/[^a-zA-Z0-9_-]/g, "");
    if (!itemId) return jr({ ok: false, error: "id missing" }, 400);
    await fTo(`${fsBase(sa.project_id)}kavya_chaupal_data/saraswat_art_vault/items/${encodeURIComponent(itemId)}`, {
      method: "DELETE", headers: { Authorization: `Bearer ${tk}` }
    }, 7000).catch(() => {});
    _vaultMem.t = 0;
    return jr({ ok: true, deleted: itemId });
  }

  const cat = String(b.cat || "").trim();
  if (!KC_GALLERY_SPEC[cat]) return jr({ ok: false, error: "अमान्य श्रेणी" }, 400);
  const spec = KC_GALLERY_SPEC[cat];
  const origin = new URL(req.url).origin;
  const cfg = await kcGetFreeAiCfg(env);

  // 1-Click Admin AI Vault Generator: generates a brand-new copyright-free realistic 3:4 Indian painting directly into the category vault!
  if (action === "generate") {
    const existing = (await kcListVaultAll(env, true)).filter(v => v.cat === cat);
    const pArr = spec.prompts || [];
    const customHint = String(b.customPrompt || "").trim();
    const baseScene = customHint || pArr[existing.length % Math.max(1, pArr.length)] || spec.label;
    const fullPrompt = `Masterpiece cinematic photorealistic Indian literary book-cover art vividly depicting: ${baseScene}. Rich dramatic golden-hour lighting, shallow depth of field, clean upper and lower atmospheric space for poetry overlay, 3:4 portrait framing, strictly no text, no letters, no words, no watermark.`;

    const aiRes = await kcRunCloudflareFluxRaw(env, fullPrompt);
    if (!aiRes.imgB64) {
      return jr({
        ok: false,
        quotaExhausted: Boolean(aiRes.quotaHit),
        error: aiRes.quotaHit
          ? "आज का मुफ़्त Cloudflare AI कोटा (10,000 Neurons) पूरा हो चुका है। कोटा रीसेट होते ही या अपनी गैलरी/Canva से '⭐ स्थायी कोष में HD जोड़ें' बटन से चित्र जोड़ें।"
          : ("AI चित्र अभी नहीं बन सका: " + (aiRes.err || "retry"))
      }, aiRes.quotaHit ? 429 : 502);
    }

    const itemId = `vault_${cat}_${Date.now().toString(36)}`;
    const saved = await kcPersistArt(env, origin, itemId, `bhav-art/${itemId}.jpg`, "", itemId, aiRes.imgB64, aiRes.imgMime, ctx, cfg);
    if (!saved.isPermanent || !saved.savedUrl) return jr({ ok: false, error: "चित्र स्थायी सेव नहीं हो सका" }, 500);

    const label = String(b.title || `${spec.label} • ${existing.length + 1}`).trim().slice(0, 72);
    const fields = {
      cat: { stringValue: cat },
      title: { stringValue: label },
      url: { stringValue: saved.savedUrl },
      hdUrl: { stringValue: saved.savedUrl },
      source: { stringValue: "vault_ai" },
      addedBy: { stringValue: ne(adminEmail) },
      createdAt: { integerValue: String(Date.now()) }
    };
    const r = await fTo(`${fsBase(sa.project_id)}kavya_chaupal_data/saraswat_art_vault/items/${encodeURIComponent(itemId)}`, {
      method: "PATCH", headers: { Authorization: `Bearer ${tk}`, "Content-Type": "application/json" }, body: JSON.stringify({ fields })
    }, 8500);
    if (!r.ok) return jr({ ok: false, error: "Firestore save failed" }, 502);
    _vaultMem.t = 0;
    return jr({ ok: true, id: itemId, cat, url: saved.savedUrl, title: label, source: "vault_ai" });
  }

  // Save uploaded image (dataUrl) or existing permanent HTTPS URL into category vault
  let finalUrl = kcCleanImgUrl(b.url || "");
  const existingCount = (await kcListVaultAll(env)).filter(v => v.cat === cat).length;
  const label = String(b.title || `${spec.label} • ${existingCount + 1}`).trim().slice(0, 72);
  const itemId = `vault_${cat}_${Date.now().toString(36)}_${(kcHash32(finalUrl || label) % 9999)}`;

  if (finalUrl.startsWith("data:image/")) {
    const m = finalUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
    if (!m) return jr({ ok: false, error: "अमान्य चित्र फ़ॉर्मेट" }, 400);
    const saved = await kcPersistArt(env, origin, itemId, `bhav-art/${itemId}.jpg`, "", itemId, m[2], m[1], ctx, cfg);
    if (!saved.isPermanent || !saved.savedUrl) return jr({ ok: false, error: "चित्र स्थायी सेव नहीं हो सका — कृपया छोटा चित्र चुनें" }, 500);
    finalUrl = saved.savedUrl;
  }
  if (!/^https:\/\//i.test(finalUrl)) return jr({ ok: false, error: "वैध HTTPS चित्र URL आवश्यक है" }, 400);

  const fields = {
    cat: { stringValue: cat },
    title: { stringValue: label },
    url: { stringValue: finalUrl },
    hdUrl: { stringValue: kcCleanImgUrl(b.hdUrl || finalUrl) },
    source: { stringValue: "vault" },
    addedBy: { stringValue: ne(adminEmail) },
    createdAt: { integerValue: String(Date.now()) }
  };
  const r = await fTo(`${fsBase(sa.project_id)}kavya_chaupal_data/saraswat_art_vault/items/${encodeURIComponent(itemId)}`, {
    method: "PATCH", headers: { Authorization: `Bearer ${tk}`, "Content-Type": "application/json" }, body: JSON.stringify({ fields })
  }, 8500);
  if (!r.ok) return jr({ ok: false, error: "Firestore save failed" }, 502);

  _vaultMem.t = 0;
  return jr({ ok: true, id: itemId, cat, url: finalUrl, title: label });
}

async function handleBhavGallery(req, env, ctx) {
  const u = new URL(req.url);
  const cat = String(u.searchParams.get("cat") || "maa").trim();
  const isPreview = u.searchParams.get("preview") === "1";

  if (cat === "list") {
    const allV = await kcListVaultAll(env);
    const counts = {};
    for (const v of allV) counts[v.cat] = (counts[v.cat] || 0) + 1;
    const cats = Object.keys(KC_GALLERY_SPEC).map(id => ({
      id, group: KC_GALLERY_SPEC[id].group, label: KC_GALLERY_SPEC[id].label, count: counts[id] || 0
    }));
    return jr({ ok: true, count: cats.length, totalVaultImages: allV.length, categories: cats }, 200, { "Cache-Control": "no-store, max-age=0" });
  }

  const isAllCat = (cat === "__ALL__" || cat === "all");
  const safeCat = isAllCat ? "__ALL__" : (KC_GALLERY_SPEC[cat] ? cat : "prakriti_gaon");
  const spec = isAllCat ? { group: "संपूर्ण कोष", label: "सभी सुरक्षित चित्र" } : KC_GALLERY_SPEC[safeCat];
  const allV = await kcListVaultAll(env);
  const items = (isAllCat ? allV : allV.filter(v => v.cat === safeCat)).map((v, idx) => ({
    cat: v.cat || safeCat,
    id: v.id,
    title: v.title || `${(KC_GALLERY_SPEC[v.cat] && KC_GALLERY_SPEC[v.cat].label) || spec.label} • ${idx + 1}`,
    url: v.url,
    hdUrl: v.hdUrl || v.url,
    source: v.source || "vault",
    isVault: true
  }));

  if (isPreview) {
    const grpOrder = [], grpMap = {};
    for (const id of Object.keys(KC_GALLERY_SPEC)) {
      const g = KC_GALLERY_SPEC[id].group;
      if (!grpMap[g]) { grpMap[g] = []; grpOrder.push(g); }
      grpMap[g].push({ id, label: KC_GALLERY_SPEC[id].label });
    }
    const optsHtml = grpOrder.map(g =>
      `<optgroup label="${kcEscHtml(g)}">` +
      grpMap[g].map(c => `<option value="${kcEscHtml(c.id)}"${c.id === safeCat ? " selected" : ""}>${kcEscHtml(c.label)}</option>`).join("") +
      `</optgroup>`
    ).join("");
    const cardsHtml = items.map((it, i) =>
      `<a class="card" href="${kcEscHtml(it.hdUrl)}" target="_blank" rel="noopener"><img src="${kcEscHtml(it.url)}" loading="lazy" referrerpolicy="no-referrer" alt="${kcEscHtml(it.title)}" /><div class="scrim"></div><div class="cap">${i + 1}. ${kcEscHtml(it.title)}</div></a>`
    ).join("");
    const html = `<!DOCTYPE html><html lang="hi"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>${kcEscHtml(spec.label)} — स्थायी सारस्वत कोष</title><style>*{box-sizing:border-box}body{margin:0;padding:14px;font-family:system-ui,"Noto Sans Devanagari",sans-serif;background:#26070C;color:#FFF8E7}h2{margin:0 0 8px;color:#FDE047;font-size:18px}select{width:100%;padding:10px 12px;border-radius:12px;border:1.5px solid #F59E0B;background:#3D0B14;color:#FFF8E7;font-size:14px;font-weight:700;margin-bottom:12px}.meta{font-size:12.5px;color:#FDE68A;margin-bottom:12px}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}@media(min-width:680px){.grid{grid-template-columns:repeat(4,minmax(0,1fr))}}.card{position:relative;display:block;border-radius:14px;overflow:hidden;border:1.5px solid rgba(245,158,11,.6);background:#160408;text-decoration:none;color:#FEF08A;aspect-ratio:3/4}.card img{width:100%;height:100%;object-fit:cover;display:block}.scrim{position:absolute;inset:0;background:linear-gradient(180deg,transparent 50%,rgba(12,3,6,.88) 100%)}.cap{position:absolute;left:0;right:0;bottom:0;padding:7px 8px;font-size:11px;font-weight:700}</style></head><body><h2>🪔 काव्य चौपाल — 100% आत्मनिर्भर स्थायी सारस्वत कोष</h2><select onchange="location.href='?preview=1&cat='+encodeURIComponent(this.value)">${optsHtml}</select><div class="meta">श्रेणी: <strong>${kcEscHtml(spec.label)}</strong> • स्थायी सुरक्षित चित्र: <strong>${items.length}</strong> (कुल कोष: ${allV.length} चित्र • 0% बाहरी निर्भरता)</div><div class="grid">${cardsHtml || "<p style='grid-column:1/-1;text-align:center;padding:24px;'>इस श्रेणी में अभी कोई चित्र नहीं जोड़ा गया है। ऐप के एडमिन फ़ॉर्म या कवर स्टूडियो से 1 क्लिक में AI चित्र बनाएँ या अपनी गैलरी से जोड़ें।</p>"}</div></body></html>`;
    return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=120" } });
  }

  return jr({
    ok: true,
    category: safeCat,
    group: spec.group,
    label: spec.label,
    count: items.length,
    totalVaultImages: allV.length,
    selfReliant: true,
    items
  }, 200, { "Cache-Control": "no-store, max-age=0" });
}

// ==================== FIRST-2-LINES SEMANTIC DETECTOR (ALL 30 CATEGORIES) ====================
function kcDetectCatFromFirstTwoLines(title, firstTwoLines, mood, genre) {
  const txt = `${title || ""} ${firstTwoLines || ""} ${mood || ""} ${genre || ""}`;
  const ordered = [
    ["ganesh", /गणेश|गणपति|गजानन|विनायक|लम्बोदर|लंबोदर|विघ्नहर्ता|मंगलाचरण/],
    ["hanuman", /हनुमान|बजरंग|अंजनी|पवनपुत्र|मारुति|संकटमोचन|संजीवनी|महावीर/],
    ["ram_sita", /राम(?![ा-ौँ-ःa-zA-Z\u0900-\u097F])|श्रीराम|रघुकुल|रघुवर|अयोध्या|सरयू|सीता|जानकी|धनुष|रामायण/],
    ["krishna_radha", /कृष्ण|कान्हा|माधव|मोहन|गोपाल|राधा|राधिका|मुरली|बाँसुरी|वृंदावन|गोवर्धन|यमुना|मोरपंख|श्याम/],
    ["shiv_parvati", /शिव|महादेव|शंकर|भोले|नीलकंठ|कैलाश|पार्वती|गौरी|त्रिशूल|डमरू|नटराज|ताण्डव|तांडव/],
    ["saraswati", /सरस्वती|शारदा|वीणा|वाग्देवी|हंसवाहिनी|भारती|विद्या/],
    ["durga", /दुर्गा|भवानी|अम्बा|अंबा|चण्डी|काली|नवरात्रि|शक्ति|महिषासुर|जगदम्बा/],
    ["lakshmi", /लक्ष्मी|कमला|विष्णुप्रिया|धनतेरस|सौभाग्य/],
    ["mandir_aarti", /मंदिर|मन्दिर|आरती|पूजा|पूजन|शंख|कलश|गंगा|काशी|बनारस|केदारनाथ|तीर्थ|भक्ति|प्रभु|ईश्वर|आध्यात्म|सनातन/],
    ["parv_utsav", /होली|दीपावली|दिवाली|रंग|गुलाल|छठ|संक्रान्ति|संक्रांति|दशहरा|रक्षाबंधन|मेला|त्योहार|उत्सव|पर्व|नववर्ष/],
    ["rashtrabhakti", /तिरंगा|तिरंगे|भारत|हिंदुस्तान|हिन्दुस्तान|देशभक्ति|राष्ट्रभक्ति|राष्ट्रप्रेम|राष्ट्र|शहीद|सैनिक|सरहद|सीमा|फ़ौज|फौज|शौर्य|मातृभूमि|वतन|स्वतंत्रता|गणतंत्र|आज़ादी|आजादी/],
    ["satta_kranti", /सत्ता|सिंहासन|क्रान्ति|क्रांति|विद्रोह|इंक़लाब|इंकलाब|मशाल|जनता|आवाज़|आवाज|ललकार|सवाल|प्रजातंत्र|लोकतंत्र|नेता|शासन|हुकूमत/],
    ["samajik_vyangya", /समाज|व्यवस्था|अन्याय|भ्रष्टाचार|भूख|ग़रीब|गरीब|असमानता|विद्रूप|व्यंग्य|कटाक्ष|हास्य|रिश्वत|महँगाई|महंगाई|दिखावा|झूठ/],
    ["shramik_kisan", /किसान|कृषक|हल|रिक्श|रिक्शा|ठेला|मजदूर|मज़दूर|श्रमिक|कुम्हार|चाक|मिट्टी के बर्तन|पसीना|छाले|मेहनत|रोटी/],
    ["maa", /अम्मा|माँ|मां|मैया|माता|ममता|आँचल|गोद|मातृत्व|जननी/],
    ["lajjashil_nari", /घूँघट|लज्जा|लाज|शर्म|चूड़ी|बिंदिया|पायल|साड़ी|सोलह शृंगार|दुल्हन|लावण्य/],
    ["aadhunik_nari", /आधुनिक नारी|स्वाभिमान|सशक्त|उड़ान|नारी शक्ति|महिला दिवस|हौसला|आत्मनिर्भर|स्वावलम्बी/],
    ["nari_peeda", /नारी|स्त्री|औरत|अवला|अबला|संवेदना|व्यथा|चीख|सिसकी|दहेज|अत्याचार|मर्यादा/],
    ["pita_beti", /पिता|पापा|बाबा|बाबूजी|बेटी|बिटिया|लाड़ली|कन्या|पुत्री|बहन|परिवार|घर-आँगन/],
    ["bachpan", /बचपन|बच्च|बालपन|नन्ह|खिलौना|पाठशाला|कागज़ की नाव|पतंग|तितली/],
    ["guru_mitrata", /गुरु|शिक्षक|आचार्य|अध्यापक|शिष्य|मित्र|दोस्त|दोस्ती|सखा|यारी/],
    ["kavya_manch", /मंच|कवि सम्मेलन|काव्य पाठ|माइक|श्रोता|तालियाँ|वाह-वाह|सभागार|गोष्ठी/],
    ["kavi_lekhani", /कवि|कविता|लेखनी|कलम|क़लम|स्याही|दवात|पन्ना|कागज़|कागज|काव्य|छंद|शब्द|साहित्य|पुस्तक|किताब/],
    ["vichar_chintan", /चिन्तन|चिंतन|विचार|मनन|दर्शन|आत्ममंथन|प्रश्न|अस्तित्व|समय|वक्त|बुढ़ापा|एकांत|मौन|सत्य/],
    ["jeevan_sangharsh", /संघर्ष|प्रेरणा|आशा|हौसला|दीपक|दीया|ज्योति|पथिक|मंज़िल|मंजिल|राह|तूफ़ान|हिम्मत|सफलता|सवेरा/],
    ["sawan_ritu", /सावन|बारिश|वर्षा|मेघ|बादल|भीग|बूँद|रिमझिम|वसन्त|वसंत|पतझड़|कोहरा|शरद|ऋतु|मानसून/],
    ["ghazal_raat", /ग़ज़ल|गजल|शायरी|महफ़िल|चाँद|चांदनी|रात|रात्रि|सितार|तारे|शमा|चिराग|शेर|नज़्म/],
    ["virah_tanhai", /विरह|तन्हाई|तन्हा|अकेला|सूना|सन्नाट|बिछड़|विदाई|आँसू|अश्रु|दर्द|तड़प|सिसक|याद|स्मृति|इंतज़ार|इंतजार|चुप|रोन/],
    ["prem_shringar", /प्रेम|प्यार|इश्क़|इश्क|मोहब्बत|अनुराग|शृंगार|मिलन|गुलाब|मुस्कान|हृदय|दिल|साजन|प्रिय|स्पर्श/],
    ["prakriti_gaon", /प्रकृति|वृक्ष|पेड़|जंगल|वन|नदी|सरिता|झील|जल|खेत|खलिहान|गाँव|गांव|पगडंडी|हिमालय|पर्वत|सूरज|सूर्योदय|भोर|फूल|हरियाली|पर्यावरण/]
  ];
  for (const [cat, rx] of ordered) { if (rx.test(txt)) return cat; }
  return "prakriti_gaon";
}

function kcFallbackPrompt(title, firstTwoLines, mood) {
  const cat = kcDetectCatFromFirstTwoLines(title, firstTwoLines, mood, "");
  const spec = KC_GALLERY_SPEC[cat] || KC_GALLERY_SPEC.prakriti_gaon;
  const scene = (spec.prompts && spec.prompts[0]) || "evocative traditional Indian poetic scene at golden twilight";
  return `Masterpiece cinematic photorealistic Indian literary book-cover art vividly depicting: ${scene}. Rich dramatic golden-hour lighting, shallow depth of field, clean upper and lower atmospheric space for poetry overlay, 3:4 portrait framing, strictly no text, no letters, no words, no watermark.`;
}

async function kcPatchPoemAiBhavUrl(env, pid, url, thumbOnly = false, skipKvBackup = false) {
  if (!url || !pid || /^(?:art_|studio_|test|draft_)/i.test(pid)) return;
  try {
    const sa = getSA(env), tk = await getTok(sa);
    // [v177 TRUE SERVER DUAL-TIER PATCH]: thumbOnly patches ONLY thumbCover (NEVER overwrites original HD cover!); HD patch clears stale thumbCover!
    const maskQ = thumbOnly
      ? "updateMask.fieldPaths=thumbCover&updateMask.fieldPaths=coverUpdatedAt"
      : "updateMask.fieldPaths=aiBhavImage&updateMask.fieldPaths=bhavImage&updateMask.fieldPaths=thumbCover&updateMask.fieldPaths=coverLocked&updateMask.fieldPaths=coverUpdatedAt";
    const fsFields = thumbOnly
      ? { thumbCover: { stringValue: url }, coverUpdatedAt: { integerValue: String(Date.now()) } }
      : { aiBhavImage: { stringValue: url }, bhavImage: { stringValue: url }, thumbCover: { stringValue: "" }, coverLocked: { booleanValue: true }, coverUpdatedAt: { integerValue: String(Date.now()) } };
    await fTo(`${fsBase(sa.project_id)}kavya_chaupal_data/poems/items/${encodeURIComponent(pid)}?${maskQ}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${tk}`, "Content-Type": "application/json" },
      body: JSON.stringify({ fields: fsFields })
    }, 6500);
    _mc.core.t = 0;
    if (!thumbOnly) _artPoemMapMem.map[pid] = url;
    const applyPatchObj = (it) => {
      if (!it) return;
      if (thumbOnly) {
        it.thumbCover = url;
      } else {
        it.aiBhavImage = url;
        if (!it.customCover || String(it.customCover).indexOf("data:image/") === 0) { it.customCover = url; it.bhavImage = url; }
        it.thumbCover = "";
        it.coverLocked = true;
      }
    };
    if (_mc.core && _mc.core.b) {
      try {
        const parsed = JSON.parse(_mc.core.b);
        if (parsed && Array.isArray(parsed.poems)) {
          const it = parsed.poems.find(x => x && x.id === pid);
          if (it) { applyPatchObj(it); _mc.core.b = JSON.stringify(parsed); }
        }
      } catch (eMemP) {}
    }
    // [v137 ZERO-REBUILD COVER SYNC] + [v181 ZERO-KV-CLOBBER]: Skip per-item KV read-modify-write during parallel batchMode (1 atomic purge runs at batch end!)
    if (!skipKvBackup && env && env.KC_BHAV_KV) {
      let patchedBk = false;
      try {
        const prevBk = await env.KC_BHAV_KV.get("catalog_backup_core");
        if (prevBk && prevBk.length > 40) {
          const bkObj = JSON.parse(prevBk);
          if (bkObj && Array.isArray(bkObj.poems)) {
            const bkIt = bkObj.poems.find(x => x && x.id === pid);
            if (bkIt) {
              applyPatchObj(bkIt);
              await env.KC_BHAV_KV.put("catalog_backup_core", JSON.stringify(bkObj));
              patchedBk = true;
            }
          }
        }
      } catch (ePatchBk) {}
      if (!patchedBk) {
        try { await env.KC_BHAV_KV.delete("catalog_meta_core"); } catch (eDelMeta) {}
      }
    }
  } catch (e) {}
}

async function kcBuildVisualPrompt(env, cfg, title, twoLines, mood, genre, hint) {
  const sys = "You are an acclaimed Indian literary magazine & book-cover art director. Read the Hindi poem title and FIRST TWO LINES carefully and write ONE vivid English prompt (55-85 words) for a breathtaking, realistic, cinematic 3:4 poetry poster image that literally and emotionally depicts WHAT THOSE FIRST TWO LINES SAY — authentic Indian people, expressions, lighting, setting and props. Never produce old framed prints, borders, cartoons, or text. Rich atmospheric lighting with clean space for Devanagari typography. End with: strictly no text, no letters, no words, no watermark. Output ONLY the prompt.";
  const usr = `Title: ${title}\nGenre: ${genre}\nMood: ${mood}\nFirst 2 Lines:\n${twoLines}${hint ? ("\nDirection: " + hint) : ""}`;
  const norm = (raw) => {
    let t = String(raw || "").trim();
    const pm = t.match(/(?:^|\n)\s*(?:Image\s*)?Prompt\s*:\s*([\s\S]+)$/i);
    if (pm && pm[1]) t = pm[1].trim();
    t = t.replace(/^["'`]+|["'`]+$/g, "").replace(/\s+/g, " ").slice(0, 560);
    return t.length >= 30 ? (/no text/i.test(t) ? t : `${t}, strictly no text, no letters, no words, no watermark`) : "";
  };
  if (env && env.AI && !kcCfExhausted()) {
    try {
      const out = await env.AI.run("@cf/meta/llama-3.1-8b-instruct-fast", { messages: [{ role: "system", content: sys }, { role: "user", content: usr }], max_tokens: 165, temperature: 0.45 });
      const p = norm(out && (out.response || (out.result && out.result.response)));
      if (p) return { prompt: p, director: "cf_llama" };
    } catch (e) { kcCheckCfQuota(e && e.message); }
  }
  if (cfg.geminiKey) {
    try {
      const r = await fTo(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(cfg.geminiKey)}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: `${sys}\n\n${usr}` }] }], generationConfig: { maxOutputTokens: 170, temperature: 0.45 } })
      }, 6000);
      if (r.ok) {
        const d = await r.json().catch(() => null);
        const p = norm(d && d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts && d.candidates[0].content.parts[0] && d.candidates[0].content.parts[0].text);
        if (p) return { prompt: p, director: "gemini_free" };
      }
    } catch (e) {}
  }
  if (cfg.groqKey) {
    try {
      const r = await fTo("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST", headers: { Authorization: `Bearer ${cfg.groqKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model: "llama-3.3-70b-versatile", messages: [{ role: "system", content: sys }, { role: "user", content: usr }], max_tokens: 170, temperature: 0.45 })
      }, 6000);
      if (r.ok) {
        const d = await r.json().catch(() => null);
        const p = norm(d && d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content);
        if (p) return { prompt: p, director: "groq_free" };
      }
    } catch (e) {}
  }
  return { prompt: kcFallbackPrompt(title, `${twoLines} ${hint}`, mood), director: "hindi_rules" };
}

let _artPoemMapMem = { t: 0, map: {} };
async function kcListBhavArtPoemMap(env, origin, forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && Object.keys(_artPoemMapMem.map).length && (now - _artPoemMapMem.t) < 300000) {
    return _artPoemMapMem.map;
  }
  try {
    const sa = getSA(env), tk = await getTok(sa);
    const all = [];
    let pt = "";
    for (let i = 0; i < 6; i++) {
      const url = `${fsBase(sa.project_id)}kavya_chaupal_data/bhav_art_store/items?pageSize=300&mask.fieldPaths=poemId&mask.fieldPaths=createdAt&mask.fieldPaths=parentKey${pt ? "&pageToken=" + encodeURIComponent(pt) : ""}`;
      const r = await fTo(url, { headers: { Authorization: `Bearer ${tk}` } }, 7500);
      if (!r.ok) break;
      const d = await r.json().catch(() => ({}));
      if (Array.isArray(d.documents)) all.push(...d.documents);
      pt = d.nextPageToken || "";
      if (!pt) break;
    }
    const best = {};
    for (const doc of all) {
      const obj = toObj(doc);
      if (!obj || !obj.id || obj.parentKey) continue;
      if (/_p[1-9]$/.test(obj.id)) continue;
      let pid = String(obj.poemId || "").trim();
      if (!pid && obj.id.startsWith("poem_")) {
        const lu = obj.id.lastIndexOf("_");
        if (lu > 5) pid = obj.id.slice(0, lu);
      }
      if (!pid || /^(?:art_|studio_|test|draft_|vault_)/i.test(pid)) continue;
      const ts = Number(obj.createdAt || 0);
      if (!best[pid] || ts >= best[pid].ts) {
        best[pid] = { ts, url: `${origin}/bhav-art/img/${obj.id}` };
      }
    }
    // Also scan KC_BHAV_KV keys so images saved in KV are ALWAYS relinked & NEVER regenerated!
    if (env && env.KC_BHAV_KV && typeof env.KC_BHAV_KV.list === "function") {
      try {
        let cursor = undefined;
        for (let pgi = 0; pgi < 4; pgi++) {
          const kvRes = await env.KC_BHAV_KV.list(cursor ? { limit: 1000, cursor } : { limit: 1000 });
          const keys = (kvRes && Array.isArray(kvRes.keys)) ? kvRes.keys : [];
          for (const entry of keys) {
            const kName = String((entry && entry.name) || "");
            if (!kName || kName.startsWith("catalog_backup_") || kName.startsWith("vault_")) continue;
            let pid = (entry && entry.metadata && entry.metadata.poemId) ? String(entry.metadata.poemId).trim() : "";
            if (!pid && kName.startsWith("poem_")) {
              const lu = kName.indexOf("_perm_") !== -1 ? kName.indexOf("_perm_") : kName.lastIndexOf("_");
              if (lu > 5) pid = kName.slice(0, lu);
            }
            if (!pid || /^(?:art_|studio_|test|draft_|vault_)/i.test(pid)) continue;
            if (!best[pid]) best[pid] = { ts: Date.now(), url: `${origin}/bhav-art/img/${kName}` };
          }
          if (!kvRes || kvRes.list_complete || !kvRes.cursor) break;
          cursor = kvRes.cursor;
        }
      } catch (eKvList) {}
    }
    const map = {};
    for (const [k, v] of Object.entries(best)) map[k] = v.url;
    _artPoemMapMem = { t: now, map };
    return map;
  } catch (e) {
    return _artPoemMapMem.map || {};
  }
}


async function handleBhavArtGenerateMissing(req, env, ctx) {
  // [v160 ADMIN-GATED BULK AI]: Prevents anonymous callers from burning 4,800+ neurons & 9,000 Firestore reads in 1 GET!
  const u = new URL(req.url);
  const authHdrGm = req.headers.get("Authorization") || "";
  const idTokGm = String(u.searchParams.get("idToken") || (authHdrGm.startsWith("Bearer ") ? authHdrGm.slice(7) : "")).trim();
  const fbKeyGm = String((env && env.FIREBASE_WEB_API_KEY) || "AIzaSyCnGLsegGezV0sgThrffn9lQnsrVTY6qQw").trim();
  const emGm = await kcVerifyFirebaseIdTokenEmail(idTokGm, fbKeyGm);
  if (!emGm || !(await kcVerifyAdminEmail(env, emGm))) return jr({ ok: false, error: "admin_auth_required" }, 403);
  const limit = Math.max(1, Math.min(20, parseInt(u.searchParams.get("limit") || "12", 10) || 12));
  const origin = u.origin;
  const sa = getSA(env), tk = await getTok(sa);
  const fe = [];
  const [poems, artMap] = await Promise.all([
    listPlain(sa.project_id, tk, "kavya_chaupal_data/poems/items", 30, 300, fe).catch(() => []),
    kcListBhavArtPoemMap(env, origin, true)
  ]);
  if (fe.length && !poems.length) {
    return jr({ ok: false, error: "firestore_quota_exceeded_429", details: fe }, 503);
  }
  const hasPerm = (url) => typeof url === "string" && /^https?:\/\//i.test(url.trim()) && !url.includes("pollinations.ai") && !url.includes("images.unsplash.com") && !url.includes("upload.wikimedia.org");
  let alreadyCovered = 0, relinkedNow = 0, generatedNow = 0, remainingWithoutCover = 0;
  const generatedTitles = [];
  const missing = [];
  for (const pm of poems) {
    if (!pm || !pm.id) continue;
    const curU = hasPerm(pm.customCover) ? pm.customCover.trim() : (hasPerm(pm.aiBhavImage) ? pm.aiBhavImage.trim() : (hasPerm(pm.bhavImage) ? pm.bhavImage.trim() : ""));
    if (curU) { alreadyCovered++; continue; }
    if (artMap[pm.id]) {
      await kcPatchPoemAiBhavUrl(env, pm.id, artMap[pm.id]);
      relinkedNow++;
      continue;
    }
    missing.push(pm);
  }
  const cfg = await kcGetFreeAiCfg(env);
  for (let i = 0; i < missing.length; i++) {
    if (generatedNow >= limit || kcCfExhausted() || !(env && env.AI)) {
      remainingWithoutCover = missing.length - i;
      break;
    }
    const pm = missing[i];
    const title = String(pm.title || "").trim().slice(0, 120);
    const twoLines = kcFirstTwoLines(pm.content || "").slice(0, 260);
    const rawPid = String(pm.id).replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 48);
    const artKey = `${rawPid}_${kcHash32(`${rawPid}|${title}|${twoLines}|`).toString(36)}`;
    const dir = await kcBuildVisualPrompt(env, cfg, title, twoLines, pm.mood || "", pm.genre || "", "");
    const aiRes = await kcRunCloudflareFluxRaw(env, dir.prompt);
    if (!aiRes.imgB64) {
      remainingWithoutCover = missing.length - i;
      break;
    }
    const saved = await kcPersistArt(env, origin, artKey, `bhav-art/${artKey}.jpg`, pm.id, rawPid, aiRes.imgB64, aiRes.imgMime, ctx, cfg);
    if (saved.isPermanent && saved.savedUrl) {
      generatedNow++;
      generatedTitles.push(title || pm.id);
    } else {
      remainingWithoutCover = missing.length - i;
      break;
    }
  }
  _mc.core = { b: "", t: 0 };
  try { await caches.default.delete(new Request(`${origin}/catalog/core`, { method: "GET" })); } catch (e) {}
  return jr({
    ok: true,
    totalPoems: poems.length,
    alreadyCovered,
    relinkedNow,
    generatedNow,
    remainingWithoutCover,
    quotaExhaustedToday: kcCfExhausted(),
    generatedTitles
  }, 200, { "Cache-Control": "no-store, max-age=0" });
}

async function handleBhavArtSyncAll(req, env) {
  const uSa = new URL(req.url);
  const authHdrSa = req.headers.get("Authorization") || "";
  const idTokSa = String(uSa.searchParams.get("idToken") || (authHdrSa.startsWith("Bearer ") ? authHdrSa.slice(7) : "")).trim();
  const fbKeySa = String((env && env.FIREBASE_WEB_API_KEY) || "AIzaSyCnGLsegGezV0sgThrffn9lQnsrVTY6qQw").trim();
  const emSa = await kcVerifyFirebaseIdTokenEmail(idTokSa, fbKeySa);
  if (!emSa || !(await kcVerifyAdminEmail(env, emSa))) return jr({ ok: false, error: "admin_auth_required" }, 403);
  const origin = uSa.origin;
  const sa = getSA(env), tk = await getTok(sa);
  const fe = [];
  const [poems, artMap] = await Promise.all([
    listPlain(sa.project_id, tk, "kavya_chaupal_data/poems/items", 30, 300, fe).catch(() => []),
    kcListBhavArtPoemMap(env, origin, true)
  ]);
  if (fe.length && !poems.length) {
    return jr({ ok: false, error: "firestore_quota_exceeded_429", details: fe, note: "Firebase Spark Free daily quota resets at 1:30 PM IST (Midnight PST)." }, 503);
  }
  const hasPerm = (u) => typeof u === "string" && /^https?:\/\//i.test(u.trim()) && !u.includes("pollinations.ai") && !u.includes("images.unsplash.com") && !u.includes("upload.wikimedia.org");
  let alreadyHave = 0, relinked = 0, stillMissing = 0;
  const jobs = [];
  for (const pm of poems) {
    if (!pm || !pm.id) continue;
    const curU = hasPerm(pm.customCover) ? pm.customCover.trim() : (hasPerm(pm.aiBhavImage) ? pm.aiBhavImage.trim() : (hasPerm(pm.bhavImage) ? pm.bhavImage.trim() : ""));
    if (curU) {
      alreadyHave++;
      continue;
    }
    if (artMap[pm.id]) {
      relinked++;
      const u = artMap[pm.id];
      jobs.push(fTo(`${fsBase(sa.project_id)}kavya_chaupal_data/poems/items/${encodeURIComponent(pm.id)}?updateMask.fieldPaths=aiBhavImage&updateMask.fieldPaths=bhavImage&updateMask.fieldPaths=coverLocked`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${tk}`, "Content-Type": "application/json" },
        body: JSON.stringify({ fields: { aiBhavImage: { stringValue: u }, bhavImage: { stringValue: u }, coverLocked: { booleanValue: true } } })
      }, 6500).catch(() => {}));
    } else {
      stillMissing++;
    }
  }
  for (let i = 0; i < jobs.length; i += 12) {
    await Promise.all(jobs.slice(i, i + 12));
  }
  _mc.core = { b: "", t: 0 };
  try { await caches.default.delete(new Request(`${origin}/catalog/core`, { method: "GET" })); } catch (e) {}
  return jr({
    ok: true,
    totalPoems: poems.length,
    storedImagesFound: Object.keys(artMap).length,
    alreadyHaveCover: alreadyHave,
    relinkedNow: relinked,
    stillWithoutCover: stillMissing
  }, 200, { "Cache-Control": "no-store, max-age=0" });
}

async function kcReadFsVault(env, artKey) {
  try {
    const sa = getSA(env), tk = await getTok(sa);
    const doc = await getDoc(sa.project_id, tk, `kavya_chaupal_data/bhav_art_store/items/${encodeURIComponent(artKey)}`).catch(() => null);
    if (!doc || typeof doc.b64 !== "string" || doc.b64.length < 200) return null;
    let b64 = doc.b64;
    for (let i = 1; i < Number(doc.chunks || 1) && i < 7; i++) {
      const c = await getDoc(sa.project_id, tk, `kavya_chaupal_data/bhav_art_store/items/${encodeURIComponent(artKey + "_p" + i)}`).catch(() => null);
      if (!c || typeof c.b64 !== "string") return null;
      b64 += c.b64;
    }
    return { b64, mime: doc.mime || "image/jpeg" };
  } catch (e) { return null; }
}

async function kcWriteFsVault(env, artKey, imgB64, imgMime, poemId) {
  try {
    const sa = getSA(env), tk = await getTok(sa), parts = [];
    for (let p = 0; p < imgB64.length; p += 640000) parts.push(imgB64.slice(p, p + 640000));
    if (parts.length > 6) return false;
    const base = `${fsBase(sa.project_id)}kavya_chaupal_data/bhav_art_store/items/`;
    for (let i = parts.length - 1; i >= 0; i--) {
      const id = i === 0 ? artKey : `${artKey}_p${i}`;
      const fields = i === 0
        ? { b64: { stringValue: parts[0] }, mime: { stringValue: imgMime }, chunks: { integerValue: String(parts.length) }, poemId: { stringValue: String(poemId || "") }, createdAt: { integerValue: String(Date.now()) } }
        : { b64: { stringValue: parts[i] }, parentKey: { stringValue: artKey } };
      const r = await fTo(`${base}${encodeURIComponent(id)}`, { method: "PATCH", headers: { Authorization: `Bearer ${tk}`, "Content-Type": "application/json" }, body: JSON.stringify({ fields }) }, 9500);
      if (!r.ok) return false;
    }
    return true;
  } catch (e) { return false; }
}

async function kcPersistArt(env, origin, artKey, r2Key, origPid, rawPid, imgB64, imgMime, ctx, cfg, thumbOnly = false, skipKvBackup = false) {
  const selfUrl = `${origin}/bhav-art/img/${artKey}`;
  let savedUrl = "", storageUsed = "", isPermanent = false, bytes = null;
  const getBytes = () => {
    if (bytes) return bytes;
    const bin = atob(imgB64), a = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    return (bytes = a);
  };
  if (cfg && Array.isArray(cfg.cld) && cfg.cld.length) {
    for (const c of cfg.cld) {
      try {
        const fd = new FormData();
        fd.append("file", `data:${imgMime};base64,${imgB64}`);
        fd.append("upload_preset", c.preset);
        fd.append("folder", "kavya_chaupal_bhav_art");
        const r = await fTo(`https://api.cloudinary.com/v1_1/${encodeURIComponent(c.name)}/image/upload`, { method: "POST", body: fd }, 14000);
        const d = r.ok ? await r.json().catch(() => null) : null;
        if (d && d.secure_url) { savedUrl = d.secure_url.replace("/image/upload/", "/image/upload/f_auto,q_auto:good,w_720/"); storageUsed = "cloudinary_free_50gb"; isPermanent = true; break; }
      } catch (e) {}
    }
  }
  if (!savedUrl && env && env.KC_MEDIA_BUCKET) {
    try {
      await env.KC_MEDIA_BUCKET.put(r2Key, getBytes(), { httpMetadata: { contentType: imgMime, cacheControl: "public, max-age=31536000, immutable" } });
      savedUrl = `${origin}/media/${r2Key}`; storageUsed = "r2"; isPermanent = true;
    } catch (e) {}
  }
  if (!savedUrl && env && env.KC_BHAV_KV) {
    try {
      await env.KC_BHAV_KV.put(artKey, getBytes().buffer, { metadata: { mime: imgMime, poemId: rawPid } });
      savedUrl = selfUrl; storageUsed = "kv_free"; isPermanent = true;
    } catch (e) {}
  }
  if (!savedUrl && await kcWriteFsVault(env, artKey, imgB64, imgMime, origPid || rawPid)) {
    savedUrl = selfUrl; storageUsed = "firestore_permanent"; isPermanent = true;
  }
  if (isPermanent && savedUrl && origPid && !/^(?:art_|studio_|test|draft_)/i.test(origPid)) {
    // Await Firestore lock synchronously so the poem ALWAYS has its permanent cover/thumb URL before returning!
    await kcPatchPoemAiBhavUrl(env, origPid, savedUrl, !!thumbOnly, !!skipKvBackup);
    try { await caches.default.delete(new Request(`${origin}/catalog/core`, { method: "GET" })); } catch (e) {}
  }
  return { savedUrl, storageUsed, isPermanent, getBytes };
}

async function kcRunCloudflareFluxRaw(env, prompt) {
  if (!env || !env.AI || kcCfExhausted()) return { imgB64: "", quotaHit: true, err: "CF:daily_limit" };
  const extCf = async (out) => {
    if (!out) return "";
    if (typeof out.image === "string" && out.image.length > 200) return out.image;
    if (out.result && typeof out.result.image === "string" && out.result.image.length > 200) return out.result.image;
    if (out instanceof Uint8Array) return kcU8ToB64(out);
    if (out instanceof ArrayBuffer) return kcU8ToB64(new Uint8Array(out));
    if (typeof out.getReader === "function") { const ab = await new Response(out).arrayBuffer(); if (ab && ab.byteLength > 200) return kcU8ToB64(new Uint8Array(ab)); }
    return "";
  };
  let imgB64 = "", imgMime = "image/jpeg", provider = "", quotaHit = false, err = "";
  try {
    imgB64 = await extCf(await env.AI.run("@cf/black-forest-labs/flux-1-schnell", { prompt, steps: 4 }));
    if (imgB64) provider = "cloudflare_flux";
  } catch (e) {
    err = String((e && e.message) || e).slice(0, 80);
    if (kcCheckCfQuota(err)) quotaHit = true;
  }
  if (!imgB64 && !quotaHit) {
    if (_cfRatePauseUntil && Date.now() < _cfRatePauseUntil) { await new Promise(r => setTimeout(r, 1200)); }
    try {
      imgB64 = await extCf(await env.AI.run("@cf/bytedance/stable-diffusion-xl-lightning", { prompt, num_steps: 4 }));
      if (imgB64) { imgMime = "image/png"; provider = "cloudflare_sdxl_lightning"; }
    } catch (e) {
      const m2 = String((e && e.message) || e).slice(0, 80);
      if (kcCheckCfQuota(m2)) quotaHit = true;
      if (!err) err = m2;
    }
  }
  return { imgB64, imgMime, provider, quotaHit, err };
}

async function kcPickFromSelfVault(env, title, twoLines, mood, genre, seedStr) {
  const cat = kcDetectCatFromFirstTwoLines(title, twoLines, mood, genre);
  const allV = await kcListVaultAll(env);
  if (!allV.length) return null;
  let pool = allV.filter(v => v.cat === cat);
  if (!pool.length) pool = allV.filter(v => v.cat === "prakriti_gaon");
  if (!pool.length) return null;
  const picked = pool[kcHash32(`${seedStr}|${title}|${twoLines}`) % pool.length];
  return { url: picked.url, hdUrl: picked.hdUrl || picked.url, category: cat, label: KC_GALLERY_SPEC[cat] ? KC_GALLERY_SPEC[cat].label : cat };
}

async function handleBhavArtPersist(req, env, ctx) {
  if (req.method !== "POST") return jr({ ok: false, error: "POST required" }, 405);
  let b = {};
  try { b = await req.json(); } catch (e) { return jr({ ok: false, error: "invalid_json" }, 400); }
  // [v165 AUTH-HARDENED COVER PERSIST] + [v174 ADMIN OPTIMIZER TIER]: Verified Admin gets 250/10m for 1-click compression; members stay 15/10m!
  const authHdrP = req.headers.get("Authorization") || "";
  const idTokP = String((b && b.idToken) || (authHdrP.startsWith("Bearer ") ? authHdrP.slice(7) : "")).trim();
  const fbKeyP = String((env && env.FIREBASE_WEB_API_KEY) || "AIzaSyCnGLsegGezV0sgThrffn9lQnsrVTY6qQw").trim();
  const verifiedEmP = await kcVerifyFirebaseIdTokenEmail(idTokP, fbKeyP);
  if (!verifiedEmP) return jr({ ok: false, error: "auth_required" }, 403);
  const isAdmP = await kcVerifyAdminEmail(env, verifiedEmP);
  if (!kcCheckRateLimit(isAdmP ? "bhav_persist_adm" : "bhav_persist", req, isAdmP ? 250 : 15, 600000)) {
    return jr({ ok: false, error: "rate_limited" }, 429);
  }
  const origPid = String(b.poemId || "").trim();
  const rawPid = origPid.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 48);
  const dataUrl = String(b.dataUrl || "").trim();
  if (!origPid || /^(?:art_|studio_|test|draft_)/i.test(origPid)) return jr({ ok: false, error: "invalid_poemId" }, 400);
  if (dataUrl.length > 2750000) return jr({ ok: false, error: "image_too_large" }, 413);
  const m = dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (!m) return jr({ ok: false, error: "invalid_dataUrl" }, 400);
  if (!isAdmP) {
    try {
      const saP = getSA(env), tkP = await getTok(saP);
      const exPoemP = await getDoc(saP.project_id, tkP, `kavya_chaupal_data/poems/items/${encodeURIComponent(origPid)}`).catch(() => null);
      if (exPoemP && !(await kcVerifyPoetDocOwnership(saP, tkP, verifiedEmP, exPoemP))) return jr({ ok: false, error: "ownership_mismatch" }, 403);
    } catch (eOwnP) { return jr({ ok: false, error: "verify_failed" }, 403); }
  }
  const u = new URL(req.url);
  const cfg = await kcGetFreeAiCfg(env);
  const tagP = (b && b.tag === "opt360") ? "opt360" : "perm";
  const artKey = `${rawPid}_${tagP}_${kcHash32(rawPid + "|" + m[2].slice(0, 120)).toString(36)}`;
  const saved = await kcPersistArt(env, u.origin, artKey, `bhav-art/${artKey}.jpg`, origPid, rawPid, m[2], m[1], ctx, cfg, tagP === "opt360", Boolean(b && b.batchMode));
  if (!saved.isPermanent || !saved.savedUrl) return jr({ ok: false, error: "persist_failed" }, 500);
  try { await caches.default.delete(new Request(`${u.origin}/catalog/core`, { method: "GET" })); } catch (e) {}
  return jr({ ok: true, permanent: true, storage: saved.storageUsed, url: saved.savedUrl });
}

async function handleBhavArt(req, env, ctx) {
  const u = new URL(req.url);
  let b = {};
  if (req.method === "POST") { try { b = await req.json(); } catch (e) {} }
  else b = { poemId: u.searchParams.get("pid") || "", title: u.searchParams.get("title") || "", lines: u.searchParams.get("lines") || "", mood: u.searchParams.get("mood") || "", genre: u.searchParams.get("genre") || "", force: u.searchParams.get("force") === "1" };

  let title = String(b.title || "").trim().slice(0, 120);
  let twoLines = kcFirstTwoLines(b.lines || b.content || "").slice(0, 260);
  const mood = String(b.mood || "").trim().slice(0, 60);
  const genre = String(b.genre || "").trim().slice(0, 40);
  const hint = String(b.customPrompt || "").trim().slice(0, 260);
  const force = !!b.force;
  const cacheOnly = !!b.cacheOnly;
  const origPid = String(b.poemId || "").trim();
  const rawPid = String(origPid || "art").replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 48);
  if (!title && !twoLines && !hint) return jr({ ok: false, error: "कविता की पंक्तियाँ आवश्यक हैं" }, 400);
  // [v194 + v204 BHAV-ART INTEGRITY SEAL]: Generating/regenerating a real published poem cover (!cacheOnly) requires verified auth + authoritative Firestore title/content!
  const isRealPublishedPid = Boolean(origPid && !/^(?:art_|studio_|test|draft_)/i.test(origPid));
  if (isRealPublishedPid && !cacheOnly) {
    const verifiedEmB = await kcExtractVerifiedTokenEmail(req, env, b);
    if (!verifiedEmB) return jr({ ok: false, error: "auth_required" }, 403);
    const isAdmB = await kcVerifyAdminEmail(env, verifiedEmB);
    try {
      const saB = getSA(env), tkB = await getTok(saB);
      const exPoemB = await getDoc(saB.project_id, tkB, `kavya_chaupal_data/poems/items/${encodeURIComponent(origPid)}`).catch(() => null);
      if (exPoemB) {
        if (exPoemB.title) title = String(exPoemB.title).trim().slice(0, 120);
        if (exPoemB.content) twoLines = kcFirstTwoLines(exPoemB.content).slice(0, 260);
        if (force && !isAdmB) {
          const ownsB = await kcVerifyPoetDocOwnership(saB, tkB, verifiedEmB, exPoemB);
          if (!ownsB) return jr({ ok: false, error: "cover_owner_or_admin_required" }, 403);
        }
      }
    } catch (eOwnB) { if (force && !isAdmB) return jr({ ok: false, error: "verify_failed" }, 403); }
  }

  const artKey = `${rawPid}_${kcHash32(`${rawPid}|${title}|${twoLines}|${hint}`).toString(36)}`;
  const r2Key = `bhav-art/${artKey}.jpg`;
  const selfUrl = `${u.origin}/bhav-art/img/${artKey}`;
  const kcHasStoredArt = async (k, skipFs) => {
    if (!k) return "";
    if (env && env.KC_BHAV_KV) {
      try {
        const kvMeta = await env.KC_BHAV_KV.getWithMetadata(k, { type: "arrayBuffer" });
        if (kvMeta && kvMeta.value && kvMeta.value.byteLength > 200) return "kv_permanent";
      } catch (e) {}
    }
    if (!skipFs && (await kcReadFsVault(env, k))) return "firestore_permanent";
    return "";
  };

  // [v130 ZERO-PASSIVE-FIRESTORE-READ]: Passive browsing (`cacheOnly: true`) checks ONLY Cloudflare KV & R2 (0 Firestore reads!)
  if (!force && cacheOnly) {
    if (env && env.KC_MEDIA_BUCKET) {
      try {
        if (await env.KC_MEDIA_BUCKET.head(r2Key)) {
          return jr({ ok: true, cached: true, permanent: true, storage: "r2", url: `${u.origin}/media/${r2Key}` });
        }
      } catch (e) {}
    }
    const kvDirectHit = await kcHasStoredArt(artKey, true);
    if (kvDirectHit) {
      return jr({ ok: true, cached: true, permanent: true, storage: kvDirectHit, url: selfUrl });
    }
    return jr({ ok: false, cacheMiss: true, error: "cached_cover_not_found" }, 404);
  }

  // 1. Verified permanent saved painting (KV FIRST, then R2/CDN/Firestore) returns immediately with ZERO AI quota used!
  if (!force) {
    if (origPid && !/^(?:art_|studio_|test|draft_)/i.test(origPid)) {
      try {
        const sa0 = getSA(env), tk0 = await getTok(sa0);
        const pd = await getDoc(sa0.project_id, tk0, `kavya_chaupal_data/poems/items/${encodeURIComponent(origPid)}`).catch(() => null);
        const pickPerm = (u) => {
          const s = (typeof u === "string") ? u.trim() : "";
          return (s && /^https:\/\//i.test(s) && !s.includes("images.unsplash.com") && !s.includes("upload.wikimedia.org")) ? s : "";
        };
        const exU = pd ? (pickPerm(pd.customCover) || pickPerm(pd.aiBhavImage) || pickPerm(pd.bhavImage)) : "";
        if (exU) {
          if (!exU.includes("/bhav-art/img/")) return jr({ ok: true, cached: true, permanent: true, locked: true, storage: "cdn_permanent", url: exU });
          const rk = exU.split("/bhav-art/img/")[1].split("?")[0].replace(/[^a-zA-Z0-9_-]/g, "");
          const hitStore = await kcHasStoredArt(rk);
          if (hitStore) return jr({ ok: true, cached: true, permanent: true, locked: true, storage: hitStore, url: exU });
        }
      } catch (e) {}
    }
    if (env && env.KC_MEDIA_BUCKET) {
      try {
        if (await env.KC_MEDIA_BUCKET.head(r2Key)) {
          const hu = `${u.origin}/media/${r2Key}`;
          if (ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(kcPatchPoemAiBhavUrl(env, origPid, hu));
          return jr({ ok: true, cached: true, permanent: true, storage: "r2", url: hu });
        }
      } catch (e) {}
    }
    const directHit = await kcHasStoredArt(artKey);
    if (directHit) {
      if (ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(kcPatchPoemAiBhavUrl(env, origPid, selfUrl));
      return jr({ ok: true, cached: true, permanent: true, storage: directHit, url: selfUrl });
    }
    if (origPid && !/^(?:art_|studio_|test|draft_)/i.test(origPid)) {
      const aMap = await kcListBhavArtPoemMap(env, u.origin, false).catch(() => ({}));
      if (aMap[origPid]) {
        if (ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(kcPatchPoemAiBhavUrl(env, origPid, aMap[origPid]));
        return jr({ ok: true, cached: true, permanent: true, storage: "relinked_vault", url: aMap[origPid] });
      }
    }
    // [ZERO-QUOTA-BURN SHIELD] Passive browsing requests NEVER trigger new AI generation!
    if (cacheOnly) {
      return jr({ ok: false, cacheMiss: true, error: "cached_cover_not_found" }, 404);
    }
  }

  // 2. Bespoke First-2-Lines Painting via Cloudflare Workers AI (rate-limited 12/10min per IP; cached covers remain unlimited!)
  const cfg = await kcGetFreeAiCfg(env);
  if (env && env.AI && !kcCfExhausted() && kcCheckRateLimit("bhav_ai", req, 12, 600000)) {
    const dir = await kcBuildVisualPrompt(env, cfg, title, twoLines, mood, genre, hint);
    const aiRes = await kcRunCloudflareFluxRaw(env, dir.prompt);
    if (aiRes.imgB64) {
      const saved = await kcPersistArt(env, u.origin, artKey, r2Key, origPid, rawPid, aiRes.imgB64, aiRes.imgMime, ctx, cfg);
      return jr({
        ok: true, cached: false, permanent: saved.isPermanent, provider: aiRes.provider, director: dir.director,
        storage: saved.storageUsed || "inline", url: saved.isPermanent ? saved.savedUrl : "",
        dataUrl: saved.isPermanent ? "" : `data:${aiRes.imgMime};base64,${aiRes.imgB64}`, prompt: dir.prompt
      });
    }
  }

  // 3. Self-Owned Permanent Saraswat Vault Fallback (if daily AI quota is temporarily full)
  const vp = await kcPickFromSelfVault(env, title, twoLines, mood, genre, rawPid);
  if (vp && vp.url) {
    if (origPid && !/^(?:art_|studio_|test|draft_)/i.test(origPid)) {
      const pTask = kcPatchPoemAiBhavUrl(env, origPid, vp.url);
      if (ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(pTask); else await pTask;
    }
    return jr({ ok: true, cached: false, permanent: true, provider: "saraswat_permanent_vault", category: vp.category, categoryLabel: vp.label, storage: "self_vault_permanent", url: vp.url });
  }

  return jr({ ok: false, quotaExhausted: kcCfExhausted(), error: "आज का मुफ़्त AI कोटा पूरा हो चुका है — कोटा रीसेट होते ही या स्थायी कोष से चित्र जुड़ जाएगा।" }, 429);
}

async function handleBhavArtEdgeImg(req, env, ctx) {
  const u = new URL(req.url);
  let artKey = "";
  try { artKey = decodeURIComponent(u.pathname.replace(/^\/bhav-art\/img\//, "")).replace(/[^a-zA-Z0-9_-]/g, ""); } catch (e) {}
  if (!artKey) return new Response("Not Found", { status: 404, headers: { "Access-Control-Allow-Origin": "*" } });

  const edgeCk = new Request(`${u.origin}/bhav-art/img/${artKey}`, { method: "GET" });
  let ec = null;
  try { ec = caches.default; } catch (e) {}
  if (ec && (req.method === "GET" || req.method === "HEAD")) {
    const hit = await ec.match(edgeCk);
    if (hit) {
      if (req.method === "HEAD") return new Response(null, { status: hit.status, headers: hit.headers });
      return hit;
    }
  }

  let bytes = null, mime = "image/jpeg", srcTag = "";
  if (env && env.KC_BHAV_KV) {
    try {
      const kv = await env.KC_BHAV_KV.getWithMetadata(artKey, { type: "arrayBuffer" });
      if (kv && kv.value && kv.value.byteLength > 200) { bytes = new Uint8Array(kv.value); mime = (kv.metadata && kv.metadata.mime) || "image/jpeg"; srcTag = "kv"; }
    } catch (e) {}
  }
  if (!bytes) {
    const fs = await kcReadFsVault(env, artKey);
    if (fs && fs.b64) {
      const bin = atob(fs.b64), arr = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      bytes = arr; mime = fs.mime || "image/jpeg"; srcTag = "firestore";
      // Auto-migrate Firestore image into KC_BHAV_KV permanently -> ZERO future Firestore reads + 20ms loads!
      if (env && env.KC_BHAV_KV && ctx && typeof ctx.waitUntil === "function") {
        const luM = artKey.lastIndexOf("_");
        const pidM = luM > 2 ? artKey.slice(0, luM) : "";
        ctx.waitUntil(env.KC_BHAV_KV.put(artKey, arr.buffer, { metadata: { mime, poemId: pidM } }).catch(() => {}));
      }
    }
  }
  // [ZERO-QUOTA-BURN RULE] Passive <img> GET requests NEVER invoke Workers AI! Only fallback to permanent Saraswat Vault if missing.
  if (!bytes) {
    const lu = artKey.lastIndexOf("_");
    const pid = lu > 2 ? artKey.slice(0, lu) : "";
    if (pid && !/^(?:art|studio|test|draft|vault)$/i.test(pid)) {
      try {
        const sa = getSA(env), tk = await getTok(sa);
        const pd = await getDoc(sa.project_id, tk, `kavya_chaupal_data/poems/items/${encodeURIComponent(pid)}`).catch(() => null);
        if (pd && (pd.title || pd.content)) {
          const vp = await kcPickFromSelfVault(env, pd.title || "", kcFirstTwoLines(pd.content || ""), pd.mood || "", pd.genre || "", pid);
          if (vp && vp.url) {
            if (ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(kcPatchPoemAiBhavUrl(env, pid, vp.url));
            return Response.redirect(vp.url, 302);
          }
        }
      } catch (e) {}
    }
  }
  if (!bytes) return new Response("Not Found", { status: 404, headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" } });
  const imgHdrs = { "Content-Type": mime, "Content-Length": String(bytes.byteLength), "Access-Control-Expose-Headers": "Content-Length", "Cache-Control": "public, max-age=31536000, immutable", "Access-Control-Allow-Origin": "*", "X-Content-Type-Options": "nosniff", "X-KC-Art-Source": srcTag };
  const imgResp = new Response(bytes, { status: 200, headers: imgHdrs });
  if (ec && ctx && typeof ctx.waitUntil === "function") {
    ctx.waitUntil(ec.put(edgeCk, imgResp.clone()).catch(() => {}));
  }
  return req.method === "HEAD" ? new Response(null, { status: 200, headers: imgHdrs }) : imgResp;
}



// ==================== CLOUDFLARE REALTIME SFU PROXY + 12s EDGE LOBBY (SCALES TO THOUSANDS!) ====================
let _ssLobbyMem = { b: "", t: 0 };
const SS_LOBBY_TTL_MS = 15000;


// ==================== CLOUDFLARE SFU 900 GB ZERO-BILL HARD CIRCUIT BREAKER ====================
const KC_SFU_FREE_CAP_MB = 900000; // Hard auto-stop at 900 GB (leaves 100 GB buffer under 1,000 GB free tier -> ZERO billing!)
let _sfuQuotaMem = { ym: "", mb: 0, loadedAt: 0, dirtyMb: 0, savedAt: 0 };

function kcSfuYearMonth() {
  const d = new Date();
  return `${d.getUTCFullYear()}_${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

async function kcReadSfuQuotaMb(env) {
  const ym = kcSfuYearMonth();
  const now = Date.now();
  if (_sfuQuotaMem.ym === ym && (now - _sfuQuotaMem.loadedAt) < 45000) {
    return _sfuQuotaMem.mb;
  }
  let kvMb = 0;
  if (env && env.KC_BHAV_KV) {
    try {
      const raw = await env.KC_BHAV_KV.get(`sfu_quota_${ym}`);
      if (raw) kvMb = Math.max(0, Number(raw) || 0);
    } catch (e) {}
  }
  const merged = (_sfuQuotaMem.ym === ym) ? Math.max(_sfuQuotaMem.mb, kvMb) : kvMb;
  _sfuQuotaMem = { ym, mb: merged, loadedAt: now, dirtyMb: (_sfuQuotaMem.ym === ym ? _sfuQuotaMem.dirtyMb : 0), savedAt: _sfuQuotaMem.savedAt };
  return merged;
}

async function kcAddSfuUsageMb(env, deltaMb, ctx) {
  const dMb = Math.max(0, Math.min(250, Number(deltaMb) || 0));
  if (!dMb) return await kcReadSfuQuotaMb(env);
  const cur = await kcReadSfuQuotaMb(env);
  const next = cur + dMb;
  _sfuQuotaMem.mb = next;
  _sfuQuotaMem.dirtyMb += dMb;
  const now = Date.now();
  if (env && env.KC_BHAV_KV && (_sfuQuotaMem.dirtyMb >= 25 || (now - _sfuQuotaMem.savedAt) > 300000 || next >= KC_SFU_FREE_CAP_MB)) {
    const key = `sfu_quota_${_sfuQuotaMem.ym}`;
    _sfuQuotaMem.dirtyMb = 0;
    _sfuQuotaMem.savedAt = now;
    const putP = env.KC_BHAV_KV.put(key, String(Math.round(next * 100) / 100), { expirationTtl: 40 * 86400 }).catch(() => {});
    if (ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(putP);
    else await putP;
  }
  return next;
}

function kcGetSfuCreds(env) {
  const appId = env && env.CF_CALLS_APP_ID ? String(env.CF_CALLS_APP_ID).trim() : "";
  const token = env && env.CF_CALLS_API_TOKEN ? String(env.CF_CALLS_API_TOKEN).trim() : "";
  return { ok: Boolean(appId && token), appId, token };
}

const _ssActiveSfuSessions = new Set();
const _ssRoomSecretsMem = new Map();
const _ssRoomHostEmailMem = new Map();
const _ssPeerLeaveTokensMem = new Map();
function kcPutCappedMap(mp, k, v, maxSz) { mp.set(k, v); if (mp.size > maxSz) { const fk = mp.keys().next().value; if (fk !== undefined) mp.delete(fk); } }
function kcIsValidSfuSessionId(sid) {
  return typeof sid === "string" && /^[a-zA-Z0-9_-]{8,140}$/.test(sid);
}

async function kcProxyCfRealtimeSfu(env, method, subPath, bodyObj) {
  const c = kcGetSfuCreds(env);
  if (!c.ok) return jr({ ok: false, sfuEnabled: false, error: "CF_CALLS_APP_ID / CF_CALLS_API_TOKEN not configured" }, 503, { "Cache-Control": "no-store" });
  const url = `https://rtc.live.cloudflare.com/v1/apps/${encodeURIComponent(c.appId)}${subPath}`;
  const headers = { Authorization: `Bearer ${c.token}` };
  const init = { method, headers };
  if (bodyObj !== undefined && bodyObj !== null && method !== "GET") {
    headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(bodyObj);
  }
  const r = await fTo(url, init, 10000);
  const txt = await r.text().catch(() => "");
  let data = {};
  try { data = txt ? JSON.parse(txt) : {}; } catch (e) { data = { raw: txt.slice(0, 240) }; }
  if (!r.ok) {
    return jr(Object.assign({ ok: false, sfuEnabled: true, cfStatus: r.status }, data), r.status >= 400 && r.status < 600 ? r.status : 502, { "Cache-Control": "no-store" });
  }
  return jr(Object.assign({ ok: true, sfuEnabled: true }, data), 200, { "Cache-Control": "no-store" });
}

async function handleSfuRoute(req, env, path, ctx) {
  const usedMbNow = await kcReadSfuQuotaMb(env);
  const usedGbNow = Math.round((usedMbNow / 1000) * 100) / 100;
  const capGb = Math.round(KC_SFU_FREE_CAP_MB / 1000);
  const quotaGuarded = usedMbNow >= KC_SFU_FREE_CAP_MB;

  if (path === "/sfu/status" || path === "/sfu/quota") {
    const c = kcGetSfuCreds(env);
    return jr({
      ok: true,
      sfuEnabled: c.ok && !quotaGuarded,
      cfBound: c.ok,
      sfuQuotaGuarded: quotaGuarded,
      month: kcSfuYearMonth(),
      usedGb: usedGbNow,
      limitGb: capGb,
      remainingGb: Math.max(0, Math.round((capGb - usedGbNow) * 100) / 100),
      pct: Math.min(100, Math.round((usedMbNow / KC_SFU_FREE_CAP_MB) * 1000) / 10),
      provider: "cloudflare_realtime_sfu",
      ts: Date.now()
    }, 200, { "Cache-Control": "no-store" });
  }
  let b = {};
  try { b = await req.json(); } catch (e) { b = {}; }

  if (path === "/sfu/meter") {
    // [v194 SFU METER 900GB DOS SHIELD]: Require verified member or valid active sessionId + 20/10min rate-limit + <=25MB/req cap!
    if (!kcCheckRateLimit("sfu_meter", req, 20, 600000)) return jr({ ok: false, error: "rate_limited" }, 429, { "Cache-Control": "no-store" });
    const meterSid = String((b && b.sessionId) || "").trim();
    const hasValidSid = Boolean(meterSid && kcIsValidSfuSessionId(meterSid) && _ssActiveSfuSessions.has(meterSid));
    const verifiedEmM = hasValidSid ? "" : await kcExtractVerifiedTokenEmail(req, env, b);
    if (!hasValidSid && !verifiedEmM) return jr({ ok: false, error: "auth_or_session_required" }, 403, { "Cache-Control": "no-store" });
    const nTracks = Math.max(0, Math.min(6000, Number(b && b.activeRemoteTracks) || 0));
    const minutes = Math.max(0.1, Math.min(5, Number(b && b.minutes) || 1));
    const deltaMb = Math.max(0, Math.min(25, nTracks * minutes * 0.35));
    const nextMb = await kcAddSfuUsageMb(env, deltaMb, ctx);
    const guardHit = nextMb >= KC_SFU_FREE_CAP_MB;
    return jr({ ok: true, sfuQuotaGuarded: guardHit, deltaMb: Math.round(deltaMb * 100) / 100, usedGb: Math.round((nextMb / 1000) * 100) / 100, limitGb: capGb }, 200, { "Cache-Control": "no-store" });
  }

  if (quotaGuarded && path !== "/sfu/tracks/close") {
    return jr({
      ok: false,
      sfuEnabled: false,
      sfuQuotaGuarded: true,
      usedGb: usedGbNow,
      limitGb: capGb,
      fallback: "p2p_star_relay",
      error: "monthly_free_quota_guard_reached"
    }, 429, { "Cache-Control": "no-store" });
  }

  if (path === "/sfu/sessions/new") {
    if (!kcCheckRateLimit("sfu_sess_new", req, 30, 600000)) return jr({ ok: false, error: "rate_limited" }, 429, { "Cache-Control": "no-store" });
    const payload = (b && b.sessionDescription && b.sessionDescription.sdp)
      ? { sessionDescription: b.sessionDescription }
      : undefined;
    const sResp = await kcProxyCfRealtimeSfu(env, "POST", "/sessions/new", payload);
    try {
      const sClone = await sResp.clone().json().catch(() => null);
      if (sClone && sClone.sessionId && kcIsValidSfuSessionId(sClone.sessionId)) {
        _ssActiveSfuSessions.add(sClone.sessionId);
        if (_ssActiveSfuSessions.size > 400) { const fS = _ssActiveSfuSessions.values().next().value; if (fS) _ssActiveSfuSessions.delete(fS); }
      }
    } catch (eStS) {}
    return sResp;
  }
  const sid = String((b && b.sessionId) || "").trim();
  if (!kcIsValidSfuSessionId(sid)) return jr({ ok: false, error: "invalid_session_id" }, 400, { "Cache-Control": "no-store" });

  if (path === "/sfu/tracks/new" || path === "/sfu/renegotiate" || path === "/sfu/tracks/close") {
    if (!kcCheckRateLimit("sfu_tracks_ops", req, 150, 600000)) return jr({ ok: false, error: "rate_limited" }, 429, { "Cache-Control": "no-store" });
  }
  if (path === "/sfu/tracks/new") {
    const trList = Array.isArray(b.tracks) ? b.tracks : [];
    const payload = { tracks: trList };
    if (b.sessionDescription && b.sessionDescription.sdp) payload.sessionDescription = b.sessionDescription;
    const proxyRes = await kcProxyCfRealtimeSfu(env, "POST", `/sessions/${encodeURIComponent(sid)}/tracks/new`, payload);
    // Charge tiny 0.25 MB connect buffer ONLY on HTTP 200 success (ZERO quota burn on failed/stale track retries!)
    if (proxyRes && proxyRes.status === 200) {
      const remoteCnt = trList.filter(t => t && t.location === "remote").length;
      if (remoteCnt > 0) await kcAddSfuUsageMb(env, remoteCnt * 0.25, ctx);
    }
    return proxyRes;
  }
  if (path === "/sfu/renegotiate") {
    if (!b.sessionDescription || !b.sessionDescription.sdp) return jr({ ok: false, error: "sessionDescription_required" }, 400, { "Cache-Control": "no-store" });
    return await kcProxyCfRealtimeSfu(env, "PUT", `/sessions/${encodeURIComponent(sid)}/renegotiate`, { sessionDescription: b.sessionDescription });
  }
  if (path === "/sfu/tracks/close") {
    const payload = {
      tracks: Array.isArray(b.tracks) ? b.tracks : [],
      force: b.force !== false
    };
    if (!payload.force && b.sessionDescription && b.sessionDescription.sdp) payload.sessionDescription = b.sessionDescription;
    return await kcProxyCfRealtimeSfu(env, "PUT", `/sessions/${encodeURIComponent(sid)}/tracks/close`, payload);
  }
  return jr({ ok: false, error: "unknown_sfu_route" }, 404, { "Cache-Control": "no-store" });
}


const SS_KV_INDEX_KEY = "ss_live_rooms_idx_v1";
const SS_KV_ROOM_PREFIX = "ss_room_v1_";

async function kcKvReadJson(env, key) {
  if (!env || !env.KC_BHAV_KV || !key) return null;
  try {
    const raw = await env.KC_BHAV_KV.get(key);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

async function kcKvWriteJson(env, key, obj, ttlSec) {
  if (!env || !env.KC_BHAV_KV || !key) return false;
  try {
    await env.KC_BHAV_KV.put(key, JSON.stringify(obj), { expirationTtl: Math.max(300, Number(ttlSec || 14400)) });
    return true;
  } catch (e) { return false; }
}

async function kcKvUpsertLiveRoom(env, roomObj, touchIndex) {
  if (!env || !env.KC_BHAV_KV || !roomObj || !roomObj.id) return false;
  const now = Date.now();
  const ok1 = await kcKvWriteJson(env, SS_KV_ROOM_PREFIX + roomObj.id, roomObj, 14400);
  if (touchIndex === false) return ok1;
  try {
    const idx = (await kcKvReadJson(env, SS_KV_INDEX_KEY)) || {};
    const nextIdx = {};
    for (const [k, v] of Object.entries(idx)) {
      if (v && v.id && v.active !== false && !v.endedAt && (now - Number(v.updatedAt || v.createdAt || 0)) < 10800000) {
        nextIdx[k] = v;
      }
    }
    if (roomObj.active === false || roomObj.status === "ended" || roomObj.endedAt) {
      delete nextIdx[roomObj.id];
    } else {
      nextIdx[roomObj.id] = {
        id: roomObj.id,
        title: roomObj.title || "स्वर-सभा",
        hostPeerId: roomObj.hostPeerId || "",
        hostDeviceTag: roomObj.hostDeviceTag || "",
        hostEmail: roomObj.hostEmail || "",
        hostName: roomObj.hostName || "सूत्रधार",
        recordingEnabled: Boolean(roomObj.recordingEnabled),
        active: true,
        status: "live",
        endedAt: 0,
        createdAt: Number(roomObj.createdAt || now),
        updatedAt: Number(roomObj.updatedAt || now),
        stageSpeakers: roomObj.stageSpeakers || {},
        listenerCount: Number(roomObj.listenerCount || 0)
      };
    }
    await kcKvWriteJson(env, SS_KV_INDEX_KEY, nextIdx, 14400);
  } catch (eIdx) {}
  return ok1;
}

// ==================== DUAL-ENGINE X-SPACES LISTENER BROADCAST EDGE STATE (v1-0-35 KV-BACKED) ====================
const _ssRoomStateMem = new Map();
const _ssRemovedSpeakersMem = new Map();
const _ssSpeakerKvFreshMem = new Map();
function kcMarkSpeakerRemoved(roomId, peerId, ts) {
  if (!roomId || !peerId) return;
  let mp = _ssRemovedSpeakersMem.get(roomId);
  if (!mp) { mp = new Map(); _ssRemovedSpeakersMem.set(roomId, mp); }
  mp.set(peerId, ts || Date.now());
}
function kcClearSpeakerRemoved(roomId, peerId) {
  const mp = _ssRemovedSpeakersMem.get(roomId);
  if (mp) mp.delete(peerId);
}
function kcIsSpeakerTombstoned(roomId, peerId, spLastSeen) {
  const mp = _ssRemovedSpeakersMem.get(roomId);
  if (!mp) return false;
  const remAt = mp.get(peerId) || 0;
  if (!remAt) return false;
  // [v133 NATURAL-REJOIN]: 12s tombstone blocks stale in-flight packets without blocking a speaker who leaves & rejoins on a skewed clock!
  if ((Date.now() - remAt) > 12000) { mp.delete(peerId); return false; }
  return Number(spLastSeen || 0) <= remAt + 1000;
}
const _ssRoomDaadMem = new Map();
const _ssRoomDaadKvCache = new Map();
const _ssRoomDaadLastKvPut = new Map();
let _ssDaadKvDay = "", _ssDaadKvDayWrites = 0;
const SS_DAAD_KV_DAILY_CAP = 250;
const SS_KV_DAAD_PREFIX = "sfu_daad_v1:";
async function kcGetMergedRoomDaads(env, roomId, now) {
  const memArr = (_ssRoomDaadMem.get(roomId) || []).filter(x => x && (now - Number(x.at || 0)) < 40000);
  let kvArr = [];
  if (env && env.KC_BHAV_KV) {
    const kc = _ssRoomDaadKvCache.get(roomId);
    if (kc && (now - kc.t) < 4000) {
      kvArr = kc.arr || [];
    } else {
      const raw = await kcKvReadJson(env, SS_KV_DAAD_PREFIX + roomId).catch(() => null);
      kvArr = Array.isArray(raw) ? raw.filter(x => x && (now - Number(x.at || 0)) < 40000) : [];
      _ssRoomDaadKvCache.set(roomId, { t: now, arr: kvArr });
      if (_ssRoomDaadKvCache.size > 80) { const fk = _ssRoomDaadKvCache.keys().next().value; if (fk) _ssRoomDaadKvCache.delete(fk); }
    }
  }
  const byId = new Map();
  for (const x of kvArr) { if (x && x.id) byId.set(x.id, x); }
  for (const x of memArr) { if (x && x.id) byId.set(x.id, x); }
  return [...byId.values()].sort((a, b) => Number(a.at || 0) - Number(b.at || 0)).slice(-10);
}
const _ssRoomChatMetaMem = new Map();
const _ssRoomPeersMem = new Map();
const SS_ROOM_STATE_TTL_MS = 6000;

function kcTrackEdgeListenerPeer(roomId, pid, now, nameStr, handRaisedFlag) {
  let pm = _ssRoomPeersMem.get(roomId);
  if (!pm) { pm = new Map(); _ssRoomPeersMem.set(roomId, pm); }
  if (pid && pid.length <= 80) {
    const prev = pm.get(pid);
    const prevObj = (prev && typeof prev === "object") ? prev : { peerId: pid, name: "श्रोता", handRaised: false, at: now };
    pm.set(pid, {
      peerId: pid,
      name: (nameStr && String(nameStr).trim()) ? String(nameStr).trim().slice(0, 48) : (prevObj.name || "श्रोता"),
      handRaised: (typeof handRaisedFlag === "boolean") ? handRaisedFlag : Boolean(prevObj.handRaised),
      at: now
    });
  }
  for (const [k, v] of pm.entries()) {
    const ts = (v && typeof v === "object") ? Number(v.at || 0) : Number(v || 0);
    if ((now - ts) > 95000) pm.delete(k);
  }
  return pm.size;
}

function kcGetEdgeListenersPreview(roomId, now) {
  const pm = _ssRoomPeersMem.get(roomId);
  if (!pm || !pm.size) return [];
  const out = [];
  for (const [k, v] of pm.entries()) {
    const ts = (v && typeof v === "object") ? Number(v.at || 0) : Number(v || 0);
    if ((now - ts) > 95000) { pm.delete(k); continue; }
    out.push({
      peerId: k,
      name: (v && typeof v === "object" && v.name) ? v.name : "श्रोता",
      handRaised: Boolean(v && typeof v === "object" && v.handRaised),
      role: "listener",
      present: true,
      lastSeen: ts
    });
    if (out.length >= 48) break;
  }
  return out;
}

async function handleSfuRoomListenerPing(req, env) {
  if (req.method !== "POST") return jr({ ok: false, error: "POST required" }, 405);
  if (!kcCheckRateLimit("sfu_lping", req, 40, 60000)) return jr({ ok: false, error: "rate_limited" }, 429);
  let b = {};
  try { b = await req.json(); } catch (e) { return jr({ ok: false, error: "invalid_json" }, 400); }
  const roomId = String((b && b.roomId) || "").trim();
  const pid = String((b && b.peerId) || "").trim();
  if (!roomId || !pid || roomId.includes("/") || pid.length > 80) return jr({ ok: false, error: "invalid_params" }, 400);
  const now = Date.now();
  if (b.remove === true) {
    const pm = _ssRoomPeersMem.get(roomId);
    if (pm) pm.delete(pid);
    return jr({ ok: true, removed: true, listenerCount: pm ? pm.size : 0, ts: now }, 200, { "Cache-Control": "no-store" });
  }
  const hr = (typeof b.handRaised === "boolean") ? b.handRaised : undefined;
  const cnt = kcTrackEdgeListenerPeer(roomId, pid, now, b.name || "", hr);
  return jr({ ok: true, listenerCount: cnt, ts: now }, 200, { "Cache-Control": "no-store" });
}

async function handleSfuRoomDaad(req, env) {
  if (req.method !== "POST") return jr({ ok: false, error: "POST required" }, 405);
  if (!kcCheckRateLimit("sfu_daad", req, 45, 60000)) return jr({ ok: false, error: "rate_limited" }, 429);
  let b = {};
  try { b = await req.json(); } catch (e) { return jr({ ok: false, error: "invalid_json" }, 400); }
  const roomId = String((b && b.roomId) || "").trim();
  if (!roomId || roomId.includes("/") || roomId.length > 90) return jr({ ok: false, error: "invalid_room_id" }, 400);
  const now = Date.now();
  const entry = {
    id: String((b && b.id) || ("ed_" + now + "_" + Math.floor(Math.random() * 9999))).slice(0, 48),
    emoji: String((b && b.emoji) || "👏").slice(0, 8),
    label: String((b && b.label) || "").slice(0, 28),
    from: String((b && b.from) || "श्रोता").slice(0, 32),
    kind: String((b && b.kind) || "daad").slice(0, 12),
    sfxId: String((b && b.sfxId) || "").slice(0, 32),
    sfxUrl: (b && typeof b.sfxUrl === "string" && /^https:\/\//i.test(b.sfxUrl.trim())) ? b.sfxUrl.trim().slice(0, 260) : "",
    at: now
  };
  let arr = await kcGetMergedRoomDaads(env, roomId, now);
  arr = arr.filter(x => x && (now - Number(x.at || 0)) < 45000 && x.id !== entry.id);
  arr.push(entry);
  if (arr.length > 10) arr = arr.slice(-10);
  _ssRoomDaadMem.set(roomId, arr);
  _ssRoomDaadKvCache.set(roomId, { t: now, arr });
  if (_ssRoomDaadMem.size > 80) {
    const fk = _ssRoomDaadMem.keys().next().value;
    if (fk) _ssRoomDaadMem.delete(fk);
  }
  // [v221 CROSS-POP GLOBAL SFX SYNC] + [v241 ZERO-KV-EXHAUSTION DAAD SHIELD]: 4s SFX / 12s Emoji KV throttle + 250/day hard cap protects Cloudflare 1,000 KV writes/day free tier for entire app (0ms Edge RAM stays live!)
  if (env && env.KC_BHAV_KV) {
    const dayK = new Date(now).toISOString().slice(0, 10);
    if (_ssDaadKvDay !== dayK) { _ssDaadKvDay = dayK; _ssDaadKvDayWrites = 0; }
    const lastW = Number(_ssRoomDaadLastKvPut.get(roomId) || 0);
    const minGapMs = (entry.kind === "sfx") ? 4000 : 12000;
    if (_ssDaadKvDayWrites < SS_DAAD_KV_DAILY_CAP && (now - lastW) >= minGapMs) {
      _ssRoomDaadLastKvPut.set(roomId, now);
      _ssDaadKvDayWrites += 1;
      try { await env.KC_BHAV_KV.put(SS_KV_DAAD_PREFIX + roomId, JSON.stringify(arr), { expirationTtl: 120 }); } catch (eKvD) {}
    }
  }
  return jr({ ok: true, id: entry.id }, 200, { "Cache-Control": "no-store" });
}

async function handleSfuRoomState(req, env) {
  const u = new URL(req.url);
  const roomId = String(u.searchParams.get("roomId") || "").trim();
  const pid = String(u.searchParams.get("pid") || "").trim();
  const pname = String(u.searchParams.get("pname") || "").trim();
  const hrParam = u.searchParams.get("hr");
  const hrBool = hrParam === "1" ? true : (hrParam === "0" ? false : undefined);
  if (!roomId || roomId.includes("/") || roomId.length > 90) {
    return jr({ ok: false, error: "invalid_room_id" }, 400, { "Cache-Control": "no-store" });
  }
  const now = Date.now();
  const edgeOnlineListeners = kcTrackEdgeListenerPeer(roomId, pid, now, pname, hrBool);
  const edgeLsList = kcGetEdgeListenersPreview(roomId, now);
  // [v158 AUTHORITATIVE KV LISTENER MERGE]: Never leak stageSpeakers/kickedPeers into listeners,
  // never overwrite real names with generic "श्रोता", and prefer Host's shared-KV listenersPreview over isolated POP RAM!
  const mergeLsPrev = (baseArr, stageMap, kickMap, hostSyncedAt, baseCnt) => {
    const spM = (stageMap && typeof stageMap === "object") ? stageMap : {};
    const kM = (kickMap && typeof kickMap === "object") ? kickMap : {};
    const seen = new Map();
    const isRealName = (n) => Boolean(n && String(n).trim() && String(n).trim() !== "श्रोता");
    for (const x of (Array.isArray(baseArr) ? baseArr : [])) {
      if (!x || !x.peerId || spM[x.peerId] || kM[x.peerId]) continue;
      seen.set(x.peerId, {
        peerId: x.peerId,
        name: x.name || "श्रोता",
        photo: x.photo || "",
        handRaised: Boolean(x.handRaised),
        role: "listener",
        present: true
      });
    }
    // [v159 FULL-SABHA AUTHORITATIVE HOST SYNC]: Host writes on diff only -> hostSyncedAt stays authoritative for entire live Sabha (0 extra KV writes during quiet listening!)
    const hostFresh = Boolean(hostSyncedAt && Number(hostSyncedAt) > 0);
    const isMegaRoom = Number(baseCnt || 0) >= 95;
    for (const ex of edgeLsList) {
      if (!ex || !ex.peerId || spM[ex.peerId] || kM[ex.peerId]) continue;
      const cur = seen.get(ex.peerId);
      if (cur) {
        seen.set(ex.peerId, {
          peerId: ex.peerId,
          name: isRealName(cur.name) ? cur.name : (isRealName(ex.name) ? ex.name : "श्रोता"),
          photo: cur.photo || ex.photo || "",
          handRaised: (typeof ex.handRaised === "boolean") ? ex.handRaised : Boolean(cur.handRaised),
          role: "listener",
          present: true
        });
      } else if (!hostFresh || isMegaRoom || (ex.peerId === pid && (now - Number(ex.lastSeen || 0)) < 25000)) {
        seen.set(ex.peerId, {
          peerId: ex.peerId,
          name: ex.name || "श्रोता",
          photo: ex.photo || "",
          handRaised: Boolean(ex.handRaised),
          role: "listener",
          present: true
        });
      }
    }
    return [...seen.values()].slice(0, 48);
  };
  const daadsNow = await kcGetMergedRoomDaads(env, roomId, now);
  const cached = _ssRoomStateMem.get(roomId);
  if (cached && cached.obj && (now - cached.t) < SS_ROOM_STATE_TTL_MS) {
    const mergedPrevHit = mergeLsPrev(cached.obj.listenersPreview, cached.obj.stageSpeakers, cached.obj.kickedPeers, cached.obj.listenersSyncedAt, cached.obj.listenerCount);
    const hostFreshH = Boolean(cached.obj.listenersSyncedAt && Number(cached.obj.listenersSyncedAt) > 0);
    const exactCntHit = (hostFreshH && Number(cached.obj.listenerCount || 0) < 95)
      ? Math.max(Number(cached.obj.listenerCount || 0), mergedPrevHit.length)
      : Math.max(Number(cached.obj.listenerCount || 0), mergedPrevHit.length, edgeOnlineListeners);
    const chatMNow = _ssRoomChatMetaMem.get(roomId) || { count: Number(cached.obj.chatCount || 0), lastAt: Number(cached.obj.lastChatAt || 0) };
    const outHit = Object.assign({}, cached.obj, {
      listenerCount: exactCntHit,
      listenersPreview: mergedPrevHit,
      recentDaads: daadsNow,
      chatCount: Math.max(Number(cached.obj.chatCount || 0), Number(chatMNow.count || 0)),
      lastChatAt: Math.max(Number(cached.obj.lastChatAt || 0), Number(chatMNow.lastAt || 0)),
      ts: now
    });
    return jr(outHit, 200, { "Cache-Control": "no-store", "X-KC-Room": "HIT-EDGE-MEM" });
  }
  try {
    let d = await kcKvReadJson(env, SS_KV_ROOM_PREFIX + roomId);
    if (!d) {
      const sa = getSA(env), tk = await getTok(sa);
      const docPath = `kavya_chaupal_data/swarsabha_rooms/items/${encodeURIComponent(roomId)}`;
      const rDoc = await fTo(fsBase(sa.project_id) + docPath, { headers: { Authorization: `Bearer ${tk}` } }, 8500).catch(() => null);
      if (!rDoc) return jr({ ok: false, transient: true, error: "firestore_timeout" }, 503, { "Cache-Control": "no-store" });
      if (rDoc.status === 404) {
        const goneObj = { ok: true, roomId, exists: false, active: false, status: "not_found", endedAt: 0, stageSpeakers: {}, listenerCount: 0, listenersPreview: [], recentDaads: [], ts: now };
        return jr(goneObj, 200, { "Cache-Control": "no-store" });
      }
      if (!rDoc.ok) return jr({ ok: false, transient: true, status: rDoc.status }, 503, { "Cache-Control": "no-store" });
      d = toObj(await rDoc.json().catch(() => null));
      if (!d) return jr({ ok: false, transient: true, error: "parse_error" }, 503, { "Cache-Control": "no-store" });
    }
    const isEnded = (d.active === false || d.status === "ended" || Boolean(d.endedAt));
    const baseObj = {
      ok: true,
      roomId,
      exists: true,
      active: !isEnded,
      status: isEnded ? "ended" : "live",
      createdAt: Number(d.createdAt || 0),
      endedAt: Number(d.endedAt || 0),
      updatedAt: Number(d.updatedAt || 0),
      hostPeerId: d.hostPeerId || "",
      hostName: d.hostName || "",
      title: d.title || "",
      allowRequests: d.allowRequests !== false,
      netMode: String(d.netMode || "3g"),
      timerEndAt: Number(d.timerEndAt || 0),
      pinnedTitle: d.pinnedTitle || "",
      pinnedPoet: d.pinnedPoet || "",
      pinnedText: d.pinnedText || "",
      youtubeId: d.youtubeId || "",
      roomMusic: (d.roomMusic && typeof d.roomMusic === "object") ? d.roomMusic : null,
      recordingEnabled: Boolean(d.recordingEnabled),
      clips: Array.isArray(d.clips) ? d.clips.slice(-15).map(c => ({ clipId: c.clipId || "", title: c.title || "", durSec: Number(c.durSec || 0), mime: c.mime || "audio/webm", audioUrl: c.audioUrl || "", audioChunkCount: Number(c.audioChunkCount || 0) })) : [],
      cohostPeerIds: Array.isArray(d.cohostPeerIds) ? d.cohostPeerIds : [],
      kickedPeers: (d.kickedPeers && typeof d.kickedPeers === "object") ? d.kickedPeers : {},
      muteAllAt: Number(d.muteAllAt || 0),
      muteAllBy: String(d.muteAllBy || ""),
      muteAllByAdmin: Boolean(d.muteAllByAdmin),
      stageSpeakers: (function() {
        const rawSp = (d.stageSpeakers && typeof d.stageSpeakers === "object") ? d.stageSpeakers : {};
        const cleanSp = {};
        const kMap = (d.kickedPeers && typeof d.kickedPeers === "object") ? d.kickedPeers : {};
        // [v221 ZERO-1HR-GHOST-STARVATION]: Prune abandoned non-host speakers (>6 min idle, or >20 min on GSM call) so new speakers after 1 hour NEVER get locked out of 12-speaker slots!
        const hPidClean = String(d.hostPeerId || "");
        for (const [k, v] of Object.entries(rawSp)) {
          if (!v || v.present === false || kMap[k] || kcIsSpeakerTombstoned(roomId, k, v && v.lastSeen)) continue;
          const lsSp = Number(v.lastSeen || 0);
          const isHostSp = (k === hPidClean || v.role === "host");
          const staleLimSp = v.onPhoneCall ? 1200000 : 600000;
          if (!isHostSp && lsSp > 0 && (now - lsSp) > staleLimSp) continue;
          cleanSp[k] = v;
        }
        return cleanSp;
      })(),
      listenersSyncedAt: Number(d.listenersSyncedAt || 0),
      listenersPreview: [],
      listenerCount: 0,
      recentDaads: daadsNow,
      chatCount: Math.max(Number(d.chatCount || 0), Number((_ssRoomChatMetaMem.get(roomId) || {}).count || 0)),
      lastChatAt: Math.max(Number(d.lastChatAt || 0), Number((_ssRoomChatMetaMem.get(roomId) || {}).lastAt || 0)),
      ts: now
    };
    baseObj.listenersPreview = mergeLsPrev(d.listenersPreview, baseObj.stageSpeakers, baseObj.kickedPeers, baseObj.listenersSyncedAt, d.listenerCount);
    const _hostFreshF = Boolean(baseObj.listenersSyncedAt && baseObj.listenersSyncedAt > 0);
    baseObj.listenerCount = (_hostFreshF && Number(d.listenerCount || 0) < 95)
      ? Math.max(Number(d.listenerCount || 0), baseObj.listenersPreview.length)
      : Math.max(Number(d.listenerCount || 0), baseObj.listenersPreview.length, edgeOnlineListeners);
    _ssRoomStateMem.set(roomId, { obj: baseObj, t: now });
    if (_ssRoomStateMem.size > 80) {
      const firstK = _ssRoomStateMem.keys().next().value;
      if (firstK) _ssRoomStateMem.delete(firstK);
    }
    return jr(baseObj, 200, { "Cache-Control": "no-store", "X-KC-Room": "FRESH" });
  } catch (e) {
    return jr({ ok: false, error: String((e && e.message) || e) }, 502, { "Cache-Control": "no-store" });
  }
}

async function handleSfuRoomCreate(req, env) {
  if (req.method !== "POST") return jr({ ok: false, error: "POST required" }, 405);
  if (!kcCheckRateLimit("sfu_create", req, 10, 600000)) return jr({ ok: false, error: "rate_limited" }, 429);
  let b = {};
  try { b = await req.json(); } catch (e) { return jr({ ok: false, error: "invalid_json" }, 400); }
  // [v194 AUTHENTICATED ROOM CREATE & PRIVATE HOST SECRET]: Verify Firebase ID token, bind hostEmail=verifiedEm & issue private hostSecret!
  const verifiedEm = await kcExtractVerifiedTokenEmail(req, env, b);
  if (!verifiedEm) return jr({ ok: false, error: "auth_required" }, 403, { "Cache-Control": "no-store" });
  const roomDoc = (b && b.roomDoc && typeof b.roomDoc === "object") ? b.roomDoc : null;
  const roomId = String((roomDoc && roomDoc.id) || (b && b.roomId) || "").trim();
  if (!roomDoc || !roomId || roomId.includes("/") || roomId.length > 90) {
    return jr({ ok: false, error: "invalid_room_doc" }, 400, { "Cache-Control": "no-store" });
  }
  try {
    const now = Date.now();
    const hostSecret = kcGenHostSecret();
    const peerLeaveToken = kcGenHostSecret();
    kcPutCappedMap(_ssRoomSecretsMem, roomId, hostSecret, 200);
    if (verifiedEm) kcPutCappedMap(_ssRoomHostEmailMem, roomId, verifiedEm, 200);
    if (roomDoc.hostPeerId) _ssPeerLeaveTokensMem.set(`${roomId}|${roomDoc.hostPeerId}`, peerLeaveToken);
    const initSpk = {};
    if (roomDoc.hostPeerId) {
      initSpk[roomDoc.hostPeerId] = {
        peerId: roomDoc.hostPeerId, name: roomDoc.hostName || "सूत्रधार", email: verifiedEm,
        photo: roomDoc.hostPhoto || "", role: "host", muted: true, handRaised: false,
        sfuCapable: true, sfuActive: false, sfuSessionId: "", sfuTrackName: "", present: true, leftAt: 0, lastSeen: now
      };
    }
    const cleanDoc = Object.assign({}, roomDoc, {
      id: roomId,
      hostEmail: verifiedEm,
      hostSecret: hostSecret,
      peerLeaveTokens: roomDoc.hostPeerId ? { [roomDoc.hostPeerId]: peerLeaveToken } : {},
      active: true,
      status: "live",
      endedAt: 0,
      stageSpeakers: (roomDoc.stageSpeakers && Object.keys(roomDoc.stageSpeakers).length) ? roomDoc.stageSpeakers : initSpk,
      createdAt: Number(roomDoc.createdAt || now),
      updatedAt: now
    });
    const kvOk = await kcKvUpsertLiveRoom(env, cleanDoc);
    const fields = {};
    for (const [k, v] of Object.entries(cleanDoc)) {
      if (v === undefined || k === "hostSecret" || k === "peerLeaveTokens") continue;
      fields[k] = kcJsToFsValue(v);
    }
    const docPath = `kavya_chaupal_data/swarsabha_rooms/items/${encodeURIComponent(roomId)}`;
    let fsStatus = 0;
    let fsOk = false;
    try {
      const sa = getSA(env), tk = await getTok(sa);
      const r = await fTo(`${fsBase(sa.project_id)}${docPath}`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${tk}`, "Content-Type": "application/json" },
        body: JSON.stringify({ fields })
      }, 6500);
      fsStatus = r ? r.status : 0;
      fsOk = Boolean(r && r.ok);
      // 100% BACKWARD COMPATIBILITY FOR PLAY STORE v1.0.0 TESTERS:
      // Also seed `participants/{hostPeerId}` directly on Firestore so v1.0.0 clients ALWAYS see Host on stage at 0ms!
      if (fsOk && cleanDoc.hostPeerId) {
        const hostPartDoc = Object.assign({
          peerId: cleanDoc.hostPeerId,
          name: cleanDoc.hostName || "सूत्रधार",
          email: cleanDoc.hostEmail || "",
          photo: cleanDoc.hostPhoto || "",
          role: "host",
          muted: true,
          handRaised: false,
          sfuCapable: true,
          sfuActive: false,
          starMixReady: true,
          present: true,
          leftAt: 0,
          joinedAt: now,
          lastSeen: now
        }, (cleanDoc.stageSpeakers && cleanDoc.stageSpeakers[cleanDoc.hostPeerId]) || {});
        const pFields = {};
        for (const [pk, pv] of Object.entries(hostPartDoc)) { if (pv !== undefined) pFields[pk] = kcJsToFsValue(pv); }
        const pPath = `${docPath}/participants/${encodeURIComponent(cleanDoc.hostPeerId)}`;
        await fTo(`${fsBase(sa.project_id)}${pPath}`, {
          method: "PATCH",
          headers: { Authorization: `Bearer ${tk}`, "Content-Type": "application/json" },
          body: JSON.stringify({ fields: pFields })
        }, 4500).catch(() => {});
      }
    } catch (eFsC) {}
    if (!kvOk && !fsOk) {
      return jr({ ok: false, error: "create_failed_kv_and_fs", fsStatus }, 502, { "Cache-Control": "no-store" });
    }
    _ssLobbyMem = { b: "", t: 0 };
    _ssRoomStateMem.set(roomId, {
      obj: {
        ok: true, roomId, exists: true, active: true, status: "live", createdAt: Number(cleanDoc.createdAt || now), endedAt: 0, updatedAt: now,
        hostPeerId: cleanDoc.hostPeerId || "", hostName: cleanDoc.hostName || "", title: cleanDoc.title || "",
        allowRequests: cleanDoc.allowRequests !== false, timerEndAt: 0,
        pinnedTitle: "", pinnedPoet: "", pinnedText: "", youtubeId: cleanDoc.youtubeId || "",
        roomMusic: null, recordingEnabled: Boolean(cleanDoc.recordingEnabled), clips: [],
        cohostPeerIds: [], kickedPeers: {}, muteAllAt: 0, stageSpeakers: cleanDoc.stageSpeakers || {}, listenerCount: 0, listenersPreview: [], recentDaads: [], ts: now
      },
      t: now
    });
    return jr({ ok: true, roomId, hostSecret, peerLeaveToken, createdAt: now, kvOk, fsOk, fsStatus, via: kvOk ? "kv_plus_fs" : "fs_only" }, 200, { "Cache-Control": "no-store" });
  } catch (e) {
    return jr({ ok: false, error: String((e && e.message) || e) }, 502, { "Cache-Control": "no-store" });
  }
}

// [v194 SWAR-SABHA HOST/COHOST/ADMIN AUTH HELPER]: Verifies hostSecret, hostEmail, cohost email, admin, or self-peer!
async function kcVerifySwarSabhaRoleAuth(req, env, b, roomId, roomDoc, targetPeerId) {
  let d = roomDoc || await kcKvReadJson(env, SS_KV_ROOM_PREFIX + roomId);
  if (!d) {
    const memR = _ssRoomStateMem.get(roomId);
    if (memR && memR.obj) d = memR.obj;
  }
  if (!d) {
    try {
      const saA = getSA(env), tkA = await getTok(saA);
      d = await getDoc(saA.project_id, tkA, `kavya_chaupal_data/swarsabha_rooms/items/${encodeURIComponent(roomId)}`).catch(() => null);
    } catch (eA) {}
  }
  const providedSecret = String((b && b.hostSecret) || (req && req.headers && req.headers.get("X-KC-Host-Secret")) || "").trim();
  const storedSecret = String((d && d.hostSecret) || _ssRoomSecretsMem.get(roomId) || "").trim();
  const secretOk = Boolean(storedSecret && providedSecret && providedSecret === storedSecret);
  if (d && d.hostEmail) kcPutCappedMap(_ssRoomHostEmailMem, roomId, ne(d.hostEmail), 200);
  const hostEm = ne((d && d.hostEmail) || _ssRoomHostEmailMem.get(roomId) || "");
  const verifiedEm = secretOk ? hostEm : await kcExtractVerifiedTokenEmail(req, env, b);
  const isHost = Boolean(secretOk || (verifiedEm && hostEm && verifiedEm === hostEm));
  let isCohost = false;
  if (!isHost && verifiedEm && d) {
    const coIds = Array.isArray(d.cohostPeerIds) ? d.cohostPeerIds : [];
    const spkMap = (d.stageSpeakers && typeof d.stageSpeakers === "object") ? d.stageSpeakers : {};
    isCohost = coIds.some(cid => spkMap[cid] && ne(spkMap[cid].email) === verifiedEm);
  }
  const isAdmin = (!isHost && !isCohost && verifiedEm) ? Boolean(await kcVerifyAdminEmail(env, verifiedEm).catch(() => false)) : false;
  let isSelfPeer = false;
  if (verifiedEm && targetPeerId && d && d.stageSpeakers && d.stageSpeakers[targetPeerId]) {
    const tEm = ne(d.stageSpeakers[targetPeerId].email || "");
    if (tEm && tEm === verifiedEm) isSelfPeer = true;
  }
  const isStageSpeaker = Boolean(!isHost && !isCohost && verifiedEm && d && d.stageSpeakers && typeof d.stageSpeakers === "object" && Object.values(d.stageSpeakers).some(sp => sp && sp.present !== false && ne(sp.email) === verifiedEm));
  return { room: d, secretOk, verifiedEm, isHost, isCohost, isAdmin, isSelfPeer, isStageSpeaker };
}

async function handleSfuRoomSpeakerUpdate(req, env) {
  if (req.method !== "POST") return jr({ ok: false, error: "POST required" }, 405);
  let b = {};
  try { b = await req.json(); } catch (e) { return jr({ ok: false, error: "invalid_json" }, 400); }
  const roomId = String((b && b.roomId) || "").trim();
  const peerId = String((b && b.peerId) || "").trim();
  const removeFlag = Boolean(b && b.remove);
  const rec = (b && b.speaker && typeof b.speaker === "object") ? b.speaker : null;
  if (!roomId || !peerId || roomId.includes("/") || peerId.includes("/") || (!removeFlag && !rec)) {
    return jr({ ok: false, error: "invalid_params" }, 400, { "Cache-Control": "no-store" });
  }
  try {
    const now = Date.now();
    const cachedPre = _ssRoomStateMem.get(roomId);
    if (cachedPre && cachedPre.obj && cachedPre.obj.active === false) {
      return jr({ ok: false, error: "room_not_live" }, 409, { "Cache-Control": "no-store" });
    }
    const isSimpleKey = /^[_a-zA-Z][_a-zA-Z0-9]*$/.test(peerId);
    if (removeFlag) {
      // [v194 SPEAKER REMOVE AUTH]: Only Host, Co-Host, Admin, or the speaker themselves may remove a speaker!
      const spAuth = await kcVerifySwarSabhaRoleAuth(req, env, b, roomId, null, peerId);
      if (!spAuth.isHost && !spAuth.isCohost && !spAuth.isAdmin && !spAuth.isSelfPeer) {
        return jr({ ok: false, error: "speaker_mod_auth_required" }, 403, { "Cache-Control": "no-store" });
      }
      kcMarkSpeakerRemoved(roomId, peerId, now);
    } else {
      if (!kcCheckRateLimit("sfu_spk_upd", req, 90, 600000)) return jr({ ok: false, error: "rate_limited" }, 429, { "Cache-Control": "no-store" });
      // [v117] + [v247 INSTANT RE-PROMOTE]: Reject ONLY stale in-flight heartbeats during tombstone; NEVER drop an explicit Host/Co-Host re-promotion!
      if (Boolean(b && b.heartbeatOnly) && kcIsSpeakerTombstoned(roomId, peerId, Number((rec && rec.lastSeen) || 0))) {
        return jr({ ok: true, ignoredStaleTombstone: true, roomId, peerId }, 200, { "Cache-Control": "no-store" });
      }
    }
    const cleanSpkObj = removeFlag ? null : Object.assign({}, rec, { peerId, present: true, leftAt: 0, lastSeen: now });
    // [v225 CROSS-POP UNIVERSAL AUDIO SHIELD]: NEVER let `heartbeatOnly:true` skip KV/Firestore if sfuSessionId/sfuTrackName/role/muted changed, AND refresh KV every 4 min so other PoPs NEVER prune quiet stage speakers!
    const prevSpForDiff = (cachedPre && cachedPre.obj && cachedPre.obj.stageSpeakers && cachedPre.obj.stageSpeakers[peerId]) || null;
    const _spkFieldsUnchanged = Boolean(prevSpForDiff) &&
      prevSpForDiff.role === cleanSpkObj.role &&
      Boolean(prevSpForDiff.muted) === Boolean(cleanSpkObj.muted) &&
      String(prevSpForDiff.sfuTrackName || "") === String(cleanSpkObj.sfuTrackName || "") &&
      String(prevSpForDiff.sfuSessionId || "") === String(cleanSpkObj.sfuSessionId || "") &&
      Boolean(prevSpForDiff.onPhoneCall) === Boolean(cleanSpkObj.onPhoneCall) &&
      Boolean(prevSpForDiff.handRaised) === Boolean(cleanSpkObj.handRaised);
    const _spkKvKey = `${roomId}|${peerId}`;
    const _lastSpkKvAt = Number(_ssSpeakerKvFreshMem.get(_spkKvKey) || 0);
    const _needsKvFresh = (now - _lastSpkKvAt) >= 420000;
    const isRealStateChange = removeFlag || !_spkFieldsUnchanged;
    const isHeartbeatOnly = !isRealStateChange && !_needsKvFresh;
    // [v200 SPEAKER WRITE PRIVILEGE-ESCALATION SEAL]: Enforce verified auth & anti-slot-overwrite on every non-heartbeat speaker update!
    let issuedPeerLeaveToken = "";
    if (!removeFlag && !isHeartbeatOnly) {
      const spWAuth = await kcVerifySwarSabhaRoleAuth(req, env, b, roomId, null, peerId);
      if (!spWAuth.isHost && !spWAuth.isCohost && !spWAuth.isAdmin) {
        if (!spWAuth.verifiedEm) {
          return jr({ ok: false, error: "speaker_auth_required" }, 403, { "Cache-Control": "no-store" });
        }
        const rObj = spWAuth.room || {};
        const coIdsW = Array.isArray(rObj.cohostPeerIds) ? rObj.cohostPeerIds : [];
        const exSlot = (rObj.stageSpeakers && rObj.stageSpeakers[peerId]) || null;
        const exSlotEm = ne((exSlot && exSlot.email) || "");
        const claimedEmW = ne((rec && rec.email) || "");
        if (claimedEmW && claimedEmW !== spWAuth.verifiedEm) {
          return jr({ ok: false, error: "speaker_email_mismatch" }, 403, { "Cache-Control": "no-store" });
        }
        if (rObj.hostPeerId && rObj.hostPeerId === peerId) {
          return jr({ ok: false, error: "cannot_overwrite_host_slot" }, 403, { "Cache-Control": "no-store" });
        }
        if (exSlotEm && exSlotEm !== spWAuth.verifiedEm) {
          return jr({ ok: false, error: "cannot_overwrite_other_speaker" }, 403, { "Cache-Control": "no-store" });
        }
        if (coIdsW.includes(peerId) && exSlotEm !== spWAuth.verifiedEm) {
          return jr({ ok: false, error: "cannot_overwrite_cohost_slot" }, 403, { "Cache-Control": "no-store" });
        }
        cleanSpkObj.email = spWAuth.verifiedEm;
        if (cleanSpkObj.role === "host" || (cleanSpkObj.role === "cohost" && !coIdsW.includes(peerId))) {
          cleanSpkObj.role = "speaker";
        }
      }
      kcClearSpeakerRemoved(roomId, peerId);
      const _pmPr = _ssRoomPeersMem.get(roomId);
      if (_pmPr) _pmPr.delete(peerId);
      const existingLt = _ssPeerLeaveTokensMem.get(`${roomId}|${peerId}`) || (spWAuth.room && spWAuth.room.peerLeaveTokens && spWAuth.room.peerLeaveTokens[peerId]) || "";
      issuedPeerLeaveToken = existingLt || kcGenHostSecret();
      _ssPeerLeaveTokensMem.set(`${roomId}|${peerId}`, issuedPeerLeaveToken);
    } else if (!removeFlag) {
      kcClearSpeakerRemoved(roomId, peerId);
    }

    // 1. Update KV ONLY on real state change (protects Cloudflare 1,000 KV writes/day free cap!); ALWAYS update Edge RAM!
    let kvSpOk = isHeartbeatOnly;
    if (!isHeartbeatOnly) {
      let kvRoom = await kcKvReadJson(env, SS_KV_ROOM_PREFIX + roomId);
      if (!kvRoom && cachedPre && cachedPre.obj && cachedPre.obj.active !== false) {
        kvRoom = Object.assign({ id: roomId }, cachedPre.obj);
      }
      if (!kvRoom) {
        try {
          const saH = getSA(env), tkH = await getTok(saH);
          const fsHyd = await getDoc(saH.project_id, tkH, `kavya_chaupal_data/swarsabha_rooms/items/${encodeURIComponent(roomId)}`).catch(() => null);
          if (fsHyd && fsHyd.active !== false && fsHyd.status !== "ended") kvRoom = fsHyd;
        } catch (eHydSp) {}
      }
      if (kvRoom && kvRoom.active !== false) {
        const kvSp = (kvRoom.stageSpeakers && typeof kvRoom.stageSpeakers === "object") ? Object.assign({}, kvRoom.stageSpeakers) : {};
        if (cachedPre && cachedPre.obj && cachedPre.obj.stageSpeakers && typeof cachedPre.obj.stageSpeakers === "object") {
          for (const [mK, mV] of Object.entries(cachedPre.obj.stageSpeakers)) {
            if (mK !== peerId && (!kvSp[mK] || Number((mV && mV.lastSeen) || 0) > Number((kvSp[mK] && kvSp[mK].lastSeen) || 0))) {
              kvSp[mK] = mV;
            }
          }
        }
        if (removeFlag) delete kvSp[peerId]; else kvSp[peerId] = cleanSpkObj;
        // Prune stale abandoned non-host ghosts from KV stageSpeakers whenever any speaker updates!
        const _hPidKv = String(kvRoom.hostPeerId || "");
        for (const [_sk, _sv] of Object.entries(kvSp)) {
          if (_sk === peerId || _sk === _hPidKv || (_sv && _sv.role === "host")) continue;
          const _sl = Number((_sv && _sv.lastSeen) || 0);
          const _slim = (_sv && _sv.onPhoneCall) ? 1200000 : 600000;
          if (!_sv || _sv.present === false || (_sl > 0 && (now - _sl) > _slim)) delete kvSp[_sk];
        }
        if (!removeFlag) {
          const pmSp = _ssRoomPeersMem.get(roomId); if (pmSp) pmSp.delete(peerId);
          if (Array.isArray(kvRoom.listenersPreview)) {
            const beforeLp = kvRoom.listenersPreview.length;
            kvRoom.listenersPreview = kvRoom.listenersPreview.filter(x => x && x.peerId !== peerId);
            if (kvRoom.listenersPreview.length < beforeLp && Number(kvRoom.listenerCount || 0) > 0) {
              kvRoom.listenerCount = Math.max(kvRoom.listenersPreview.length, Number(kvRoom.listenerCount) - 1);
            }
          }
        }
        if (issuedPeerLeaveToken) {
          if (!kvRoom.peerLeaveTokens || typeof kvRoom.peerLeaveTokens !== "object") kvRoom.peerLeaveTokens = {};
          kvRoom.peerLeaveTokens[peerId] = issuedPeerLeaveToken;
        } else if (removeFlag && kvRoom.peerLeaveTokens && typeof kvRoom.peerLeaveTokens === "object") {
          delete kvRoom.peerLeaveTokens[peerId];
        }
        const keepSecSp = kvRoom.hostSecret || _ssRoomSecretsMem.get(roomId);
        if (keepSecSp) kvRoom.hostSecret = keepSecSp;
        kvRoom.stageSpeakers = kvSp;
        kvRoom.updatedAt = now;
        kvSpOk = await kcKvUpsertLiveRoom(env, kvRoom, false);
        if (kvSpOk) {
          if (removeFlag) _ssSpeakerKvFreshMem.delete(_spkKvKey);
          else {
            _ssSpeakerKvFreshMem.set(_spkKvKey, now);
            if (_ssSpeakerKvFreshMem.size > 400) { const _fkS = _ssSpeakerKvFreshMem.keys().next().value; if (_fkS) _ssSpeakerKvFreshMem.delete(_fkS); }
          }
        }
      }
    }
    const cached = _ssRoomStateMem.get(roomId);
    if (cached && cached.obj) {
      const spMap = (cached.obj.stageSpeakers && typeof cached.obj.stageSpeakers === "object") ? Object.assign({}, cached.obj.stageSpeakers) : {};
      if (removeFlag) delete spMap[peerId]; else spMap[peerId] = cleanSpkObj;
      if (!removeFlag && Array.isArray(cached.obj.listenersPreview)) {
        const bM = cached.obj.listenersPreview.length;
        cached.obj.listenersPreview = cached.obj.listenersPreview.filter(x => x && x.peerId !== peerId);
        if (cached.obj.listenersPreview.length < bM && Number(cached.obj.listenerCount || 0) > 0) cached.obj.listenerCount = Math.max(cached.obj.listenersPreview.length, Number(cached.obj.listenerCount) - 1);
      }
      cached.obj.stageSpeakers = spMap;
      cached.obj.updatedAt = now;
      cached.t = now;
    } else if (!isHeartbeatOnly) {
      _ssRoomStateMem.delete(roomId);
    }
    // 2. Mirror atomically to Firestore ONLY on real state change (0 Firestore room fan-out writes on quiet 7-min KV keepalives!)
    let r = null;
    if (!isHeartbeatOnly) try { if (isRealStateChange) {
      const sa = getSA(env), tk = await getTok(sa);
      const roomPath = `kavya_chaupal_data/swarsabha_rooms/items/${encodeURIComponent(roomId)}`;
      if (isSimpleKey) {
        const maskQ = `currentDocument.exists=true&updateMask.fieldPaths=stageSpeakers.${encodeURIComponent(peerId)}&updateMask.fieldPaths=updatedAt`;
        const patchFields = removeFlag
          ? { updatedAt: { integerValue: String(now) } }
          : { stageSpeakers: { mapValue: { fields: { [peerId]: kcJsToFsValue(cleanSpkObj) } } }, updatedAt: { integerValue: String(now) } };
        r = await fTo(`${fsBase(sa.project_id)}${roomPath}?${maskQ}`, {
          method: "PATCH",
          headers: { Authorization: `Bearer ${tk}`, "Content-Type": "application/json" },
          body: JSON.stringify({ fields: patchFields })
        }, 6500).catch(() => null);
      } else {
        const d = await getDoc(sa.project_id, tk, roomPath).catch(() => null);
        if (d && d.active !== false && d.status !== "ended") {
          const nextSpk = (d.stageSpeakers && typeof d.stageSpeakers === "object") ? Object.assign({}, d.stageSpeakers) : {};
          if (removeFlag) delete nextSpk[peerId]; else nextSpk[peerId] = cleanSpkObj;
          r = await fTo(`${fsBase(sa.project_id)}${roomPath}?updateMask.fieldPaths=stageSpeakers&updateMask.fieldPaths=updatedAt`, {
            method: "PATCH",
            headers: { Authorization: `Bearer ${tk}`, "Content-Type": "application/json" },
            body: JSON.stringify({ fields: { stageSpeakers: kcJsToFsValue(nextSpk), updatedAt: { integerValue: String(now) } } })
          }, 6500).catch(() => null);
        }
      }
    } } catch (eFsSp) {}
    return jr({ ok: Boolean(kvSpOk || (r && r.ok)), roomId, peerId, peerLeaveToken: issuedPeerLeaveToken || undefined, atomic: isSimpleKey, kvSpOk, ts: now }, 200, { "Cache-Control": "no-store" });
  } catch (e) {
    return jr({ ok: false, error: String((e && e.message) || e) }, 502, { "Cache-Control": "no-store" });
  }
}

async function handleSfuRoomMetaUpdate(req, env) {
  if (req.method !== "POST") return jr({ ok: false, error: "POST required" }, 405);
  let b = {};
  try { b = await req.json(); } catch (e) { return jr({ ok: false, error: "invalid_json" }, 400); }
  const roomId = String((b && b.roomId) || "").trim();
  const patch = (b && b.patch && typeof b.patch === "object") ? b.patch : null;
  if (!roomId || roomId.includes("/") || roomId.length > 90 || !patch) {
    return jr({ ok: false, error: "invalid_params" }, 400, { "Cache-Control": "no-store" });
  }
  const isKeepalive = Boolean(patch && patch.keepalive);
  const removeSpeakerPeerId = String((patch && patch.removeSpeakerPeerId) || "").trim();
  // [v194 META MODERATION AUTH]: Privileged stage/moderation keys require Host, Co-Host, or Verified Admin!
  const privMetaKeys = ["kickedPeers", "muteAllAt", "muteAllBy", "muteAllByAdmin", "cohostPeerIds", "pinnedTitle", "pinnedPoet", "pinnedText", "roomMusic", "timerEndAt", "allowRequests", "netMode", "youtubeId", "clips", "listenerCount", "listenersPreview", "listenersSyncedAt"];
  const touchesPrivilegedMeta = Boolean(removeSpeakerPeerId || privMetaKeys.some(pk => Object.prototype.hasOwnProperty.call(patch, pk) && patch[pk] !== undefined));
  if (touchesPrivilegedMeta) {
    const mAuth = await kcVerifySwarSabhaRoleAuth(req, env, b, roomId, null, "");
    const rawPatchKeysM = Object.keys(patch).filter(k => patch[k] !== undefined);
    const touchesOnlyRoomMusic = !removeSpeakerPeerId && rawPatchKeysM.length > 0 && rawPatchKeysM.every(k => k === "roomMusic");
    if (!mAuth.isHost && !mAuth.isCohost && !mAuth.isAdmin && !(touchesOnlyRoomMusic && mAuth.isStageSpeaker)) {
      return jr({ ok: false, error: "host_or_cohost_auth_required" }, 403, { "Cache-Control": "no-store" });
    }
  } else {
    if (!kcCheckRateLimit("sfu_meta_chat", req, 60, 60000)) return jr({ ok: false, error: "rate_limited" }, 429, { "Cache-Control": "no-store" });
  }
  if (removeSpeakerPeerId) kcMarkSpeakerRemoved(roomId, removeSpeakerPeerId, Date.now());
  if (patch && patch.kickedPeers && typeof patch.kickedPeers === "object") { for (const kM of Object.keys(patch.kickedPeers)) { if (patch.kickedPeers[kM]) kcMarkSpeakerRemoved(roomId, kM, Date.now()); } }
  const allowedKeys = ["pinnedTitle", "pinnedPoet", "pinnedText", "timerEndAt", "allowRequests", "netMode", "youtubeId", "clips", "cohostPeerIds", "listenerCount", "listenersPreview", "listenersSyncedAt", "roomMusic", "kickedPeers", "muteAllAt", "muteAllBy", "muteAllByAdmin", "chatCount", "lastChatAt"];
  const safePatch = {};
  for (const k of allowedKeys) {
    if (Object.prototype.hasOwnProperty.call(patch, k) && patch[k] !== undefined) safePatch[k] = patch[k];
  }
  const now = Date.now();
  if (patch && patch.incChat) {
    const prevCm = _ssRoomChatMetaMem.get(roomId) || { count: 0, lastAt: 0 };
    const nextCnt = Math.max(Number(prevCm.count || 0) + 1, Number(patch.chatCount || 0));
    const nextAt = Math.max(Number(prevCm.lastAt || 0), Number(patch.lastChatAt || now));
    _ssRoomChatMetaMem.set(roomId, { count: nextCnt, lastAt: nextAt });
    safePatch.chatCount = nextCnt;
    safePatch.lastChatAt = nextAt;
  } else if (typeof safePatch.chatCount === "number" || typeof safePatch.lastChatAt === "number") {
    const prevCm2 = _ssRoomChatMetaMem.get(roomId) || { count: 0, lastAt: 0 };
    _ssRoomChatMetaMem.set(roomId, {
      count: Math.max(Number(prevCm2.count || 0), Number(safePatch.chatCount || 0)),
      lastAt: Math.max(Number(prevCm2.lastAt || 0), Number(safePatch.lastChatAt || now))
    });
  }
  const patchKeys = Object.keys(safePatch);
  if (!patchKeys.length && !isKeepalive) return jr({ ok: true, noop: true }, 200, { "Cache-Control": "no-store" });
  safePatch.updatedAt = now;
  // [v158 GLOBAL KV LISTENER SYNC] + [v183 ZERO-KV CHAT COUNTER]: chatCount/lastChatAt stay RAM-only (0 KV writes on chat bursts!)
  const memOnlyKeys = { chatCount: true, lastChatAt: true };
  const needsKvWrite = isKeepalive || patchKeys.some(k => !memOnlyKeys[k]);
  try {
    let kvOk = false;
    if (needsKvWrite) {
      let kvRoom = await kcKvReadJson(env, SS_KV_ROOM_PREFIX + roomId);
      if (!kvRoom) {
        const memPre = _ssRoomStateMem.get(roomId);
        if (memPre && memPre.obj && memPre.obj.active !== false) {
          kvRoom = Object.assign({ id: roomId }, memPre.obj);
        } else {
          try {
            const saM = getSA(env), tkM = await getTok(saM);
            const fsM = await getDoc(saM.project_id, tkM, `kavya_chaupal_data/swarsabha_rooms/items/${encodeURIComponent(roomId)}`).catch(() => null);
            if (fsM && fsM.active !== false && fsM.status !== "ended") kvRoom = fsM;
          } catch (eHydM) {}
        }
      }
      if (kvRoom && kvRoom.active !== false) {
        const memNowM = _ssRoomStateMem.get(roomId);
        const mergedKv = Object.assign({}, kvRoom, safePatch);
        // [v94] Never let an eventually-consistent stale KV read drop a live speaker during a music/meta update!
        const spFromKv = (kvRoom.stageSpeakers && typeof kvRoom.stageSpeakers === "object") ? kvRoom.stageSpeakers : {};
        const spFromMem = (memNowM && memNowM.obj && memNowM.obj.stageSpeakers && typeof memNowM.obj.stageSpeakers === "object") ? memNowM.obj.stageSpeakers : {};
        const mergedSp = Object.assign({}, spFromKv);
        for (const [spK, spV] of Object.entries(spFromMem)) {
          if (!mergedSp[spK] || Number((spV && spV.lastSeen) || 0) > Number((mergedSp[spK] && mergedSp[spK].lastSeen) || 0)) {
            mergedSp[spK] = spV;
          }
        }
        if (removeSpeakerPeerId) delete mergedSp[removeSpeakerPeerId];
        if (safePatch.kickedPeers && typeof safePatch.kickedPeers === "object") {
          mergedKv.kickedPeers = Object.assign({}, (kvRoom.kickedPeers && typeof kvRoom.kickedPeers === "object") ? kvRoom.kickedPeers : {}, safePatch.kickedPeers);
          for (const kId of Object.keys(mergedKv.kickedPeers)) { delete mergedSp[kId]; }
        }
        for (const spChk of Object.keys(mergedSp)) {
          if (kcIsSpeakerTombstoned(roomId, spChk, mergedSp[spChk] && mergedSp[spChk].lastSeen)) delete mergedSp[spChk];
        }
        // [v200 PRESERVE ROOM SECRETS ON META MERGE]: Never lose hostSecret or peerLeaveTokens across meta patches!
        const keepSecMeta = (kvRoom && kvRoom.hostSecret) || _ssRoomSecretsMem.get(roomId);
        if (keepSecMeta) mergedKv.hostSecret = keepSecMeta;
        if (kvRoom && kvRoom.peerLeaveTokens && typeof kvRoom.peerLeaveTokens === "object") mergedKv.peerLeaveTokens = kvRoom.peerLeaveTokens;
        mergedKv.stageSpeakers = mergedSp;
        kvOk = await kcKvUpsertLiveRoom(env, mergedKv, isKeepalive);
      }
    }
    const cached = _ssRoomStateMem.get(roomId);
    if (cached && cached.obj) {
      const prevKicked = (cached.obj.kickedPeers && typeof cached.obj.kickedPeers === "object") ? cached.obj.kickedPeers : {};
      Object.assign(cached.obj, safePatch);
      if (safePatch.kickedPeers && typeof safePatch.kickedPeers === "object") {
        cached.obj.kickedPeers = Object.assign({}, prevKicked, safePatch.kickedPeers);
        if (cached.obj.stageSpeakers) { for (const kIdC of Object.keys(safePatch.kickedPeers)) delete cached.obj.stageSpeakers[kIdC]; }
      }
      if (removeSpeakerPeerId && cached.obj.stageSpeakers) delete cached.obj.stageSpeakers[removeSpeakerPeerId];
      cached.t = now;
    } else {
      _ssRoomStateMem.delete(roomId);
    }
    return jr({ ok: true, roomId, kvOk, ts: now }, 200, { "Cache-Control": "no-store" });
  } catch (e) {
    return jr({ ok: false, error: String((e && e.message) || e) }, 502, { "Cache-Control": "no-store" });
  }
}

async function handleSfuRoomEnd(req, env) {
  if (req.method !== "POST") return jr({ ok: false, error: "POST required" }, 405);
  let b = {};
  try { b = await req.json(); } catch (e) { return jr({ ok: false, error: "invalid_json" }, 400); }
  const roomId = String((b && b.roomId) || "").trim();
  const peerId = String((b && b.peerId) || "").trim();
  if (!roomId || roomId.includes("/") || roomId.length > 90) return jr({ ok: false, error: "invalid_room_id" }, 400);

  const docPath = `kavya_chaupal_data/swarsabha_rooms/items/${encodeURIComponent(roomId)}`;
  let sa = null, tk = "";
  let d = await kcKvReadJson(env, SS_KV_ROOM_PREFIX + roomId);
  if (!d) {
    try { sa = getSA(env); tk = await getTok(sa); d = await getDoc(sa.project_id, tk, docPath).catch(() => null); } catch (eSa) {}
  }
  if (!d) return jr({ ok: true, alreadyEnded: true }, 200, { "Cache-Control": "no-store" });

  // [v194 ANTI-SPOOF ROOM END]: NEVER accept public hostPeerId alone! Require verified hostEmail token, verified Admin token, OR private hostSecret!
  const endAuth = await kcVerifySwarSabhaRoleAuth(req, env, b, roomId, d, "");
  if (!endAuth.isHost && !endAuth.isAdmin) {
    return jr({ ok: false, error: "creator_or_admin_end_required" }, 403, { "Cache-Control": "no-store" });
  }

  const endNow = Date.now();
  // 1. End immediately in KV + Edge Memory FIRST (0ms, ZERO zombie room even if Firestore times out or hits 429!)
  _ssLobbyMem = { b: "", t: 0 };
  _ssRoomStateMem.set(roomId, {
    obj: { ok: true, roomId, exists: true, active: false, status: "ended", endedAt: endNow, updatedAt: endNow, stageSpeakers: {}, listenerCount: 0, listenersPreview: [], recentDaads: [], ts: endNow },
    t: endNow
  });
  const kvEndOk = await kcKvUpsertLiveRoom(env, Object.assign({}, d, { id: roomId, active: false, status: "ended", endedAt: endNow, updatedAt: endNow, stageSpeakers: {} }));
  // 2. Mirror end to Firestore inside isolated try/catch!
  let r = null;
  try {
    if (!sa || !tk) { sa = getSA(env); tk = await getTok(sa); }
    const patchUrl = `${fsBase(sa.project_id)}${docPath}?updateMask.fieldPaths=active&updateMask.fieldPaths=status&updateMask.fieldPaths=endedAt&updateMask.fieldPaths=updatedAt&updateMask.fieldPaths=stageSpeakers`;
    r = await fTo(patchUrl, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${tk}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        fields: {
          active: { booleanValue: false },
          status: { stringValue: "ended" },
          endedAt: { integerValue: String(endNow) },
          updatedAt: { integerValue: String(endNow) },
          stageSpeakers: { mapValue: { fields: {} } }
        }
      })
    }, 8000).catch(() => null);
  } catch (eFsEnd) {}
  _ssRoomPeersMem.delete(roomId);
  _ssRemovedSpeakersMem.delete(roomId);
  _ssRoomDaadMem.delete(roomId);
  _ssRoomDaadKvCache.delete(roomId);
  _ssRoomDaadLastKvPut.delete(roomId);
  _ssRoomChatMetaMem.delete(roomId);
  _ssRoomSecretsMem.delete(roomId);
  _ssRoomHostEmailMem.delete(roomId);
  for (const ltk of Array.from(_ssPeerLeaveTokensMem.keys())) {
    if (ltk.startsWith(`${roomId}|`)) _ssPeerLeaveTokensMem.delete(ltk);
  }
  for (const skK of Array.from(_ssSpeakerKvFreshMem.keys())) {
    if (skK.startsWith(`${roomId}|`)) _ssSpeakerKvFreshMem.delete(skK);
  }
  const okEnd = Boolean(kvEndOk || (r && r.ok));
  return jr({ ok: okEnd, roomId, endedAt: endNow, kvEndOk, via: "worker_creator_end" }, okEnd ? 200 : 502, { "Cache-Control": "no-store" });
}

async function handleSfuRoomLeaveBeacon(req, env) {
  if (req.method !== "POST") return jr({ ok: false, error: "POST required" }, 405);
  let b = {};
  try { const rawTxt = await req.text(); b = rawTxt ? JSON.parse(rawTxt) : {}; } catch (e) { return jr({ ok: false, error: "invalid_json" }, 400); }
  const roomId = String((b && b.roomId) || "").trim();
  const peerId = String((b && b.peerId) || "").trim();
  if (!roomId || !peerId || roomId.includes("/") || peerId.includes("/")) return jr({ ok: false, error: "invalid_params" }, 400);
  try {
    const now = Date.now();
    const pmL = _ssRoomPeersMem.get(roomId);
    if (pmL) pmL.delete(peerId);
    const cachedPreL = _ssRoomStateMem.get(roomId);
    if (cachedPreL && cachedPreL.obj && Array.isArray(cachedPreL.obj.listenersPreview)) {
      const bL = cachedPreL.obj.listenersPreview.length;
      cachedPreL.obj.listenersPreview = cachedPreL.obj.listenersPreview.filter(x => x && x.peerId !== peerId);
      if (cachedPreL.obj.listenersPreview.length < bL && Number(cachedPreL.obj.listenerCount || 0) > 0) cachedPreL.obj.listenerCount = Math.max(cachedPreL.obj.listenersPreview.length, Number(cachedPreL.obj.listenerCount) - 1);
    }
    // [v123 ZERO-QUOTA-BURN]: Pure listeners exiting never need KV or Firestore writes!
    if (b.listenerOnly === true) {
      return jr({ ok: true, roomId, peerId, listenerOnly: true, ts: now }, 200, { "Cache-Control": "no-store" });
    }
    // [v200 LEAVE-BEACON PEER TOKEN AUTH]: Accept valid peerLeaveToken, hostSecret, or verified self/host/cohost/admin (0 403 on Recents swipe / sendBeacon, 403 on spoof)!
    const lvAuth = await kcVerifySwarSabhaRoleAuth(req, env, b, roomId, null, peerId);
    const providedLeaveTok = String((b && b.peerLeaveToken) || "").trim();
    const storedLeaveTok = String(_ssPeerLeaveTokensMem.get(`${roomId}|${peerId}`) || (lvAuth.room && lvAuth.room.peerLeaveTokens && lvAuth.room.peerLeaveTokens[peerId]) || "").trim();
    const peerLeaveTokOk = Boolean(storedLeaveTok && providedLeaveTok && providedLeaveTok === storedLeaveTok);
    if (!peerLeaveTokOk && !lvAuth.isHost && !lvAuth.isCohost && !lvAuth.isAdmin && !lvAuth.isSelfPeer) {
      return jr({ ok: false, error: "leave_auth_required" }, 403, { "Cache-Control": "no-store" });
    }
    _ssPeerLeaveTokensMem.delete(`${roomId}|${peerId}`);
    // 1. Remove departed peer from KV + Edge Memory FIRST (0ms, immune to OAuth/Firestore stalls!)
    kcMarkSpeakerRemoved(roomId, peerId, now);
    const kvRoomL = await kcKvReadJson(env, SS_KV_ROOM_PREFIX + roomId);
    if (kvRoomL) {
      let kvDirtyL = false;
      if (kvRoomL.stageSpeakers && typeof kvRoomL.stageSpeakers === "object" && kvRoomL.stageSpeakers[peerId]) {
        delete kvRoomL.stageSpeakers[peerId];
        kvDirtyL = true;
      }
      if (Array.isArray(kvRoomL.cohostPeerIds) && kvRoomL.cohostPeerIds.includes(peerId)) {
        kvRoomL.cohostPeerIds = kvRoomL.cohostPeerIds.filter(x => x !== peerId);
        kvDirtyL = true;
      }
      if (kvDirtyL) {
        kvRoomL.updatedAt = now;
        await kcKvUpsertLiveRoom(env, kvRoomL, false);
      }
    }
    const cachedL = _ssRoomStateMem.get(roomId);
    if (cachedL && cachedL.obj) {
      if (cachedL.obj.stageSpeakers && cachedL.obj.stageSpeakers[peerId]) delete cachedL.obj.stageSpeakers[peerId];
      if (Array.isArray(cachedL.obj.cohostPeerIds)) cachedL.obj.cohostPeerIds = cachedL.obj.cohostPeerIds.filter(x => x !== peerId);
      cachedL.t = now;
    } else {
      _ssRoomStateMem.delete(roomId);
    }
    // 2. Mirror leave to Firestore inside isolated try/catch!
    try {
      const sa = getSA(env), tk = await getTok(sa);
      const partPath = `kavya_chaupal_data/swarsabha_rooms/items/${encodeURIComponent(roomId)}/participants/${encodeURIComponent(peerId)}`;
      await fTo(`${fsBase(sa.project_id)}${partPath}?updateMask.fieldPaths=present&updateMask.fieldPaths=leftAt&updateMask.fieldPaths=muted&updateMask.fieldPaths=role&updateMask.fieldPaths=cohostApprovedByHostPeerId&updateMask.fieldPaths=sfuActive&updateMask.fieldPaths=sfuTrackName`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${tk}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          fields: {
            present: { booleanValue: false },
            leftAt: { integerValue: String(now) },
            muted: { booleanValue: true },
            role: { stringValue: "listener" },
            cohostApprovedByHostPeerId: { stringValue: "" },
            sfuActive: { booleanValue: false },
            sfuTrackName: { stringValue: "" }
          }
        })
      }, 5500).catch(() => {});
      const roomPath = `kavya_chaupal_data/swarsabha_rooms/items/${encodeURIComponent(roomId)}`;
      const rmDoc = await getDoc(sa.project_id, tk, roomPath).catch(() => null);
      if (rmDoc) {
        const hasSpRm = Boolean(rmDoc.stageSpeakers && typeof rmDoc.stageSpeakers === "object" && rmDoc.stageSpeakers[peerId]);
        const hasCoRm = Boolean(Array.isArray(rmDoc.cohostPeerIds) && rmDoc.cohostPeerIds.includes(peerId));
        if (hasSpRm || hasCoRm) {
          const patchFields = {};
          const masks = [];
          if (hasSpRm) {
            const nextSpk = Object.assign({}, rmDoc.stageSpeakers);
            delete nextSpk[peerId];
            patchFields.stageSpeakers = kcJsToFsValue(nextSpk);
            masks.push("updateMask.fieldPaths=stageSpeakers");
          }
          if (hasCoRm) {
            patchFields.cohostPeerIds = kcJsToFsValue(rmDoc.cohostPeerIds.filter(x => x !== peerId));
            masks.push("updateMask.fieldPaths=cohostPeerIds");
          }
          await fTo(`${fsBase(sa.project_id)}${roomPath}?${masks.join("&")}`, {
            method: "PATCH",
            headers: { Authorization: `Bearer ${tk}`, "Content-Type": "application/json" },
            body: JSON.stringify({ fields: patchFields })
          }, 5500).catch(() => {});
        }
      }
    } catch (eFsLv) {}
    return jr({ ok: true }, 200, { "Cache-Control": "no-store" });
  } catch (e) {
    return jr({ ok: false }, 200, { "Cache-Control": "no-store" });
  }
}

async function handleSwarSabhaLobbyEdge(req, env, ctx) {
  const now = Date.now();
  const force = new URL(req.url).searchParams.get("fresh") === "1";
  if (!force && _ssLobbyMem.b && (now - _ssLobbyMem.t) < SS_LOBBY_TTL_MS) {
    return new Response(_ssLobbyMem.b, { status: 200, headers: Object.assign({}, CORS, { "Cache-Control": "no-store", "X-KC-Lobby": "HIT-MEM" }) });
  }
  try {
    const mergedMap = {};
    const kvIdx = (await kcKvReadJson(env, SS_KV_INDEX_KEY)) || {};
    for (const [kid, kd] of Object.entries(kvIdx)) {
      if (kd && kd.id && kd.active === true && !kd.endedAt && kd.status !== "ended" && (now - Number(kd.updatedAt || kd.createdAt || 0)) < 10800000) {
        mergedMap[kd.id] = kd;
      }
    }
    let fsQuotaHit = false;
    // [v128 SEALED KV-FIRST LOBBY]: When Cloudflare KV is bound & not force-refreshed, serve 100% from KV/RAM (0 Firestore reads!)
    const needFsLobbyQuery = force || !(env && env.KC_BHAV_KV);
    if (needFsLobbyQuery) try {
      const sa = getSA(env), tk = await getTok(sa);
      // ZERO-WASTE QUERY: Fetch ONLY `active == true` rooms via Firestore :runQuery (1-3 reads instead of scanning 240 historical rooms!)
      const rq = await fTo(`${fsBase(sa.project_id)}kavya_chaupal_data/swarsabha_rooms:runQuery`, {
        method: "POST",
        headers: { Authorization: `Bearer ${tk}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          structuredQuery: {
            from: [{ collectionId: "items" }],
            where: { fieldFilter: { field: { fieldPath: "active" }, op: "EQUAL", value: { booleanValue: true } } },
            limit: 30
          }
        })
      }, 6500).catch(() => null);
      if (rq && rq.status === 429) fsQuotaHit = true;
      if (rq && rq.ok) {
        const rows = await rq.json().catch(() => []);
        for (const row of (Array.isArray(rows) ? rows : [])) {
          const d = row && row.document ? toObj(row.document) : null;
          if (!d || !d.id) continue;
          if (d.active === true && !d.endedAt && d.status !== "ended" && (!d.updatedAt || (now - Number(d.updatedAt) < 10800000))) {
            // ANTI-ZOMBIE SHIELD: If room is NOT in live KV index, check Edge Memory & KV room doc — if already ended in KV (e.g. Firestore 429 during End), NEVER resurrect it!
            if (!mergedMap[d.id]) {
              const memChk = _ssRoomStateMem.get(d.id);
              if (memChk && memChk.obj && (memChk.obj.active === false || memChk.obj.status === "ended" || memChk.obj.endedAt)) continue;
              const kvChk = await kcKvReadJson(env, SS_KV_ROOM_PREFIX + d.id);
              if (kvChk && (kvChk.active === false || kvChk.status === "ended" || kvChk.endedAt)) continue;
            }
            mergedMap[d.id] = Object.assign({}, d, mergedMap[d.id] || {});
          }
        }
      }
    } catch (eFsLob) {}
    const live = Object.values(mergedMap);
    live.sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
    const c = kcGetSfuCreds(env);
    const body = JSON.stringify({ ok: true, sfuEnabled: c.ok, kvBacked: Boolean(env && env.KC_BHAV_KV), fsQuotaHit, rooms: live, ts: now });
    _ssLobbyMem = { b: body, t: now };
    return new Response(body, { status: 200, headers: Object.assign({}, CORS, { "Cache-Control": "no-store", "X-KC-Lobby": "FRESH" }) });
  } catch (e) {
    return jr({ ok: false, error: String((e && e.message) || e) }, 502, { "Cache-Control": "no-store" });
  }
}

let _lastRetentionSweepAt = 0;
async function runSwarSabhaRetentionSweep(env, forceCron = false) {
  const now = Date.now(), SEVEN_D = 7 * 86400000, ONE_D = 86400000, ZOMBIE_MS = 3 * 3600000;
  // [v160 6-HOUR RETENTION COOLDOWN]: Prevents repeated 200-read Firestore scans from public /swarsabha/cleanup-expired calls!
  if (!forceCron) {
    if (_lastRetentionSweepAt && (now - _lastRetentionSweepAt) < 21600000) return { ok: true, skippedCooldown: true, ts: now };
    if (env && env.KC_BHAV_KV) {
      try {
        const lastKvS = Number((await env.KC_BHAV_KV.get("ss_retention_last_run_v1")) || 0);
        if (lastKvS && (now - lastKvS) < 21600000) { _lastRetentionSweepAt = lastKvS; return { ok: true, skippedCooldown: true, ts: now }; }
      } catch (eRsC) {}
    }
  }
  _lastRetentionSweepAt = now;
  if (env && env.KC_BHAV_KV) { await env.KC_BHAV_KV.put("ss_retention_last_run_v1", String(now), { expirationTtl: 21600 }).catch(() => {}); }
  const sa = getSA(env), tk = await getTok(sa), p = sa.project_id;
  const rooms = await listPlain(p, tk, "kavya_chaupal_data/swarsabha_rooms/items", 3, 200).catch(() => []);
  let warned = 0, deleted = 0, autoEndedZombies = 0;
  for (const r of rooms) {
    if (!r || !r.id) continue;
    // 0. Server-Side 3-Hour Zombie Swar-Sabha Auto-End Sweep (if host closed phone/lost net without ending!)
    if (r.active === true && !r.endedAt && r.status !== "ended") {
      const lastTouch = Number(r.updatedAt || r.createdAt || 0);
      if (lastTouch && (now - lastTouch) > ZOMBIE_MS) {
        await fTo(`${fsBase(p)}kavya_chaupal_data/swarsabha_rooms/items/${encodeURIComponent(r.id)}?updateMask.fieldPaths=active&updateMask.fieldPaths=status&updateMask.fieldPaths=endedAt&updateMask.fieldPaths=updatedAt&updateMask.fieldPaths=autoEndedZombie`, {
          method: "PATCH",
          headers: { Authorization: `Bearer ${tk}`, "Content-Type": "application/json" },
          body: JSON.stringify({ fields: { active: { booleanValue: false }, status: { stringValue: "ended" }, endedAt: { integerValue: String(now) }, updatedAt: { integerValue: String(now) }, autoEndedZombie: { booleanValue: true } } })
        }, 6500).catch(() => {});
        await kcKvUpsertLiveRoom(env, Object.assign({}, r, { id: r.id, active: false, status: "ended", endedAt: now, updatedAt: now, stageSpeakers: {} }), true);
        autoEndedZombies++;
      }
      continue;
    }
    if (r.active !== false || r.audioExpiredDeletedAt) continue;
    const hasRec = Boolean(r.hasRecording || r.audioUrl || Number(r.audioChunkCount || 0) > 0);
    if (!hasRec) continue;
    const baseTs = Number(r.endedAt || r.createdAt || 0);
    if (!baseTs) continue;
    const expAt = Number(r.audioExpiresAt || (baseTs + SEVEN_D));
    const rem = expAt - now;

    // 1. Advance 24h warning FCM push before 7-day auto-delete
    if (rem > 0 && rem <= ONE_D && !r.audioWarningSent) {
      await fTo(`${fsBase(p)}kavya_chaupal_data/swarsabha_rooms/items/${encodeURIComponent(r.id)}?updateMask.fieldPaths=audioWarningSent&updateMask.fieldPaths=audioWarningSentAt&updateMask.fieldPaths=audioExpiresAt`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${tk}`, "Content-Type": "application/json" },
        body: JSON.stringify({ fields: { audioWarningSent: { booleanValue: true }, audioWarningSentAt: { integerValue: String(now) }, audioExpiresAt: { integerValue: String(expAt) } } })
      }, 6500).catch(() => {});
      const targetEm = ne(r.hostEmail || (env && env.SUPPORT_EMAIL) || "ashmitdwivedi01@gmail.com");
      const entries = await getFairTokens(p, tk, [targetEm], [], [], env);
      const title = "⏳ स्वर-सभा रिकॉर्डिंग 24 घंटे में स्वतः हटेगी";
      const body = `“${String(r.title || "स्वर-सभा")}” की ऑडियो रिकॉर्डिंग कल स्वतः हट जाएगी — अभी टैप कर डाउनलोड कर लें।`;
      for (const e of entries) {
        await sendFcm(p, tk, { token: e.token, android: { priority: "HIGH", ttl: "86400s" }, data: { type: "swar_sabha_archive", title, body, targetId: String(r.id), ts: String(now) } }).catch(() => {});
      }
      warned++;
    }

    // 2. Expired past 7 days -> Delete R2 object + Firestore chunks + mark cleaned!
    if (rem <= 0) {
      const aUrl = String(r.audioUrl || "");
      const mIdx = aUrl.indexOf("/media/");
      if (mIdx !== -1 && env && env.KC_MEDIA_BUCKET) {
        let r2Key = ""; try { r2Key = decodeURIComponent(aUrl.slice(mIdx + 7).split("?")[0]); } catch (eDec1) { r2Key = aUrl.slice(mIdx + 7).split("?")[0]; }
        if (r2Key && !r2Key.includes("..")) {
          await env.KC_MEDIA_BUCKET.delete(r2Key).catch(() => {});
        }
      }
      const chunkTargets = [String(r.id)];
      if (Array.isArray(r.clips)) {
        for (const cl of r.clips) {
          if (cl && cl.clipId) chunkTargets.push(String(cl.clipId));
          const cUrl = String((cl && cl.audioUrl) || "");
          const cmIdx = cUrl.indexOf("/media/");
          if (cmIdx !== -1 && env && env.KC_MEDIA_BUCKET) {
            let cR2Key = ""; try { cR2Key = decodeURIComponent(cUrl.slice(cmIdx + 7).split("?")[0]); } catch (eDec2) { cR2Key = cUrl.slice(cmIdx + 7).split("?")[0]; }
            if (cR2Key && !cR2Key.includes("..")) await env.KC_MEDIA_BUCKET.delete(cR2Key).catch(() => {});
          }
        }
      }
      for (const cidEx of chunkTargets) {
        const chDocs = await listDocs(p, tk, `kavya_chaupal_data/swarsabha_audio_chunks/${encodeURIComponent(cidEx)}`, 2, null, 200).catch(() => []);
        for (const cd of chDocs) {
          if (cd && cd.name) await fTo(`https://firestore.googleapis.com/v1/${cd.name}`, { method: "DELETE", headers: { Authorization: `Bearer ${tk}` } }, 6000).catch(() => {});
        }
      }
      await fTo(`${fsBase(p)}kavya_chaupal_data/swarsabha_rooms/items/${encodeURIComponent(r.id)}?updateMask.fieldPaths=hasRecording&updateMask.fieldPaths=audioUrl&updateMask.fieldPaths=audioChunkCount&updateMask.fieldPaths=clips&updateMask.fieldPaths=audioExpiredDeletedAt`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${tk}`, "Content-Type": "application/json" },
        body: JSON.stringify({ fields: { hasRecording: { booleanValue: false }, audioUrl: { stringValue: "" }, audioChunkCount: { integerValue: "0" }, clips: { arrayValue: { values: [] } }, audioExpiredDeletedAt: { integerValue: String(now) } } })
      }, 6500).catch(() => {});
      deleted++;
    }
  }
  // [v243 ZERO-HISTORICAL-CALL-READ-LEAK]: Prune ended/stale 1-to-1 & group live_calls/rooms older than 24h so memberEmails onSnapshot stays tiny forever!
  let prunedCalls = 0;
  try {
    const callDocs = await listDocs(p, tk, "kavya_chaupal_data/live_calls/rooms", 2, null, 80).catch(() => []);
    for (const cdRaw of callDocs) {
      if (prunedCalls >= 50) break;
      const cObj = toObj(cdRaw);
      if (!cObj || !cObj.id) continue;
      const cAgeTs = Number(cObj.endedAt || cObj.updatedAt || cObj.createdAt || 0);
      const isOldCall = cAgeTs > 0 && (now - cAgeTs) > ONE_D;
      if (isOldCall && (cObj.status === "ended" || (now - cAgeTs) > (2 * ONE_D))) {
        await fTo(`${fsBase(p)}kavya_chaupal_data/live_calls/rooms/${encodeURIComponent(cObj.id)}`, { method: "DELETE", headers: { Authorization: `Bearer ${tk}` } }, 6000).catch(() => {});
        prunedCalls++;
      }
    }
  } catch (ePrC) {}
  return { ok: true, scanned: rooms.length, autoEndedZombies, warned24h: warned, deletedExpired: deleted, prunedCalls, ts: now };
}

export default{
  async scheduled(event,env,ctx){
    ctx.waitUntil(runSwarSabhaRetentionSweep(env,true).catch(()=>{}));
  },
  async fetch(req,env,ctx){
    if(req.method==="OPTIONS")return new Response(null,{status:204,headers:CORS});
    const path=new URL(req.url).pathname.replace(/\/+$/,"")||"/";
    try{
      if((req.method==="GET"||req.method==="HEAD")&&path==="/.well-known/assetlinks.json")return handleAssetLinks(env);
      if((req.method==="GET"||req.method==="HEAD")&&path==="/app-icon.png")return await handleAppIcon(req,ctx);
      if((req.method==="GET"||req.method==="HEAD")&&path.startsWith("/stage-audio/")){let _saName="";try{_saName=decodeURIComponent(path.slice(13));}catch(eSaDec){return new Response("Invalid Audio Path",{status:400,headers:{"Access-Control-Allow-Origin":"*"}});}return await handleStageAudio(req,ctx,_saName);}
      if((req.method==="GET"||req.method==="HEAD")&&path==="/privacy")return handleLegalPage(req,env,"privacy");
      if((req.method==="GET"||req.method==="HEAD")&&path==="/terms")return handleLegalPage(req,env,"terms");
      if((req.method==="GET"||req.method==="HEAD")&&path==="/delete-account")return handleLegalPage(req,env,"delete");
      if((req.method==="GET"||req.method==="HEAD")&&path==="/child-safety")return handleLegalPage(req,env,"child_safety");
      if((req.method==="GET"||req.method==="HEAD")&&(path==="/open"||path==="/install"||path==="/download"||path.startsWith("/p/")||path.startsWith("/s/")||path.startsWith("/poet/")||path.startsWith("/v/")||path.startsWith("/b/")||path.startsWith("/e/")))return await handleSmartDeepLinkPage(req,env,path,ctx);
      if(req.method==="POST"&&path==="/media/upload")return await uploadR2(req,env);
      if((req.method==="GET"||req.method==="HEAD")&&path.startsWith("/media/"))return await serveR2(req,env,path.slice(7));
      if((req.method==="GET"||req.method==="HEAD")&&path==="/apk-manifest")return await handleApkManifest(req,ctx);
      if((req.method==="GET"||req.method==="HEAD")&&path==="/ota-bundle")return await handleOtaBundle(req,ctx);
      if(req.method==="GET"&&path==="/dict/lookup")return await lookupDict(req,env,ctx);
      if((req.method==="GET"||req.method==="HEAD")&&path.startsWith("/dict/shard/"))return await handleDictShard(req,env,ctx,path.slice(12));
      if(req.method==="POST"&&path==="/ai/chat")return await handleAiChat(req,env,ctx);
      if(req.method==="GET"&&path==="/resolve-fb")return await resolveFb(req);
      if((req.method==="GET"||req.method==="HEAD")&&path.startsWith("/bhav-art/img/"))return await handleBhavArtEdgeImg(req,env,ctx);
      if(req.method==="GET"&&path==="/bhav-gallery")return await handleBhavGallery(req,env,ctx);
      if(req.method==="POST"&&path==="/bhav-gallery/vault")return await handleBhavVault(req,env,ctx);
      if((req.method==="GET"||req.method==="POST")&&path==="/bhav-art/sync-all")return await handleBhavArtSyncAll(req,env);
      if((req.method==="GET"||req.method==="POST")&&path==="/bhav-art/generate-missing")return await handleBhavArtGenerateMissing(req,env,ctx);
      if(req.method==="POST"&&path==="/bhav-art/persist")return await handleBhavArtPersist(req,env,ctx);
      if((req.method==="POST"||req.method==="GET")&&path==="/bhav-art")return await handleBhavArt(req,env,ctx);
      if(req.method==="GET"&&path==="/catalog/stats"){
        const rC=await handleCatalog("core",new Request(new URL(req.url).origin+"/catalog/core",{method:"GET"}),env,ctx);
        const dC=await rC.json().catch(()=>({}));
        return jr({ok:Boolean(dC&&dC.ok),poemsCount:Array.isArray(dC.poems)?dC.poems.length:0,poetsCount:Array.isArray(dC.poets)?dC.poets.length:0,adminsCount:Array.isArray(dC.admins)?dC.admins.length:0,poemsComplete:dC.poemsComplete,poetsComplete:dC.poetsComplete,error:dC.error||undefined},dC&&dC.ok?200:503,{"Cache-Control":"no-store"});
      }
      if(req.method==="GET"&&(path==="/catalog/core"||path==="/catalog/extra"))return await handleCatalog(path==="/catalog/core"?"core":"extra",req,env,ctx);
      if(req.method==="POST"&&path==="/catalog/purge")return await handlePurge(req,env,ctx);
      if(req.method==="POST"&&path==="/admin/verify-pin")return await handleAdminVerifyPin(req,env);
      if(req.method==="POST"&&path==="/admin/cleanup-guests")return await cleanupGuests(req,env);
      if(req.method==="POST"&&path==="/admin/save-doc")return await handleAdminSaveDoc(req,env,ctx);
      if(req.method==="POST"&&path==="/admin/delete-doc")return await handleAdminDeleteDoc(req,env,ctx);
      if(req.method==="POST"&&path==="/member/save-doc")return await handleMemberSaveDoc(req,env,ctx);
      if(req.method==="POST"&&path==="/member/delete-pending")return await handleMemberDeletePending(req,env);
      if(req.method==="POST"&&path==="/member/delete-own-poem")return await handleMemberDeleteOwnPoem(req,env,ctx);
      if(req.method==="POST"&&path==="/swarsabha/cleanup-expired"){const _ceEm=await kcExtractVerifiedTokenEmail(req,env,null);if(!_ceEm)return jr({ok:false,error:"auth_required"},403,{"Cache-Control":"no-store"});return jr(await runSwarSabhaRetentionSweep(env),200,{"Cache-Control":"no-store"});}
      if(req.method==="GET"&&path==="/swarsabha/lobby")return await handleSwarSabhaLobbyEdge(req,env,ctx);
      if(req.method==="POST"&&path==="/swarsabha/lobby-purge"){if(!kcCheckRateLimit("ss_lobby_purge",req,6,600000))return jr({ok:false,error:"rate_limited"},429);const _lpEm=await kcExtractVerifiedTokenEmail(req,env,null);if(!_lpEm)return jr({ok:false,error:"auth_required"},403);_ssLobbyMem={b:"",t:0};return jr({ok:true,purged:true},200,{"Cache-Control":"no-store"});}
      if(req.method==="GET"&&path==="/sfu/room/state")return await handleSfuRoomState(req,env);
      if(req.method==="POST"&&path==="/sfu/room/create")return await handleSfuRoomCreate(req,env);
      if(req.method==="POST"&&path==="/sfu/room/speaker")return await handleSfuRoomSpeakerUpdate(req,env);
      if(req.method==="POST"&&path==="/sfu/room/meta")return await handleSfuRoomMetaUpdate(req,env);
      if(req.method==="POST"&&path==="/sfu/room/end")return await handleSfuRoomEnd(req,env);
      if(req.method==="POST"&&path==="/sfu/room/leave")return await handleSfuRoomLeaveBeacon(req,env);
      if(req.method==="POST"&&path==="/sfu/room/daad")return await handleSfuRoomDaad(req,env);
      if(req.method==="POST"&&path==="/sfu/room/listener")return await handleSfuRoomListenerPing(req,env);
      if(req.method==="POST"&&path==="/fcm/register")return await handleFcmRegisterKv(req,env);
      if((req.method==="GET"||req.method==="POST"||req.method==="PUT")&&path.startsWith("/sfu/"))return await handleSfuRoute(req,env,path,ctx);
      if(req.method==="GET"){
        let configured=false,projectId="",errMsg="";try{const sa=getSA(env);configured=true;projectId=sa.project_id;}catch(e){errMsg=e.message;}
        const aiCfg=await kcGetFreeAiCfg(env).catch(()=>({cld:[],geminiKey:"",groqKey:""}));
        const permStorage=aiCfg.cld.length?"cloudinary_free_50gb":(env&&env.KC_MEDIA_BUCKET?"r2":(env&&env.KC_BHAV_KV?"kv_free":(configured?"firestore_permanent":"none")));
        return jr({ok:true,service:"kavya-chaupal-v265-playstore-v1-1-119",sfuFreeCapGb:900,cfRealtimeSfuBound:Boolean(env&&env.CF_CALLS_APP_ID&&env.CF_CALLS_API_TOKEN),edgeCatalog:true,cacheTtlSec:EDGE_TTL,aiBhavArt:true,selfReliant:true,externalApiDependency:false,galleryCategories:Object.keys(KC_GALLERY_SPEC).length,permanentVaultImages:_vaultMem.items.length,cfAiBound:Boolean(env&&env.AI),cfKvBound:Boolean(env&&env.KC_BHAV_KV),cfR2Bound:Boolean(env&&env.KC_MEDIA_BUCKET),cfQuotaExhaustedToday:kcCfExhausted(),permanentBhavStorage:permStorage,configured,projectId,error:errMsg||undefined});
      }
      if(req.method!=="POST")return jr({ok:false,error:"Method not allowed"},405);
      let b=null;try{b=await req.json();}catch(e){return jr({ok:false,error:"invalid_json"},400);}if(!b||typeof b!=="object")return jr({ok:false,error:"invalid_json"},400);
      // [v194 PUSH AUTH & SPAM SHIELD] + [v206 SIGNED LOCKSCREEN DECLINE]: Require verified Firebase ID token, OR valid HMAC declineSig for lockscreen call_declined!
      let type=String(b.type||b.kind||"info").trim();if(type==="call"||b.kind==="incoming_call")type="incoming_call";
      const isCallCtrl=type==="call_ended"||type==="call_cancelled"||type==="call_answered"||type==="call_declined";
      let verifiedPushEm=await kcExtractVerifiedTokenEmail(req,env,b);
      // [v211 AUTH-BEFORE-SA GUARD]: Never throw getSA(env) before returning 403 on unauthenticated POST / requests!
      let sa=null;
      const kcResolveDeclineSecret=()=>{const sEnv=String((env&&env.DECLINE_HMAC_SECRET)||"").trim();if(sEnv)return sEnv;try{if(!sa)sa=getSA(env);return String((sa&&sa.private_key)||"").trim();}catch(eSa){return "";}};
      let declineSigAuthorized=false;
      if(!verifiedPushEm&&type==="call_declined"){
        const dSig=String(b.declineSig||"").trim();
        const dTs=String(b.callTs||"").trim();
        const dTsNum=Number(dTs||0);
        const dRoom=String(b.roomId||"").trim();
        const dTgt=ne(Array.isArray(b.targetEmails)&&b.targetEmails.length===1?b.targetEmails[0]:"");
        if(dSig&&dTsNum>0&&Math.abs(Date.now()-dTsNum)<=120000&&dRoom&&dTgt){
          const expSig=await kcSignDeclineHmac(kcResolveDeclineSecret(),dRoom,dTgt,dTs).catch(()=>"");
          if(expSig&&kcConstEq(dSig,expSig))declineSigAuthorized=true;
        }
      }
      if(!verifiedPushEm&&!declineSigAuthorized)return jr({ok:false,error:"auth_required"},403);
      const isPushAdmin=verifiedPushEm?await kcVerifyAdminEmail(env,verifiedPushEm):false;
      const claimedCaller=ne(b.callerEmail);const claimedExcl=ne(b.excludeEmail);
      if(!declineSigAuthorized&&!isPushAdmin&&((claimedCaller&&claimedCaller!==verifiedPushEm)||(claimedExcl&&claimedExcl!==verifiedPushEm)))return jr({ok:false,error:"sender_email_mismatch"},403);
      if(!sa)sa=getSA(env);
      const declineHmacSecret=kcResolveDeclineSecret();
      const tk=await getTok(sa),p=sa.project_id;
      const android={priority:"HIGH",ttl:type==="incoming_call"?"45s":isCallCtrl?"20s":"86400s"};
      const nowTsStr=String(Date.now());
      // [v264 ZERO-DROP MISSED-CALL & LOCKSCREEN DECLINE SYNC]: Never self-exclude missed_call or call control pushes; update Firestore room on lockscreen call_declined!
      const finalExclEm=(type==="missed_call"||isCallCtrl)?"":(claimedExcl||verifiedPushEm||"");
      const data={type,roomId:String(b.roomId||""),callerName:String(b.callerName||""),callerEmail:claimedCaller||verifiedPushEm||"",callType:String(b.callType||"audio"),title:String(b.title||""),body:String(b.body||"").slice(0,220),targetId:String(b.targetId||b.notifId||""),excludeEmail:finalExclEm,ts:nowTsStr};
      if(type==="incoming_call"&&data.roomId&&data.callerEmail){
        const outSig=await kcSignDeclineHmac(declineHmacSecret,data.roomId,data.callerEmail,nowTsStr).catch(()=>"");
        if(outSig){data.declineSig=outSig;data.callTs=nowTsStr;}
      }
      if(type==="call_declined"&&data.roomId&&p&&tk){
        const decSyncTask=(async()=>{
          try{
            const rPath=`kavya_chaupal_data/live_calls/rooms/${encodeURIComponent(data.roomId)}`;
            const rmNow=await getDoc(p,tk,rPath).catch(()=>null);
            if(!rmNow||rmNow.status==="ended"||rmNow.status==="declined")return;
            const pCnt=Array.isArray(rmNow.participants)?rmNow.participants.length:(rmNow.peerMap&&typeof rmNow.peerMap==="object"?Object.keys(rmNow.peerMap).length:2);
            if(pCnt<=2){
              const nowD=Date.now();
              await fTo(`${fsBase(p)}${rPath}?updateMask.fieldPaths=status&updateMask.fieldPaths=endedReason&updateMask.fieldPaths=endedAt&updateMask.fieldPaths=updatedAt`,{
                method:"PATCH",headers:{Authorization:`Bearer ${tk}`,"Content-Type":"application/json"},
                body:JSON.stringify({fields:{status:{stringValue:"declined"},endedReason:{stringValue:"declined"},endedAt:{integerValue:String(nowD)},updatedAt:{integerValue:String(nowD)}}})
              },4500).catch(()=>{});
            }
          }catch(eDs){}
        })();
        if(ctx&&typeof ctx.waitUntil==="function")ctx.waitUntil(decSyncTask);
      }
      if(b.broadcastAll===true&&type!=="incoming_call"&&!isCallCtrl){
        const memberBcastAllowed={poem:1,poet_profile:1,swar_sabha:1,swar_sabha_live:1,swarsabha:1,live_broadcast:1,video:1,ebook:1,event:1};
        if(!memberBcastAllowed[type]&&!isPushAdmin)return jr({ok:false,error:"admin_broadcast_required"},403);
        if(!isPushAdmin&&!kcCheckRateLimitKey("fcm_bcast_em",verifiedPushEm,2,600000))return jr({ok:false,error:"rate_limited"},429);
        if(!kcCheckRateLimit("fcm_bcast",req,6,600000))return jr({ok:false,error:"rate_limited"},429);
        const r=await sendFcm(p,tk,{topic:"kc_all_users",android,data});
        return jr({ok:r.ok,mode:"topic",topic:"kc_all_users",sent:r.ok?1:0,result:r.data});
      }
      if(!kcCheckRateLimit("fcm_tgt",req,40,600000))return jr({ok:false,error:"rate_limited"},429);
      const dTks=Array.isArray(b.tokens)?b.tokens.filter(t=>typeof t==="string"&&t.trim().length>15):[];
      const ems=Array.isArray(b.targetEmails)?b.targetEmails:Array.isArray(b.targets)?b.targets:b.targetEmail?[b.targetEmail]:[];
      const ce=[...new Set(ems.map(ne).filter(Boolean))],fe=[],entries=await getFairTokens(p,tk,ce,dTks,fe,env);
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
