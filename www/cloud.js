/* H.V. TRADERS ERP - cloud layer (Firebase Auth + Firestore). Local-only fallback if Firebase not configured. */
(function(){
const cfg=window.FIREBASE_CONFIG||{};
const live=!!(window.firebase&&cfg.apiKey&&!/PASTE/i.test(cfg.apiKey));
const owners=(window.OWNER_EMAILS||[]).map(e=>String(e).toLowerCase()).filter(e=>e&&!/paste/.test(e));
const IN='width:100%;padding:11px;margin:5px 0;background:#FAF4EF;color:#30252A;border:1px solid #D8B8AE;border-radius:8px;font:inherit;box-sizing:border-box';
const BT='width:100%;padding:12px;margin-top:8px;background:#C58C82;color:#4B1828;border:0;border-radius:8px;font:700 15px system-ui;cursor:pointer';
function ui(inner){const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:99;background:linear-gradient(135deg,#4B1828,#792D42);display:flex;align-items:center;justify-content:center;padding:16px;font:14px system-ui,sans-serif;color:#30252A';o.innerHTML=inner;document.body.appendChild(o);return o}
function friendly(e){const c=(e&&e.code)||'';
 if(/wrong-password|invalid-credential|user-not-found/.test(c))return'Email ke password khotu che';
 if(/invalid-email/.test(c))return'Email barabar nathi';
 if(/too-many/.test(c))return'Ghana try thai gaya. Thodi vaar pachhi try karo';
 if(/network/.test(c))return'Internet check karo';
 return'Error: '+(c||(e&&e.message)||'unknown')}
function loginUi(auth){
 const o=ui(`<div style="width:100%;max-width:340px;background:#FFFFFF;border:1px solid #C58C82;box-shadow:0 20px 50px rgba(0,0,0,.35);border-radius:12px;padding:22px;text-align:center"><div style="font:700 24px Georgia,serif;color:#792D42;letter-spacing:1px">H.V. TRADERS</div><div style="color:#7D6A70;font-size:12px;margin-bottom:16px">TRUST • TRADE • GROW</div><input id=hve type=email placeholder="Email" autocomplete=username style="${IN}"><input id=hvp type=password placeholder="Password" autocomplete=current-password style="${IN}"><div id=hvx style="color:#B3261E;min-height:18px;font-size:12px;margin:6px 0"></div><button id=hvb style="${BT}">Login</button><a id=hvf href="#" style="display:block;margin-top:12px;color:#792D42;font-size:12px">Password bhuli gaya?</a></div>`);
 const $=i=>o.querySelector('#'+i),msg=t=>$('hvx').textContent=t;
 const go=async()=>{msg('');$('hvb').disabled=true;try{await auth.signInWithEmailAndPassword($('hve').value.trim(),$('hvp').value)}catch(e){msg(friendly(e))}$('hvb').disabled=false};
 $('hvb').onclick=go;o.addEventListener('keydown',e=>{if(e.key==='Enter')go()});
 $('hvf').onclick=async e=>{e.preventDefault();const m=$('hve').value.trim();if(!m)return msg('Pehla email lakho');try{await auth.sendPasswordResetEmail(m);msg('Reset link email par moklyo');$('hvx').style.color='#2E7D4F'}catch(x){msg(friendly(x))}};
 return o}
async function bootCloud(){
 firebase.initializeApp(cfg);
 const auth=firebase.auth(),fs=firebase.firestore();
 fs.enablePersistence({synchronizeTabs:true}).catch(()=>{});
 const u=await new Promise(res=>{let box=null;auth.onAuthStateChanged(x=>{if(x){box&&box.remove();res(x)}else if(!box)box=loginUi(auth)})});
 const email=(u.email||'').toLowerCase();
 const isOwner=owners.length?owners.includes(email):true;
 fs.doc('users/'+u.uid).set({name:u.displayName||email.split('@')[0],email,t:Date.now()},{merge:true}).catch(()=>{});
 setTimeout(()=>{const w=document.getElementById('who');if(w&&w.parentNode){const b=document.createElement('button');b.textContent='Logout';b.onclick=()=>auth.signOut().then(()=>location.reload());w.parentNode.appendChild(b)}},500);
 return{db:fs,user:{id:async()=>u.uid,canEdit:async()=>isOwner,
  profiles:async ids=>{const o={};await Promise.all(ids.map(async i=>{try{const s=await fs.doc('users/'+i).get();o[i]={name:s.exists?s.data().name:i.slice(0,6)}}catch(e){o[i]={name:i.slice(0,6)}}}));return o}}}}
function bootLocal(){
 const K='hv_local_v1';let D={};try{D=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
 const L=[],save=()=>{try{localStorage.setItem(K,JSON.stringify(D))}catch(e){}},fire=()=>L.slice().forEach(f=>f());
 const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
 const sub=(f,cb)=>{L.push(f);setTimeout(f,0);return()=>{const i=L.indexOf(f);i>=0&&L.splice(i,1)}};
 const db={collection:c=>({add:async d=>{const id=uid();(D[c]=D[c]||{})[id]=d;save();fire();return{id}},
   onSnapshot:cb=>sub(()=>cb({docs:Object.entries(D[c]||{}).map(([id,v])=>({id,data:()=>v}))}))}),
  doc:p=>{const i=p.indexOf('/'),c=p.slice(0,i),id=p.slice(i+1);return{
   set:async d=>{(D[c]=D[c]||{})[id]=d;save();fire()},
   delete:async()=>{if(D[c])delete D[c][id];save();fire()},
   onSnapshot:cb=>sub(()=>{const v=(D[c]||{})[id];cb({exists:!!v,data:()=>v})})}}};
 const n=document.createElement('div');n.textContent='💾 Local only – Firebase set nathi';n.style.cssText='position:fixed;left:8px;bottom:8px;z-index:50;background:#4B1828;color:#EBD9D0;border:1px solid #C58C82;border-radius:16px;padding:4px 10px;font:600 11px system-ui';document.body.appendChild(n);
 return{db,user:{id:async()=>'local',canEdit:async()=>true,profiles:async ids=>{const o={};ids.forEach(i=>o[i]={name:'Local'});return o}}}}
let B;const boot=()=>B||(B=live?bootCloud():Promise.resolve(bootLocal()));
const downloads={save:async({filename,data})=>{
 const html=/\.html?$/i.test(filename),csv=/\.csv$/i.test(filename),pdf=/\.pdf$/i.test(filename),isB=typeof Blob!=='undefined'&&data instanceof Blob;
 const type=html?'text/html':csv?'text/csv':pdf?'application/pdf':'application/json';
 const C=window.Capacitor,P=C&&C.isNativePlatform&&C.isNativePlatform()&&C.Plugins;
 if(P&&P.Filesystem&&P.Share){
  let o={path:filename,directory:'CACHE'};
  if(isB)o.data=await new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(String(f.result).split(',')[1]);f.onerror=j;f.readAsDataURL(data)});
  else{o.data=(csv?'\ufeff':'')+data;o.encoding='utf8'}
  const r=await P.Filesystem.writeFile(o);await P.Share.share({title:filename,url:r.uri,dialogTitle:filename});return}
 const blob=isB?data:new Blob([csv?'\ufeff'+data:data],{type:type+';charset=utf-8'}),url=URL.createObjectURL(blob);
 const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}};
window.hvPlug=n=>{const C=window.Capacitor;try{return C&&C.registerPlugin?C.registerPlugin(n):null}catch(e){return null}};
window.claude={use:async n=>n==='downloads'?downloads:n==='user'?(await boot()).user:n==='db'?(await boot()).db:null};
if('serviceWorker' in navigator&&/^https?:/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
