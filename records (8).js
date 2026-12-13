/* Al Noor — records.js (v2)
   महफ़ूज़ात, नमाज़ हाज़िरी, महाना सबक़, इम्तिहान, पैग़ाम, पूरा रिकॉर्ड/PDF + टीचर होम की सजावट।
   index.html में app.js के ठीक बाद लोड होती है। app.js में बदलाव की ज़रूरत नहीं। */
(function(){
if(window.__recV2)return;window.__recV2=1;
const RK='alnoor_rec',DRK='alnoor_rec_dirty',SEENK='alnoor_rec_seen',LPK='alnoor_rec_lp';
/* चार ज़ुबानें: उर्दू, हिंदी, रोमन, अंग्रेज़ी */
const Z=(u,h,r,e)=>({ur:u,hi:h,ro:r,en:e===undefined?r:e}[LG]||h);
const NM=()=>Z('نماز حاضری','नमाज़ हाज़िरी','Namaz Haziri','Namaz Attendance');
const PRN={ur:['فجر','ظہر','عصر','مغرب','عشاء'],hi:['फ़ज्र','ज़ुहर','अस्र','मग़रिब','इशा'],ro:['Fajr','Zuhr','Asr','Maghrib','Isha']};
const PR=()=>PRN[LG]||PRN.ro;
const all=()=>S.get(RK,{});
const cnt=(days,ds)=>ds.reduce((a,d)=>a+String(days[d]).split('1').length-1,0);

/* ---------- रंग/डिज़ाइन (लाइट + डार्क) ---------- */
{const st=document.createElement('style');st.id='rec-css';st.textContent=`
:root{--rbg:#faf6ea;--rtx:#14532d;--rcd:#fff;--rln:#c9a24a;--rok:#2a651b;--ron:#fff;--rmu:#5d5a4e}
@media(prefers-color-scheme:dark){:root{--rbg:#121812;--rtx:#e6efe6;--rcd:#1a241d;--rln:#7a6630;--rok:#4cc58a;--ron:#06240f;--rmu:#a9b8ac}}
.rcv{position:fixed;inset:0;z-index:9990;background:var(--rbg);color:var(--rtx);overflow:auto;-webkit-overflow-scrolling:touch;padding:10px;padding-top:max(10px,env(safe-area-inset-top));padding-bottom:max(10px,env(safe-area-inset-bottom))}
.rcv.rfull{padding:0;display:flex;flex-direction:column;overflow:hidden}
.rtop{display:flex;align-items:center;gap:10px;position:sticky;top:0;z-index:2;background:var(--rbg);padding:4px 0 8px}
.rcv.rfull .rtop{position:static;padding:8px 10px;background:var(--rok)}
.rcv.rfull .rtop b{color:var(--ron)}
.rtop .btn{width:auto!important;flex:none;min-height:44px;padding:8px 16px}
.rtop b{flex:1;font-size:18px}
.rf{padding:10px;border:1px solid var(--rln);border-radius:10px;font:inherit;width:100%;box-sizing:border-box;margin:4px 0;background:var(--rcd);color:var(--rtx);min-height:44px}
.rc{background:var(--rcd);color:var(--rtx);border:1.5px solid var(--rln);border-radius:14px;padding:10px;margin:6px 0}
.rc .rl{font-size:14px;margin-top:4px}
.rnw{border-color:#c62828}
.rmu{font-size:13px;color:var(--rmu);margin:4px 0}
.rn{flex:1;min-width:0;min-height:44px;padding:6px 0;border-radius:8px;border:1px solid var(--rln);font:inherit;font-size:12px;background:var(--rcd);color:var(--rtx)}
.rn.on{background:var(--rok);color:var(--ron);border-color:var(--rok)}
.rbtn{display:block;width:100%;min-height:48px;margin-top:8px;border-radius:12px;border:1.5px solid var(--rln);border-bottom-width:4px;background:var(--rcd);color:var(--rtx);font:inherit;font-weight:700;cursor:pointer}
.rbtn.pri{background:var(--rok);color:var(--ron)}
.rstk{position:sticky;bottom:8px;width:100%}
.rrow{display:flex;justify-content:space-between;font-size:13px;gap:8px}
`;document.head.appendChild(st)}

/* ---------- दो जगह का रिकॉर्ड जोड़ना (हर चीज़ पर समय देखकर, कुछ मिटता नहीं) ---------- */
const pickB=(ta,tb)=>(tb||0)>=(ta||0);   /* बराबरी हो तो b (इस फ़ोन वाला) जीते */
const merge=(a,b)=>{
  a=a||{};b=b||{};
  const o={...a,...b,namaz:{},nt:{},log:{}};
  const an=a.namaz||{},bn=b.namaz||{},at=a.nt||{},bt=b.nt||{};
  new Set([...Object.keys(an),...Object.keys(bn)]).forEach(d=>{
    const useB=!(d in an)||(d in bn&&pickB(at[d],bt[d]));
    o.namaz[d]=useB?bn[d]:an[d];const t=useB?bt[d]:at[d];if(t)o.nt[d]=t;
  });
  const al=a.log||{},bl=b.log||{};
  new Set([...Object.keys(al),...Object.keys(bl)]).forEach(k=>{
    const x=al[k],y=bl[k];
    o.log[k]=!x?y:!y?x:(x.del&&!y.del)?x:y;
  });
  const am=a.mah,bm=b.mah;
  if(am&&bm){
    const d={},t={},ad=am.d||{},bd=bm.d||{},atm=am.t||{},btm=bm.t||{};
    new Set([...Object.keys(ad),...Object.keys(bd)]).forEach(k=>{
      const useB=!(k in ad)||(k in bd&&pickB(atm[k],btm[k]));
      d[k]=useB?bd[k]:ad[k];const tt=useB?btm[k]:atm[k];if(tt)t[k]=tt;
    });
    o.mah={d,t,u:pickB(am.ut,bm.ut)?(bm.u||[]):(am.u||[]),ut:Math.max(am.ut||0,bm.ut||0)};
  }else if(am||bm)o.mah=am||bm;
  return o;
};
const KD={s:['📘',()=>Z('ماہانہ سبق','महाना सबक़','Mahana Sabaq','Monthly Lesson')],e:['📝',()=>Z('امتحان','इम्तिहान','Imtihan','Exam')],m:['🔔',()=>Z('پیغام','पैग़ाम','Paigham','Message')]};
const BOOKS=['نورانی قاعدہ','روزۃ الاطفال','تعلیم الدین','قرآن شریف','عم پارہ','اردو','اردو نورانی قاعدہ','ہندوستانی قاعدہ','اردو زبان کی پہلی'];
const rows=(sid,t)=>Object.entries(((all()[sid]||{}).log)||{}).filter(x=>x[1]&&x[1].t===t&&!x[1].del).sort((a,b)=>String(b[1].d).localeCompare(String(a[1].d))||b[0].localeCompare(a[0]));
const line=r=>{const mk=(r.mk!==''&&r.mk!=null&&r.mt)?r.mk+'/'+r.mt:'';return `<b>${fdd(r.d)}</b> ${E([r.b,r.x,mk,r.p!==''&&r.p!=null?r.p+'%':'',r.r].filter(Boolean).join(' — '))}`};
const kidName=sid=>{const k=DataSrc.get().students.find(x=>String(x.id)===String(sid));return k?k.name:''};
const lsw=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
const lsr=k=>{try{return localStorage.getItem(k)}catch(e){return null}};

/* ---------- Cloud भेजने का हिसाब: "बदला हुआ" निशान पक्का रखना ---------- */
const dirty=ids=>{
  ids=[].concat(ids);const D=S.get(DRK,{}),s=S.get('alnoor_sent',{});
  ids.forEach(id=>{D[id]=(D[id]||0)+1;delete s['students/'+id]});
  S.set(DRK,D);S.set('alnoor_sent',s);
};
{
  let busy=false;const cs0=window.cloudSave;
  window.cloudSave=async function(auto){
    if(busy){if(!auto)alert(Z('سیو چل رہا ہے، تھوڑا رکیں','सेव चल रहा है, थोड़ा रुकें','Save chal raha hai, thoda rukein','Saving is in progress, please wait'));return}
    busy=true;
    try{
      const snap={...S.get(DRK,{})};
      if(Object.keys(snap).length){const s=S.get('alnoor_sent',{});Object.keys(snap).forEach(id=>delete s['students/'+id]);S.set('alnoor_sent',s)}
      await cs0.apply(this,arguments);
      const D=S.get(DRK,{}),s=S.get('alnoor_sent',{});
      for(const id of Object.keys(snap)){
        if(D[id]===snap[id]&&s['students/'+id])delete D[id];   /* भेज दिया और बीच में कुछ नहीं बदला */
        else delete s['students/'+id];                         /* नहीं गया या बीच में बदला → फिर भेजो */
      }
      S.set(DRK,D);S.set('alnoor_sent',s);
    }finally{busy=false}
  };
}

/* रिकॉर्ड बच्चे के Cloud document के अंदर ही जाता है; भेजने से पहले Cloud वाला जोड़ लेते हैं */
{
  const put0=window.fsPut;
  window.fsPut=async function(h,path,mobile,obj){
    if(String(path).startsWith('students/')){
      const id=path.split('/')[1];
      const res=await fetch(FS+path,{headers:{Authorization:h.Authorization}});
      let old={};
      if(res.ok){try{old=JSON.parse((await res.json()).fields.j.stringValue).r||{}}catch(e){old={}}}
      else if(res.status!==404)throw Error('Cloud error '+res.status);
      const R=all();R[id]=merge(old,R[id]);S.set(RK,R);
      obj={...obj,r:R[id]};
    }
    return put0.call(this,h,path,mobile,obj);
  };
}

/* टीचर: नए फ़ोन/दोबारा लॉग-इन पर Cloud का रिकॉर्ड इस फ़ोन में जोड़ लाओ */
let TP=0,TB=false;
async function tPull(force){
  if(TB||!navigator.onLine||!sess||sess.role!=='teacher'||!S.get('alnoor_rt',''))return false;
  if(!force&&Date.now()-TP<60000)return false;
  TB=true;let changed=false;
  try{
    const h=await fsHead();let tk='';const R=all();
    do{
      const r=await fetch(FS+'students?pageSize=300'+(tk?'&pageToken='+tk:''),{headers:h});
      if(!r.ok)throw Error(r.status);
      const p=await r.json();
      for(const d of p.documents||[]){
        try{
          const j=JSON.parse(d.fields.j.stringValue);if(!j.r||!j.s)continue;
          const m=merge(j.r,R[j.s.id]);
          if(JSON.stringify(m)!==JSON.stringify(R[j.s.id])){R[j.s.id]=m;changed=true}
        }catch(e){}
      }
      tk=p.nextPageToken;
    }while(tk);
    if(changed){S.set(RK,R);OV.forEach(o=>o.refresh&&o.refresh())}
    TP=Date.now();
  }catch(e){}
  TB=false;return changed;
}
setTimeout(()=>tPull(true),3000);setTimeout(()=>tPull(true),12000);
setInterval(()=>tPull(false),90000);
addEventListener('online',()=>tPull(true));
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')tPull(false)});

/* ---------- बैकअप में रिकॉर्ड भी जाए, इम्पोर्ट पर वापस आए ---------- */
{
  const dl0=window.dlJSON;
  window.dlJSON=function(o,name){
    try{if(o&&Array.isArray(o.students)&&/^(AlNoor_|alnoor_before)/i.test(name||'')){const R=all();if(Object.keys(R).length)o={...o,rec:R}}}catch(e){}
    return dl0.call(this,o,name);
  };
  const ai0=window.applyImp;
  window.applyImp=function(){
    const pe=typeof PEND!=='undefined'?PEND:null,rec=pe&&pe.db&&pe.db.rec;
    if(rec)delete pe.db.rec;
    const r=ai0.apply(this,arguments);
    if(rec){
      if(typeof PEND!=='undefined'&&PEND===pe&&PEND)pe.db.rec=rec;   /* अभी पक्का करने की स्टेज है */
      else{const R=all();Object.keys(rec).forEach(id=>{R[id]=merge(R[id],rec[id])});S.set(RK,R);dirty(Object.keys(rec))}
    }
    return r;
  };
}

/* ---------- स्क्रीन खोलने-बंद करने का एक ही इंतज़ाम (फ़ोन के Back से भी बंद) ---------- */
const OV=[];
function mkOv(kind,cleanup,refresh){
  if(OV.some(o=>o.kind===kind))return null;
  const el=document.createElement('div');
  el.className='rcv';el.dir=LG==='ur'?'rtl':'ltr';el.style.zIndex=9990+OV.length;
  const o={kind,el,refresh,close(){const i=OV.indexOf(o);if(i<0)return;OV.splice(i,1);try{cleanup&&cleanup()}catch(e){}el.remove()}};
  OV.push(o);document.body.appendChild(el);return o;
}
const hdr=t=>`<div class="rtop rbar"><button class="rx" type="button" aria-label="Back">${LG==='ur'?'→':'←'}</button><b>${t}</b><button type="button" class="gb" onclick="pickLang()" aria-label="Language">🌐</button>${sess&&sess.role!=='guest'?'<button type="button" class="gb" onclick="openSet()" aria-label="Settings">⚙️</button>':''}</div>`;
document.head.insertAdjacentHTML('beforeend',`<style>.rcv .rtop.rbar{display:flex;align-items:center;gap:8px;position:sticky;top:-10px;margin:-10px -10px 10px;padding:10px;background:#14532d;border-bottom:2px solid #c9a24a}.rcv.rfull .rtop.rbar{position:static;margin:0}.rbar b{flex:1;color:#fff!important}.rbar button{flex:none;width:42px;height:42px;padding:0;border-radius:11px;border:1.5px solid #c9a24a;background:#1d7a43;color:#fff;font-size:20px}.rbar .rx{border:0;background:none;font-size:26px}#lgp,#set{z-index:10050!important}</style>`);
/* ज़ुबान बदलने पर खुला पन्ना नई ज़ुबान में दोबारा खुले */
{const set0=window.setL;window.setL=function(l){const k=OV.length?OV[OV.length-1].kind:'';OV.slice().reverse().forEach(o=>o.close());set0(l);
  if(k==='mah')openMahfuzat();else if(k==='nmz')openNamaz();else if(k==='hist')openHist();else if(k.startsWith('rec-'))openRec(k.slice(4));};}
{
  const gb0=window.goBack;
  window.goBack=function(){
    if(document.getElementById('rcp'))return gb0.apply(this,arguments);
    if(OV.length){OV[OV.length-1].close();return true}
    return gb0.apply(this,arguments);
  };
}

/* ---------- महफ़ूज़ात: हर बच्चे की अपनी प्रगति ---------- */
const mahOf=sid=>(all()[sid]||{}).mah||{};
const mahPut=(sid,d,u)=>{
  const R=all(),o=R[sid]=merge({},R[sid]),m=o.mah||{d:{},u:[],t:{},ut:0},t={...(m.t||{})},now=Date.now();
  new Set([...Object.keys(d),...Object.keys(m.d||{})]).forEach(k=>{if(JSON.stringify(d[k])!==JSON.stringify((m.d||{})[k]))t[k]=now});
  o.mah={d,u,t,ut:JSON.stringify(u)!==JSON.stringify(m.u||[])?now:(m.ut||0)};
  S.set(RK,R);dirty(sid);
};
const fixParent=d=>{d.querySelectorAll('p').forEach(p=>{if(p.textContent.includes('टीचर व्यू'))p.textContent=Z('ابھی کوئی سبق نہیں دیا گیا۔','अभी कोई सबक़ नहीं दिया गया।','Abhi koi sabaq nahi diya gaya.','No lesson has been given yet.')})};
window.openMahfuzat=function(){
  const role=sess&&sess.role,teacher=role==='teacher',parent=role==='parent';
  const kids=DataSrc.get().students.filter(s=>s.active);
  let sid=teacher?(window.__mahSid&&kids.some(k=>String(k.id)===String(window.__mahSid))?window.__mahSid:(kids[0]||{}).id):parent?PV.sid:null;
  let f=null,seen={d:'{}',u:'[]'},touched=false,iv=0;
  const tick=()=>{
    if(!teacher||!sid)return;
    const d=lsr('r1dates')||'{}',u=lsr('r1custom')||'[]';
    if(d!==seen.d||u!==seen.u){seen={d,u};touched=true;try{mahPut(sid,JSON.parse(d),JSON.parse(u))}catch(e){}}
  };
  const onSt=e=>{if(e.key==='r1dates'||e.key==='r1custom')tick()};
  const load=()=>{
    if(f)f.remove();
    if(sid){
      if(!lsr('alnoor_mah_old'))lsw('alnoor_mah_old',JSON.stringify({d:lsr('r1dates'),u:lsr('r1custom')}));
      const m=mahOf(sid);seen={d:JSON.stringify(m.d||{}),u:JSON.stringify(m.u||[])};lsw('r1dates',seen.d);lsw('r1custom',seen.u);
    }else{lsw('r1dates');lsw('r1custom')}
    window.ALMAH=teacher?{sid:sid&&String(sid),kids:kids.map(k=>({id:String(k.id),n:k.name,b:(DataSrc.get().batches.find(b=>String(b.id)===String(k.bid))||{}).name||''})),
      d:id=>mahOf(id).d||{},
      put:(id,d)=>{mahPut(id,d,mahOf(id).u||[]);touched=true;if(String(id)===String(sid)){seen.d=JSON.stringify(d);lsw('r1dates',seen.d)}},
      pick:id=>{tick();sid=window.__mahSid=id;touched=false;load()}}:null;
    f=document.createElement('iframe');f.title='mahfuzat';f.style.cssText='flex:1;border:0;width:100%';
    f.onload=()=>{
      if(teacher)return;
      try{
        const w=f.contentWindow,d=f.contentDocument,st=d.createElement('style');
        st.textContent='#bar,[data-ed],.r>nav,[data-a],nav:has([data-v]){display:none!important}[data-k],[data-f]{pointer-events:none!important}';
        d.head.appendChild(st);
        if(parent){const d0=w.draw;w.draw=function(){d0.apply(this,arguments);fixParent(d)};w.V=1;w.draw()}   /* वालिदैन को "अभी का सबक़ / पिछले सबक़" वाला व्यू */
      }catch(e){}
    };
    f.src='mahfuzat.html#'+LG;
    o.el.appendChild(f);
  };
  const o=mkOv('mah',()=>{tick();clearInterval(iv);removeEventListener('storage',onSt);lsw('r1dates');lsw('r1custom');if(typeof autoSync==='function')autoSync()},()=>{if(!touched)load()});
  if(!o)return;
  o.el.classList.add('rfull');
  o.el.innerHTML=hdr('📖 '+Z('محفوظات','महफ़ूज़ात','Mahfuzat','Mahfuzat'));
  o.el.querySelector('.rx').onclick=o.close;
  if(!teacher&&sid){
    const nm=document.createElement('div');nm.textContent=kidName(sid);nm.style.cssText='padding:8px;text-align:center;font-weight:700';o.el.appendChild(nm);
  }
  addEventListener('storage',onSt);iv=setInterval(tick,1500);
  load();
  tPull(false);
};
{const hd=document.getElementById('hd');
 if(false&&hd){const b=document.createElement('button');b.id='rmb';b.type='button';b.textContent='📖';b.setAttribute('aria-label','Mahfuzat');
  b.style.cssText='font-size:20px;background:none;border:0;padding:6px;cursor:pointer';hd.appendChild(b);b.onclick=()=>window.openMahfuzat()}}

/* ---------- पूरा रिकॉर्ड (शुरू से आज तक) + महीने चुनकर PDF ---------- */
const HM=sid=>{const r=all()[sid]||{},s=new Set();Object.keys(r.namaz||{}).forEach(d=>s.add(d.slice(0,7)));Object.values(r.log||{}).forEach(x=>{if(x&&!x.del&&x.d)s.add(x.d.slice(0,7))});return[...s].sort().reverse()};
const hIn=(sid,m)=>{
  const nz=(all()[sid]||{}).namaz||{},ds=Object.keys(nz).filter(d=>d.startsWith(m)).sort().reverse();
  const read=cnt(nz,ds);
  let h=ds.length?`<div style="margin-top:6px"><b>🕌 ${NM()}</b> — ${read} / ${ds.length*5}</div>`+ds.map(d=>`<div class="rrow"><span>${fdd(d)}</span><span dir="ltr">${String(nz[d]).replace(/1/g,'✅').replace(/0/g,'❌')}</span></div>`).join(''):'';
  ['s','e','m'].forEach(t=>{const l=rows(sid,t).filter(x=>String(x[1].d).startsWith(m));if(l.length)h+=`<div style="margin-top:8px"><b>${KD[t][0]} ${KD[t][1]()}</b>${l.map(([,r])=>`<div class="rl">${line(r)}</div>`).join('')}</div>`});
  return h;
};
const hHtml=(sid,keep,open)=>{
  const ms=HM(sid);
  if(!ms.length)return `<div class="rc">—</div>`;
  return `<div style="display:flex;gap:8px;margin:6px 0"><button class="rbtn" type="button" id="rha" style="flex:1;margin:0">☑ ${Z('سب چنیں','सब चुनें','Sab chunein','Select all')}</button><button class="rbtn pri" type="button" id="rhp" style="flex:1;margin:0">🖨️ PDF</button></div>`+
  ms.map(m=>`<div class="rc"><label style="display:flex;gap:10px;align-items:center"><input type="checkbox" class="rhm" value="${m}" ${keep&&keep.has(m)?'checked':''} style="width:22px;height:22px"><b>${E(mname(m))}</b></label><details data-m="${m}" ${open&&open.has(m)?'open':''}><summary>${Z('دیکھیں','देखें','Dekhein','View')}</summary>${hIn(sid,m)}</details></div>`).join('');
};
const hPdf=(sid,ms)=>{
  if(!ms.length)return toast('⚠️ '+Z('مہینہ چنیں','महीना चुनें','Mahina chunein','Select a month'));
  const db=DataSrc.get(),nm=kidName(sid);
  const sheet=m=>`<div class="sheet"><img class="logo lg-img" style="width:64px;height:64px" alt=""><h3 style="text-align:center;color:var(--p)">${E(db.set.name)}</h3><h3 style="margin:6px 0">${E(nm)} — ${E(mname(m))}</h3>${hIn(sid,m)}</div>`;
  const d=document.createElement('div');d.id='rcp';d.style.zIndex='10050';
  d.innerHTML=ms.slice().sort().map(sheet).join('')+`<div class="np" style="max-width:420px;margin:12px auto"><button class="btn" type="button" onclick="window.print()">🖨️ ${Z('پرنٹ / PDF','प्रिंट / PDF','Print / PDF','Print / PDF')}</button><button class="btn alt" type="button" onclick="document.getElementById('rcp').remove()">✕</button></div>`;
  document.body.appendChild(d);d.querySelectorAll('.lg-img').forEach(i=>{try{i.src=LOGO}catch(e){}});
};
const hMount=(host,sid)=>{
  const keep=new Set([...host.querySelectorAll('.rhm:checked')].map(e=>e.value));
  const open=new Set([...host.querySelectorAll('details[open]')].map(e=>e.dataset.m));
  host.innerHTML=hHtml(sid,keep,open);
  const a=host.querySelector('#rha'),p=host.querySelector('#rhp');
  if(a)a.onclick=()=>{const c=[...host.querySelectorAll('.rhm')],on=c.every(e=>e.checked);c.forEach(e=>e.checked=!on)};
  if(p)p.onclick=()=>hPdf(sid,[...host.querySelectorAll('.rhm:checked')].map(e=>e.value));
};
window.openHist=function(sid0){
  if(!sess||sess.role!=='teacher')return;
  const kids=DataSrc.get().students.filter(s=>s.active);
  const o=mkOv('hist',null,()=>go());
  if(!o)return;
  o.el.innerHTML=hdr('📚 '+Z('مکمل ریکارڈ','पूरा रिकॉर्ड','Poora record','Full record'))+`<select id="rh_s" class="rf">${kids.map(k=>`<option value="${E(k.id)}" ${String(k.id)===String(sid0)?'selected':''}>${E(k.name)}</option>`).join('')}</select><div id="rh_h"></div>`;
  const q=i=>o.el.querySelector(i),go=()=>hMount(q('#rh_h'),q('#rh_s').value);
  q('.rx').onclick=o.close;q('#rh_s').onchange=go;go();
};
const cardEdu=host=>{
  let x=host.querySelector('#rhx');
  if(!x){x=document.createElement('div');x.id='rhx';host.appendChild(x);x.innerHTML=`<div class="rc"><b>📚 ${Z('مکمل ریکارڈ','पूरा रिकॉर्ड','Poora record','Full record')}</b></div><div id="rhb"></div>`}
  hMount(x.querySelector('#rhb'),PV.sid);
};

/* ---------- उस्ताद होम: सारे बटन + बैनर एक मोबाइल स्क्रीन में ---------- */
const rb=(f,i,n)=>`<button class="rnd" type="button" onclick="parent.${f}"><i>${i}</i><span>${n}</span></button>`;
const HOMECSS=`<style>
#app:has(>.tiles){display:grid!important;grid-template-columns:repeat(4,1fr);gap:8px;padding:0 8px 76px!important;align-content:start;direction:ltr}
#app:has(>.tiles)>*{grid-column:1/-1;margin-left:0!important;margin-right:0!important}
#app:has(>.tiles)>.tiles,#app:has(>.tiles)>.rnds{display:contents!important}
#app:has(>.tiles)>.pbn{grid-column:1/-1;justify-self:center;width:auto!important;max-width:100%;height:auto!important;max-height:clamp(58px,14vh,108px);margin-top:6px!important;object-fit:contain}
#app:has(>.tiles)>.st{display:none!important}
#app:has(>.tiles) .tiles button{grid-column:span 2;display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:center!important;gap:8px!important;height:clamp(56px,10.5vh,80px)!important;min-height:0!important;padding:4px 6px!important;font-size:clamp(14px,2.3vh,16px)!important;font-weight:700!important;line-height:1.2!important;color:#14532d!important;background:linear-gradient(180deg,#fff,#f6efd8)!important;border:1.5px solid #c9a24a!important;border-bottom:4px solid #b88a2e!important;border-radius:16px!important;box-shadow:0 5px 10px rgba(20,83,45,.2)!important}
#app:has(>.tiles) .tiles button svg{flex:none;box-sizing:border-box;width:clamp(30px,5.4vh,42px)!important;height:clamp(30px,5.4vh,42px)!important;padding:clamp(6px,1.2vh,9px);margin:0;border-radius:50%;background:linear-gradient(180deg,#1d7a43,#14532d);stroke:#fff!important;fill:none}
#app:has(>.tiles) .rnds button.rnd{grid-column:span 1;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:3px!important;height:clamp(70px,12vh,94px)!important;min-height:0!important;padding:4px 2px!important;background:linear-gradient(180deg,#fff,#f6efd8)!important;border:1.5px solid #c9a24a!important;border-bottom:4px solid #b88a2e!important;border-radius:14px!important;box-shadow:0 4px 8px rgba(20,83,45,.18)!important;color:#14532d!important;overflow:hidden}
#app:has(>.tiles) .rnds button.rnd i{display:flex!important;align-items:center;justify-content:center;flex:none;position:relative;width:clamp(30px,5.4vh,42px)!important;height:clamp(30px,5.4vh,42px)!important;margin:0!important;font-size:clamp(16px,2.9vh,22px)!important;font-style:normal;background:linear-gradient(180deg,#1d7a43,#14532d)!important;border:0!important;border-radius:50%!important;box-shadow:none!important;color:#fff}
#app:has(>.tiles) .rnds button.rnd span{display:block;max-width:100%;font-size:clamp(10.5px,1.75vh,12.5px)!important;font-weight:700;line-height:1.15;text-align:center;overflow-wrap:anywhere}
#app:has(>.tiles) .rnds button.rnd em{position:absolute;top:-5px;right:-8px;min-width:18px;border-radius:9px;background:#c62828;color:#fff;font:700 11px/18px sans-serif;font-style:normal}
</style>`;
window.absHtml=()=>{
  let tb='',oa='';
  try{tb=typeof taskBtn==='function'?taskBtn():''}catch(e){}
  try{oa=typeof oldAbs==='function'?oldAbs():''}catch(e){}
  return HOMECSS+tb+`<div class="rnds">${rb('openMahfuzat()','📖',Z('محفوظات','महफ़ूज़ात','Mahfuzat','Mahfuzat'))}${rb('openNamaz()','🕌',NM())}${Object.keys(KD).map(t=>rb(`openRec('${t}')`,KD[t][0],KD[t][1]())).join('')}</div>`+oa;
};

/* ---------- महाना सबक़ / इम्तिहान / पैग़ाम ---------- */
window.openRec=function(t){
  if(!sess||sess.role!=='teacher')return;
  let w=null;
  const o=mkOv('rec-'+t,null,()=>w&&w.list());
  if(!o)return;
  const q=i=>o.el.querySelector('#'+i),val=i=>q(i)?q(i).value.trim():'';
  const inp=(id,ph,more='')=>`<input id="${id}" class="rf" placeholder="${ph}" ${more}>`;
  o.el.innerHTML=hdr(KD[t][0]+' '+KD[t][1]())+
  `${inp('rr_q','🔍')}<select id="rr_st" class="rf"></select>${inp('rr_d','','type="date"')}
  ${t!=='m'?inp('rr_b',Z('کتاب','किताब','Kitab','Book'),'list="rr_bk"')+`<datalist id="rr_bk">${BOOKS.map(b=>`<option value="${b}">`).join('')}</datalist>`:''}
  ${inp('rr_tx',t==='m'?KD.m[1]():t==='s'?Z('سبق / تختی','सबक़ / तख्ती','Sabaq / takhti','Lesson'):Z('امتحان کا حصہ','टेस्ट का हिस्सा','Test ka hissa','Test topic'))}
  ${t==='e'?`<div style="display:flex;gap:6px">${inp('rr_mk',Z('ملے ہوئے نمبر','मिले नंबर','Mile number','Marks'),'type="number" min="0" inputmode="decimal"')}${inp('rr_mt',Z('کل نمبر','कुल नंबर','Kul number','Out of'),'type="number" min="1" inputmode="decimal"')}</div>`+inp('rr_p','%','type="number" min="0" max="100" inputmode="decimal"')+inp('rr_r',Z('ریمارکس','रिमार्क्स','Remarks','Remarks')):''}
  <button id="rr_ok" class="btn" type="button" style="width:100%">💾 ${Z('محفوظ کریں اور بھیجیں','सेव करें और भेजें','Save aur bhejein','Save & send')}</button>
  <button id="rr_hs" class="btn alt" type="button" style="width:100%;margin-top:6px">📚 ${Z('مکمل ریکارڈ / PDF','पूरा रिकॉर्ड / PDF','Poora record / PDF','Full record / PDF')}</button><div id="rr_ls"></div>`;
  q('rr_d').value=today();q('rr_d').max=today();
  const list=()=>{q('rr_ls').innerHTML=rows(q('rr_st').value,t).slice(0,60).map(([k,r])=>`<div class="rc">${line(r)} <button data-k="${k}" class="btn alt" type="button" aria-label="delete">🗑</button></div>`).join('')};
  const kids=()=>{
    const cur=q('rr_st').value,ql=val('rr_q').toLowerCase();
    q('rr_st').innerHTML=DataSrc.get().students.filter(s=>s.active&&String(s.name).toLowerCase().includes(ql)).map(s=>`<option value="${E(s.id)}">${E(s.name)}</option>`).join('');
    if(cur&&[...q('rr_st').options].some(x=>x.value===cur))q('rr_st').value=cur;
    list();
  };
  w={list};
  const put=(sid,k,v)=>{const R=all(),r=R[sid]=merge({},R[sid]);r.log[k]=v;S.set(RK,R);dirty(sid);list();cloudSave(true)};
  q('rr_hs').onclick=()=>openHist(q('rr_st').value);
  o.el.querySelector('.rx').onclick=o.close;q('rr_q').oninput=kids;q('rr_st').onchange=list;
  q('rr_ok').onclick=()=>{
    const sid=q('rr_st').value,d=val('rr_d');let p=val('rr_p');const mk=val('rr_mk'),mt=val('rr_mt');
    if(!sid)return toast('⚠️ '+Z('بچہ چنیں','बच्चा चुनें','Bachcha chunein','Choose a child'));
    if(!d||d>today())return toast('⚠️ '+Z('تاریخ ٹھیک نہیں','तारीख़ ठीक नहीं है','Tareekh theek nahi','Invalid date'));
    if(mk!==''&&mt!==''){if(+mk>+mt||+mt<=0)return toast('⚠️ '+Z('نمبر کل نمبر سے زیادہ ہیں','मिले नंबर कुल से ज़्यादा हैं','Mile number kul se zyada hain','Marks are more than the total'));if(p==='')p=String(Math.round(+mk*100/+mt))}
    if(!(val('rr_tx')||p))return toast('⚠️ '+Z('کچھ لکھیں','कुछ लिखें','Kuchh likhein','Write something'));
    if(p!==''&&(+p<0||+p>100))return toast('⚠️ '+Z('فیصد 0 سے 100 کے بیچ لکھیں','% 0 से 100 के बीच लिखें','% 0 se 100 ke beech likhein','Enter a % between 0 and 100'));
    const rec={t,d,b:val('rr_b'),x:val('rr_tx'),p,r:val('rr_r'),mk,mt};
    ['rr_tx','rr_p','rr_r','rr_mk','rr_mt'].forEach(i=>{if(q(i))q(i).value=''});
    put(sid,Date.now().toString(36),rec);
    toast('✅ '+Z('محفوظ ہو گیا','सेव हो गया','Save ho gaya','Saved'));
  };
  q('rr_ls').onclick=e=>{
    const b=e.target.closest('[data-k]');if(!b)return;
    if(!confirm(Z('یہ اندراج مٹائیں؟','यह एंट्री मिटाएँ?','Yeh entry mitayein?','Delete this entry?')))return;
    const sid=q('rr_st').value;put(sid,b.dataset.k,{...all()[sid].log[b.dataset.k],del:1});
  };
  kids();tPull(false);
};

/* ---------- नमाज़ हाज़िरी ---------- */
let ND=today(),NB='',NQ='';
window.openNamaz=function(){
  if(!sess||sess.role!=='teacher')return;
  ND=today();NQ='';
  const o=mkOv('nmz',null,()=>list());
  if(!o)return;
  const q=s=>o.el.querySelector(s);
  o.el.innerHTML=hdr('🕌 '+NM())+
  `<input id="rn_d" class="rf" type="date" max="${today()}" value="${ND}">
  <select id="rn_b" class="rf"><option value="">${Z('تمام بیچ','सभी बैच','Sabhi batch','All batches')}</option>${DataSrc.get().batches.map(b=>`<option value="${E(b.id)}">${E(b.name)}</option>`).join('')}</select>
  <input id="rn_q" class="rf" placeholder="🔍">
  <div id="rn_s" class="rmu"></div>
  <div style="display:flex;gap:6px"><button id="rn_all" class="btn alt" type="button" style="flex:1">✓ ${Z('سب ✓5','सभी ✓5','Sab ✓5','All ✓5')}</button><button id="rn_no" class="btn alt" type="button" style="flex:1">✗ ${Z('سب ✗','सभी ✗','Sab ✗','All ✗')}</button></div>
  <div id="rn_l"></div>
  <button id="rn_ok" class="btn rstk" type="button">💾 ${Z('محفوظ کریں اور بھیجیں','सेव करें और भेजें','Save aur bhejein','Save & send')}</button>`;
  q('#rn_b').value=NB;
  const kidsNow=()=>DataSrc.get().students.filter(s=>s.active&&(!NB||String(s.bid)===NB)&&(!s.start||s.start<=ND)&&String(s.name).toLowerCase().includes(NQ));
  const list=()=>{
    const R=all(),names=PR(),ks=kidsNow();let fl=0;
    q('#rn_l').innerHTML=ks.map(s=>{
      const v=((R[s.id]||{}).namaz||{})[ND];if(v)fl++;
      const b=(i,label,on)=>`<button type="button" class="rn ${on?'on':''}" data-s="${E(s.id)}" data-i="${i}">${label}</button>`;
      return `<div class="rc"><b>${E(s.name)}</b><div style="display:flex;gap:4px;margin-top:6px">${names.map((n,i)=>b(i,n,v&&v[i]==='1')).join('')}${b(-1,'✓5',v==='11111')}</div></div>`;
    }).join('')||'<div class="rc">—</div>';
    q('#rn_s').textContent=Z('بھرا گیا','भरा गया','Bhara gaya','Filled')+': '+fl+' / '+ks.length;
  };
  const setAll=v=>{
    const ks=kidsNow();if(!ks.length)return;
    if(!confirm(Z('سب بچوں کے لیے؟','सभी बच्चों के लिए?','Sab bachchon ke liye?','For all listed children?')+' ('+ks.length+')'))return;
    const R=all(),now=Date.now();
    ks.forEach(s=>{const r=R[s.id]=merge({},R[s.id]);r.namaz[ND]=v;r.nt[ND]=now});
    S.set(RK,R);dirty(ks.map(s=>s.id));list();
  };
  o.el.querySelector('.rx').onclick=o.close;
  q('#rn_d').onchange=e=>{ND=e.target.value&&e.target.value<=today()?e.target.value:today();e.target.value=ND;list()};
  q('#rn_b').onchange=e=>{NB=e.target.value;list()};
  q('#rn_q').oninput=e=>{NQ=e.target.value.toLowerCase();list()};
  q('#rn_ok').onclick=()=>cloudSave(false);
  q('#rn_all').onclick=()=>setAll('11111');q('#rn_no').onclick=()=>setAll('00000');
  q('#rn_l').onclick=e=>{
    const b=e.target.closest('[data-s]');if(!b)return;
    const id=b.dataset.s,i=+b.dataset.i,R=all(),r=R[id]=merge({},R[id]);
    const v=String(r.namaz[ND]||'00000').split('');
    if(i<0)v.fill(v.includes('0')?'1':'0');else v[i]=v[i]==='1'?'0':'1';
    r.namaz[ND]=v.join('');r.nt[ND]=Date.now();S.set(RK,R);dirty(id);list();
  };
  list();tPull(false);
};

/* ---------- वालिदैन: सारांश और पूरा रिकॉर्ड ---------- */
let MT=0;
const stamp=()=>{const lp=S.get(LPK,0);if(!lp)return'';try{return new Date(lp).toLocaleString(LG==='ur'?'ur-IN':LG==='hi'?'hi-IN':'en-IN',{dateStyle:'medium',timeStyle:'short'})}catch(e){return''}};
function card(){
  const host=document.querySelector('#p-par .pp-body');
  if(!host)return;
  if(PV.tab==='edu'){cardEdu(host);return}
  if(PV.tab!=='sum')return;
  ['#nmz','#rcx'].forEach(s=>{const e=host.querySelector(s);if(e)e.remove()});
  const sid=PV.sid,R=all()[sid]||{},days=R.namaz||{};
  const m=today().slice(0,7),ds=Object.keys(days).filter(d=>d.startsWith(m)).sort().reverse();
  const read=cnt(days,ds),tot=ds.length*5;
  const d=document.createElement('div');d.id='nmz';d.className='rc';
  d.innerHTML=`<b>🕌 ${NM()} — ${E(mname(m))}</b><div style="font-size:20px">${read} / ${tot}${tot?' ('+Math.round(read*100/tot)+'%)':''}</div>`+
    ds.map(x=>`<div class="rrow"><span>${fdd(x)}</span><span dir="ltr">${String(days[x]).replace(/1/g,'✅').replace(/0/g,'❌')}</span></div>`).join('');
  host.appendChild(d);
  const seen=(S.get(SEENK,{})[sid])||0,ms=rows(sid,'m'),nw=ms.filter(([k])=>parseInt(k,36)>seen).length;
  const x=document.createElement('div');x.id='rcx';
  x.innerHTML=(nw?`<div class="rc rnw"><b>🔴 ${nw} ${Z('نئے پیغام','नए पैग़ाम','Naye paigham','new messages')}</b></div>`:'')+
    ['m','s','e'].map(t=>{const l=rows(sid,t);return l.length?`<div class="rc"><b>${KD[t][0]} ${KD[t][1]()}</b>${l.slice(0,5).map(([k,r])=>`<div class="rl">${t==='m'&&parseInt(k,36)>seen?'🔴 ':''}${line(r)}</div>`).join('')}</div>`:''}).join('')+
    `<button class="rbtn" type="button" onclick="ppTab('edu')">📚 ${Z('مکمل ریکارڈ','सारा रिकॉर्ड','Poora record','Full record')} ›</button>`+
    `<button class="rbtn" type="button" onclick="openMahfuzat()">📖 ${Z('محفوظات','महफ़ूज़ात','Mahfuzat','Mahfuzat')} ›</button>`+
    (stamp()?`<div class="rmu" style="text-align:center">🔄 ${Z('آخری اپڈیٹ','आख़िरी अपडेट','Aakhri update','Last update')}: ${E(stamp())}</div>`:'');
  host.appendChild(x);
  if(nw){clearTimeout(MT);MT=setTimeout(()=>{const s=S.get(SEENK,{});s[sid]=Math.max(...ms.map(([k])=>parseInt(k,36)));S.set(SEENK,s)},4000)}
}
let busyP=false;
async function pull(){
  const rt=S.get('alnoor_prt','');
  if(busyP||!rt||!sess||sess.role!=='parent'||S.get('alnoor_rt',''))return;
  busyP=true;
  try{
    const tk=await(await fetch('https://securetoken.googleapis.com/v1/token?key='+FB.apiKey,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(rt)})).json();
    const res=await fetch(FS.slice(0,-1)+':runQuery',{method:'POST',headers:{Authorization:'Bearer '+tk.id_token,'Content-Type':'application/json'},body:JSON.stringify({structuredQuery:{from:[{collectionId:'students'}],where:{fieldFilter:{field:{fieldPath:'mobile'},op:'EQUAL',value:{stringValue:L10(sess.mobile)}}}}})});
    if(res.ok){
      const R={};
      for(const x of await res.json()){if(!x.document)continue;const j=JSON.parse(x.document.fields.j.stringValue);R[j.s.id]=j.r||{}}
      S.set(LPK,Date.now());
      if(JSON.stringify(R)!==JSON.stringify(all())){S.set(RK,R);card()}   /* डेटा बदला हो तभी स्क्रीन दोबारा बने */
    }
  }catch(e){}
  busyP=false;
}
{
  const par0=window.renderPar;let last=0;
  window.renderPar=function(){
    par0.apply(this,arguments);card();
    if(Date.now()-last>60000||(PV.tab==='edu'&&Date.now()-last>15000)){last=Date.now();pull()}
  };
  if(sess&&sess.role==='parent')window.renderPar();
}
})();


/* अल-नूर: उस्ताद होम के सारे बटन + बैनर एक स्क्रीन में (3 x 4) */
(function(){
const ORDER=["nav('bat')","nav('stm')","nav('atp')","nav('fem')","openMahfuzat","openNamaz","openRec('s')","openRec('e')","openRec('m')","money(","nav('ng')","task"];
const rank=b=>{const o=(b.getAttribute('onclick')||'').toLowerCase();const i=ORDER.findIndex(k=>o.includes(k.toLowerCase()));return i<0?99:i};
const CSS=`#app>#hf{display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:1fr;gap:8px;padding:0;direction:ltr}
#app #hf button{width:auto!important;height:auto!important;min-height:0!important;margin:0!important;padding:3px!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:5px!important;grid-column:auto!important;background:linear-gradient(180deg,#fff,#f6efd8)!important;border:1.5px solid #c9a24a!important;border-bottom:4px solid #b88a2e!important;border-radius:14px!important;color:#14532d!important;font-size:clamp(15px,2.4vh,20px)!important;font-weight:700!important;line-height:1.55!important;overflow:hidden}
#app #hf button>i,#app #hf button>svg{flex:none;box-sizing:border-box;display:flex;align-items:center;justify-content:center;position:relative;width:6.4vh!important;height:6.4vh!important;margin:0!important;border:0!important;border-radius:50%!important;background:linear-gradient(180deg,#1d7a43,#14532d)!important;font-style:normal;font-size:3.5vh!important;line-height:1!important;color:#fff}
#app #hf button>svg{padding:1.5vh;stroke:#fff!important;fill:none}
#app #hf em{position:absolute;top:-4px;right:-8px;min-width:18px;border-radius:9px;background:#c62828;color:#fff;font:700 11px/18px sans-serif}
#app#app:has(>.tiles)>.pbn{display:block;box-sizing:border-box;width:100%!important;max-width:100%!important;height:auto!important;max-height:none!important;aspect-ratio:auto!important;object-fit:contain!important;object-position:center!important;margin:6px 0 8px!important;justify-self:stretch}`;
function home(){
  const f=document.getElementById('f-mgmt'),d=f&&f.contentDocument,w=f&&f.contentWindow;
  const app=d&&d.getElementById('app');if(!app||!app.querySelector(':scope>.tiles'))return;
  let g=app.querySelector(':scope>#hf');
  const list=[...app.querySelectorAll('button')].filter(b=>!b.closest('#hf,.card')&&!(b.classList.contains('mb')&&app.querySelector('.rnd'))&&(b.closest('.tiles')||b.classList.contains('rnd')||rank(b)<99));
  if(list.length){
    if(!d.getElementById('hfcss')){const s=d.createElement('style');s.id='hfcss';s.textContent=CSS;d.head.appendChild(s)}
    if(!g){g=d.createElement('div');g.id='hf';app.querySelector(':scope>.tiles').before(g)}
    list.forEach(b=>{
      g.appendChild(b)});
    [...g.children].sort((a,b)=>rank(a)-rank(b)).forEach(b=>g.appendChild(b));
  }
  if(g&&f.clientHeight){const top=g.getBoundingClientRect().top+w.scrollY,h=Math.max(320,w.innerHeight-top-8)+'px';if(g.style.height!==h)g.style.height=h}
}
function outer(){
  const b=document.getElementById('rmb');
  if(b&&typeof sess!=='undefined'&&sess){if(sess.role==='teacher')b.style.setProperty('display','none','important');else b.style.removeProperty('display')}
  const q=document.querySelector('#n-qr i');
  if(q&&!q.dataset.hf){q.dataset.hf=1;q.innerHTML='<svg viewBox="0 0 24 24" style="width:28px;height:28px;fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round"><path d="M3 8V4h5M16 3h5v5M21 16v5h-5M8 21H3v-5M7 7h4v4H7zM13 7h4v4h-4zM7 13h4v4H7zM14 14h3v3"/></svg>'}
}
const st=document.createElement('style');
st.textContent='#hd #lgb,#hd #gear{display:flex!important;align-items:center!important;justify-content:center!important;line-height:1!important;padding:0!important;width:48px!important;height:48px!important;min-height:0!important;overflow:hidden;font-size:26px!important}#hd #lgb[hidden],#hd #gear[hidden],#rmb{display:none!important}#hd{min-height:66px;box-sizing:border-box}#hd #lgb svg,#hd #gear svg{width:30px!important;height:30px!important}#n-qr i{width:42px!important;height:42px!important;margin:0 auto!important;border-width:2px!important;box-shadow:0 2px 6px rgba(184,138,46,.5)!important}';
document.head.appendChild(st);
function hook(){const f=document.getElementById('f-mgmt'),d=f&&f.contentDocument;
  if(!d||!d.body||d.__hfObs)return;d.__hfObs=1;d.addEventListener('load',()=>{try{home()}catch(e){}},true);
  new f.contentWindow.MutationObserver(()=>{try{home()}catch(e){}}).observe(d.body,{childList:true,subtree:true})}
setInterval(()=>{try{hook();outer();home();const x=document.getElementById('rmb');if(x)x.remove()}catch(e){console.warn(e)}},300);
/* ===== पैरेंट का सीधा लिंक (PIN के बिना) =====
   टीचर के फ़ोन पर: हर बच्चे के नंबर का अलग लिंक-खाता अपने-आप बनता है (हर 20 सेकंड में 5 तक)
   पैरेंट के फ़ोन पर: लिंक खुलते ही सीधा बच्चे का पन्ना खुलता है */
const LKS='alnoor_plk',lkMail=(v,m)=>'k'+v+m+'@alnoor.parent';
const lkRnd=n=>{const a=new Uint8Array(n),c='abcdefghjkmnpqrstuvwxyz23456789';crypto.getRandomValues(a);return[...a].map(x=>c[x%c.length]).join('')};
window.parentLink=function(ph,sid){try{
  const m=L10(ph),k=(S.get(LKS,{})||{})[m];if(!k)return '';
  const base=location.origin+location.pathname.replace(/index\.html$/,'');
  return '\n\nBachche ka record dekhne ke liye yeh link kholein (PIN ki zaroorat nahi):\n'+base+'#lk='+m+'.'+k+(sid!=null?'&s='+sid:'')
}catch(e){return ''}};
let LKB=false,LKT=0;
async function ensureLinks(){
  if(LKB||Date.now()<LKT||!navigator.onLine||typeof sess==='undefined'||!sess||sess.role!=='teacher'||!S.get('alnoor_rt','')||S.get('alnoor_plk_off',0))return;
  LKB=true;
  try{
    const map=S.get(LKS,{})||{},db=DataSrc.get();
    const need=[...new Set((db.students||[]).filter(s=>s.active&&L10(s.ph).length===10).map(s=>L10(s.ph)))].filter(m=>!map[m]).slice(0,5);
    if(!need.length)return;
    const h=await fsHead();
    for(const m of need){
      for(const v of['a','b','c']){
        const key=v+lkRnd(19),r=await fbPost('signUp',{email:lkMail(v,m),password:key,returnSecureToken:true}),j=await r.json();
        if(r.ok){
          await fsPut(h,'parents/'+j.localId,m,{});
          if(!S.get('alnoor_plk_ok',0)){
            const q=await fetch(FS.slice(0,-1)+':runQuery',{method:'POST',headers:{Authorization:'Bearer '+j.idToken,'Content-Type':'application/json'},body:JSON.stringify({structuredQuery:{from:[{collectionId:'students'}],where:{fieldFilter:{field:{fieldPath:'mobile'},op:'EQUAL',value:{stringValue:m}}},limit:1}})});
            if(q.status===401||q.status===403){S.set('alnoor_plk_off',q.status);toast('⚠️ Link: Firebase rules is khate ko record padhne nahi de rahe ('+q.status+')');return}
            S.set('alnoor_plk_ok',1)
          }
          map[m]=key;S.set(LKS,map);break
        }
        const c=(j.error&&j.error.message)||'';
        if(c==='EMAIL_EXISTS')continue;
        if(/TOO_MANY/.test(c)){LKT=Date.now()+10*6e4;return}
        throw Error(c||r.status)
      }
      await new Promise(x=>setTimeout(x,1500))
    }
  }catch(e){LKT=Date.now()+2*6e4;console.warn(e)}finally{LKB=false}
}
setInterval(ensureLinks,20000);setTimeout(ensureLinks,6000);
async function linkLogin(){
  const x=/^#lk=(\d{10})\.([a-c][a-z0-9]{19})(?:&s=(\w+))?$/.exec(location.hash);if(!x)return;
  try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
  const m=x[1],key=x[2],sid=x[3];
  try{
    const r=await fbPost('signInWithPassword',{email:lkMail(key[0],m),password:key,returnSecureToken:true});
    if(!r.ok)return toast('❌ Yeh link sahi nahi hai ya purana ho gaya');
    const j=await r.json();
    if(S.get('alnoor_rt','')||Auth.hasTeacher()){
      if(!childrenOf(DataSrc.get(),m).length)return toast('❌ Is phone mein yeh bachcha nahi mila')
    }else{
      S.set('alnoor_prt',j.refreshToken);PERR=0;
      if(!await pFetch(m,j.idToken))return toast('❌ Bachche ka record nahi mila'+(PERR?' ('+PERR+')':''))
    }
    const kid=childrenOf(DataSrc.get(),m).find(k=>String(k.id)===String(sid));
    if(kid)PV={sid:kid.id,m:null,open:false,tab:'sum'};
    enter('parent',m)
  }catch(e){toast('❌ Internet check karein')}
}
addEventListener('hashchange',linkLogin);setTimeout(linkLogin,300);
})();
