/* Al Noor: Home par "آج کی پڑھائی" board */
(function(){
function board(){
const K='alnoor_board',HT=30;
const START=['ا ب ت ث','ج ح خ','د ذ ر ز','س ش ص ض','ط ظ ع غ','ف ق ک ل','م ن و ہ','ء ی','تختی ۲: صفحہ ۸','تختی ۲: صفحہ ۹','تختی ۲: صفحہ ۱۰','تختی ۲: دہرائی'];
const RULES=['حرکات: زبر، زیر، پیش','حروفِ مدہ','حروفِ لین','مشقِ حرکات','تنوین','تنوین و نون ساکن','اظہار','اخفاء','جزم / سکون','قلقلہ','تشدید','را کے قاعدے','لام تعریف و لفظ اللہ','وقف','تشدید مع التشدید و مد','مشقِ مدات و مقطعات','میم ساکن','اقلاب','ادغام یرملون','رسم الخط','علاماتِ وقف','اجرائے قواعد','کلماتِ اسلام'];
const G={a:['ابتدائی (تختی ۱-۲)',START],b:['درمیانی (تختی ۳+)',RULES],c:['تجوید (قرآن)',RULES]};
const rd=(k)=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return{}}};
let B=rd(K);B.p=B.p||{};B.ht=B.ht||[];B.q=B.q||[];
const put=()=>{try{localStorage.setItem(K,JSON.stringify(B))}catch(e){}};
const num=s=>+String(s).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776).replace(/[०-९]/g,c=>c.charCodeAt(0)-2406).match(/\d+/)?.[0]||0;
/* استاد کے بدلے ہوئے اسباق (S_a, S_b, S_c) */
const DEF={a:START,b:RULES,c:RULES};
const applyS=()=>{for(const g in G)G[g][1]=((B.p['S_'+g]||{}).L)||DEF[g]};
function level(sid,R,st){
 const r=R[sid]||{},l=Object.values(r.log||{}).filter(x=>x&&!x.del&&x.b).sort((a,b)=>String(b.d).localeCompare(String(a.d)));
 const p=l.find(x=>x.t==='p')||l[0];
 if(p){if(/قرآن|عم|पारा|क़ुरआन|कुरान|quran|amma/i.test(p.b))return'c';
  if(/قاعد|क़ायदा|कायदा|qaida/i.test(p.b)){const n=num(p.x)||num(p.b);if(n)return n<3?'a':'b'}}
 /* نصاب کے ٹک */
 const nd=((st||{}).nis||{}).d||{},nk=Object.keys(nd).filter(k=>nd[k]&&nd[k][0]);
 if(nk.some(k=>/^q[23]-/.test(k)))return'c';
 const nq=nk.filter(k=>k.startsWith('q1-')&&nd[k][0]===3).map(k=>+k.slice(3));
 if(nq.length)return Math.max(...nq)<2?'a':'b';
 const d=(r.mah||{}).d||{},ids=Object.keys(d).filter(k=>d[k]&&d[k]!=='0');
 if(ids.some(k=>/^q[23]-/.test(k)))return'c';
 const q=ids.filter(k=>k.startsWith('q1-')).map(k=>+k.slice(3));
 if(q.length)return Math.max(...q)<2?'a':'b';
 /* استاد کا خود چنا ہوا درجہ */
 return (B.p['L_'+sid]||{}).L||null}
const mins=t=>{const[h,m]=String(t||'0:0').split(':');return h*60+ +m};
const clock=t=>{const m=mins(t);return((Math.floor(m/60)+11)%12+1)+':'+String(m%60).padStart(2,'0')};
const now=()=>{const n=new Date();return n.getHours()*60+n.getMinutes()};
function liveBatch(){const day=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date().getDay()],n=now();
 const b=db.batches.filter(b=>b.active!==false&&(!b.days||b.days.includes(day))&&!/tuition|tution|ٹیوشن|ट्यूशन/i.test(b.name)&&n>=mins(b.time)&&n<mins(b.time)+60).sort((a,b)=>mins(b.time)-mins(a.time))[0];
 return b?{b,o:0}:null}
const tuitions=()=>{const T=B.ht.map(x=>({...x,tm:mins(x.time)+HT<=now(),live:now()>=mins(x.time)&&now()<mins(x.time)+HT})).filter(x=>db.students.some(s=>s.active&&s.id===x.sid)).sort((a,b)=>a.tm-b.tm||mins(a.time)-mins(b.time));return T};
function groups(x){applyS();const R=rd('alnoor_rec'),t0=today(),c={a:0,b:0,c:0};let no=0;
 const st=db.students.filter(s=>s.active&&(s.bid==x.b.id||s.b2==x.b.id));
 st.forEach(s=>{const l=level(String(s.id),R,s);l?c[l]++:no++});
 const list=Object.keys(G).filter(g=>c[g]).map(g=>{const key=x.b.id+g,p=B.p[key]||(B.p[key]={i:0}),L=G[g][1];
  if(p.t&&p.t<t0){p.i=(p.i+1)%L.length;delete p.t;put()}
  return{g,key,p,n:c[g],len:L.length,text:L[p.i%L.length]}});
 return{list,no,total:st.length}}
/* ایک بچے کا سٹڈی پلان اور آج کا سبق */
function plan(sid,R){const p=Object.values((R[sid]||{}).log||{}).filter(x=>x&&!x.del&&x.t==='p').sort((a,b)=>String(b.d).localeCompare(String(a.d)))[0];return p?[p.b,p.x].filter(Boolean).join(' — '):'سٹڈی پلان نہیں'}
/* جمعہ: ہوم ٹیوشن میں محفوظات۔ سبق کے نام mahfuzat.html سے ہی لیتے ہیں */
let MN=null;
function loadMah(){try{window.parent.fetch('mahfuzat.html').then(r=>r.text()).then(t=>{const a=t.indexOf('function P(s)'),b=t.indexOf('var U=[],E=null');if(a<0||b<a)return;MN=new Function('document','var C={};'+t.slice(a,b)+';return N')({getElementById:()=>({})});draw()}).catch(()=>{})}catch(e){}}
function mahText(sid){
 if(!MN)return'محفوظات: فہرست لوڈ نہیں ہوئی';
 const m=(rd('alnoor_rec')[sid]||{}).mah||{},d=m.d||{},ED=rd('r1edit');
 const list=[];MN.forEach((D,i)=>D.forEach((sec,j)=>sec[2].forEach((x,k)=>{const key=i+'.'+j+'.'+k;list.push({key,dj:i,n:(ED[key]||{}).ur||x[1]})})));
 (m.u||[]).forEach(g=>(g.items||[]).forEach(u=>list.push({key:'u.'+u.id,dj:-1,n:u.n})));
 const given=list.filter(x=>d[x.key]&&d[x.key].g&&!d[x.key].c);
 if(given.length)return'محفوظات: '+given.slice(0,3).map(x=>x.n).join('، ')+(given.length>3?' +'+(given.length-3):'');
 const top=Math.max(0,...list.filter(x=>d[x.key]&&(d[x.key].c||d[x.key].g)).map(x=>x.dj));
 const next=list.find(x=>x.dj>=top&&!(d[x.key]||{}).c);
 return next?'محفوظات (اگلا): '+next.n:'محفوظات مکمل'}
function study(sid,o){
 if(isFri(o))return{text:mahText(sid),info:''};
 try{const P=window.parent,D=P.eval('DataSrc.get()'),k=D.students.find(x=>String(x.id)===String(sid)),L=P.NIS.lists(D),d=(k.nis||{}).d||{},I=P.__spInfo(k,D);
  const all=L.q.flat().concat(L.k.flat(),(L.b||[]).flatMap(b=>b.items||[]));
  const cur=all.filter(x=>d[x.i]&&d[x.i][0]!==3&&(d[x.i][0]>0||d[x.i][2]>0)).map(x=>x.n+(d[x.i][0]===1?' (سننا ہے)':''));
  const next=[L.q,L.k].map(a=>(a[I.j-1]||[]).find(x=>!d[x.i])).filter(Boolean).map(x=>x.n);
  const old=plan(sid,rd('alnoor_rec'));
  const text=cur.length?'سبق: '+cur.join('، '):I.has&&next.length?'اگلا: '+next.join('، '):'سٹڈی پلان میں ابھی کچھ درج نہیں';
  return{text:text+(old==='سٹڈی پلان نہیں'?'':' · ہدف: '+old),info:I.has?I.pct+'%'+(I.g>0?' · '+I.g+'% پیچھے':''):''}
 }catch(e){return{text:plan(sid,rd('alnoor_rec')),info:''}}}
const done=sid=>(B.p['h'+sid]||{}).t===today();
const tRow=(x,full,o)=>{const m=study(x.sid,o===true?0:o),k=hk(x);
 return `<div class="bd-r"><button class="${!o&&done(x.sid)?'on':''}" ${o?'disabled':''} onclick="event.stopPropagation();bdDone(${+x.sid})">✓</button><div style="min-width:0"><div class="${full?'':'bd-s'}"><b>${E(x.n)}</b> · ${clock(x.time)}${x.live?' 🟢':''}${x.tm?' (مکمل)':''} <small>${m.info}</small></div><div class="${full?'':'bd-s'}">${E(m.text)}</div></div>${full?`<button onclick="bdEdit('${k}')">✎</button><button onclick="bdDel('${k}')">✕</button>`:''}</div>`};
let SEL=new Set(),OB=null,TM='',OLD='',MSG='';
const hk=x=>x.sid+'@'+x.time;
const fam=s=>s.par||s.id;
function addForm(){
 const A=db.students.filter(s=>s.active).sort((a,b)=>String(a.name).localeCompare(String(b.name)));
 let h='<div class="bd-h bd-top"><b>ہوم ٹیوشن جوڑیں</b><button onclick="bdBack()">✕</button></div>';
 db.batches.filter(b=>b.active!==false).forEach(b=>{const L=A.filter(s=>s.bid==b.id||s.b2==b.id),n=L.filter(s=>SEL.has(s.id)).length;
  h+=`<div class="bd-t" onclick="bdBatch(${+b.id})"><b>${E(b.name)} · ${clock(b.time)}</b><small>${L.length} بچے${n?` · ${n} ✓`:''} ${OB==b.id?'▲':'▼'}</small></div>`;
  if(OB==b.id)h+=L.map(s=>`<div class="bd-t" onclick="bdPick(${+s.id})"><span>${E(s.name)}</span><button class="${SEL.has(s.id)?'on':''}">${SEL.has(s.id)?'✓':'＋'}</button></div>`).join('')});
 const P=A.filter(s=>SEL.has(s.id)),F=new Set(P.map(fam)),more=A.filter(s=>!SEL.has(s.id)&&F.has(fam(s)));
 h+=`<p><b>چنے ہوئے (${P.length}):</b> ${P.map(s=>E(s.name)).join('، ')||'—'}</p>`;
 if(more.length)h+=`<p><button onclick="bdFam()">👨‍👩‍👧 بھائی بہن بھی جوڑیں: ${more.map(s=>E(s.name)).join('، ')}</button></p>`;
 return h+`<p>وقت</p><input id="bdt" type="time" value="${TM}" onchange="bdT(this.value)"><p><button onclick="bdSave()">محفوظ کریں</button></p>`}
/* Cloud (Firebase): private/board — دوسرے فون پر بھی یہی ٹائم */
let busy=false;
async function sync(){
 if(busy||!navigator.onLine)return;busy=true;
 try{
  const P=window.parent,url=P.eval('FS')+'private/board',H=await P.fsHead();
  const r=await fetch(url,{headers:H,cache:'no-store'});
  if(!r.ok&&r.status!==404)throw r.status;
  let C=r.ok?JSON.parse((await r.json()).fields.j.stringValue):{ht:[],p:{}};if(Array.isArray(C))C={ht:C,p:{}};
  if(!B.v){B.q=B.ht.map(e=>({k:hk(e),e})).concat(B.q);B.v=1;put()}
  const apply=(L,ops)=>ops.reduce((a,o)=>o.pk?a:a.filter(x=>hk(x)!==o.k).concat(o.e?[o.e]:[]),L);
  const applyP=(M,ops)=>ops.reduce((a,o)=>o.pk?{...a,[o.pk]:o.v}:a,M);
  const ops=B.q.slice(),mineP=Object.fromEntries(Object.entries(B.p).filter(([k,v])=>v.i||v.t));
  const L=apply(C.ht,ops),M=applyP({...mineP,...C.p},ops),j=JSON.stringify({ht:L,p:M});
  if(j!==JSON.stringify({ht:C.ht,p:C.p})){const w=await fetch(url,{method:'PATCH',headers:H,body:JSON.stringify({fields:{j:{stringValue:j}}})});if(!w.ok)throw w.status}
  B.q.splice(0,ops.length);B.ht=apply(L,B.q);B.p=applyP({...B.p,...M},B.q);put();MSG='☁️ Cloud سے ملا ہوا';
 }catch(e){MSG='⚠️ Cloud پر ابھی نہیں گیا ('+E(String(e&&e.message||e))+')'}
 busy=false;draw();
 if(B.q.length&&MSG[0]!=='⚠')sync()}
const opP=k=>{B.q.push({pk:k,v:{...B.p[k]}});put();draw();sync()};
const op=(k,e)=>{B.q.push({k,e});B.ht=B.ht.filter(x=>hk(x)!==k).concat(e?[e]:[]);put()};
/* ہوم ٹیوشن کے دن: "Home Tuition" بیچ میں جو دن چنے ہیں (نہ ہو تو اتوار چھٹی) */
function htOn(day){const L=db.batches.filter(b=>b.active!==false&&/tuition|tution|ٹیوشن|ट्यूशन/i.test(b.name));
 return L.length?L.some(b=>!b.days||b.days.includes(day)):day!=='Sun'}
/* جمعہ کا پلان: صرف عنوان تیار ہیں، تفصیل استاد خود لکھتے ہیں۔ محفوظ B.p میں، اس لیے Cloud پر بھی */
const JC={t:['طریقہ',['وضو','غسل','تیمم','نماز']],a:['ادب',['مسجد کے آداب','استاد کے آداب','ماں باپ کے آداب','کھانے کے آداب']],s:['سنت',['کھانے کی سنتیں','سونے کی سنتیں','سلام کی سنتیں','جمعہ کی سنتیں']],w:['واقعہ',['حضرت آدم علیہ السلام','حضرت نوح علیہ السلام','حضرت ابراہیم علیہ السلام','حضرت یونس علیہ السلام']]};
const jList=c=>(B.p['J_'+c]||{}).L||JC[c][1].map(n=>({n,d:''}));
const isFri=o=>{const d=new Date();d.setDate(d.getDate()+(o||0));return d.getDay()===5};
function jRow(x,c){const L=jList(c),key='j'+x.b.id+c,p=B.p[key]||(B.p[key]={i:0});
 if(p.t&&p.t<today()){p.i=(p.i+1)%(L.length||1);delete p.t;put()}
 const i=x.o&&p.t?p.i+1:p.i;return{key,p,len:L.length,it:L[i%(L.length||1)]||{n:'—',d:''}}}
const jCard=cur=>Object.keys(JC).map(c=>{const m=jRow(cur,c);return `<div class="bd-g"><small>${JC[c][0]}</small><span>${E(m.it.n)}</span><button class="${m.p.t&&!cur.pre?'on':''}" ${cur.pre||!m.len?'disabled':''} onclick="event.stopPropagation();bdTick('${m.key}')">✓</button></div>`}).join('');
const jFull=sel=>Object.keys(JC).map(c=>{const m=jRow(sel,c),open=window.JO===c;return `<div class="bd-r"><button class="${m.p.t&&!sel.pre?'on':''}" ${sel.pre||!m.len?'disabled':''} onclick="bdTick('${m.key}')">✓</button><div onclick="bdJO('${c}')"><small>${JC[c][0]}</small><br>${E(m.it.n)} ${open?'▲':'▼'}</div>${m.len?`<button onclick="bdMove('${m.key}',-1,${m.len})">›</button><button onclick="bdMove('${m.key}',1,${m.len})">‹</button>`:''}</div>`+(open?`<div style="white-space:pre-wrap" dir="auto">${E(m.it.d||'تفصیل ابھی نہیں لکھی')}</div>`:'')}).join('');
let EC='t',EL=[];
function jForm(){return '<div class="bd-h bd-top"><b>جمعہ کا پلان</b><button onclick="bdBack()">✕</button></div><div class="bd-c">'+Object.keys(JC).map(c=>`<button class="${c===EC?'on':''}" onclick="bdJCat('${c}')">${JC[c][0]}</button>`).join('')+'</div>'+
 EL.map((x,i)=>`<div style="border-bottom:1px solid #eee3c0;padding:8px 0"><div class="bd-t" style="border:0"><small>${i+1}</small><button onclick="bdJDel(${i})">✕</button></div><input class="jn" dir="auto" value="${E(x.n)}" placeholder="عنوان"><textarea class="jd" dir="auto" rows="4" placeholder="پوری تفصیل">${E(x.d)}</textarea></div>`).join('')+
 '<p><button onclick="bdJAdd()">＋ نیا عنوان</button> <button class="on" onclick="bdJSave()">محفوظ کریں</button></p>'}
const jRead=()=>{const n=document.querySelectorAll('.jn'),d=document.querySelectorAll('.jd');EL=EL.map((x,i)=>n[i]?{n:n[i].value,d:d[i].value}:x)};
const jShow=()=>{document.querySelector('.bd-o').innerHTML=css+jForm()};
window.bdJO=c=>{window.JO=window.JO===c?'':c;draw()};
window.bdJEdit=()=>{window.BADD=1;EC='t';EL=jList(EC).map(x=>({...x}));jShow()};
window.bdJCat=c=>{jRead();if(JSON.stringify(EL)!==JSON.stringify(jList(EC))&&!confirm('محفوظ کیے بغیر دوسرا خانہ کھولیں؟'))return;EC=c;EL=jList(c).map(x=>({...x}));jShow()};
window.bdJAdd=()=>{jRead();EL.push({n:'',d:''});jShow()};
window.bdJDel=i=>{jRead();if(!confirm('یہ عنوان مٹائیں؟'))return;EL.splice(i,1);jShow()};
window.bdJSave=()=>{jRead();B.p['J_'+EC]={L:EL.filter(x=>x.n.trim()||x.d.trim())};window.BADD=0;opP('J_'+EC)};
function view(){
 const live=liveBatch();if(live)return{bt:live};
 const n=now();
 for(let o=0;o<8;o++){const d=new Date();d.setDate(d.getDate()+o);const day=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()];
  const b=db.batches.filter(b=>b.active!==false&&(!b.days||b.days.includes(day))&&!/tuition|tution|ٹیوشن|ट्यूशन/i.test(b.name)&&(o||mins(b.time)>n)).sort((a,b)=>mins(a.time)-mins(b.time))[0];
  let T=htOn(day)?tuitions():[];if(o)T=T.map(x=>({...x,tm:false,live:false})).sort((a,b)=>mins(a.time)-mins(b.time));else T=T.filter(x=>!x.tm);
  if(b)T=T.filter(x=>x.live||mins(x.time)<mins(b.time));
  /* चालू बच्चे सब दिखें; 30 मिनट पर एक वक़्त वाले सब साथ हटें */
  if(T.length)return{T:T.slice(0,Math.max(3,T.filter(x=>x.live).length)),all:T,o};
  if(b)return{bt:{b,o,pre:true}}}
 return{}}
const day1=o=>o?(o===1?' (کل)':' (آئندہ)'):'';
/* ایک بیچ کا خانہ */
function bCard(cur){const g=groups(cur),N={a:'ابتدائی',b:'درمیانی',c:'تجوید'};
  let o=`<div class="bd-h"><b>${E(cur.b.name)} · ${clock(cur.b.time)}${cur.pre?day1(cur.o):now()<mins(cur.b.time)+60?' 🟢 ابھی':' (مکمل)'}</b><span>کل بچے ${g.total}${g.no?` · بغیر پلان ${g.no}`:''}</span></div>`;
  if(isFri(cur.o))return o+jCard(cur);
  for(const k in N){const x=g.list.find(y=>y.g===k);
   o+=`<div class="bd-g"><small>${N[k]} <b>${x?x.n:0}</b></small><span>${x?(cur.o&&x.p.t?G[x.g][1][(x.p.i+1)%x.len]:x.text):'—'}</span><button class="${x&&x.p.t&&!cur.pre?'on':''}" ${x&&!cur.pre?'':'disabled'} onclick="event.stopPropagation();bdTick('${x?x.key:''}')">✓</button></div>`}
  return o}
/* ایک دن کی سب چیزیں وقت کی ترتیب میں: بیچ اور ہوم ٹیوشن */
function line(o){const d=new Date();d.setDate(d.getDate()+o);const day=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()],n=now();
 const B1=db.batches.filter(b=>b.active!==false&&(!b.days||b.days.includes(day))&&!/tuition|tution|ٹیوشن|ट्यूशन/i.test(b.name)).map(b=>({t:mins(b.time),o,bt:{b,o,pre:o>0||mins(b.time)>n}}));
 const T=(htOn(day)?tuitions():[]).map(x=>({t:mins(x.time),o,x:o?{...x,tm:false,live:false}:x}));
 return B1.concat(T).sort((a,b)=>a.t-b.t)}
/* بورڈ: اپنی جگہ پر ابھی والی چیز؛ اسکرول کرنے پر پورا دن */
/* ساری کلاسیں ختم: غیر حاضر بچوں کو پیغام */
const ABDEF='Assalamu alaikum. {naam} aaj ghair haazir hai. Aap ki tawajjoh se taleem behtar hogi. - Al Noor Islamic Academy';
let AB=[],ABS=new Set();
/* اس فون کا خفیہ کوڈ: SMS ایپ پہلی بار اسے یاد کرتی ہے */
window.smsKey=()=>{let k=localStorage.getItem('alnoor_smsk');if(!k){k=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');localStorage.setItem('alnoor_smsk',k)}return'&k='+k+'&id='+Date.now()};
const isHT=b=>/tuition|tution|ٹیوشن|ट्यूशन/i.test(b.name);
const dayName=()=>['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date().getDay()];
const todayB=()=>db.batches.filter(b=>b.active!==false&&!isHT(b)&&(!b.days||b.days.includes(dayName())));
function allDone(){const b=todayB(),t=htOn(dayName())?tuitions():[],n=now();
 return b.length+t.length>0&&b.every(x=>n>=mins(x.time)+60)&&t.every(x=>x.tm)}
function absent(){const A=new Set(),P=new Set();
 db.batches.filter(b=>!isHT(b)).forEach(b=>Object.entries(db.att[today()+'|'+b.id]||{}).forEach(([id,v])=>{v==='Absent'?A.add(id):v==='Present'&&P.add(id)}));
 return db.students.filter(s=>s.active&&A.has(String(s.id))&&!P.has(String(s.id)))}
function donePanel(){const n=absent().length,
 un=todayB().filter(b=>!db.att[today()+'|'+b.id]&&db.students.some(s=>s.active&&(s.bid==b.id||s.b2==b.id))),
 sent=localStorage.getItem('alnoor_abs_sent')===today();
 return `<div class="bd-done"><b>آج کی ساری کلاسیں ختم</b><span>غیر حاضر: ${n}${sent?' · ✓ SMS ایپ کو دیا گیا':''}</span>${un.length?`<small>حاضری نہیں لگی: ${un.map(b=>E(b.name)).join('، ')}</small>`:''}${n?'<button onclick="event.stopPropagation();abOpen()">✉ سب کو پیغام بھیجیں</button>':''}</div>`}
function abMsg(s){let t=rd('alnoor_absm');if(typeof t!=='string'||!t)t=ABDEF;
 let n=String(s.name).replace(/[’‘]/g,"'").trim();const bad=!n||/[^\x20-\x7e]/.test(n);if(bad)n='Aap ka bachcha';
 let m=t.split('{naam}').join(n);if(m.length>160&&!bad)m=t.split('{naam}').join(n.split(/\s+/)[0]);return{m,bad}}
function abDraw(){const o=document.querySelector('.ab-o');if(!o)return;const L=o.querySelector('.ab-l'),y=L?L.scrollTop:0;
 o.innerHTML=`<div class="ab-h"><b>غیر حاضر (${AB.length})</b><button onclick="abClose()">✕</button></div><div class="ab-l">`+
 AB.map(x=>`<div class="ab-r" onclick="abPick(${x.i})"><i class="${ABS.has(x.i)?'on':''}">${ABS.has(x.i)?'✓':''}</i><span><b>${E(x.n)}</b>${x.ph?'':' <small>نمبر نہیں</small>'}${x.bad?' <small>نام رومن میں نہیں، پیغام میں نام نہیں جائے گا</small>':''}</span></div>`).join('')+`</div><button class="ab-s" ${ABS.size?'':'disabled'} onclick="abSend()">✉ سب کو بھیجیں (${ABS.size})</button>`;
 o.querySelector('.ab-l').scrollTop=y}
window.abOpen=()=>{AB=absent().map((s,i)=>{const x=abMsg(s);return{i,n:s.name,ph:bcNum(s.ph),m:x.m,bad:x.bad}});ABS=new Set(AB.filter(x=>x.ph).map(x=>x.i));
 const o=document.createElement('div');o.className='ab-o';document.body.appendChild(o);abDraw()};
window.abPick=i=>{if(!AB[i].ph)return;ABS.has(i)?ABS.delete(i):ABS.add(i);abDraw()};
window.abClose=()=>{document.querySelector('.ab-o')?.remove();draw()};
window.abSend=()=>{const d=AB.filter(x=>ABS.has(x.i)).map(x=>({n:x.n,p:'+'+x.ph,m:x.m}));if(!d.length)return;
 const a=document.createElement('a');a.href='intent://send?d='+encodeURIComponent(JSON.stringify(d))+smsKey()+'#Intent;scheme=alnoorsms;package=com.alnoor.sms;end';a.target='_top';document.body.appendChild(a);a.click();a.remove();
 localStorage.setItem('alnoor_abs_sent',today());abClose()};
const isOff=()=>{const day=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date().getDay()],A=db.batches.filter(b=>b.active!==false&&!isHT(b));
 return A.length>0&&!A.some(b=>!b.days||b.days.includes(day))};
let WM=[];const WS=new Set();
const wMsg=s=>abMsg(s).m.replace(/\baaj\b/i,'kai dinon se');
function week(){const D=[];for(let i=7;i>0;i--){const d=new Date();d.setDate(d.getDate()-i);D.push(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'))}
 const miss=[];let rows='',les=0;
 db.batches.filter(b=>b.active!==false&&!isHT(b)).sort((x,y)=>mins(x.time)-mins(y.time)).forEach(b=>{const st=db.students.filter(s=>s.active&&(s.bid==b.id||s.b2==b.id)),days=D.filter(d=>Object.keys(db.att[d+'|'+b.id]||{}).length);let p=0,a=0;
  days.forEach(d=>st.forEach(s=>{const v=db.att[d+'|'+b.id][s.id];v==='Present'?p++:v==='Absent'&&a++}));
  les+=Object.entries(B.p).filter(([k,v])=>{const q=k.split('|');return q[0]==='lg'&&v.on&&D.includes(q[1])&&['a','b','c'].some(g=>q[2]===b.id+g)}).length;
  rows+=`<div class="wl"><span>${E(b.name)} <small>${st.length}</small></span><span><i>حاضر <b>${p}</b></i><i class="r">غیر حاضر <b>${a}</b></i></span></div>`;
  const l=days.slice(-3);if(l.length===3)st.forEach(s=>{const v=l.map(d=>db.att[d+'|'+b.id][s.id]);if(v.every(x=>x==='Absent'||x==='Leave')&&!miss.some(m=>m.s.id===s.id))miss.push({s,b:b.name})})});
 WM=miss;[...WS].forEach(i=>miss.some(m=>m.s.id==i)||WS.delete(i));
 const fee=db.fees.filter(f=>D.includes(f.date)).reduce((t,f)=>t+(+f.paid||0),0);
 let h=`<div class="wh"><span onclick="bdOpen()">🌙 آج چھٹی ہے</span>${miss.length?`<button onclick="wJump(this)">۳ دن غیر حاضر: ${miss.length}</button>`:''}<button onclick="bdOpen();bdTab('s')">📚 اسباق</button><small>۷ دن</small></div>`+rows+
  `<div class="wl"><span>💰 جمع فیس</span><b>₹${fee}</b></div><div class="wl"><span>📖 سبق پڑھائے</span><b>${les}</b></div>`;
 if(miss.length){h+=`<div class="wl wt"><span onclick="wAll()"><em class="${WS.size===miss.length?'on':''}">✓</em> سب چنیں</span><span><button onclick="wSend('w')">WhatsApp</button><button onclick="wSend('s')">SMS</button> <small>${WS.size}</small></span></div>`+
  miss.map((m,i)=>`<div class="wl"><span class="wn" onclick="wPick(${i})"><em class="${WS.has(m.s.id)?'on':''}">✓</em> ${E(m.s.name)} <small>${E(m.b)}</small></span><span><button onclick="wOne(${i},'w')">WhatsApp</button><button onclick="wOne(${i},'s')">SMS</button></span></div>`).join('')}
 return '<div class="bd-rp" onclick="event.stopPropagation()" onscroll="bdHold()" ontouchstart="bdHold()">'+h+'</div>'}
window.wJump=x=>{const r=x.closest('.bd-rp'),t=r.querySelector('.wt');bdHold();r.scrollTop+=t.getBoundingClientRect().top-r.getBoundingClientRect().top-x.parentNode.offsetHeight};
window.wPick=i=>{const id=WM[i].s.id;WS.has(id)?WS.delete(id):WS.add(id);bdHold();draw()};
window.wAll=()=>{if(WS.size===WM.length)WS.clear();else WM.forEach(m=>WS.add(m.s.id));bdHold();draw()};
const wGo=(u,t)=>{const a=document.createElement('a');a.href=u;a.target=t;document.body.appendChild(a);a.click();a.remove()};
const wSms=L=>{const d=L.filter(m=>m.s.ph).map(m=>({n:m.s.name,p:'+'+bcNum(m.s.ph),m:wMsg(m.s)}));if(!d.length)return alert('نمبر نہیں');
 wGo('intent://send?d='+encodeURIComponent(JSON.stringify(d))+smsKey()+'#Intent;scheme=alnoorsms;package=com.alnoor.sms;end','_top')};
const wWa=s=>{if(!s.ph)return alert('نمبر نہیں');let u;try{u=parent.eval('waLink')(s.ph,wMsg(s))}catch(e){u='https://wa.me/'+bcNum(s.ph)+'?text='+encodeURIComponent(wMsg(s))}
 wGo(u,u.startsWith('intent:')?'_top':'_blank')};
window.wOne=(i,k)=>{k==='w'?wWa(WM[i].s):wSms([WM[i]])};
window.wSend=k=>{const L=WM.filter(m=>WS.has(m.s.id));if(!L.length)return alert('پہلے بچے چنیں');
 if(k==='s'){if(confirm(L.length+' بچوں کو SMS بھیجیں؟'))wSms(L);return}
 /* واٹس ایپ: ہر دبانے پر اگلا چنا ہوا بچہ */
 WS.delete(L[0].s.id);wWa(L[0].s);draw()};
function card(){
  if(isOff())return week();
 if(allDone())return donePanel();
 const V1=view(),cur=V1.bt,L=V1.T||[];
 if(!cur&&!L.length)return '<div class="bd-h"><b>ابھی کوئی کلاس نہیں</b><span>＋</span></div>';
 const o=(cur?cur.o:V1.o)||0,A=o?line(0).concat(line(o)):line(0);
 const at=x=>A.findIndex(y=>y.x&&y.o===o&&hk(y.x)===hk(x));
 const i=cur?A.findIndex(y=>y.bt&&y.o===o&&y.bt.b.id===cur.b.id):at(L[0]),n=cur?1:at(L[L.length-1])-i+1;
 return (cur?'':'<div class="bd-h"><b>🏠 ہوم ٹیوشن'+day1(o)+'</b></div>')+'<div class="bd-sc" data-s="'+i+'" data-n="'+n+'" ontouchstart="bdHold()" ontouchmove="bdHold()" onwheel="bdHold()" onscroll="bdScroll(this)">'+A.map(y=>y.x?tRow(y.x,0,y.o):'<div class="bd-b">'+bCard(y.bt)+'</div>').join('')+'</div>'}
/* اندر: پوری تفصیل */
/* سارے اسباق: دیکھیں، اگلا سبق چنیں، بدلیں */
let SB=null,SO='';
function syl(sel){applyS();
 const L=db.batches.filter(b=>b.active!==false&&!isHT(b)),b=L.find(x=>x.id==SB)||(sel&&sel.b)||L[0];
 let h='<div class="bd-h bd-top"><b>📚 سارے اسباق</b></div>';
 if(b)h+='<div class="bd-c">'+L.map(x=>`<button class="${x.id==b.id?'on':''}" onclick="bdSB(${+x.id})">${E(x.name)}</button>`).join('')+'</div>';
 for(const g in G){const l=G[g][1],p=b&&B.p[b.id+g],i=(p?p.i:0)%l.length;
  h+=`<div class="bd-t" onclick="bdSO('${g}')"><b>${G[g][0]}</b><small>${l.length} اسباق ${SO===g?'▲':'▼'}</small></div>`;
  if(SO===g)h+=l.map((t,n)=>`<div class="bd-t"><span>${n+1}. ${E(t)}</span>${b?`<button class="${n===i?'on':''}" onclick="bdSet(${+b.id},'${g}',${n})">${n===i?'✓ مقرر':'مقرر کریں'}</button>`:''}</div>`).join('')+`<p><button onclick="bdSEdit('${g}')">✎ اسباق بدلیں / جوڑیں</button></p>`}
 return h}
window.bdSB=id=>{SB=id;draw()};
window.bdSO=g=>{SO=SO===g?'':g;draw()};
window.bdSet=(id,g,n)=>{const k=id+g,p=B.p[k]||(B.p[k]={i:0});p.i=n;delete p.t;opP(k)};
window.bdSEdit=g=>{applyS();window.BADD=1;document.querySelector('.bd-o').innerHTML=css+`<div class="bd-h bd-top"><b>${G[g][0]}</b><button onclick="bdBack()">✕</button></div><p>ہر سطر میں ایک سبق</p><textarea id="syl" dir="auto" rows="16">${E(G[g][1].join('\n'))}</textarea><p><button onclick="bdSSave('${g}')">محفوظ کریں</button></p>`};
window.bdSSave=g=>{const L=document.getElementById('syl').value.split('\n').map(x=>x.trim()).filter(Boolean);if(!L.length)return alert('کم از کم ایک سبق لکھیں');B.p['S_'+g]={L};window.BADD=0;applyS();opP('S_'+g)};
/* اندر کے تین حصے: آج، اسباق، ہوم ٹیوشن */
let TB='t';
window.bdTab=t=>{TB=t;draw();const o=document.querySelector('.bd-o');if(o)o.scrollTop=0};
/* پچھلے ۷ دن میں کیا پڑھایا (✓ لگانے سے خود درج) */
function hist(){const D=new Date();D.setDate(D.getDate()-6);const p2=n=>String(n).padStart(2,'0'),from=D.getFullYear()+'-'+p2(D.getMonth()+1)+'-'+p2(D.getDate()),days={};
 Object.entries(B.p).forEach(([k,v])=>{const q=k.split('|');if(q[0]!=='lg'||!v.on||q[1]<from)return;const g=q[2].slice(-1),x=db.batches.find(y=>y.id+g===q[2]);if(x&&G[g])(days[q[1]]=days[q[1]]||[]).push(`<div class="bd-t"><span>${E(v.x)}</span><small>${E(x.name)} · ${G[g][0]}</small></div>`)});
 const K=Object.keys(days).sort().reverse(),N=['اتوار','پیر','منگل','بدھ','جمعرات','جمعہ','سنیچر'];
 return '<div class="bd-h bd-top"><b>پچھلے ۷ دن میں پڑھایا</b></div>'+(K.length?K.map(k=>`<p><b>${N[new Date(k+'T12:00').getDay()]} ${+k.slice(8)}/${+k.slice(5,7)}</b></p>`+days[k].join('')).join(''):'<small>ابھی کچھ درج نہیں۔ سبق پر ✓ لگائیں تو یہاں آئے گا۔</small>')}
/* جن بچوں کا پلان نہیں: ایک دبانے میں درجہ چنیں */
function noPlan(){const R=rd('alnoor_rec'),L=db.students.filter(s=>{if(!s.active)return false;const id=String(s.id);return B.p['L_'+id]?true:!level(id,R,s)});
 if(!L.length)return'';
 return `<div class="bd-h bd-top"><b>بغیر پلان بچے اور چنا ہوا درجہ</b><span>${L.length}</span></div>`+L.map(s=>{const c=(B.p['L_'+s.id]||{}).L;return `<div class="bd-t"><span>${E(s.name)}</span><span>${[['a','ابتدائی'],['b','درمیانی'],['c','تجوید']].map(([g,n])=>`<button class="${c===g?'on':''}" onclick="bdLv(${+s.id},'${g}')">${n}</button>`).join(' ')}</span></div>`}).join('')}
window.bdLv=(id,g)=>{const k='L_'+id;B.p[k]={L:(B.p[k]||{}).L===g?'':g};opP(k)};
function full(){
 const sel=view().bt,head='<div class="bd-c">'+[['t','آج'],['s','اسباق'],['h','ہوم ٹیوشن']].map(([k,n])=>`<button class="${TB===k?'on':''}" onclick="bdTab('${k}')">${n}</button>`).join('')+'</div><small>'+MSG+'</small>';
 if(TB==='s')return head+'<p><button onclick="bdJEdit()">✎ جمعہ کا پلان</button></p>'+syl(sel);
 if(TB==='h')return head+htView();
 let h=head;
 if(sel&&isFri(sel.o))h+=`<div class="bd-h"><b>${E(sel.b.name)} · ${clock(sel.b.time)}${sel.pre?day1(sel.o):''}</b><span>جمعہ</span></div>`+jFull(sel);
 else if(sel){const g=groups(sel),R=rd('alnoor_rec');
  h+=`<div class="bd-h"><b>${E(sel.b.name)} · ${clock(sel.b.time)}${sel.pre?day1(sel.o):''}</b><span>${g.total} بچے${g.no?` · ${g.no} بغیر پلان`:''}</span></div>`;
  g.list.forEach(x=>{h+=`<div class="bd-r"><button class="${x.p.t?'on':''}" ${sel.pre?'disabled':''} onclick="bdTick('${x.key}')">✓</button><div><small>${G[x.g][0]} · ${x.n}</small><br>${x.text}</div><button onclick="bdMove('${x.key}',-1,${x.len})">›</button><button onclick="bdMove('${x.key}',1,${x.len})">‹</button></div>`;
   db.students.filter(s=>s.active&&(s.bid==sel.b.id||s.b2==sel.b.id)&&level(String(s.id),R,s)===x.g).forEach(s=>h+=`<div class="bd-t"><span>${E(s.name)}</span><small>${E(plan(s.id,R))}</small></div>`)})}
 else h+='<p>کوئی بیچ نہیں</p>';
 return h+hist()+noPlan()}
function htView(){const sel=view().bt;
 let h='<div class="bd-h bd-top"><b>ہوم ٹیوشن</b><button onclick="bdAdd()">＋</button></div>';
 if(!sel||sel.pre){const on=htOn(['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date().getDay()]);h+=(on?'':'<small>آج ہوم ٹیوشن کی چھٹی ہے</small>')+tuitions().map(x=>tRow(on?x:{...x,tm:false,live:false},1,on?0:true)).join('')}
 return h}
const css='<style>.bd-o select,.bd-o input,.bd-o textarea{width:100%;box-sizing:border-box;font:inherit;padding:8px;border:1px solid #c9a24b;border-radius:9px;background:#fff;color:#14522d}body .th .th-g{grid-template-rows:repeat(3,minmax(0,1fr))}body .th .th-t{gap:2px!important;padding:2px!important}body .th[dir] .th-t i{width:30px!important;height:30px!important}body .th[dir] .th-t .th-l{font-size:12.5px!important;line-height:1.3!important}.bd{flex:none;margin:6px 8px 0;padding:2px 8px;background:#fff;color:#14522d;border:1.5px solid #c9a24b;border-radius:13px;direction:rtl;font:12px/1.7 "Noto Nastaliq Urdu",serif;cursor:pointer;box-sizing:border-box;height:196px;display:flex;flex-direction:column;overflow:hidden}.bd .bd-h{line-height:2.2}.bd-b{border-bottom:1px solid #eee3c0}.bd-sc{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y}.bd-s{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}.bd-g{display:flex;align-items:center;gap:8px;height:29px;border-top:1px solid #eee3c0;white-space:nowrap}.bd-g small{width:74px;flex:none;color:#8a6d1d}.bd-g span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}.bd-g button{flex:none;width:34px;height:24px;border:1.5px solid #c9a24b;border-radius:8px;background:#f6efd8;color:#14522d}.bd-g button.on{background:#17603a;color:#fff}.bd-g button:disabled{opacity:.4}.bd-ht{justify-content:space-between}.bd em{background:none;color:#8a6d1d;font-size:20px}.bd-o{position:fixed;inset:0;z-index:50;overflow:auto;padding:12px;background:#faf6e8;color:#14522d;direction:rtl;font:15px/2.1 "Noto Nastaliq Urdu",serif}.bd-o button{border:1px solid #c9a24b;border-radius:9px;background:#f6efd8;color:#14522d;min-width:36px;height:36px;line-height:1}.bd-o button.on{background:#17603a;color:#fff}.bd-c{display:flex;gap:6px}.bd-h,.bd-t,.bd-r{display:flex;align-items:center;justify-content:space-between;gap:8px}.bd-r,.bd-t{border-bottom:1px solid #eee3c0;padding:6px 0}.bd-r div{flex:1}.bd-o small{color:#8a6d1d}.bd-top{margin:8px 0}.bd-done{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center}.bd-done b{font-size:17px}.bd-done button{width:100%;height:48px;border:0;border-radius:12px;background:#17603a;color:#fff;font:700 16px "Noto Nastaliq Urdu",serif}.ab-o{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;gap:8px;padding:12px;box-sizing:border-box;background:#faf6e8;color:#14522d;direction:rtl;font:15px/2.1 "Noto Nastaliq Urdu",serif}.ab-h,.ab-r{display:flex;align-items:center;gap:10px}.ab-h{justify-content:space-between}.ab-h button{width:40px;height:36px;border:1px solid #c9a24b;border-radius:9px;background:#f6efd8}.ab-s{flex:none;height:52px;border:0;border-radius:12px;background:#17603a;color:#fff;font:700 17px "Noto Nastaliq Urdu",serif}.ab-s:disabled{opacity:.4}.ab-l{flex:1;min-height:0;overflow:auto}.ab-r{border-bottom:1px solid #eee3c0;padding:8px 0}.ab-r i{flex:none;width:26px;height:26px;border:1.5px solid #c9a24b;border-radius:7px;display:grid;place-items:center;font-style:normal;line-height:1}.ab-r i.on{background:#17603a;color:#fff}.ab-r small{color:#8a6d1d}.bd{border-width:2px}.bd .bd-h{background:#17603a;color:#fff;border-radius:7px;padding:0 8px;flex:none}.bd .bd-h span,.bd .bd-h b{color:#fff}.wk{border:1px solid #c9a24b;border-radius:9px;margin:4px 0;padding:0 6px;background:#fbf8ea}.wk-n{display:flex;gap:6px;margin-bottom:5px}.wk-n span{flex:1;text-align:center;border-radius:7px;background:#e3f1e6;color:#17603a}.wk-n .r{background:#fbe9e9;color:#a32d2d}.wk-n b{font-size:21px}.wk-r{background:#a32d2d;color:#fff;border-radius:7px;padding:0 8px;margin-top:3px}.wk-m{background:#fbe9e9;color:#a32d2d;padding:0 8px;border-radius:0 0 7px 7px}.wk-f{display:flex;justify-content:space-between;background:#f3e6bc;border-radius:7px;padding:0 8px;margin:3px 0}.bd .bd-g{border:1px solid #c9a24b;border-radius:6px;margin-top:2px;padding:0 5px;background:#fbf8ea}.bd .bd-g button,.bd .bd-r>button:first-child,.bd-o .bd-r>button:first-child{width:26px;height:26px;min-width:26px;flex:none;padding:0;border:2px solid #17603a;border-radius:3px;background:#fff;color:#a9bfb1;font-size:17px;line-height:1}.bd .bd-g button.on,.bd .bd-r>button.on:first-child,.bd-o .bd-r>button.on:first-child{background:#17603a;color:#fff}.bd-done span{background:#fbe9e9;color:#a32d2d;border-radius:8px;padding:0 14px;font-size:18px}.bd{border:0!important;border-radius:0!important;background:transparent!important}.bd-rp{height:100%;overflow-y:auto;overscroll-behavior:contain;-webkit-mask-image:linear-gradient(#000 88%,transparent);mask-image:linear-gradient(#000 88%,transparent);padding-bottom:22px}.wh{position:sticky;top:0;z-index:1;display:flex;justify-content:space-between;align-items:center;gap:6px;background:#17603a;color:#fff;border-radius:10px;padding:0 10px;line-height:2.3}.wh button{background:#fbe9e9;color:#a32d2d;border:0;border-radius:20px;padding:0 10px;font:inherit;line-height:1.9}.wl{display:flex;justify-content:space-between;align-items:center;gap:6px;border-bottom:1px solid #e9dfba;padding:0 6px;min-height:30px;line-height:2}.wl i{font-style:normal;color:#17603a;margin-inline-start:12px}.wl i.r{color:#a32d2d}.wl b{font-size:14px}.wl small{color:#8a6d1d}.wl em{display:inline-block;width:16px;height:16px;line-height:16px;text-align:center;border:2px solid #17603a;border-radius:3px;font-style:normal;color:transparent;vertical-align:middle}.wl em.on{background:#17603a;color:#fff}.wl button{font:11px sans-serif;border:1px solid #17603a;border-radius:6px;background:#fff;color:#17603a;padding:4px 7px;margin-inline-start:5px}.wn{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.wt{background:#f3e6bc;margin-top:6px}</style>';
/* ہاتھ سے اسکرول کیا ہو تو 30 سیکنڈ تک وہیں رہے، پھر خود اپنی جگہ پر */
let UT=0,SY=0,TID;
function paint(e){const y=(e.querySelector('.bd-rp')||{}).scrollTop||0;e.innerHTML=card();const W=e.querySelector('.bd-rp');if(W)W.scrollTop=y;const L=e.querySelector('.bd-sc');if(!L)return;
 const R=L.children,i=+L.dataset.s,a=R[i];if(!a||!a.offsetHeight)return;
 /* आख़िर में ख़ाली जगह, ताकि कम बच्चे हों तब भी गुज़रे हुए ऊपर न झाँकें */
 const z=R[R.length-1],g=document.createElement('div');g.style.height=Math.max(0,L.clientHeight-(z.offsetTop+z.offsetHeight-a.offsetTop))+'px';L.appendChild(g);
 L.scrollTop=UT?SY:a.offsetTop-R[0].offsetTop}
window.bdHold=()=>{UT=1;clearTimeout(TID);TID=setTimeout(()=>{UT=0;draw()},30000)};
window.bdScroll=L=>{if(UT){SY=L.scrollTop;bdHold()}};
const draw=auto=>{const e=document.querySelector('.bd'),o=document.querySelector('.bd-o');if(e&&!(auto&&UT))paint(e);if(o&&!window.BADD)o.innerHTML=css+full()};
window.bdOpen=()=>{TB='t';const o=document.createElement('div');o.className='bd-o';document.body.appendChild(o);draw();sync()};
window.bdBack=()=>{window.BADD=0;draw()};
window.bdClose=()=>{window.BADD=0;document.querySelector('.bd-o').remove();draw()};
const ab=window.appBack;window.appBack=()=>{if(document.querySelector('.bd-o')){window.BADD?bdBack():bdClose();return true}return ab?ab():false};
window.bdDone=id=>{const k='h'+id,p=B.p[k]||(B.p[k]={i:0});p.t===today()?delete p.t:p.t=today();opP(k)};
window.bdTick=k=>{const p=B.p[k];if(!p)return;p.t?delete p.t:p.t=today();
 const g=G[k.slice(-1)],l='lg|'+today()+'|'+k;if(g){B.p[l]={t:today(),on:p.t?1:0,x:g[1][p.i%g[1].length]};opP(l)}opP(k)};
window.bdMove=(k,d,n)=>{const p=B.p[k];if(!p)return;p.i=(p.i+d+n)%n;delete p.t;opP(k)};
const form=()=>{document.querySelector('.bd-o').innerHTML=css+addForm()};
window.bdAdd=()=>{window.BADD=1;SEL=new Set();OB=null;TM='';OLD='';form()};
window.bdEdit=k=>{const x=B.ht.find(y=>hk(y)===k);if(!x)return;window.BADD=1;SEL=new Set([x.sid]);OB=null;TM=x.time;OLD=k;form()};
window.bdBatch=id=>{OB=OB==id?null:id;form()};
window.bdPick=id=>{SEL.has(id)?SEL.delete(id):SEL.add(id);form()};
window.bdFam=()=>{const A=db.students.filter(s=>s.active),F=new Set(A.filter(s=>SEL.has(s.id)).map(fam));A.forEach(s=>F.has(fam(s))&&SEL.add(s.id));form()};
window.bdT=v=>{TM=v};
window.bdSave=()=>{TM=document.getElementById('bdt').value;if(!SEL.size||!TM)return alert('بچہ اور وقت چنیں');if(OLD)op(OLD);
 db.students.filter(s=>s.active&&SEL.has(s.id)).forEach(c=>{const e={sid:c.id,n:c.name,time:TM};op(hk(e),e)});window.BADD=0;draw();sync()};
window.bdDel=k=>{if(!confirm('یہ ٹیوشن مٹائیں؟'))return;op(k);draw();sync()};
const home=V.home;
V.home=()=>(UT=0,setTimeout(draw),home()).replace('<div class="bd"></div>',()=>css+'<div class="bd" onclick="bdOpen()">'+card()+'</div>');
setInterval(()=>draw(1),5000);setInterval(sync,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden){draw();sync()}});sync();loadMah();
try{if(st.length&&st[st.length-1][0]==='home')render();draw()}catch(e){}
}
/* पहली बार से ही बोर्ड की तय जगह, ताकि बटन बड़े होकर छोटे न हों */
__SRC['src-mgmt']=__SRC['src-mgmt'].replace('<script','<style>.bd{box-sizing:border-box;height:196px;flex:none;margin:6px 8px 0;border:1.5px solid #c9a24b;border-radius:13px;background:#fff}</style><script').replace('<div class="th-g">','<div class="bd"></div><div class="th-g">');
__SRC['src-mgmt']+='\n<script>('+board+')()<\/script>';
})();
