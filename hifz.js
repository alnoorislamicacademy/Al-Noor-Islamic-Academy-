/* हिफ़्ज़ प्लान — 15 लाइन वाला हिफ़्ज़ क़ुरआन। सिर्फ़ पढ़ता है, कोई रिकॉर्ड नहीं बदलता। */
(function(){'use strict';
let box,yr=3,hol=10,rq=1,start='',mem={},kid=null,q='';
const L=()=>typeof LG==='string'?LG:'ur', T=(u,h,r)=>L()==='ur'?u:L()==='hi'?h:r;
const X=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const PG=i=>i===1?21:i===29?24:i===30?25:20, YRS=[1,1.5,2,3,5], role=()=>(typeof sess!=='undefined'&&sess&&sess.role)||'guest';
const kids=()=>{const db=DataSrc.get();return role()==='teacher'?db.students.filter(s=>s.active):role()==='parent'?childrenOf(db,sess.mobile):[]};
/* हर पारे का कितना हिस्सा याद है (0 से 1) */
function fr(){const f={};if(kid){const H=window.__hz,all=H?H.get((kid.nis&&kid.nis.x)||{}).all:new Set();let b=0;
  (H?H.RK30:[]).forEach((N,i)=>{let n=0;for(let j=0;j<N;j++)if(all.has(b+j))n++;f[i+1]=n/N;b+=N})}else Object.keys(mem).forEach(n=>f[n]=1);return f}
function stat(){const f=fr();let left=0,total=0,full=0;for(let i=1;i<=30;i++){const l=PG(i)*15,v=f[i]||0;total+=l;left+=l*(1-v);if(v>=1)full++}
  return{f,left:Math.round(left),full,pc:Math.floor((1-left/total)*100)}}
const perYear=()=>365-52-hol;
const calc=(n,left)=>{const d=Math.floor(n*perYear()),l=Math.ceil(left/d),a=left?Math.max(.25,Math.ceil((l/15-.1)*4)/4):0;return{d,l,a,need:a?Math.ceil(left/(a*15)):0}};
function amt(v){const N={0.25:['پاؤ صفحہ','पाव सफ़ा','Paav safha'],0.5:['آدھا صفحہ','आधा सफ़ा','Aadha safha'],0.75:['پون صفحہ','पौना सफ़ा','Pauna safha'],1:['1 صفحہ','1 सफ़ा','1 safha'],1.25:['سوا صفحہ','सवा सफ़ा','Sawa safha'],1.5:['ڈیڑھ صفحہ','डेढ़ सफ़ा','Dedh safha']};return N[v]?T(...N[v]):v+T(' صفحے',' सफ़े',' safhe')}
function dur(days){const m=Math.round(days/perYear()*12),a=Math.floor(m/12),r=m%12;return (a?a+T(' سال',' साल',' saal'):'')+(r?' '+r+T(' مہینے',' महीने',' mahine'):'')||T('1 مہینے سے کم','1 महीने से कम','1 mahine se kam')}
const month=d=>d.toLocaleDateString(L()==='ur'?'ur-PK-u-nu-latn':L()==='hi'?'hi-IN-u-nu-latn':'en-IN',{month:'long',year:'numeric'});
function when(days){const d=new Date((start||today())+'T12:00:00');d.setDate(d.getDate()+Math.ceil(days/perYear()*365));return month(d)}
/* बच्चे की अपनी रफ़्तार: टिक के इतिहास (nis.hh) से, कम से कम 30 दिन का हो तो */
function pace(){const h=((kid&&kid.nis&&kid.nis.hh)||[]).filter(e=>e[0]);if(!h.length||!window.__hz)return 0;
  const now=window.__hz.get(kid.nis.x||{}).all.size,days=(Date.now()-new Date(h[0][0]+'T12:00:00'))/864e5,g=now-h[0][1];
  if(days<30||g<=0||now>=558)return 0;return Math.ceil((558-now)/(g/days))}
const card=s=>'<div class="hzc">'+s+'</div>', h3=s=>'<h3>'+s+'</h3>', bar=p=>'<div class="hzp"><i style="width:'+p+'%"></i></div>';
function list(){const k=kids().filter(s=>!q||(s.name||'').toLowerCase().includes(q.toLowerCase()));
  return k.map(s=>{const keep=kid;kid=s;const t=stat();kid=keep;return '<button class="hzk" data-k="'+X(s.id)+'"><b>'+X(s.name)+'</b><span>'+t.full+'/30 '+T('پارے','पारे','paare')+' · '+t.pc+'%</span></button>'}).join('')||card(T('کوئی بچہ نہیں ملا','कोई बच्चा नहीं मिला','Koi bachcha nahi mila'))}
const iso=days=>{const d=new Date((start||today())+'T12:00:00');d.setDate(d.getDate()+Math.ceil(days/perYear()*365));return d.toISOString().slice(0,10)};
const ymd=v=>new Date(v+'T12:00:00');
/* तय निशाने से आगे / पीछे (पढ़ाई के दिनों में) */
function status(g,left){if(!left)return T('ماشاء اللہ، نشانہ پورا','माशा अल्लाह, निशाना पूरा','Masha Allah, nishana poora');
  const span=ymd(g.e)-ymd(g.s),part=Math.max(0,Math.min(1,(Date.now()-ymd(g.s))/(span||1))),per=g.a*15;
  const n=Math.round(((g.left-left)-g.left*part)/per);
  if(Math.abs(n)<=5)return '✅ '+T('رفتار ٹھیک ہے','रफ़्तार ठीक है','Raftaar theek hai');
  return n>0?'🟢 '+T('نشانے سے آگے: تقریباً '+n+' دن','निशाने से आगे: लगभग '+n+' दिन','Nishane se aage: lagbhag '+n+' din'):'🔴 '+T('نشانے سے پیچھے: تقریباً '+(-n)+' دن','निशाने से पीछे: लगभग '+(-n)+' दिन','Nishane se peeche: lagbhag '+(-n)+' din')}
const goalText=g=>T('روزانہ ','रोज़ ','Roz ')+amt(g.a)+' · '+month(ymd(g.e))+T(' تک',' तक',' tak');
function pick(k){kid=k;const g=k&&k.nis&&k.nis.hg;yr=g?g.y:3;hol=g?g.hol:10;start=g?g.s:''}
function page(){const r=role(),s=stat(),c=calc(yr,s.left);let h='';
  if(kid){const p=pace();h+=card('<b>'+X(kid.name)+'</b><div class="hzb">'+s.full+' / 30 '+T('پارے','पारे','paare')+'</div>'+bar(s.pc)+s.pc+'% '+T('حفظ','हिफ़्ज़','hifz')+
    (p?'<p>'+T('اب تک کی رفتار سے ختم: ','अब तक की रफ़्तार से पूरा: ','Ab tak ki raftaar se poora: ')+'<b>'+month(new Date(Date.now()+p*864e5))+'</b></p>':''))
    const g=kid.nis&&kid.nis.hg;if(g)h+=card('🎯 <b>'+T('استاد کا مقرر کردہ نشانہ','उस्ताद का तय निशाना','Ustaad ka tay nishana')+'</b><br>'+goalText(g)+'<br>'+status(g,s.left)+(r==='teacher'?'<br><button data-g="0">'+T('نشانہ ہٹائیں','निशाना हटाएँ','Nishana hatayein')+'</button>':''))}
  h+=h3(kid?T('اسٹڈی پلان کے مطابق پارے','स्टडी प्लान के मुताबिक़ पारे','Study plan ke mutabiq paare'):T('پہلے سے یاد پارے (دبا کر چنیں)','पहले से याद पारे (दबाकर चुनें)','Pehle se yaad paare (dabakar chunein)'))+'<div class="hzg">'+
    Array.from({length:30},(_,i)=>{const n=i+1,v=s.f[n]||0;return '<button data-p="'+n+'"'+(kid?' disabled':'')+' class="'+(v>=1?'on':v>0?'part':'')+'">'+n+'</button>'}).join('')+'</div>';
  if(!s.left)return h+card('<div class="hzb">'+T('ماشاء اللہ، حفظ مکمل','माशा अल्लाह, हिफ़्ज़ मुकम्मल','Masha Allah, hifz mukammal')+'</div>');
  h+=h3(T('باقی حفظ کتنے سال میں؟','बाक़ी हिफ़्ज़ कितने साल में?','Baaqi hifz kitne saal mein?'))+'<div class="hzy">'+YRS.map(n=>'<button data-y="'+n+'" class="'+(n===yr?'on':'')+'">'+n+'<small>'+T('سال','साल','saal')+'</small></button>').join('')+'</div>'+
  card(T('روزانہ نیا سبق (تقریباً)','रोज़ का नया सबक़ (लगभग)','Roz ka naya sabaq (lagbhag)')+'<div class="hzb">'+amt(c.a)+'</div>'+T('15 سطر والے حفظ قرآن کے حساب سے','15 लाइन वाले हिफ़्ज़ क़ुरआन के हिसाब से','15 line wale hifz Quran ke hisaab se')+'<p>'+c.need+T(' پڑھائی کے دن',' पढ़ाई के दिन',' padhai ke din')+' · '+dur(c.need)+'<br>'+T('ختم ہونے کا اندازہ: ','ख़त्म होने का अंदाज़ा: ','Khatm hone ka andaza: ')+'<b>'+when(c.need)+'</b></p>')+
  (r==='teacher'&&kid?'<button class="on hzs" data-g="1">🎯 '+T('یہ نشانہ مقرر کریں','यह निशाना तय करें','Yeh nishana tay karein')+'</button>':'')+
  '<div class="hzr"><span>'+T('شروع کی تاریخ','शुरू की तारीख़','Shuru ki taareekh')+'</span><input type="date" data-i="s" value="'+(start||today())+'"></div>'+
  '<div class="hzr"><span>'+T('عید وغیرہ کی سالانہ چھٹیاں','ईद वग़ैरह की सालाना छुट्टियाँ','Eid waghera ki saalana chhuttiyan')+'</span><span><button data-h="-1">−</button> <b>'+hol+'</b> <button data-h="1">+</button></span></div>'+
  h3(T('پورا نقشہ','पूरा नक़्शा','Poora naqsha'))+'<table><tr><th>'+T('مدت','मुद्दत','Muddat')+'</th><th>'+T('روزانہ','रोज़','Roz')+'</th><th>'+T('پورا ہوگا','पूरा होगा','Poora hoga')+'</th></tr>'+YRS.map(n=>{const x=calc(n,s.left);return '<tr><td>'+n+T(' سال',' साल',' saal')+'</td><td>'+amt(x.a)+'</td><td>'+dur(x.need)+'</td></tr>'}).join('')+'</table>'+
  h3(T('الٹا حساب: بچہ روز اتنا سناتا ہے','उल्टा हिसाब: बच्चा रोज़ इतना सुनाता है','Ulta hisaab: bachcha roz itna sunata hai'))+card('<select data-i="r">'+[.25,.5,.75,1,1.25,1.5,2,2.5,3].map(v=>'<option value="'+v+'"'+(v===rq?' selected':'')+'>'+amt(v)+'</option>').join('')+'</select><p>'+T('حافظ بننے کا اندازہ: ','हाफ़िज़ बनने का अंदाज़ा: ','Hafiz banne ka andaza: ')+'<b>'+when(Math.ceil(s.left/(rq*15)))+'</b></p>')+
  h3(T('حساب کیسے لگائیں؟','हिसाब कैसे लगाएँ?','Hisaab kaise lagayein?'))+card('1) '+T('پڑھائی کے دن: 365 دن − 52 اتوار − '+hol+' چھٹیاں = '+perYear()+' دن فی سال','पढ़ाई के दिन: 365 दिन − 52 इतवार − '+hol+' छुट्टियाँ = साल के '+perYear()+' दिन','Padhai ke din: 365 − 52 itwar − '+hol+' chhuttiyan = saal ke '+perYear()+' din')+'<br>2) '+T('باقی سطریں (ہر صفحے میں 15): ','बाक़ी लाइनें (हर सफ़े में 15): ','Baaqi lines (har safhe mein 15): ')+s.left+'<br>3) '+T('باقی سطریں ÷ پڑھائی کے دن = روزانہ کی سطریں','बाक़ी लाइनें ÷ पढ़ाई के दिन = रोज़ की लाइनें','Baaqi lines ÷ padhai ke din = roz ki lines')+': '+s.left+' ÷ '+c.d+' = '+c.l)+
  h3(T('سبقی اور منزل','सबक़ी और मंज़िल','Sabqi aur Manzil'))+card(T('نیا سبق تبھی پکا ہوتا ہے جب روزانہ سبقی اور منزل بھی سنائی جائے۔<br>(یہاں سبقی اور منزل کا منصوبہ بعد میں جوڑا جائے گا)','नया सबक़ तभी पक्का होता है जब रोज़ सबक़ी और मंज़िल भी सुनाई जाए।<br>(यहाँ सबक़ी और मंज़िल की प्लानिंग बाद में जोड़ी जाएगी)','Naya sabaq tabhi pakka hota hai jab roz sabqi aur manzil bhi sunai jaye.<br>(Yahan sabqi aur manzil ki planning baad mein jodi jayegi)'));
  return h}
function draw(){if(!box)return;box.dir=L()==='ur'?'rtl':'ltr';const t=box.scrollTop,finding=role()==='teacher'&&!kid;
  box.querySelector('h2').textContent=T('حفظ منصوبہ','हिफ़्ज़ प्लान','Hifz Plan');
  box.querySelector('.hzm').innerHTML=finding?'<input data-i="q" class="hzs" placeholder="'+T('بچے کا نام تلاش کریں','बच्चे का नाम खोजें','Bachche ka naam khojein')+'" value="'+X(q)+'"><div class="hzl">'+list()+'</div>':
    (role()==='parent'&&kids().length>1?'<div class="hzy">'+kids().map(s=>'<button data-k="'+X(s.id)+'" class="'+(kid&&kid.id===s.id?'on':'')+'">'+X(s.name)+'</button>').join('')+'</div>':'')+page();
  box.scrollTop=t}
const push=()=>history.pushState({hz:1},'');
function back(){if(role()==='teacher'&&kid){kid=null;draw()}else{box.remove();box=null}}
addEventListener('popstate',e=>{if(box){e.stopImmediatePropagation();back()}},true);
window.openHifz=function(sid){if(box)box.remove();q='';mem={};
  const k=kids();pick(sid?k.find(s=>String(s.id)===String(sid))||null:role()==='parent'?k[0]||null:null);
  box=document.createElement('div');box.id='hz';
  box.innerHTML='<style>#hz{position:fixed;inset:0;z-index:9999;overflow:auto;background:#f9f6ea;color:#14532d;padding:0 12px 30px}#hz header{position:sticky;top:0;background:#f9f6ea;display:flex;gap:12px;align-items:center;padding:10px 0}#hz h2{margin:0;font-size:20px}#hz h3{font-size:15px;margin:18px 0 8px}#hz button,#hz input,#hz select{font:inherit;width:auto;margin:0;background:#fff;color:#14532d;border:2px solid #c9a24a;border-radius:12px;padding:8px 12px}#hz button.on{background:#14532d;color:#fff}#hz button.part{background:#f3e2b0}#hz button:disabled{opacity:1}#hz .hzc{background:#fffdf6;border:1.5px solid #c9a24a;border-radius:14px;padding:14px;margin:10px 0;text-align:center;line-height:2}#hz .hzb{font-size:34px;font-weight:800}#hz .hzp{height:10px;background:#e5e0cc;border-radius:5px;overflow:hidden}#hz .hzp i{display:block;height:100%;background:#1B8A4B}#hz .hzg{display:grid;grid-template-columns:repeat(6,1fr);gap:5px}#hz .hzg button{padding:7px 0;border-width:1px}#hz .hzy{display:flex;gap:6px;flex-wrap:wrap}#hz .hzy button{flex:1}#hz .hzy small{display:block}#hz .hzr{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:10px 0}#hz .hzs{width:100%;box-sizing:border-box}#hz .hzk{display:flex;width:100%;justify-content:space-between;margin:8px 0;box-sizing:border-box}#hz table{width:100%;border-collapse:collapse;background:#fff}#hz td,#hz th{border:1px solid #c9a24a;padding:7px;text-align:center}</style><header><button data-x>←</button><h2></h2></header><div class="hzm"></div>';
  box.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if('x'in d)return history.back();
    if(d.g){const st=stat(),c=calc(yr,st.left);let g=null;if(d.g==='1'){g={y:yr,hol,a:c.a,left:st.left,s:start||today(),e:iso(c.need)}}else if(!confirm(T('نشانہ ہٹائیں؟','निशाना हटाएँ?','Nishana hatayein?')))return;
      if(window.__hz.setGoal(kid.id,g,g?T('حفظ نشانہ: ','हिफ़्ज़ निशाना: ','Hifz nishana: ')+goalText(g):''))kid=kids().find(s=>String(s.id)===String(kid.id));draw();return}
    if(d.k){const was=kid;pick(kids().find(s=>String(s.id)===d.k)||null);if(!was&&role()==='teacher')push();box.scrollTop=0}
    else if(d.p)mem[d.p]?delete mem[d.p]:mem[d.p]=1;else if(d.y)yr=+d.y;else if(d.h)hol=Math.max(0,Math.min(90,hol+ +d.h));draw()};
  box.onchange=e=>{const i=e.target.dataset.i;if(i==='s'){start=e.target.value;draw()}if(i==='r'){rq=+e.target.value;draw()}};
  box.oninput=e=>{if(e.target.dataset.i==='q'){q=e.target.value;box.querySelector('.hzl').innerHTML=list()}};
  document.body.appendChild(box);push();draw()};
/* पैरेंट होम का कार्ड (records.js बुलाता है) */
window.__hzCard=function(host,s){const pd=host.querySelector('.pd');if(!pd||!s||pd.querySelector('.hzh'))return;
  /* कार्ड सिर्फ़ उसी बच्चे का, जिसके हिफ़्ज़ में टिक लग चुका हो */
  const g=s.nis&&s.nis.hg;if(!window.__hz||!(g||window.__hz.get((s.nis&&s.nis.x)||{}).all.size))return;
  const keep=kid;kid=s;const t=stat();kid=keep;const d=document.createElement('div');d.className='pdc pdt t-wh hzh';d.setAttribute('onclick',"openHifz('"+String(s.id).replace(/[^\w-]/g,'')+"')");
  d.innerHTML='<div class="pdl">🧠 '+T('حفظ','हिफ़्ज़','Hifz')+': '+t.full+' / 30 '+T('پارے','पारे','paare')+' ('+t.pc+'%)</div><div class="pbar"><i style="width:'+t.pc+'%"></i></div>'+(g?'<div class="pdl">🎯 '+goalText(g)+'<br>'+status(g,t.left)+'</div>':'')+'<div class="pdl">'+T('نشانہ دیکھیں ›','निशाना देखें ›','Nishana dekhein ›')+'</div>';
  const chat=pd.querySelector('[onclick="__chatCard()"]');chat?chat.before(d):pd.appendChild(d)};
})();
