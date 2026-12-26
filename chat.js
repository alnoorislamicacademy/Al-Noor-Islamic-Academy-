/* Al Noor — chat.js : उस्ताद ↔ पैरेंट chat (हर बच्चे की अलग) */
(function(){
'use strict';
if(window.__chat)return;window.__chat=1;
const YEAR=365*864e5,EDIT=15*6e4,DEMO=window.CHAT_DEMO;
const L=(u,h,r,e)=>({ur:u,hi:h,ro:r,en:e})[typeof LG==='string'?LG:'hi']||h;
const el=(tag,cls,txt,par)=>{const d=document.createElement(tag);if(cls)d.className=cls;if(txt)d.textContent=txt;if(par)par.appendChild(d);return d};
const role=()=>sess&&(sess.role==='teacher'||sess.role==='parent')?sess.role:null;
const me=()=>role()==='teacher'?'t':'p',him=()=>me()==='t'?'p':'t';
const ms=s=>s?Date.parse(s):0;
const kids=()=>role()==='teacher'?DataSrc.get().students.filter(s=>s.ph):childrenOf(DataSrc.get(),sess.mobile);

/* ---------- Firestore ---------- */
let TK=null,TKAT=0,TKRT='';
async function head(){const rt=S.get('alnoor_rt','')||S.get('alnoor_prt','');if(!rt)throw Error('login');
 if(TK&&rt===TKRT&&Date.now()-TKAT<3e6)return TK;
 const r=await fetch('https://securetoken.googleapis.com/v1/token?key='+FB.apiKey,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(rt)});
 if(!r.ok)throw Error('login');TKAT=Date.now();TKRT=rt;
 return TK={Authorization:'Bearer '+(await r.json()).id_token,'Content-Type':'application/json'}}
const name=p=>FS.slice(FS.indexOf('projects/'))+p;
const str=v=>({stringValue:v}),now=f=>({fieldPath:f,setToServerValue:'REQUEST_TIME'});
const plain=d=>{const o={id:d.name.split('/').pop()};for(const k in d.fields){const v=d.fields[k];o[k]=v.stringValue??v.timestampValue??+v.integerValue}return o};
async function call(url,body){const r=await fetch(url,{method:body?'POST':'GET',headers:await head(),body:body&&JSON.stringify(body)});
 if(r.status===404&&!body)return null;if(!r.ok){const e=Error('cloud '+r.status);e.code=r.status;throw e}return r.json()}
const commit=writes=>call(FS.replace(/\/$/,'')+':commit',{writes});
const query=async(parent,q)=>(await call(FS+parent+':runQuery',{structuredQuery:q})).filter(x=>x.document).map(x=>plain(x.document));
const after=(f,t,op)=>({fieldFilter:{field:{fieldPath:f},op:op||'GREATER_THAN',value:{timestampValue:t}}});
const api=DEMO||{
 async meta(sid){const d=await call(FS+'chats/'+sid);return d?plain(d):{}},
 list:since=>query('',Object.assign({from:[{collectionId:'chats'}],orderBy:[{field:{fieldPath:'lastAt'},direction:'DESCENDING'}],limit:100},since&&{where:after('lastAt',since)})).then(a=>a),
 msgs:(sid,since,n)=>query('chats/'+sid,Object.assign({from:[{collectionId:'msgs'}],orderBy:[{field:{fieldPath:'u'},direction:'DESCENDING'}],limit:n},since&&{where:after('u',since)})),
 send:(sid,m,by)=>commit([
  {update:{name:name('chats/'+sid+'/msgs/'+m.id),fields:{by:str(by),x:str(m.x),edits:{integerValue:0}}},currentDocument:{exists:false},updateTransforms:[now('at'),now('u')]},
  {update:{name:name('chats/'+sid),fields:{last:str(m.x.slice(0,60)),lastBy:str(by)}},updateMask:{fieldPaths:['last','lastBy']},updateTransforms:[now('lastAt')]}]),
 edit:(sid,m,x)=>commit([
  {update:{name:name('chats/'+sid+'/msgs/'+m.id),fields:{x:str(x),edits:{integerValue:m.edits+1}}},updateMask:{fieldPaths:['x','edits']},currentDocument:{exists:true},updateTransforms:[now('u')]},
  {update:{name:name('chats/'+sid),fields:{}},updateMask:{fieldPaths:[]},updateTransforms:[now('lastAt')]}]),
 del:(sid,m,latest)=>commit([
  {update:{name:name('chats/'+sid+'/msgs/'+m.id),fields:{x:str(''),del:{integerValue:1}}},updateMask:{fieldPaths:['x','del']},currentDocument:{exists:true},updateTransforms:[now('u')]},
  {update:{name:name('chats/'+sid),fields:latest?{last:str('🚫')}:{}},updateMask:{fieldPaths:latest?['last']:[]},updateTransforms:[now('lastAt')]}]),
 mark:(sid,f,v)=>commit([{update:{name:name('chats/'+sid),fields:{[f]:str(v)}},updateMask:{fieldPaths:[f]}}]),
 typing:(sid,f)=>commit([{update:{name:name('chats/'+sid),fields:{}},updateMask:{fieldPaths:[]},updateTransforms:[now(f)]}]),
 async purge(sid){const old=await query('chats/'+sid,{from:[{collectionId:'msgs'}],where:after('at',new Date(Date.now()-YEAR-864e5).toISOString(),'LESS_THAN'),limit:50});
  if(old.length)await commit(old.map(m=>({delete:name('chats/'+sid+'/msgs/'+m.id)})))}
};

/* ---------- हालत ---------- */
let armed='',META={},cur=null,msgs=new Map(),lim=40,since='',editing=null,timer=null,busy=false,active=Date.now(),typedAt=0,typeSeen=null,typeTill=0,note='';
const queue=()=>S.get('alnoor_chatq',[]),setQueue=q=>S.set('alnoor_chatq',q);
const unread=id=>{const c=META[id];return !!c&&c.lastBy===him()&&ms(c.lastAt)>ms(c[me()+'Seen'])};
async function got(id){const c=META[id];if(c&&c.lastBy===him()&&ms(c.lastAt)>ms(c[me()+'Got'])){c[me()+'Got']=c.lastAt;await api.mark(id,me()+'Got',c.lastAt)}}

/* ---------- डिज़ाइन ---------- */
el('style','',`
#cx{position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;background:#f3efe2;color:#1d2a22;font-family:inherit;padding-bottom:env(safe-area-inset-bottom)}
#cx[hidden],#cx [hidden]{display:none}#cx *{box-sizing:border-box}
.ch{display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top)) 12px 10px;background:linear-gradient(135deg,#0f4a2c,#1f7446);color:#fff;border-bottom:3px solid #c89a2b}
.ch button{background:none;border:0;color:#fff;font-size:24px;padding:4px 8px}.ch small{display:block;opacity:.85;min-height:1.3em}
.av{width:44px;height:44px;border-radius:50%;background:#c89a2b center/cover;display:grid;place-items:center;font-weight:700;color:#fff;flex:none;border:2px solid #f6dc8d}
.cl{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:5px}
.cd1{align-self:center;background:#fff8dd;color:#6b5a20;border-radius:10px;padding:3px 12px;font-size:12px;margin:6px}
.cm{max-width:82%;align-self:flex-start;background:#fff;border-radius:4px 16px 16px 16px;padding:8px 12px 4px;box-shadow:0 1px 2px #0002;white-space:pre-wrap;overflow-wrap:anywhere;unicode-bidi:plaintext;flex:none}
.cm.me{align-self:flex-end;background:#dbf3cf;border-radius:16px 4px 16px 16px}
.cf{font-size:11px;color:#6d796f;text-align:right}.cf b{font-size:13px;margin-left:4px}.cf .blue{color:#1583e0}
.cm button,.cmore{background:none;border:0;color:#8a6a12;font-weight:700;font-size:12px;padding:0 6px}
.cbar{display:flex;gap:8px;align-items:flex-end;padding:8px}.cbar textarea{flex:1;resize:none;max-height:110px;border:1.5px solid #c89a2b;border-radius:24px;padding:11px 16px;font:inherit;background:#fff;color:inherit}
.cbar button{width:48px;height:48px;border-radius:50%;border:0;background:#17603a;color:#fff;font-size:20px;box-shadow:0 3px 0 #0c3a22}
.cnote{font-size:13px;color:#8a6a12;padding:0 16px}
.row{display:flex;gap:12px;align-items:center;width:100%;text-align:start;background:#fff;border:0;border-radius:16px;padding:10px 12px;font:inherit;color:inherit;box-shadow:0 2px 0 #c89a2b66}
.row span.t{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.row small{color:#6d796f}
.dot{width:12px;height:12px;border-radius:50%;background:#d22;flex:none}
.cmenu{position:absolute;right:10px;top:calc(62px + env(safe-area-inset-top));z-index:2;background:#fff;color:#a32020;border:1px solid #c89a2b;border-radius:12px;padding:14px 18px;font:inherit;box-shadow:0 6px 18px #0004}
.cbar.csel button{flex:1;width:auto;border-radius:24px;background:#777;box-shadow:none;font-size:16px}.cbar.csel button+button{background:#b02a2a}.cbar.csel button:disabled{opacity:.5}
.cm.pick{cursor:pointer;margin-left:30px;position:relative;overflow:visible}.cm.pick::before{content:'○';position:absolute;left:-27px;top:8px;font-size:20px}.cm.pick.on{outline:2px solid #b02a2a}.cm.pick.on::before{content:'●';color:#b02a2a}.cm.dim{opacity:.45}
body.cx-on #gd-b{display:none!important}
#cfab{position:fixed;right:14px;bottom:calc(86px + env(safe-area-inset-bottom));z-index:9000;width:56px;height:56px;border-radius:50%;border:2px solid #f6dc8d;background:#17603a;font-size:25px;box-shadow:0 4px 12px #0005}
#cfab .dot{position:absolute;top:0;right:0}
@media(prefers-color-scheme:dark){#cx{background:#0f1713;color:#e8efe9}.cm,.row,.cbar textarea{background:#1c2821}.cm.me{background:#1f4d35}.cf,.row small{color:#a3b3a8}}
`,document.head);

const box=el('div','',null,document.body);box.id='cx';box.hidden=true;box.setAttribute('role','dialog');
const bar=el('div','ch',null,box),back=el('button','','←',bar),av=el('div','av','',bar),tt=el('div','',null,bar),ttl=el('b','','',tt),sub=el('small','','',tt);
const list=el('div','cl',null,box),nt=el('div','cnote','',box),form=el('form','cbar',null,box),inp=el('textarea','',null,form),sb=el('button','','➤',form);
inp.rows=1;inp.maxLength=1000;back.setAttribute('aria-label','Back');sb.setAttribute('aria-label','Send');
const fab=el('button','','💬',document.body);fab.id='cfab';fab.hidden=true;fab.setAttribute('aria-label','Chat');

function avatar(e,k){const p=typeof KPH==='function'&&k&&KPH()[k.id];const u=k?p:'icon-192.png';e.style.backgroundImage=u?`url("${u}")`:'';e.textContent=u?'':String(k.name).trim()[0]}
const kidOf=id=>kids().find(k=>String(k.id)===String(id));
const title=k=>me()==='t'?k.name:L('النور اسلامک اکیڈمی','अल-नूर इस्लामिक अकादमी','Al Noor Islamic Academy','Al Noor Islamic Academy');
const idle=()=>cur&&me()==='p'?kidOf(cur).name:'';

/* कीबोर्ड खुले तो chat उसके ऊपर सिमट जाए */
const vv=window.visualViewport;
let real=false;
function fit(){if(!vv||box.hidden||real)return;const end=list.scrollHeight-list.scrollTop-list.clientHeight<80;
 box.style.top=vv.offsetTop+'px';box.style.height=vv.height+'px';box.style.bottom='auto';if(end)list.scrollTop=list.scrollHeight}
if(vv){vv.addEventListener('resize',fit);vv.addEventListener('scroll',fit)}
/* कुछ फ़ोन कीबोर्ड की ऊँचाई बताते ही नहीं: तब chat को ख़ुद ऊपर के हिस्से में समेटो */
let full=window.innerHeight;
/* Chrome की VirtualKeyboard API: कीबोर्ड की असली ऊँचाई */
const vk=navigator.virtualKeyboard;
if(vk){vk.overlaysContent=true;vk.addEventListener('geometrychange',()=>{const k=vk.boundingRect.height;if(k>0)real=true;if(!real)return;
 if(k>0){box.style.top='0px';box.style.bottom='auto';box.style.height=(window.innerHeight-k)+'px';list.scrollTop=list.scrollHeight}
 else box.style.top=box.style.height=box.style.bottom=''})}
inp.addEventListener('focus',()=>setTimeout(()=>{if(document.activeElement!==inp||real)return;
 full=Math.max(full,window.innerHeight);const h=vv?vv.height:window.innerHeight;
 if(matchMedia('(pointer:coarse)').matches&&h>full*.8){box.style.top='0px';box.style.bottom='auto';box.style.height=Math.round(full*.58)+'px'}else fit();
 list.scrollTop=list.scrollHeight},600));
inp.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==inp){box.style.top=box.style.height=box.style.bottom='';fit()}},150));
sb.addEventListener('pointerdown',e=>e.preventDefault());sb.addEventListener('mousedown',e=>e.preventDefault());
list.addEventListener('click',()=>inp.blur());
function show(){document.body.classList.add('cx-on');setTimeout(fit,0);if(box.hidden){box.hidden=false;history.pushState({chat:1},'')}}
function close(){document.body.classList.remove('cx-on');box.hidden=true;cur=null;clearTimeout(timer)}
addEventListener('popstate',e=>{if(!box.hidden){e.stopImmediatePropagation();const up=cur&&me()==='t';close();if(up)openList()}},true);
back.onclick=()=>history.back();

async function openList(){cur=null;clearTimeout(timer);show();avatar(av);ttl.textContent=L('پیغامات','पैग़ाम','Messages','Messages');sub.textContent='';selMode(false);nt.textContent='';drawList('');
 try{await refresh();if(!cur&&!box.hidden)drawList('')}catch(e){nt.textContent=errText(e)}}
function drawList(){list.textContent='';
 const q=el('input','row',null,list);q.placeholder=L('بچے کا نام تلاش کریں','बच्चे का नाम खोजें','Bachche ka naam khojein','Search child');
 const rows=el('div','',null,list);rows.style.cssText='display:flex;flex-direction:column;gap:8px';
 const fill=()=>{rows.textContent='';kids().filter(k=>String(k.name).toLowerCase().includes(q.value.toLowerCase()))
  .sort((a,b)=>ms(META[b.id]?.lastAt)-ms(META[a.id]?.lastAt)).forEach(k=>{
  const b=el('button','row',null,rows);avatar(el('div','av','',b),k);const s=el('span','t',null,b);el('b','',k.name,s);el('br','',null,s);el('small','',META[k.id]?.last||'',s);
  if(unread(k.id))el('i','dot',null,b);b.onclick=()=>openChat(k.id)})};
 q.oninput=fill;fill()}

async function openChat(id){const k=kidOf(id);if(!k)return;cur=String(k.id);msgs=new Map();since='';lim=40;editing=null;selMode(false);typeSeen=null;typeTill=0;active=Date.now();note='';
 show();selMode(false);inp.value='';inp.placeholder=L('پیغام لکھیں','पैग़ाम लिखें','Paigham likhein','Type a message');
 avatar(av,me()==='t'?k:null);ttl.textContent=title(k);sub.textContent=idle();draw(true);
 await tick();api.purge(cur).catch(()=>{})}

const errText=e=>e.code===403?L('اجازت نہیں','इजाज़त नहीं है (rules जाँचें)','Ijazat nahi hai','Not allowed'):L('انٹرنیٹ نہیں','इंटरनेट नहीं है','Internet nahi hai','No internet');

async function flush(){for(const m of queue()){if(m.by!==me())continue;
 try{await api.send(m.sid,m,m.by)}catch(e){if(e.code!==409){note=errText(e);return}}
 setQueue(queue().filter(x=>x.id!==m.id))}}

async function tick(){clearTimeout(timer);const id=cur;if(!id)return;
 if(!document.hidden&&!busy){busy=true;const atEnd=list.scrollHeight-list.scrollTop-list.clientHeight<80,first=!since;
  try{note='';await flush();
   const c=await api.meta(id);if(id!==cur)return;META[id]=c;
   let changed=false;
   if(first||ms(c.lastAt)>ms(since)){const a=await api.msgs(id,since,lim);if(id!==cur)return;a.forEach(m=>{msgs.set(m.id,m);if(ms(m.u)>ms(since))since=m.u});changed=a.length>0;if(changed)active=Date.now()}
   const t=c[him()+'Type'];if(typeSeen!==null&&t&&t!==typeSeen){typeTill=Date.now()+9000;active=Date.now()}typeSeen=t||'';if(changed&&!first)typeTill=0;
   sub.textContent=Date.now()<typeTill?L('لکھ رہے ہیں…','लिख रहे हैं…','likh rahe hain…','typing…'):idle();
   await got(id);
   if(c.lastBy===him()&&ms(c.lastAt)>ms(c[me()+'Seen'])){c[me()+'Seen']=c.lastAt;await api.mark(id,me()+'Seen',c.lastAt)}
  }catch(e){note=errText(e)}
  finally{busy=false}
  if(id===cur){draw(first||atEnd)}}
 else if(busy){timer=setTimeout(tick,500);return}
 if(id===cur)timer=setTimeout(tick,Date.now()-active>12e4?3e4:5e3)}

function draw(toEnd){const y=list.scrollTop,c=META[cur]||{},open=new Set([...list.querySelectorAll('[data-open]')].map(e=>e.dataset.open));list.textContent='';nt.textContent=editing?L('پیغام بدل رہے ہیں','पैग़ाम बदल रहे हैं','Paigham badal rahe hain','Editing message'):note;
 if(msgs.size>=lim){const b=el('button','cmore',L('پرانے پیغام','पुराने पैग़ाम','Purane paigham','Older messages'),list);b.onclick=()=>{lim+=40;since='';tick()}}
 const all=[...msgs.values()].filter(m=>Date.now()-ms(m.at)<YEAR).sort((a,b)=>ms(a.at)-ms(b.at)).concat(queue().filter(q=>q.sid===cur&&!msgs.has(q.id)).map(q=>({...q,wait:1})));
 let day='';all.forEach(m=>{const d=new Date(m.at),k=d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});if(k!==day){day=k;el('div','cd1',k,list)}
  const mine=m.by===me(),b=el('div','cm'+(mine?' me':''),null,list),long=!m.del&&m.x.length>300,full=open.has(m.id),tx=el('span','',m.del?'🚫 '+L('یہ پیغام ہٹا دیا گیا','यह पैग़ाम हटा दिया गया','Yeh paigham hata diya gaya','This message was deleted'):long&&!full?m.x.slice(0,300)+'…':m.x,b);if(full)b.dataset.open=m.id;
  if(long){const s=el('button','',full?'▲':L('مزید پڑھیں','और पढ़ें','Aur padhein','Read more'),b);let on=full;s.onclick=()=>{on=!on;tx.textContent=on?m.x:m.x.slice(0,300)+'…';on?b.dataset.open=m.id:delete b.dataset.open;s.textContent=on?'▲':L('مزید پڑھیں','और पढ़ें','Aur padhein','Read more')}}
  if(sel){if(m.by==='p'&&!m.del&&!m.wait){b.classList.add('pick');if(sel.has(m.id))b.classList.add('on');b.onclick=()=>{sel.has(m.id)?sel.delete(m.id):sel.add(m.id);sure=false;selText();draw()}}else b.classList.add('dim')}
  const f=el('div','cf',(m.edits&&!m.del?L('ترمیم شدہ, ','बदला गया, ','Edited, ','Edited, '):'')+d.toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'}),b);
  if(mine&&!m.del&&!sel){const seen=ms(c[him()+'Seen'])>=ms(m.at),g=ms(c[him()+'Got'])>=ms(m.at);el('b',!m.wait&&seen?'blue':'',m.wait?'🕓':seen||g?'✓✓':'✓',f);
   if(me()==='t'||m.wait||Date.now()-ms(m.at)<3*864e5){const del=el('button','',armed===m.id?L('ہٹائیں؟','हटाएँ?','Hatayein?','Delete?'):'🗑',f);del.setAttribute('aria-label','Delete');del.onclick=()=>remove(m)}
   if(!m.wait&&Date.now()-ms(m.at)<EDIT&&m.edits<2){const e=el('button','','✎',f);e.setAttribute('aria-label','Edit');e.onclick=()=>{editing=m;inp.value=m.x;inp.focus();draw()}}}});
 list.scrollTop=toEnd?list.scrollHeight:y}

/* ---------- उस्ताद: ⋮ से पैरेंट के पैग़ाम हटाना ---------- */
let sel=null,sure=false;
tt.style.cssText='flex:1;min-width:0';
const more=el('button','','⋮',bar),menu=el('button','cmenu','',box),sbar=el('div','cbar csel',null,box),no=el('button','','',sbar),yes=el('button','','',sbar);
more.setAttribute('aria-label','Menu');more.hidden=menu.hidden=sbar.hidden=true;
function selMode(on){sel=on?new Set():null;sure=false;menu.hidden=true;editing=null;inp.value='';form.hidden=!!sel||!cur;sbar.hidden=!sel;more.hidden=me()!=='t'||!cur;selText()}
function selText(){no.textContent=L('واپس','रद्द करें','Cancel','Cancel');yes.textContent=(sure?L('پکا ہٹائیں','पक्का हटाएँ','Pakka hatayein','Confirm delete'):L('ہٹائیں','हटाएँ','Hatayein','Delete'))+' ('+(sel?sel.size:0)+')';yes.disabled=!sel||!sel.size}
more.onclick=()=>{menu.textContent=L('پیرنٹ کے پیغام ہٹائیں','पैरेंट के पैग़ाम हटाएँ','Parent ke paigham hatayein',"Delete parent's messages");menu.hidden=!menu.hidden};
menu.onclick=()=>{selMode(true);draw()};
no.onclick=()=>{selMode(false);draw()};
yes.onclick=async()=>{if(!sure){sure=true;selText();return}
 const id=cur,all=[...msgs.values()],pick=all.filter(m=>sel.has(m.id));selMode(false);
 for(const m of pick){try{await api.del(id,m,!all.some(x=>ms(x.at)>ms(m.at)));msgs.set(m.id,{...m,x:'',del:1})}catch(e){note=errText(e);break}}
 if(id===cur){draw();tick()}};

async function remove(m){const id=cur;if(armed!==m.id){armed=m.id;draw();setTimeout(()=>{if(armed===m.id){armed='';if(cur)draw()}},4000);return}
 armed='';if(editing&&editing.id===m.id){editing=null;inp.value=''}
 if(m.wait){setQueue(queue().filter(x=>x.id!==m.id));draw();return}
 try{await api.del(id,m,![...msgs.values()].some(x=>ms(x.at)>ms(m.at)));msgs.set(m.id,{...m,x:'',del:1})}catch(e){note=errText(e)}
 draw();tick()}

form.onsubmit=async e=>{e.preventDefault();const x=inp.value.trim(),id=cur;if(!x||!id)return;active=Date.now();
 if(editing){const m=editing;if(x!==m.x){try{await api.edit(id,m,x)}catch(err){note=errText(err);editing=null;draw();return}}editing=null}
 else setQueue([...queue(),{id:Date.now().toString(36)+Math.random().toString(36).slice(2,7),sid:id,by:me(),x,at:new Date().toISOString(),edits:0}]);
 inp.value='';inp.style.height='';draw(true);tick()};
inp.oninput=()=>{inp.style.height='';inp.style.height=inp.scrollHeight+3+'px';active=Date.now();
 if(cur&&inp.value&&Date.now()-typedAt>7000){typedAt=Date.now();api.typing(cur,me()+'Type').catch(()=>{})}};

/* ---------- बाहर: नया पैग़ाम, पैरेंट का box, बटन ---------- */
let listAt='',who='';
async function refresh(){if(me()==='t'){const a=await api.list(listAt);for(const c of a){META[c.id]=c;if(ms(c.lastAt)>ms(listAt))listAt=c.lastAt;await got(c.id)}}
 else for(const k of kids()){META[k.id]=await api.meta(k.id);await got(String(k.id))}}
function paint(){const r=role();
 const card=r==='parent'&&[...document.querySelectorAll('#p-par [onclick]')].find(e=>/parDet\('m'\)|__chatCard/.test(e.getAttribute('onclick')));
 if(card){const id=String(PV.sid),n=unread(id),h=(n?'🔴 ':'💬 ')+L('اکیڈمی سے بات کریں','अकादमी से बात करें','Academy se baat karein','Chat with academy'),s=(META[id]&&META[id].last)||'';
  if(card.dataset.c!==h+s){card.dataset.c=h+s;card.setAttribute('onclick','__chatCard()');card.textContent='';const d=el('div','',null,card);d.style.cssText='padding:4px 2px;min-width:0';el('b','',h,d);if(s){el('br','',null,d);el('small','',s,d)}}}
 fab.hidden=r!=='parent'||!box.hidden||!!card;
 if(r==='teacher')badge();
 const any=r&&kids().some(k=>unread(k.id));if(!!fab.querySelector('.dot')!==!!any)any?el('i','dot',null,fab):fab.querySelector('.dot').remove()}
window.chatList=openList;
function badge(){let d;try{d=document.getElementById('f-mgmt').contentDocument}catch(e){}
 const n=kids().filter(k=>unread(k.id)).length;[document,d].forEach(x=>x&&x.querySelectorAll('[onclick$="chatList()"]').forEach(b=>{let s=b.querySelector('.cbdg');
  if(!n){if(s)s.remove();return}if(!s){s=x.createElement('b');s.className='cbdg';s.style.cssText='position:absolute;top:4px;right:6px;background:#d11;color:#fff;border-radius:20px;padding:1px 8px;font-size:12px';b.style.position='relative';b.appendChild(s)}if(s.textContent!==String(n))s.textContent=n}))}
window.__chatCard=()=>openChat(PV.sid);
fab.onclick=()=>{if(me()==='t')return openList();const k=kids();openChat(kidOf(PV.sid)?PV.sid:k[0]&&k[0].id)};
async function bg(){const r=role(),w=r?r+(sess.mobile||''):'';if(w!==who){if(who&&!box.hidden)close();who=w;META={};listAt=''}
 if(r&&!document.hidden&&navigator.onLine&&box.hidden){try{if(queue().length)await flush();await refresh();paint()}catch(e){}}}
setInterval(paint,1500);setInterval(bg,6e4);setTimeout(bg,3000);
})();
