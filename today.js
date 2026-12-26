/* Al Noor: Home par "آج کی پڑھائی" board */
(function(){
function board(){
const K='alnoor_board',HT=90;
const START=['ا ب ت ث','ج ح خ','د ذ ر ز','س ش ص ض','ط ظ ع غ','ف ق ک ل','م ن و ہ','ء ی','تختی ۲: صفحہ ۸','تختی ۲: صفحہ ۹','تختی ۲: صفحہ ۱۰','تختی ۲: دہرائی'];
const RULES=['حرکات: زبر، زیر، پیش','حروفِ مدہ','حروفِ لین','مشقِ حرکات','تنوین','تنوین و نون ساکن','اظہار','اخفاء','جزم / سکون','قلقلہ','تشدید','را کے قاعدے','لام تعریف و لفظ اللہ','وقف','تشدید مع التشدید و مد','مشقِ مدات و مقطعات','میم ساکن','اقلاب','ادغام یرملون','رسم الخط','علاماتِ وقف','اجرائے قواعد','کلماتِ اسلام'];
const G={a:['ابتدائی (تختی ۱-۲)',START],b:['درمیانی (تختی ۳+)',RULES],c:['تجوید (قرآن)',RULES]};
const rd=(k)=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return{}}};
let B=rd(K);B.p=B.p||{};B.ht=B.ht||[];B.q=B.q||[];
const put=()=>{try{localStorage.setItem(K,JSON.stringify(B))}catch(e){}};
const num=s=>+String(s).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776).replace(/[०-९]/g,c=>c.charCodeAt(0)-2406).match(/\d+/)?.[0]||0;
function level(sid,R){
 const r=R[sid]||{},l=Object.values(r.log||{}).filter(x=>x&&!x.del&&x.b).sort((a,b)=>String(b.d).localeCompare(String(a.d)));
 const p=l.find(x=>x.t==='p')||l[0];
 if(p){if(/قرآن|عم|पारा|क़ुरआन|कुरान|quran|amma/i.test(p.b))return'c';
  if(/قاعد|क़ायदा|कायदा|qaida/i.test(p.b)){const n=num(p.x)||num(p.b);if(n)return n<3?'a':'b'}}
 const d=(r.mah||{}).d||{},ids=Object.keys(d).filter(k=>d[k]&&d[k]!=='0');
 if(ids.some(k=>/^q[23]-/.test(k)))return'c';
 const q=ids.filter(k=>k.startsWith('q1-')).map(k=>+k.slice(3));
 if(q.length)return Math.max(...q)<2?'a':'b';
 return null}
const mins=t=>{const[h,m]=String(t||'0:0').split(':');return h*60+ +m};
const clock=t=>{const m=mins(t);return((Math.floor(m/60)+11)%12+1)+':'+String(m%60).padStart(2,'0')};
function slots(){
 const n=new Date(),now=n.getHours()*60+n.getMinutes(),out=[];
 for(let o=0;o<8;o++){const d=new Date(n);d.setDate(d.getDate()+o);const day=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()];
  db.batches.filter(b=>b.active!==false&&(!b.days||b.days.includes(day))).sort((a,b)=>mins(a.time)-mins(b.time))
  .forEach(b=>out.push({b,o,live:!o&&now>=mins(b.time)&&now<mins(b.time)+60,end:!o&&now>=mins(b.time)+60}));
  if(out.some(x=>!x.end))break}
 return out}
const now=()=>{const n=new Date();return n.getHours()*60+n.getMinutes()};
function pick(){const S=slots(),cur=S.find(x=>!x.end);return{S,cur,sel:S.find(x=>x.b.id+':'+x.o===window.BSEL)||cur}}
const tuitions=()=>{const T=B.ht.map(x=>({...x,tm:mins(x.time)+HT<=now(),live:now()>=mins(x.time)&&now()<mins(x.time)+HT})).filter(x=>db.students.some(s=>s.active&&s.id===x.sid)).sort((a,b)=>a.tm-b.tm||mins(a.time)-mins(b.time));return T};
function groups(x){const R=rd('alnoor_rec'),t0=today(),c={a:0,b:0,c:0};let no=0;
 const st=db.students.filter(s=>s.active&&(s.bid==x.b.id||s.b2==x.b.id));
 st.forEach(s=>{const l=level(String(s.id),R);l?c[l]++:no++});
 const list=Object.keys(G).filter(g=>c[g]).map(g=>{const key=x.b.id+g,p=B.p[key]||(B.p[key]={i:0}),L=G[g][1];
  if(p.t&&p.t<t0){p.i=(p.i+1)%L.length;delete p.t;put()}
  return{g,key,p,n:c[g],len:L.length,text:L[p.i%L.length]}});
 return{list,no,total:st.length}}
/* ایک بچے کا سٹڈی پلان اور آج کا سبق */
function plan(sid,R){const p=Object.values((R[sid]||{}).log||{}).filter(x=>x&&!x.del&&x.t==='p').sort((a,b)=>String(b.d).localeCompare(String(a.d)))[0];return p?[p.b,p.x].filter(Boolean).join(' — '):'سٹڈی پلان نہیں'}
function mine(sid){const g=level(String(sid),rd('alnoor_rec'));if(!g)return null;const key='h'+sid+g,p=B.p[key]||(B.p[key]={i:0}),L=G[g][1];
 if(p.t&&p.t<today()){p.i=(p.i+1)%L.length;delete p.t;put()}
 return{g,key,p,len:L.length,text:L[p.i%L.length]}}
const tRow=x=>{const m=x.sid&&mine(x.sid);let h=`<div class="bd-t"><span>${E(x.n)}</span><span>${x.tm?'کل ':''}${clock(x.time)}${x.live?' 🟢 ابھی':''}</span><button onclick="bdEdit('${hk(x)}')">✎</button><button onclick="bdDel('${hk(x)}')">✕</button></div>`;
 if(x.sid)h+=`<div class="bd-r"><button class="${m&&m.p.t?'on':''}" ${m?'':'disabled'} onclick="bdTick('${m?m.key:''}')">✓</button><div><small>${E(plan(x.sid,rd('alnoor_rec')))}</small><br>${m?m.text:'—'}</div>${m?`<button onclick="bdMove('${m.key}',-1,${m.len})">›</button><button onclick="bdMove('${m.key}',1,${m.len})">‹</button>`:''}</div>`;
 return h};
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
/* بورڈ: صرف اسی وقت کا کام */
function card(){
 const{cur}=pick(),h=tuitions()[0];
 let o='';
 if(cur){const g=groups(cur),N={a:'ابتدائی',b:'درمیانی',c:'تجوید'};
  o+=`<div class="bd-h"><b>${E(cur.b.name)} · ${clock(cur.b.time)} ${cur.live?'🟢 ابھی':cur.o?(cur.o===1?'(کل)':'(آئندہ)'):'(آج)'}</b><span>کل بچے ${g.total}${g.no?` · بغیر پلان ${g.no}`:''}</span></div>`;
  for(const k in N){const x=g.list.find(y=>y.g===k);
   o+=`<div class="bd-g"><small>${N[k]} <b>${x?x.n:0}</b></small><span>${x?x.text:'—'}</span><button class="${x&&x.p.t?'on':''}" ${!x||cur.o?'disabled':''} onclick="event.stopPropagation();bdTick('${x?x.key:''}')">✓</button></div>`}
 }else o+='<div class="bd-h"><b>کوئی فعال بیچ نہیں</b></div>';
 if(h)o+=`<div class="bd-g bd-ht"><span>🏠 ${tuitions().filter(x=>x.time===h.time).map(x=>E(x.n)).join('، ')}</span><b>${h.tm?'کل ':''}${clock(h.time)}${h.live?' 🟢':''}</b></div>`;
 return o}
/* اندر: پوری تفصیل */
function full(){
 const{S,cur,sel}=pick();let h='<div class="bd-h bd-top"><b>آج کی پڑھائی</b><button onclick="bdClose()">✕</button></div>';
 if(sel){const prev=S.filter(x=>x.end).pop();
  h+=`<div class="bd-c">${S.filter(x=>x===prev||x===sel||(cur&&x.o===cur.o&&!x.end)).map(x=>`<button class="${x===sel?'on':''}" onclick="bdSel('${x.b.id}:${x.o}')">${clock(x.b.time)}</button>`).join('')}</div>`;
  const g=groups(sel);
  h+=`<div class="bd-h"><b>${E(sel.b.name)}</b><span>${g.total} بچے${g.no?` · ${g.no} بغیر پلان`:''}</span></div>`;
  g.list.forEach(x=>{h+=`<div class="bd-r"><button class="${x.p.t?'on':''}" ${sel.o?'disabled':''} onclick="bdTick('${x.key}')">✓</button><div><small>${G[x.g][0]} · ${x.n}</small><br>${x.text}</div><button onclick="bdMove('${x.key}',-1,${x.len})">›</button><button onclick="bdMove('${x.key}',1,${x.len})">‹</button></div>`;const R=rd('alnoor_rec');db.students.filter(s=>s.active&&(s.bid==sel.b.id||s.b2==sel.b.id)&&level(String(s.id),R)===x.g).forEach(s=>h+=`<div class="bd-t"><span>${E(s.name)}</span><small>${E(plan(s.id,R))}</small></div>`)})
 }
 h+='<small>'+MSG+'</small><div class="bd-h bd-top"><b>ہوم ٹیوشن</b><button onclick="bdAdd()">＋</button></div>'+tuitions().map(tRow).join('');
 return h}
const css='<style>.bd-o select,.bd-o input{width:100%;box-sizing:border-box;font:inherit;padding:8px;border:1px solid #c9a24b;border-radius:9px;background:#fff;color:#14522d}body .th .th-g{grid-template-rows:repeat(3,minmax(0,1fr))}body .th .th-t{gap:2px!important;padding:2px!important}body .th[dir] .th-t i{width:30px!important;height:30px!important}body .th[dir] .th-t .th-l{font-size:12.5px!important;line-height:1.3!important}.bd{flex:none;margin:6px 8px 0;padding:2px 8px;background:#fff;color:#14522d;border:1.5px solid #c9a24b;border-radius:13px;direction:rtl;font:12px/1.7 "Noto Nastaliq Urdu",serif;cursor:pointer}.bd .bd-h{line-height:2.2}.bd-s{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}.bd-g{display:flex;align-items:center;gap:8px;height:29px;border-top:1px solid #eee3c0;white-space:nowrap}.bd-g small{width:74px;flex:none;color:#8a6d1d}.bd-g span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}.bd-g button{flex:none;width:34px;height:24px;border:1.5px solid #c9a24b;border-radius:8px;background:#f6efd8;color:#14522d}.bd-g button.on{background:#17603a;color:#fff}.bd-g button:disabled{opacity:.4}.bd-ht{justify-content:space-between}.bd em{background:none;color:#8a6d1d;font-size:20px}.bd-o{position:fixed;inset:0;z-index:50;overflow:auto;padding:12px;background:#faf6e8;color:#14522d;direction:rtl;font:15px/2.1 "Noto Nastaliq Urdu",serif}.bd-o button{border:1px solid #c9a24b;border-radius:9px;background:#f6efd8;color:#14522d;min-width:36px;height:36px;line-height:1}.bd-o button.on{background:#17603a;color:#fff}.bd-c{display:flex;gap:6px}.bd-h,.bd-t,.bd-r{display:flex;align-items:center;justify-content:space-between;gap:8px}.bd-r,.bd-t{border-bottom:1px solid #eee3c0;padding:6px 0}.bd-r div{flex:1}.bd-o small{color:#8a6d1d}.bd-top{margin:8px 0}</style>';
const draw=()=>{const e=document.querySelector('.bd'),o=document.querySelector('.bd-o');if(e)e.innerHTML=card();if(o&&!window.BADD)o.innerHTML=css+full()};
window.bdOpen=()=>{window.BSEL='';const o=document.createElement('div');o.className='bd-o';document.body.appendChild(o);draw();sync()};
window.bdBack=()=>{window.BADD=0;draw()};
window.bdClose=()=>{window.BADD=0;document.querySelector('.bd-o').remove();window.BSEL='';draw()};
window.bdSel=v=>{window.BSEL=v;draw()};
window.bdTick=k=>{const p=B.p[k];if(!p)return;p.t?delete p.t:p.t=today();opP(k)};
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
V.home=()=>home().replace('<div class="th-g">',()=>css+'<div class="bd" onclick="bdOpen()">'+card()+'</div><div class="th-g">');
setInterval(()=>{draw();sync()},60000);sync();
try{if(st.length&&st[st.length-1][0]==='home')render()}catch(e){}
}
__SRC['src-mgmt']+='\n<script>('+board+')()<\/script>';
})();
