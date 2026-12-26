/* Al Noor: Home par "آج کی پڑھائی" board */
(function(){
function board(){
const K='alnoor_board',HT=90;
const START=['ا ب ت ث','ج ح خ','د ذ ر ز','س ش ص ض','ط ظ ع غ','ف ق ک ل','م ن و ہ','ء ی','تختی ۲: صفحہ ۸','تختی ۲: صفحہ ۹','تختی ۲: صفحہ ۱۰','تختی ۲: دہرائی'];
const RULES=['حرکات: زبر، زیر، پیش','حروفِ مدہ','حروفِ لین','مشقِ حرکات','تنوین','تنوین و نون ساکن','اظہار','اخفاء','جزم / سکون','قلقلہ','تشدید','را کے قاعدے','لام تعریف و لفظ اللہ','وقف','تشدید مع التشدید و مد','مشقِ مدات و مقطعات','میم ساکن','اقلاب','ادغام یرملون','رسم الخط','علاماتِ وقف','اجرائے قواعد','کلماتِ اسلام'];
const G={a:['ابتدائی (تختی ۱-۲)',START],b:['درمیانی (تختی ۳+)',RULES],c:['تجوید (قرآن)',RULES]};
const rd=(k)=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return{}}};
let B=rd(K);B.p=B.p||{};B.ht=B.ht||[];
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
const tuitions=()=>{const T=B.ht.map((x,k)=>({...x,k,tm:mins(x.time)+HT<=now()})).sort((a,b)=>a.tm-b.tm||mins(a.time)-mins(b.time));return T};
function groups(x){const R=rd('alnoor_rec'),t0=today(),c={a:0,b:0,c:0};let no=0;
 const st=db.students.filter(s=>s.active&&(s.bid==x.b.id||s.b2==x.b.id));
 st.forEach(s=>{const l=level(String(s.id),R);l?c[l]++:no++});
 const list=Object.keys(G).filter(g=>c[g]).map(g=>{const key=x.b.id+g,p=B.p[key]||(B.p[key]={i:0}),L=G[g][1];
  if(p.t&&p.t<t0){p.i=(p.i+1)%L.length;delete p.t;put()}
  return{g,key,p,n:c[g],len:L.length,text:L[p.i%L.length]}});
 return{list,no,total:st.length}}
/* بورڈ: صرف اسی وقت کا کام */
function card(){
 const{cur}=pick(),h=tuitions()[0];
 let o='';
 if(cur){const g=groups(cur),N={a:'ابتدائی',b:'درمیانی',c:'تجوید'};
  o+=`<div class="bd-h"><b>${E(cur.b.name)} · ${clock(cur.b.time)} ${cur.live?'🟢 ابھی':cur.o?(cur.o===1?'(کل)':'(آئندہ)'):'(آج)'}</b><span>کل بچے ${g.total}${g.no?` · بغیر پلان ${g.no}`:''}</span></div>`;
  for(const k in N){const x=g.list.find(y=>y.g===k);
   o+=`<div class="bd-g"><small>${N[k]} <b>${x?x.n:0}</b></small><span>${x?x.text:'—'}</span><button class="${x&&x.p.t?'on':''}" ${!x||cur.o?'disabled':''} onclick="event.stopPropagation();bdTick('${x?x.key:''}')">✓</button></div>`}
 }else o+='<div class="bd-h"><b>کوئی فعال بیچ نہیں</b></div>';
 if(h)o+=`<div class="bd-g bd-ht"><span>🏠 ${E(h.n)}</span><b>${h.tm?'کل ':''}${clock(h.time)}</b></div>`;
 return o}
/* اندر: پوری تفصیل */
function full(){
 const{S,cur,sel}=pick();let h='<div class="bd-h bd-top"><b>آج کی پڑھائی</b><button onclick="bdClose()">✕</button></div>';
 if(sel){const prev=S.filter(x=>x.end).pop();
  h+=`<div class="bd-c">${S.filter(x=>x===prev||x===sel||(cur&&x.o===cur.o&&!x.end)).map(x=>`<button class="${x===sel?'on':''}" onclick="bdSel('${x.b.id}:${x.o}')">${clock(x.b.time)}</button>`).join('')}</div>`;
  const g=groups(sel);
  h+=`<div class="bd-h"><b>${E(sel.b.name)}</b><span>${g.total} بچے${g.no?` · ${g.no} بغیر پلان`:''}</span></div>`;
  g.list.forEach(x=>{h+=`<div class="bd-r"><button class="${x.p.t?'on':''}" ${sel.o?'disabled':''} onclick="bdTick('${x.key}')">✓</button><div><small>${G[x.g][0]} · ${x.n}</small><br>${x.text}</div><button onclick="bdMove('${x.key}',-1,${x.len})">›</button><button onclick="bdMove('${x.key}',1,${x.len})">‹</button></div>`})
 }
 h+='<div class="bd-h bd-top"><b>ہوم ٹیوشن</b><button onclick="bdAdd()">＋</button></div>'+tuitions().slice(0,3).map(x=>`<div class="bd-t"><span>${E(x.n)}</span><span>${x.tm?'کل ':''}${clock(x.time)}</span><button onclick="bdDel(${x.k})">✕</button></div>`).join('');
 return h}
const css='<style>body .th .th-g{grid-template-rows:repeat(3,minmax(0,1fr))}body .th .th-t{gap:2px!important;padding:2px!important}body .th[dir] .th-t i{width:30px!important;height:30px!important}body .th[dir] .th-t .th-l{font-size:12.5px!important;line-height:1.3!important}.bd{flex:none;margin:6px 8px 0;padding:2px 8px;background:#fff;color:#14522d;border:1.5px solid #c9a24b;border-radius:13px;direction:rtl;font:12px/1.7 "Noto Nastaliq Urdu",serif;cursor:pointer}.bd .bd-h{line-height:2.2}.bd-s{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}.bd-g{display:flex;align-items:center;gap:8px;height:29px;border-top:1px solid #eee3c0;white-space:nowrap}.bd-g small{width:74px;flex:none;color:#8a6d1d}.bd-g span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}.bd-g button{flex:none;width:34px;height:24px;border:1.5px solid #c9a24b;border-radius:8px;background:#f6efd8;color:#14522d}.bd-g button.on{background:#17603a;color:#fff}.bd-g button:disabled{opacity:.4}.bd-ht{justify-content:space-between}.bd em{background:none;color:#8a6d1d;font-size:20px}.bd-o{position:fixed;inset:0;z-index:50;overflow:auto;padding:12px;background:#faf6e8;color:#14522d;direction:rtl;font:15px/2.1 "Noto Nastaliq Urdu",serif}.bd-o button{border:1px solid #c9a24b;border-radius:9px;background:#f6efd8;color:#14522d;min-width:36px;height:36px;line-height:1}.bd-o button.on{background:#17603a;color:#fff}.bd-c{display:flex;gap:6px}.bd-h,.bd-t,.bd-r{display:flex;align-items:center;justify-content:space-between;gap:8px}.bd-r,.bd-t{border-bottom:1px solid #eee3c0;padding:6px 0}.bd-r div{flex:1}.bd-o small{color:#8a6d1d}.bd-top{margin:8px 0}</style>';
const draw=()=>{const e=document.querySelector('.bd'),o=document.querySelector('.bd-o');if(e)e.innerHTML=card();if(o)o.innerHTML=css+full()};
window.bdOpen=()=>{window.BSEL='';const o=document.createElement('div');o.className='bd-o';document.body.appendChild(o);draw()};
window.bdClose=()=>{document.querySelector('.bd-o').remove();window.BSEL='';draw()};
window.bdSel=v=>{window.BSEL=v;draw()};
window.bdTick=k=>{const p=B.p[k];p.t?delete p.t:p.t=today();put();draw()};
window.bdMove=(k,d,n)=>{const p=B.p[k];p.i=(p.i+d+n)%n;delete p.t;put();draw()};
window.bdAdd=()=>{const n=(prompt('بچے کا نام')||'').trim();if(!n)return;const t=(prompt('وقت (24 گھنٹے، مثال 17:30)')||'').trim();if(!/^([01]?\d|2[0-3]):[0-5]\d$/.test(t))return alert('وقت ایسے لکھیں: 17:30');B.ht.push({n,time:t});put();draw()};
window.bdDel=k=>{if(!confirm('یہ ٹیوشن مٹائیں؟'))return;B.ht.splice(k,1);put();draw()};
const home=V.home;
V.home=()=>home().replace('<div class="th-g">',()=>css+'<div class="bd" onclick="bdOpen()">'+card()+'</div><div class="th-g">');
setInterval(draw,60000);
try{if(st.length&&st[st.length-1][0]==='home')render()}catch(e){}
}
__SRC['src-mgmt']+='\n<script>('+board+')()<\/script>';
})();
