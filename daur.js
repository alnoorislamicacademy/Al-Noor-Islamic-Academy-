/* हिफ़्ज़ दौर ट्रैकर: 30 पारे, निशाना, रोज़ का टिक, याद-दिहानी। डेटा: localStorage alnoor_daur */
(function(){'use strict';
const K='alnoor_daur';let box=null,sel='',edit=false,cs='',timer;
const li=()=>{const i=['ur','hi','ro','en'].indexOf(String(localStorage.getItem('alnoor_lang')).replace(/"/g,''));return i<0?0:i};
const T=(...a)=>a[li()];
const iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10),today=()=>iso(new Date());
const num=d=>Date.parse(d)/864e5,dmy=d=>d.split('-').reverse().join('-');
const load=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return{}}};
const save=D=>{try{localStorage.setItem(K,JSON.stringify(D))}catch(e){alert(T('محفوظ نہیں ہوا','सेव नहीं हुआ','Save nahi hua','Not saved'))}};
/* Cloud (Firebase): private/daur — हर तारीख़ का नया वाला जीतता है */
function merge(a,b){const o={log:{},lu:{}},A=a.lu||{},B=b.lu||{};
  for(const d of new Set([...Object.keys(a.log||{}),...Object.keys(b.log||{})])){
    const x=d in(a.log||{})&&(!(d in(b.log||{}))||(A[d]||0)>=(B[d]||0))?a:b;o.log[d]=x.log[d];o.lu[d]=(x.lu||{})[d]||0}
  const p=(a.pu||0)>=(b.pu||0)&&a.plan?a:b,t=(a.tu||0)>=(b.tu||0)&&a.times?a:b;
  return{...o,plan:p.plan||a.plan,pu:p.pu||0,times:t.times||a.times||[],tu:t.tu||0}}
async function sync(){try{if(!navigator.onLine)throw 0;const h=await fsHead(),r=await fetch(FS+'private/daur',{headers:h,cache:'no-store'});
    if(!r.ok&&r.status!==404)throw 0;const far=r.ok?JSON.parse((await r.json()).fields.j.stringValue):{},L=load(),m=merge(L,far),was=JSON.stringify(merge(L,{}));
    save({...m,seen:L.seen});if(JSON.stringify(m)!==JSON.stringify(far))await fsPut(h,'private/daur','',m);
    cs='ok';if(box&&JSON.stringify(m)!==was&&!box.contains(document.activeElement&&document.activeElement.closest('input')))draw()}catch(e){cs='no'}
  const el=box&&box.querySelector('.cl');if(el)el.textContent=cloud()}
const later=()=>{clearTimeout(timer);timer=setTimeout(sync,1200)};
const cloud=()=>cs==='ok'?T('☁️ کلاؤڈ میں محفوظ','☁️ Cloud में सेव है','☁️ Cloud mein save hai','☁️ Saved to cloud'):cs==='no'?T('⚠️ کلاؤڈ سنک باقی ہے','⚠️ Cloud सिंक बाक़ी है','⚠️ Cloud sync baaki hai','⚠️ Cloud sync pending'):'☁️ …';
/* from से गिनकर c पारे */
const range=(from,c)=>{if(c<1)return'—';const a=from%30+1,b=(from+c-1)%30+1;return c===1?T('پارہ','पारा','Para','Para')+' '+a:T('پارہ','पारा','Para','Para')+' '+a+' – '+b+(c>30?' ('+c+' '+T('پارے','पारे','paare','paras')+')':'')};
function calc(D){const p=D.plan,log=D.log||{},t=today(),days=num(p.e)-num(p.s)+1,total=p.daur?p.daur*30:p.n*days;
  const keys=Object.keys(log).filter(d=>d>=p.s&&log[d]>0).sort(),sum=f=>keys.filter(f).reduce((a,d)=>a+log[d],0);
  const done=sum(()=>true),before=sum(d=>d<t),now=log[t]||0,left=Math.max(0,total-done);
  const rest=Math.max(0,num(p.e)-num(t<p.s?p.s:t)+1),need=rest?Math.ceil(Math.max(0,total-before)/rest):left;
  return{p,log,keys,t,days,total,done,before,now,left,rest,need}}
function set(d,c){const D=load();D.log=D.log||{};c=Math.max(0,Math.min(300,c|0));D.log[d]=c;(D.lu=D.lu||{})[d]=Date.now();save(D);draw();later()}
function history(c){let pos=0,h='',daur=[],st='';
  c.keys.forEach(d=>{const n=c.log[d];for(let i=0;i<n;i++,pos++){if(pos%30===0)st=d;if(pos%30===29)daur.push([st,d])}
    h='<div class="r"><span>'+dmy(d)+'</span><b>'+range(pos-n,n)+'</b></div>'+h});
  return'<h3>'+T('مکمل دَور: ','मुकम्मल दौर: ','Mukammal daur: ','Completed rounds: ')+''+daur.length+'</h3>'+daur.map((x,i)=>'<div class="r"><b>'+T('دَور','दौर','Daur','Round')+' '+(i+1)+' ✅</b><span>'+dmy(x[0])+' – '+dmy(x[1])+'</span></div>').reverse().join('')+
   (pos%30?'<div class="r"><b>'+T('دَور','दौर','Daur','Round')+' '+(daur.length+1)+' ⏳</b><span>'+pos%30+' / 30, '+T('شروع','शुरू','shuru','started')+' '+dmy(st)+'</span></div>':'')+'<h3>'+T('تاریخ وار','तारीख़ वार','Tareekh waar','By date')+'</h3>'+(h||'<p>'+T('ابھی کچھ درج نہیں۔','अभी कुछ दर्ज नहीं।','Abhi kuch darj nahi.','Nothing recorded yet.')+'</p>')}
function form(D){const p=D.plan||{s:today(),e:iso(new Date(Date.now()+44*864e5)),n:10,daur:''};
  return'<div class="c"><label>'+T('شروع کی تاریخ','शुरू की तारीख़','Shuru ki tareekh','Start date')+'<input type="date" id="ds" value="'+p.s+'"></label><label>'+T('آخری تاریخ','आख़िरी तारीख़','Aakhri tareekh','End date')+'<input type="date" id="de" value="'+p.e+'"></label>'+
  '<label>'+T('روز کتنے پارے','रोज़ कितने पारे','Roz kitne paare','Paras per day')+'<input type="number" id="dn" min="1" value="'+p.n+'"></label><label>'+T('کتنے دَور (خالی چھوڑیں تو روز × دن)','कितने दौर (ख़ाली छोड़ें तो रोज़ × दिन)','Kitne daur (khali chhodein to roz × din)','Rounds (blank = daily × days)')+'<input type="number" id="dd" min="1" value="'+(p.daur||'')+'"></label>'+
  '<button class="m" data-a="plan">'+T('ہدف محفوظ کریں','निशाना सेव करें','Nishana save karein','Save target')+'</button></div>'}
function main(D){if(!D.plan||edit)return form(D);const c=calc(D),d=sel||c.t,got=c.log[d]||0,pc=Math.min(100,Math.floor(c.done/c.total*100));
  const from=c.keys.filter(x=>x<d).reduce((a,x)=>a+c.log[x],0),n=c.p.n,cells=Math.max(n,got);
  let h='<div class="c"><b>'+T('ہدف','निशाना','Nishana','Target')+': '+c.total+' '+T('پارے','पारे','paare','paras')+' ('+ +(c.total/30).toFixed(1)+' '+T('دَور','दौर','daur','rounds')+')</b><div class="bar"><i style="width:'+pc+'%"></i></div>'+T('پورا','पूरा','Poora','Done')+' '+c.done+' ('+pc+'%), '+T('باقی','बाक़ी','Baaqi','Left')+' '+c.left+
   '<br>'+dmy(c.p.s)+' – '+dmy(c.p.e)+', '+T('بچے دن','बचे दिन','bache din','days left')+' '+c.rest+(c.left?'<br>'+T('وقت پر پورا کرنے کو روزانہ','वक़्त पर पूरा करने को रोज़','Waqt par poora karne ko roz','Daily needed to finish on time')+': <b>'+c.need+' '+T('پارے','पारे','paare','paras')+'</b>':'<br><b>'+T('ماشاء اللہ، ہدف پورا','माशा अल्लाह, निशाना पूरा','Masha Allah, nishana poora','Masha Allah, target complete')+'</b>')+'</div>';
  h+='<div class="c"><label>'+T('تاریخ','तारीख़','Tareekh','Date')+'<input type="date" id="dt" max="'+c.t+'" min="'+c.p.s+'" value="'+d+'"></label><b class="big">'+range(from,n)+'</b><div class="g">'+
   Array.from({length:cells},(_,i)=>'<button data-a="tick" data-v="'+(i+1)+'" class="'+(i<got?'on':'')+'">'+(i<got?'✓ ':'')+((from+i)%30+1)+'</button>').join('')+
   '</div><label>'+T('کتنے پارے پڑھے','कितने पारे पढ़े','Kitne paare padhe','Paras read')+'<input type="number" id="dc" min="0" value="'+got+'"></label><button class="m" data-a="all">✓ '+n+' '+T('پارے پڑھ لیے','पारे पढ़ लिए','paare padh liye','paras read')+'</button>'+
   '<p>'+T('اگلے دن: ','अगले दिन: ','Agle din: ','Next day: ')+'<b>'+range(from+got,n)+'</b></p></div>';
  const times=D.times||[];
  h+='<div class="c"><b>'+T('⏰ بورڈ پر یاد دہانی','⏰ बोर्ड पर याद-दिहानी','⏰ Board par yaad-dihani','⏰ Board reminders')+'</b>'+times.map(x=>'<div class="r"><span>'+x+'</span><button data-a="rm" data-v="'+x+'">'+T('ہٹائیں','हटाएँ','Hatayein','Remove')+'</button></div>').join('')+
   '<label>'+T('نیا وقت','नया वक़्त','Naya waqt','New time')+'<input type="time" id="tm"></label><button data-a="add">'+T('وقت جوڑیں','वक़्त जोड़ें','Waqt jodein','Add time')+'</button><small>'+T('یاد دہانی ایپ کھلی ہونے پر ہوم کے بورڈ پر آئے گی۔','याद-दिहानी ऐप खुला होने पर होम के बोर्ड पर आएगी।','Yaad-dihani app khula hone par Home board par aayegi.','Reminders show on the Home board while the app is open.')+'</small></div>';
  return h+'<div class="c">'+history(c)+'<button data-a="edit">'+T('ہدف بدلیں','निशाना बदलें','Nishana badlein','Change target')+'</button></div>'}
function draw(){if(!box)return;const y=box.scrollTop;box.dir=li()?'ltr':'rtl';box.innerHTML='<style>#daur{position:fixed;inset:0;z-index:10000;overflow:auto;background:#f9f6ea;color:#14532d;padding:8px 12px 40px;line-height:1.7}#daur .c{background:#fff;border:1px solid #d6c992;border-radius:12px;padding:12px;margin:10px 0}#daur button,#daur input{font:inherit;min-height:44px;border:1px solid #c9a24b;border-radius:9px;background:#fff;color:#14532d;padding:4px 10px;box-sizing:border-box}#daur input,#daur .m{width:100%;margin:4px 0}#daur .m,#daur .on{background:#14532d;color:#fff}#daur .g{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:8px 0}#daur .bar{height:12px;background:#eee3c0;border-radius:6px}#daur .bar i{display:block;height:100%;background:#14532d;border-radius:6px}#daur .r{display:flex;justify-content:space-between;gap:8px;border-bottom:1px solid #eee3c0;padding:4px 0}#daur .big{font-size:22px}#daur small{display:block}</style>'+
  '<button data-a="x">'+T('واپس','← वापस','← Wapas','← Back')+'</button><h2>'+window.Daur.label()+'</h2><small class="cl">'+cloud()+'</small>'+main(load());box.scrollTop=y}
function click(e){const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v,D=load(),d=sel||today(),q=i=>box.querySelector(i).value;
  if(a==='x')return window.history.back();
  if(a==='tick')return set(d,(D.log||{})[d]===+v?v-1:+v);
  if(a==='all')return set(d,D.plan.n);
  if(a==='plan'){const p={s:q('#ds'),e:q('#de'),n:parseInt(q('#dn'),10),daur:parseInt(q('#dd'),10)||0};if(!p.s||!p.e||p.e<p.s||!(p.n>0))return alert(T('تاریخیں اور روز کے پارے درست بھریں','तारीख़ें और रोज़ के पारे सही भरें','Tareekhein aur roz ke paare sahi bharein','Check the dates and daily paras'));D.plan=p;edit=false;sel=''}
  if(a==='edit')edit=true;
  if(a==='add'){const x=q('#tm');if(!x)return;D.times=[...new Set([...(D.times||[]),x])].sort()}
  if(a==='rm')D.times=D.times.filter(x=>x!==v);
  if(a==='plan')D.pu=Date.now();if(a==='add'||a==='rm')D.tu=Date.now();
  save(D);draw();later()}
addEventListener('popstate',e=>{if(box){e.stopImmediatePropagation();box.remove();box=null}},true);
function open(){if(box)return;sel='';edit=false;box=document.createElement('div');box.id='daur';box.onclick=click;
  box.onchange=e=>{const i=e.target.id;if(i==='dt'){sel=e.target.value;draw()}if(i==='dc')set(sel||today(),+e.target.value)};
  document.body.appendChild(box);window.history.pushState({daur:1},'');draw();sync()}
/* होम बोर्ड (today.js हर बार बनाने के बाद बुलाता है) */
function board(el){const D=load();if(!D.plan||!D.times)return;const c=calc(D),h=new Date().toTimeString().slice(0,5),due=D.times.filter(x=>x<=h).pop();
  if(!due||c.t<c.p.s||c.t>c.p.e||!c.left||c.now>=c.p.n||D.seen===c.t+due)return;
  const doc=el.ownerDocument,abs=el.querySelector('.bd-done'),n=abs&&(abs.textContent.match(/غیر حاضر: (\d+)/)||[])[1];
  const w=doc.createElement('div');w.style.cssText='display:flex;gap:6px;height:100%;background:#fff';w.dir=li()?'ltr':'rtl';
  const B='font:inherit;border:1px solid #c9a24b;border-radius:9px;padding:6px 12px;margin:3px;';
  w.innerHTML=(abs?'<button data-b="ab" style="'+B+'width:26%;font-size:13px">'+T('غیر حاضر','ग़ैर-हाज़िर','Ghair-hazir','Absent')+'<br>'+(n||'')+' · SMS</button>':'')+
   '<div style="flex:1;text-align:center;align-self:center;color:#14532d"><b style="font-size:20px">'+T('📖 حفظ پڑھنے کا وقت','📖 हिफ़्ज़ पढ़ने का वक़्त','📖 Hifz padhne ka waqt','📖 Time to read Hifz')+'</b><br><b>'+range(c.before,c.p.n)+'</b> ('+T('پڑھے','पढ़े','padhe','read')+' '+c.now+')<br>'+
   '<button data-b="done" style="'+B+'background:#14532d;color:#fff">'+T('✓ پڑھ لیا','✓ पढ़ लिया','✓ Padh liya','✓ Done')+'</button><button data-b="go" style="'+B+'">'+T('کھولیں','खोलें','Kholein','Open')+'</button><button data-b="no" style="'+B+'">'+T('بعد میں','बाद में','Baad mein','Later')+'</button></div>';
  w.onclick=e=>{e.stopPropagation();const k=(e.target.closest('[data-b]')||{dataset:{}}).dataset.b;
    if(k==='ab')return el.ownerDocument.defaultView.abOpen();
    if(k==='done'){set(c.t,c.p.n);w.style.display='none'}
    else if(k==='no'){const X=load();X.seen=c.t+due;save(X);w.style.display='none'}
    else open()};
  el.replaceChildren(w)}
addEventListener('online',sync);document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});setInterval(sync,60000);setTimeout(sync,4000);
window.Daur={open,board,label:()=>T('📖 حفظ دَور','📖 हिफ़्ज़ दौर','📖 Hifz Daur','📖 Hifz rounds')};
})();
