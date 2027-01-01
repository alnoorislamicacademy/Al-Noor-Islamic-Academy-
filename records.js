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
let RC=null;const all=()=>RC||S.get(RK,{});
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
/* ---------- 💡 नोट: हर नोट की अपनी पहचान + "हटाया" निशान, ताकि कई फ़ोन से जोड़ने/हटाने पर सब बराबर रहें ---------- */
const nHash=s=>{let h=0;for(const c of String(s))h=(h*31+c.codePointAt(0))|0;return 'n'+(h>>>0).toString(36)};
const nnOf=p=>(p&&(p.nn||(p.n||[]).map(t=>({i:nHash(t),t,c:0}))))||[];
const nMerge=(a,b)=>{
  const m=new Map(),old=Date.now()-90*864e5;
  [...(a||[]),...(b||[])].forEach(x=>{if(!x||!x.i)return;const y=m.get(x.i);
    m.set(x.i,!y?{...x}:{...y,...x,c:Math.max(y.c||0,x.c||0),x:Math.max(y.x||0,x.x||0)})});
  return[...m.values()].filter(x=>!(x.x&&x.x<old)).map(x=>{if(!x.x)delete x.x;return x}).sort((p,q)=>(q.c||0)-(p.c||0)||(p.i<q.i?-1:1));
};
const nGet=()=>{let l=S.get('alnoor_bulb2',null);if(l===null){l=nMerge(S.get('alnoor_bulb',[]).map(t=>({i:nHash(t),t,c:0})),[]);S.set('alnoor_bulb2',l)}return l};
const nSet=l=>{S.set('alnoor_bulb2',l);S.set('alnoor_bulb',l.filter(x=>!x.x).map(x=>x.t))};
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
  if(a.pub||b.pub){const pa=a.pub||{},pb=b.pub||{},base=(pb.u||0)>=(pa.u||0)?pb:pa,nn=nMerge(nnOf(pa),nnOf(pb));o.pub={...base,nn,n:nn.filter(x=>!x.x).map(x=>x.t)}}   /* नोट: दोनों तरफ़ के जुड़ें, हटाए हुए हटे रहें */
  if(a.pm||b.pm)o.pm=((b.pm||{}).u||0)>=((a.pm||{}).u||0)?b.pm:a.pm;   /* उस्ताद का पैग़ाम: जो नया हो वही रहे */
  return o;
};
const KD={e:['📝',()=>Z('امتحان','इम्तिहान','Imtihan','Exam')],p:['🎯',()=>Z('تعلیمی منصوبہ','तालीमी प्लान','Taleemi plan','Study plan')]};
const BOOKS=['نورانی قاعدہ','روزۃ الاطفال','تعلیم الدین','قرآن شریف','عم پارہ','اردو','اردو نورانی قاعدہ','ہندوستانی قاعدہ','اردو زبان کی پہلی'];
const rows=(sid,t)=>Object.entries(((all()[sid]||{}).log)||{}).filter(x=>x[1]&&x[1].t===t&&!x[1].del).sort((a,b)=>String(b[1].d).localeCompare(String(a[1].d))||b[0].localeCompare(a[0]));
const line=r=>{const mk=(r.mk!==''&&r.mk!=null&&r.mt)?r.mk+'/'+r.mt:'';return `<b>${fdd(r.d)}</b> ${E([r.b,r.x,mk,r.p!==''&&r.p!=null?r.p+'%':'',r.r].filter(Boolean).join(' — '))}`};
const kidName=sid=>{const k=DataSrc.get().students.find(x=>String(x.id)===String(sid));return k?k.name:''};
const lsw=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
const lsr=k=>{try{return localStorage.getItem(k)}catch(e){return null}};

/* ---------- Cloud भेजने का हिसाब: "बदला हुआ" निशान पक्का रखना ---------- */
let DT=0;
const dirty=ids=>{
  clearTimeout(DT);DT=setTimeout(()=>{try{window.autoSync&&autoSync()}catch(e){}setTimeout(()=>{if(Object.keys(S.get(DRK,{})).length)try{window.autoSync&&autoSync()}catch(e){}},6000)},1500);   /* बदलते ही ~2 सेकंड में Cloud को */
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
      try{if(typeof feedSync==='function')feedSync()}catch(e){}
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
/* ===== लाइव सिंक: private/live में हर बदले बच्चे की एक "घंटी"; दूसरा फ़ोन सिर्फ़ उसी को पढ़ता है ===== */
const LB='alnoor_lb',LS='alnoor_live_seen';
const st8=x=>JSON.stringify(x,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort()):v);
/* तीन-तरफ़ा मेल: इस फ़ोन ने जो बदला वह रहे, बाक़ी Cloud वाला */
const m3=(b={},l={},c={})=>{const o={};new Set([...Object.keys(l),...Object.keys(c)]).forEach(k=>{const v=st8(l[k])===st8(b[k])?c[k]:l[k];if(v!==undefined)o[k]=v});return o};
/* इस फ़ोन के कार्ड में कोई बड़ी चीज़ (plan, nis…) दिखे ही नहीं जबकि Cloud में है, तो उसे मिटाना नहीं, Cloud वाली रखनी है */
const keep=(m,l,c)=>{if(!c||!l)return m;const o={...m};for(const k in c)if(l[k]===undefined&&o[k]===undefined&&c[k]&&typeof c[k]==='object')o[k]=c[k];return o};
const byId=f=>Object.fromEntries((f||[]).map(x=>[x.id,x]));
const local=(db,id)=>{const s=db.students.find(x=>String(x.id)===id),a={};for(const k in db.att)if(db.att[k][id]!==undefined)a[k]=db.att[k][id];return{s,a,f:db.fees.filter(x=>String(x.sid)===id)}};
/* Cloud वाले को इस फ़ोन के डेटा में जोड़ता है और जुड़ा हुआ लौटाता है */
const join=(id,cl)=>{
  const db=DataSrc.get(),B=S.get(LB,{}),b=B[id]||{},l=local(db,id),before=st8(l);
  const s=keep(m3(b.s,l.s,cl.s),l.s,cl.s),a=m3(b.a,l.a,cl.a),f=Object.values(m3(byId(b.f),byId(l.f),byId(cl.f)));
  const i=db.students.findIndex(x=>String(x.id)===id);if(i<0)db.students.push(s);else db.students[i]=s;
  if(db.cnt&&db.cnt.s<=+id)db.cnt.s=+id+1;
  for(const k in l.a)if(!(k in a))delete db.att[k][id];
  for(const k in a)(db.att[k]=db.att[k]||{})[id]=a[k];
  db.fees=db.fees.filter(x=>String(x.sid)!==id).concat(f);
  B[id]={s:cl.s,a:cl.a,f:cl.f};S.set(LB,B);
  const changed=st8(local(db,id))!==before;
  if(changed)S.set(DK,db);
  return{s,a,f,changed};
};
const ring=async(h,key)=>{
  const v=Date.now()+'-'+Math.random().toString(36).slice(2,6);
  const r=await fetch(FS+'private/live?updateMask.fieldPaths='+key,{method:'PATCH',headers:h,body:JSON.stringify({fields:{[key]:{stringValue:v}}})});
  if(r.ok){const seen=S.get(LS,{});seen[key]=v;S.set(LS,seen)}else throw Error('Cloud error '+r.status);
};
{
  const put0=window.fsPut;
  window.fsPut=async function(h,path,mobile,obj){
    if(!String(path).startsWith('students/'))return put0.call(this,h,path,mobile,obj);
    const id=path.split('/')[1];
    const res=await fetch(FS+path,{headers:{Authorization:h.Authorization}});
    let cl=null;
    if(res.ok){try{cl=JSON.parse((await res.json()).fields.j.stringValue)}catch(e){}}
    else if(res.status!==404)throw Error('Cloud error '+res.status);
    const R=all();R[id]=merge((cl&&cl.r)||{},R[id]);S.set(RK,R);
    obj={...obj,r:R[id]};
    if(cl&&cl.s){
      const m=join(id,cl);obj={...obj,s:m.s,a:m.a,f:m.f};
      if(m.changed)showNew();
      /* Cloud में पहले से यही है तो दोबारा न लिखें, न घंटी बजाएँ */
      if(st8([obj.s,obj.a,obj.f,obj.r,obj.b,obj.h])===st8([cl.s,cl.a,cl.f,cl.r,cl.b,cl.h]))return;
    }
    await put0.call(this,h,path,mobile,obj);
    const B=S.get(LB,{});B[id]={s:obj.s,a:obj.a,f:obj.f};S.set(LB,B);
    await ring(h,'s'+id);
  };
}
/* नया डेटा आया: खुली स्क्रीनें ताज़ा करें (लिखते समय स्क्रीन नहीं छेड़ते) */
const showNew=()=>{
  OV.forEach(o=>{if(!o.el.contains(document.activeElement))o.refresh&&o.refresh()});
  try{const w=document.getElementById('f-mgmt').contentWindow,t=w.document.activeElement;w.eval('db=load()');if(!t||!/INPUT|TEXTAREA|SELECT/.test(t.tagName))w.eval('render()')}catch(e){}
};
let LV=false;
async function live(){
  if(LV||document.visibilityState!=='visible'||!navigator.onLine||!sess||sess.role!=='teacher'||!S.get('alnoor_rt','')||!S.get('alnoor_sent',{})['private/core'])return;
  LV=true;
  try{
    const h=await fsHead(),r=await fetch(FS+'private/live',{headers:h});
    if(r.ok){
      const F=(await r.json()).fields||{};let ch=false;
      for(const key in F){
        const v=F[key].stringValue;if(S.get(LS,{})[key]===v)continue;
        {
          const id=key.slice(1),q=await fetch(FS+'students/'+id,{headers:h});if(!q.ok)continue;
          const cl=JSON.parse((await q.json()).fields.j.stringValue),R=all(),x=merge(cl.r||{},R[id]);
          if(st8(x)!==st8(R[id])){R[id]=x;S.set(RK,R);ch=true}
          if(cl.s&&join(id,cl).changed)ch=true;
        }
        const seen=S.get(LS,{});seen[key]=v;S.set(LS,seen);
      }
      if(ch)showNew();
    }
  }catch(e){}
  LV=false;
}
setInterval(live,30000);setTimeout(live,7000);
document.addEventListener('visibilitychange',live);
/* हाज़िरी/फ़ीस दूसरे फ़्रेम में सेव होती है: 3 सेकंड में Cloud भेज दें */
{let t;addEventListener('storage',e=>{if(e.key===DK){clearTimeout(t);t=setTimeout(()=>{if(window.autoSync)autoSync()},3000)}})}
/* "Cloud से डेटा लाएँ" के बाद पुराना आधार मिटा दें */
if(window.cloudLoad){const c0=window.cloudLoad;window.cloudLoad=function(){localStorage.removeItem(LB);return c0.apply(this,arguments)}}

/* टीचर: नए फ़ोन/दोबारा लॉग-इन पर Cloud का रिकॉर्ड इस फ़ोन में जोड़ लाओ */
let TP=0,TB=false;
async function tPull(force){
  if(TB||!navigator.onLine||!sess||sess.role!=='teacher'||!S.get('alnoor_rt',''))return false;
  /* सारे बच्चे पढ़ना महँगा है (हर बच्चा = 1 read): 6 घंटे में एक ही बार; गड़बड़ (429) हो तो 30 मिनट बाद */
  if(Date.now()<S.get('alnoor_tpn',0))return false;
  S.set('alnoor_tpn',Date.now()+5*60000);
  TB=true;let changed=false,ch={};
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
          if(JSON.stringify(m)!==JSON.stringify(R[j.s.id])){R[j.s.id]=m;ch[j.s.id]=m;changed=true}
        }catch(e){}
      }
      /* हर पन्ना आते ही फ़ोन में सेव (बीच में नेट अटके तो पढ़ा हुआ बेकार न जाए); ताज़ा डेटा में जोड़कर, ताकि इसी बीच की आपकी एंट्री न मिटे */
      if(Object.keys(ch).length){const F=all();for(const id in ch)F[id]=merge(ch[id],F[id]);S.set(RK,F);ch={}}
      tk=p.nextPageToken;
    }while(tk);
    if(changed)OV.forEach(o=>o.refresh&&o.refresh());
    S.set('alnoor_tpf',0);S.set('alnoor_tpn',Date.now()+6*3600000);
  }catch(e){
    /* फ़ेल हुआ तो 5 → 15 → 30 मिनट में दोबारा (429 पर 30 मिनट); चुप नहीं रहना */
    const n=S.get('alnoor_tpf',0)+1;S.set('alnoor_tpf',n);
    S.set('alnoor_tpn',Date.now()+(String(e&&e.message)==='429'?30:[5,15,30][Math.min(n-1,2)])*60000);
    if(n>=2)try{toast('⚠️ '+Z('ڈیٹا پورا نہیں آیا، دوبارہ کوشش ہوگی','डेटा पूरा नहीं आया, दोबारा कोशिश होगी','Data poora nahi aaya, dobara koshish hogi','Data did not load fully, will retry'))}catch(_){}
    if(changed)OV.forEach(o=>o.refresh&&o.refresh());
  }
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
/* एक बार लिखा नाम/बैच हर पन्ने पर बना रहे */
const SF={q:'',bat:''};
document.head.insertAdjacentHTML('beforeend',`<style>body .rcv.cmp{font-size:14px;line-height:1.35}body .rcv.cmp .btn{min-height:36px!important;height:auto!important;padding:5px 8px!important;font-size:14px!important;line-height:1.25!important;margin:2px 0!important;border-radius:8px!important;border-width:1px!important;box-shadow:none!important;transform:none!important}body .rcv.cmp .rf{min-height:38px!important;height:38px;padding:4px 8px!important;margin:2px 0!important;font-size:14px!important;border-radius:8px!important}body .rcv.cmp textarea.rf{height:auto}body .rcv.cmp .rc{padding:6px 10px!important;margin:4px 0!important;border-radius:8px!important}body .rcv.cmp small{font-size:12px}</style>`);
function mkOv(kind,cleanup,refresh){
  if(OV.some(o=>o.kind===kind))return null;
  const el=document.createElement('div');
  el.className='rcv'+(['nis','plan'].includes(kind)?' cmp':'');el.dir=LG==='ur'?'rtl':'ltr';el.style.zIndex=9990+OV.length;
  const o={kind,el,refresh,close(){const i=OV.indexOf(o);if(i<0)return;OV.splice(i,1);try{cleanup&&cleanup()}catch(e){}el.remove();window.__sfSync&&window.__sfSync()}};
  OV.push(o);document.body.appendChild(el);return o;
}
const hdr=t=>`<div class="rtop rbar"><button class="rx" type="button" aria-label="Back">${LG==='ur'?'→':'←'}</button><b>${t}</b><button type="button" class="gb" onclick="pickLang()" aria-label="Language">🌐</button>${sess&&sess.role!=='guest'?'<button type="button" class="gb" onclick="openSet()" aria-label="Settings">⚙️</button>':''}</div>`;
document.head.insertAdjacentHTML('beforeend',`<style>.rcv .rtop.rbar{display:flex;align-items:center;gap:8px;position:sticky;top:-10px;margin:-10px -10px 10px;padding:10px;background:#14532d;border-bottom:2px solid #c9a24a}.rcv.rfull .rtop.rbar{position:static;margin:0}.rbar b{flex:1;color:#fff!important}.rbar button{flex:none;width:42px;height:42px;padding:0;border-radius:11px;border:1.5px solid #c9a24a;background:#1d7a43;color:#fff;font-size:20px}.rbar .rx{border:0;background:none;font-size:26px}#lgp,#set{z-index:10050!important}</style>`);
/* ज़ुबान बदलने पर खुला पन्ना नई ज़ुबान में दोबारा खुले */
{const set0=window.setL;
  const mahLang=o=>{o.el.dir=LG==='ur'?'rtl':'ltr';const b=o.el.querySelector('.rbar b'),x=o.el.querySelector('.rx');if(b)b.textContent='📖 '+Z('محفوظات','महफ़ूज़ात','Mahfuzat','Mahfuzat');if(x)x.textContent=LG==='ur'?'→':'←';try{o.el.querySelector('iframe').contentWindow.location.hash=LG}catch(e){}};
  window.setL=function(l){const top=OV.length?OV[OV.length-1]:null;
    if(top&&top.kind==='mah'&&OV.length===1){set0(l);mahLang(top);return}   /* पन्ना दोबारा नहीं खुलता: वहीं ज़बान बदलती है */
    const ks=OV.map(o=>o.kind);OV.slice().reverse().forEach(o=>o.close());set0(l);
    ks.forEach(k=>{try{if(k==='mah')openMahfuzat();else if(k==='nmz')openNamaz();else if(k==='hist')openHist();else if(k.startsWith('rec-'))openRec(k.slice(4));else if(k==='nis')openNisab(window.__nisSid);else if(k==='plan')openPlan(window.__planSid)}catch(e){}})};}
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
  let f=null,seen={d:'{}',u:'[]'},touched=false,iv=0,gen=0,wt0=0,why='',why0='',bu='',lw=null;
  const tick=()=>{
    if(!teacher||!sid)return;
    const d=lsr('r1dates')||'{}',u=lsr('r1custom')||'[]';
    if(d!==seen.d||u!==seen.u){seen={d,u};touched=true;try{mahPut(sid,JSON.parse(d),JSON.parse(u))}catch(e){}}
  };
  const onSt=e=>{if(e.key==='r1dates'||e.key==='r1custom')tick()};
  const load=(tries=0)=>{
    const my=++gen;clearTimeout(wt0);if(lw){lw.remove();lw=null}if(!tries)why0='';if(f)f.remove();if(bu){try{URL.revokeObjectURL(bu)}catch(e){}bu=''}
    if(sid){
      if(!lsr('alnoor_mah_old'))lsw('alnoor_mah_old',JSON.stringify({d:lsr('r1dates'),u:lsr('r1custom')}));
      const m=mahOf(sid);seen={d:JSON.stringify(m.d||{}),u:JSON.stringify(m.u||[])};lsw('r1dates',seen.d);lsw('r1custom',seen.u);
    }else{lsw('r1dates');lsw('r1custom')}
    window.ALMAH=teacher?{sid:sid&&String(sid),kids:kids.map(k=>({id:String(k.id),n:k.name,b:(DataSrc.get().batches.find(b=>String(b.id)===String(k.bid))||{}).name||''})),
      tl:()=>(DataSrc.get().set.mtr||[]).slice(),ts:l=>saveSet(D=>{D.set.mtr=l}),
      d:id=>mahOf(id).d||{},
      put:(id,d)=>{mahPut(id,d,mahOf(id).u||[]);touched=true;if(String(id)===String(sid)){seen.d=JSON.stringify(d);lsw('r1dates',seen.d)}},
      pick:id=>{tick();sid=window.__mahSid=id;touched=false;load()}}:null;
    f=document.createElement('iframe');f.title='mahfuzat';f.style.cssText='flex:1;border:0;width:100%';
    lw=document.createElement('div');lw.style.cssText='text-align:center;padding:24px;opacity:.7';lw.textContent='⏳ '+Z('کھل رہا ہے…','खुल रहा है…','Khul raha hai…','Loading…');o.el.appendChild(lw);
    let ld=false;
    const chk=()=>{try{const d=f.contentDocument;if(!(d&&d.body))return[false,'nobody'];const n=d.documentElement.innerHTML.length;if(d.getElementById('shell'))return[false,'shell'];const m=d.getElementById('m');if(!m||m.innerHTML.length<200)return[false,'blank'+(m?m.innerHTML.length:'-')];return[n>5000,'len'+n]}catch(e){return[false,'xorigin']}};
    const bad=()=>{if(my!==gen)return;clearTimeout(wt0);if(lw){lw.remove();lw=null}if(f)f.remove();if(tries<1){why0=why;f=null;setTimeout(()=>{if(my===gen)load(tries+1)},1500);return}const d=document.createElement('div');d.className='rc';d.style.cssText='text-align:center;padding:24px';
      d.innerHTML='<p>'+Z('صفحہ نہیں کھلا (انٹرنیٹ سست ہے)','पन्ना नहीं खुल पाया (इंटरनेट धीमा है)','Panna nahi khul paya (internet dheema hai)','The page did not open (slow internet)')+'</p><button class="btn" type="button">🔄 '+Z('دوبارہ کوشش کریں','दोबारा कोशिश करें','Dobara koshish karein','Try again')+'</button><div style="opacity:.55;font-size:11px;margin-top:8px">'+(why0?why0+' › ':'')+why+'</div>';
      d.querySelector('button').onclick=()=>load();o.el.appendChild(d);f=d};
    const wt=wt0=setTimeout(()=>{if(ld||my!==gen)return;const [ok,wy]=chk();why=why&&wy==='nobody'?why:wy;if(ok)f.onload();else bad()},18000);   /* पन्ना आ चुका हो पर फ़ॉन्ट देर करें तो ग़लत एरर न दिखाओ; पुराने लोड का टाइमर नए पन्ने को न मारे */
    f.onload=()=>{
      if(ld||my!==gen)return;ld=true;clearTimeout(wt);if(lw){lw.remove();lw=null}
      {const [ok,wy]=chk();why=wy;if(!ok)return bad()}   /* ख़ाली/एरर पन्ना, या ग़लती से पूरा ऐप खुल जाए तो फिर कोशिश का बटन */
      if(teacher)return;
      try{
        const w=f.contentWindow,d=f.contentDocument,st=d.createElement('style');
        st.textContent='#bar,[data-ed],.r>nav,[data-a],nav:has([data-v]){display:none!important}[data-k],[data-f]{pointer-events:none!important}';
        d.head.appendChild(st);
        if(parent){const d0=w.draw;w.draw=function(){d0.apply(this,arguments);fixParent(d)};w.V=1;w.draw()}   /* वालिदैन को "अभी का सबक़ / पिछले सबक़" वाला व्यू */
      }catch(e){}
    };
    /* पन्ना सीधे iframe के पते से नहीं, पहले fetch से मँगाकर खोलते हैं: नेविगेशन वाला रास्ता कई फ़ोन में फ़ेल हो रहा था */
    if(tries){f.src='mahfuzat.html?r='+Date.now()+'#'+LG;o.el.appendChild(f);return}
    (async()=>{
      try{
        const r=await fetch('mahfuzat.html');
        if(!r.ok){why='http'+r.status;throw 0}
        let t=await r.text();
        if(my!==gen)return;
        if(t.length<5000||t.indexOf('id=\"shell\"')>=0){why='len'+t.length;throw 0}
        t=t.replace('href=\"mahfuzat-img.css\"','href=\"'+new URL('mahfuzat-img.css',location.href).href+'\"');
        bu=URL.createObjectURL(new Blob([t],{type:'text/html'}));
        f.src=bu+'#'+LG;
        o.el.appendChild(f);
      }catch(e){if(my===gen){why=why||('err '+((e&&e.message)||e));bad()}}
    })();
  };
  const o=mkOv('mah',()=>{if(bu){try{URL.revokeObjectURL(bu)}catch(e){}}tick();clearInterval(iv);removeEventListener('storage',onSt);lsw('r1dates');lsw('r1custom');if(typeof autoSync==='function')autoSync()},()=>{if(touched)return;if(f&&f.tagName==='IFRAME'){const m=sid?mahOf(sid):null;if(!sid||(JSON.stringify(m.d||{})===seen.d&&JSON.stringify(m.u||[])===seen.u))return}load()});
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
const hIn=(sid,m,only)=>{
  const nz=(all()[sid]||{}).namaz||{},ds=Object.keys(nz).filter(d=>d.startsWith(m)).sort().reverse();
  const read=cnt(nz,ds);
  let h=ds.length&&(!only||only==='n')?`<div style="margin-top:6px"><b>🕌 ${NM()}</b> — ${read} / ${ds.length*5}</div>`+ds.map(d=>`<div class="rrow"><span>${fdd(d)}</span><span dir="ltr">${String(nz[d]).replace(/1/g,'✅').replace(/0/g,'❌')}</span></div>`).join(''):'';
  ['p','e','m'].filter(t=>!only||only===t).forEach(t=>{const l=rows(sid,t).filter(x=>String(x[1].d).startsWith(m));if(l.length)h+=`<div style="margin-top:8px"><b>${KD[t][0]} ${KD[t][1]()}</b>${l.map(([,r])=>`<div class="rl">${line(r)}</div>`).join('')}</div>`});
  return h;
};
const hHtml=(sid,keep,open)=>{
  const ms=HM(sid);
  if(!ms.length)return `<div class="rc">—</div>`;
  return `<div style="display:flex;gap:8px;margin:6px 0"><button class="rbtn" type="button" id="rha" style="flex:1;margin:0">☑ ${Z('سب چنیں','सब चुनें','Sab chunein','Select all')}</button><button class="rbtn pri" type="button" id="rhp" style="flex:1;margin:0">🖨️ PDF</button></div>`+
  ms.map(m=>`<div class="rc"><label style="display:flex;gap:10px;align-items:center"><input type="checkbox" class="rhm" value="${m}" ${keep&&keep.has(m)?'checked':''} style="width:22px;height:22px"><b>${E(mname(m))}</b></label><details data-m="${m}" ${open&&open.has(m)?'open':''}><summary>${Z('دیکھیں','देखें','Dekhein','View')}</summary>${hIn(sid,m)}</details></div>`).join('');
};
const signH=()=>{const s=S.get('alnoor_sign','');return `<div style="text-align:right;margin:24px 8px 0;break-inside:avoid">${s?`<img src="${s}" style="height:48px;max-width:150px;mix-blend-mode:multiply"><br>`:''}<small>Authorised Sign.</small></div>`};
const hPdf=(sid,ms)=>{
  if(!ms.length)return toast('⚠️ '+Z('مہینہ چنیں','महीना चुनें','Mahina chunein','Select a month'));
  const db=DataSrc.get(),nm=kidName(sid);
  const sheet=m=>`<div class="sheet"><img class="logo lg-img" style="width:64px;height:64px;border-radius:50%;object-fit:cover;display:block;margin:0 auto" alt=""><h3 style="text-align:center;color:var(--p)">${E(db.set.name)}</h3><h3 style="margin:6px 0">${E(nm)} — ${E(mname(m))}</h3>${hIn(sid,m)}${signH()}</div>`;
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
  o.el.innerHTML=hdr('📚 '+Z('مکمل ریکارڈ','पूरा रिकॉर्ड','Poora record','Full record'))+`<select id="rh_s" class="rf">${kids.map(k=>`<option value="${E(k.id)}" ${String(k.id)===String(sid0)?'selected':''}>${E(k.name)}</option>`).join('')}</select><div id="rh_h"></div><div class="rc"><input id="rh_m" type="month" class="rf" value="${today().slice(0,7)}"><select id="rh_o" class="rf"><option value="">${Z('سب کچھ','सब कुछ','Sab kuchh','Everything')}</option><option value="n">${NM()}</option>${['e','p'].map(t=>`<option value="${t}">${KD[t][1]()}</option>`).join('')}</select><button id="rh_all" class="btn alt" type="button" style="width:100%">🖨️ ${Z('تمام بچوں کی PDF','सब बच्चों की PDF','Sab bachchon ki PDF','All students PDF')}</button></div>`;
  const q=i=>o.el.querySelector(i),go=()=>hMount(q('#rh_h'),q('#rh_s').value);
  q('.rx').onclick=o.close;q('#rh_s').onchange=go;q('#rh_all').onclick=()=>hAll(q('#rh_m').value,q('#rh_o').value);go();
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
  return HOMECSS+tb+`<div class="rnds">${rb('openMahfuzat()','📖',Z('محفوظات','महफ़ूज़ात','Mahfuzat','Mahfuzat'))}${rb('openNamaz()','🕌',NM())}${Object.keys(KD).map(t=>rb(`openRec('${t}')`,KD[t][0],KD[t][1]())).join('')}${rb('chatList()','💬',Z('پیغام','पैग़ाम','Paigham','Message'))}${rb('openBulb()','💡',BL())}${rb('openUrdu()','🔤','اردو')}${rb('openCal()','📅',Z('کیلنڈر','कैलेंडर','Calendar','Calendar'))}</div>`+oa;
};

/* ---------- उर्दू सीखें: अल नूर उर्दू क़ायदा (urdu-qaida.html) ---------- */
window.openUrdu=function(){
  const o=mkOv('urdu',null,null);if(!o)return;
  o.el.style.cssText+=';display:flex;flex-direction:column;overflow:hidden';
  o.el.innerHTML=hdr('🔤 اردو / उर्दू सीखें')+'<iframe src="urdu-qaida.html" title="उर्दू क़ायदा" style="flex:1;width:100%;min-height:0;border:0"></iframe>';
  o.el.querySelector('.rx').onclick=o.close;
};

/* ---------- तालीम के पन्ने की तहरीर उस्ताद ख़ुद बदले (इसी फ़ोन में) ---------- */
setInterval(()=>{
  const f=document.getElementById('f-edu');let d;try{d=f&&f.contentDocument}catch(e){}
  if(!d||!d.body||!d.getElementById('v-home'))return;
  if(d.__ed)return;
  d.__ed=1;
  const skipN=n=>{const p=n.parentNode;return !p||/^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION|NOSCRIPT)$/.test(p.tagName)};
  const apply=()=>{const m=S.get('alnoor_edits',{}),w=d.createTreeWalker(d.body,4);let n;   /* हर टेक्स्ट-टुकड़ा, चाहे बटन/बोल्ड/आइकन के साथ हो */
    while(n=w.nextNode()){
      if(skipN(n))continue;
      if(n.__n===undefined||n.nodeValue!==n.__n){n.__o=n.nodeValue;n.__n=n.nodeValue}
      const k=n.__o.trim();if(!k)continue;
      const nv=m[k]?n.__o.replace(k,()=>m[k]):n.__o;
      if(n.nodeValue!==nv)n.nodeValue=nv;n.__n=nv}};
  d.__apply=apply;
  let t;new d.defaultView.MutationObserver(()=>{clearTimeout(t);t=setTimeout(apply,200)}).observe(d.body,{childList:true,subtree:true,characterData:true});
  apply();
},1500);

/* ---------- सर्टिफ़िकेट: रिकॉर्ड में दर्ज, गार्जियन भी download करे ---------- */
window.recCert=(sid,book,date)=>{if(!sess||sess.role!=='teacher')return;const R=all(),x=R[sid]=merge({},R[sid]);
  x.log['c_'+encodeURIComponent(book).replace(/'/g,'%27')]={t:'c',d:today(),b:book,x:date};S.set(RK,R);dirty(sid);cloudSave(true)};
window.openCert=async function(sid,key){
  const r=((all()[sid]||{}).log||{})[key];if(!r)return;
  const o=mkOv('cert',null,null);if(!o)return;
  o.el.innerHTML=hdr('🏅')+'<div class="rc">…</div>';o.el.querySelector('.rx').onclick=o.close;
  const u=await drawCert(kidName(sid),r.b,r.x);
  const pu=await certPdf(u);
  o.el.querySelector('.rc').innerHTML=`<img src="${u}" style="width:100%"><a class="btn" download="certificate.pdf" href="${pu}">⬇️ PDF ${Z('ڈاؤن لوڈ','डाउनलोड','Download','Download')}</a><a class="btn alt" target="_blank" rel="noopener" href="${pu}">👁️ PDF</a><a class="btn alt" download="certificate.png" href="${u}">🖼️ PNG</a>`;
};

/* ---------- 💡 और ✏️ सब तक: हर बच्चे के रिकॉर्ड के साथ Cloud पर ---------- */
const pubCur=()=>JSON.stringify(nGet())+'|'+JSON.stringify(S.get('alnoor_edits',{}));
const mkPub=u=>{const nn=nGet();return{u,n:nn.filter(x=>!x.x).map(x=>x.t),nn,e:S.get('alnoor_edits',{})}};
const pubPush=auto=>{
  if(!sess||sess.role!=='teacher')return;
  const pub=mkPub(Date.now()),R=all(),ids=DataSrc.get().students.filter(s=>s.active).map(s=>String(s.id));
  ids.forEach(i=>{R[i]=merge({},R[i]);R[i].pub=pub});S.set(RK,R);S.set('alnoor_pubu',pub.u);S.set('alnoor_pubsnap',pubCur());dirty(ids);cloudSave(true);
};
const pubSend=()=>pubPush(false);
/* अपने-आप: नोट बदले हों, या कोई (नया) बच्चा ताज़ा नोट/पैग़ाम के बिना हो, तो सबको पहुँचा दो */
const feedSync=()=>{
  if(!sess||sess.role!=='teacher')return;
  const cur=pubCur(),sn=S.get('alnoor_pubsnap',null);
  if(sn===null?nGet().length>0:sn!==cur){pubPush(true);return}
  const pu=S.get('alnoor_pubu',0),pmu=S.get('alnoor_pmu',0),R=all(),act=DataSrc.get().students.filter(s=>s.active).map(s=>String(s.id)),ids=new Set();
  if(pu){const pub=mkPub(pu);act.forEach(i=>{const p=(R[i]||{}).pub;if(!(p&&p.nn&&(p.u||0)>=pu)){R[i]=merge({},R[i]);R[i].pub=pub;ids.add(i)}})}
  if(pmu){const pm={t:S.get('alnoor_msg',''),u:pmu};act.forEach(i=>{const p=(R[i]||{}).pm;if(!(p&&(p.u||0)>=pmu)){R[i]=merge({},R[i]);R[i].pm=pm;ids.add(i)}})}
  if(ids.size){S.set(RK,R);dirty([...ids])}
};
/* 💬 उस्ताद का आम पैग़ाम: हर बच्चे के रिकॉर्ड के साथ (नया Firebase नियम/दस्तावेज़ नहीं चाहिए) */
window.pubMsg=()=>{
  if(!sess||sess.role!=='teacher')return;
  const t=S.get('alnoor_msg','');if(t===S.get('alnoor_pmsent',''))return;
  const u=Date.now(),R=all(),ids=DataSrc.get().students.filter(s=>s.active).map(s=>String(s.id));
  ids.forEach(i=>{R[i]=merge({},R[i]);R[i].pm={t,u}});
  S.set(RK,R);S.set('alnoor_pmsent',t);S.set('alnoor_pmu',u);dirty(ids);cloudSave(true);
};
const pubGet=()=>{
  {let q=null;Object.values(all()).forEach(x=>{if(x&&x.pm&&(!q||x.pm.u>q.u))q=x.pm});
   if(q&&q.u>S.get('alnoor_pmu',0)){S.set('alnoor_pmu',q.u);S.set('alnoor_msg',q.t||'');S.set('alnoor_pmsent',q.t||'');try{if(sess&&sess.role==='parent'&&window.renderPar)renderPar()}catch(e){}}}
  let U=[],pu=0,pe={};
  Object.values(all()).forEach(x=>{if(x&&x.pub){U=nMerge(U,nnOf(x.pub));if((x.pub.u||0)>=pu){pu=x.pub.u||0;pe=x.pub.e||{}}}});
  if(!pu)return;
  {const loc=nGet(),mg=nMerge(loc,U),T=!!sess&&sess.role==='teacher';
   const ch=JSON.stringify(mg)!==JSON.stringify(loc),ech=!T&&JSON.stringify(pe)!==JSON.stringify(S.get('alnoor_edits',{}));
   if(pu>S.get('alnoor_pubu',0))S.set('alnoor_pubu',pu);
   if(!ch&&!ech)return;
   if(ch)nSet(mg);if(ech)S.set('alnoor_edits',pe);
   if(T&&JSON.stringify(mg)===JSON.stringify(U))S.set('alnoor_pubsnap',pubCur())}   /* इस फ़ोन में अलग कुछ नहीं तो वापस भेजने की ज़रूरत नहीं */
  const f=document.getElementById('f-edu');try{f.contentDocument.__apply()}catch(e){}
};
setInterval(pubGet,3000);

/* ---------- कैलेंडर: अंग्रेज़ी + हिजरी ---------- */
window.openCal=function(){
  const o=mkOv('cal',null,null);if(!o)return;let k=0;
  const TCH=!!sess&&sess.role==='teacher'; /* चाँद का फ़र्क़ सिर्फ़ टीचर बदले */
  const draw=()=>{
    const adj=+S.get('alnoor_hadj',0),loc={ur:'ur',hi:'hi',ro:'en',en:'en'}[LG]||'hi';
    const H=(d,f)=>new Intl.DateTimeFormat(loc+'-u-ca-islamic-umalqura-nu-latn',f).format(new Date(d.getTime()+adj*864e5));
    const n=new Date(),first=new Date(n.getFullYear(),n.getMonth()+k,1,12),y=first.getFullYear(),m=first.getMonth(),days=new Date(y,m+1,0).getDate();
    let cells='<div></div>'.repeat(first.getDay());
    for(let i=1;i<=days;i++){const d=new Date(y,m,i,12),now=d.toDateString()===n.toDateString();cells+=`<div style="border:1px solid #ddd;border-radius:8px;text-align:center;padding:5px 0;${now?'background:#14532d;color:#fff':''}"><b>${i}</b><br><small>${H(d,{day:'numeric'})}</small></div>`}
    const M={month:'long',year:'numeric'};
    o.el.innerHTML=hdr('📅')+`<div class="rc" style="text-align:center"><b>${first.toLocaleDateString(loc,M)}</b><br>${H(first,M)} – ${H(new Date(y,m,days,12),M)}</div><div dir="ltr" style="display:grid;grid-template-columns:repeat(7,1fr);gap:3px">${['Su','Mo','Tu','We','Th','Fr','Sa'].map(x=>`<small style="text-align:center">${x}</small>`).join('')}${cells}</div><div style="display:flex;gap:8px;direction:ltr;margin-top:8px"><button class="btn alt" type="button" data-k="-1" style="flex:1">←</button><button class="btn alt" type="button" data-k="1" style="flex:1">→</button></div>${TCH?`<div class="rc">${Z('چاند کے حساب سے','चाँद के हिसाब से','Chaand ke hisaab se','Moon-sighting adjust')}: <button type="button" data-a="-1">−1</button> <b>${adj}</b> <button type="button" data-a="1">+1</button></div>`:''}`;
    o.el.querySelector('.rx').onclick=o.close;
    o.el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{k+=+b.dataset.k;draw()});
    o.el.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{if(!TCH)return;S.set('alnoor_hadj',Math.max(-2,Math.min(2,adj+ +b.dataset.a)));draw();try{autoSync()}catch(e){}});
  };
  draw();
};

/* ---------- 🔔 घंटी: पैरेंट को क्या-क्या नया आया (सबक़, इम्तिहान, पैग़ाम, प्लान, नोट्स, उस्ताद का पैग़ाम) ---------- */
const SEEN2='alnoor_seen2';
const feedItems=()=>{
  const out=[],kids=DataSrc.get().students,multi=kids.length>1;
  kids.forEach(s=>{const sid=String(s.id),nm=multi?E(s.name)+' — ':'';
    ['e','p'].forEach(t=>rows(sid,t).forEach(([k,r])=>out.push({k:'L'+sid+':'+k,w:parseInt(k,36)||0,x:KD[t][0]+' '+nm+line(r)})));
    rows(sid,'c').forEach(([k,c])=>out.push({k:'L'+sid+':'+k,w:parseInt(k,36)||0,x:'🏅 '+nm+E(c.b)}))});
  const pu=S.get('alnoor_pubu',0);S.get('alnoor_bulb',[]).forEach((x,i)=>out.push({k:'N'+x,w:pu-i,x:'💡 '+E(x)}));
  const m=S.get('alnoor_msg',''),mu=S.get('alnoor_pmu',0);if(m)out.push({k:'G'+mu,w:mu,x:'💬 '+E(m)});
  return out.sort((a,b)=>b.w-a.w);
};
const bellNew=()=>{
  const it=feedItems(),sn=S.get(SEEN2,null);
  if(sn===null){if(it.length||S.get(LPK,0))S.set(SEEN2,it.map(x=>x.k));return{n:0,it:[],all:it}}   /* पहली बार: जो पहले से है वह "नया" नहीं */
  const ss=new Set(sn),nw=it.filter(x=>!ss.has(x.k));return{n:nw.length,it:nw,all:it};
};
const bellSeen=()=>{const it=feedItems();S.set(SEEN2,[...new Set([...it.map(x=>x.k),...S.get(SEEN2,[])])].slice(0,600))};
window.openBell=function(){
  if(!sess||sess.role!=='parent')return;
  const o=mkOv('bell',null,null);if(!o)return;
  const b=bellNew(),nw=new Set((b.it||[]).map(x=>x.k)),l=(b.all||[]).slice(0,40);
  o.el.innerHTML=hdr('🔔 '+Z('نئی چیزیں','नई चीज़ें','Nayi cheezein','What’s new'))+(l.length?l.map(x=>`<div class="rc" style="white-space:pre-wrap">${nw.has(x.k)?'🔴 ':''}${x.x}</div>`).join(''):'<div class="rc">—</div>');
  o.el.querySelector('.rx').onclick=o.close;
  bellSeen();bellDraw();
};
const bellDraw=()=>{
  const hd=document.getElementById('hd');if(!hd)return;
  let b=document.getElementById('rbell');
  if(!sess||sess.role!=='parent'){if(b)b.remove();const m=document.getElementById('mnb');if(m)m.classList.remove('new');try{navigator.clearAppBadge&&navigator.clearAppBadge()}catch(e){}return}
  const n=bellNew().n;
  const m=document.getElementById('mnb');if(m)m.classList.toggle('new',n>0);
  if(!b){b=document.createElement('button');b.id='rbell';b.type='button';b.setAttribute('aria-label','Notifications');b.style.cssText='flex:none;position:relative;font-size:22px;background:none;border:0;color:inherit;padding:6px 10px';b.onclick=()=>openBell();hd.appendChild(b)}
  if(b.dataset.n!==String(n)){b.dataset.n=n;b.innerHTML='🔔'+(n?`<span style="position:absolute;top:0;inset-inline-end:2px;background:#d32f2f;color:#fff;border-radius:10px;min-width:18px;height:18px;font-size:11px;line-height:18px;font-weight:700;padding:0 4px">${n>99?'99+':n}</span>`:'');
    try{n?(navigator.setAppBadge&&navigator.setAppBadge(n)):(navigator.clearAppBadge&&navigator.clearAppBadge())}catch(e){}}
};
setInterval(bellDraw,4000);setTimeout(bellDraw,1500);

/* ---------- गार्जियन को नए अपडेट की ख़बर (ऐप खुला या पीछे चल रहा हो) ---------- */
const newNote=()=>{
  const c=(sess&&sess.role==='parent')?bellNew().n:0;
  const msg=c?Z(c+' نئی چیزیں آئی ہیں',c+' नई चीज़ें आई हैं',c+' nayi cheezein aayi hain',c+' new updates'):Z('بچے کے ریکارڈ میں نیا اپڈیٹ','बच्चे के रिकॉर्ड में नया अपडेट','Bachche ke record mein naya update','New update in your child’s record');
  try{bellDraw()}catch(e){}
  toast('🔔 '+msg);
  if(window.Notification&&Notification.permission==='granted'&&navigator.serviceWorker)navigator.serviceWorker.ready.then(g=>g.showNotification('Al Noor',{body:msg,icon:'icon-192.png',tag:'alnoor-upd'})).catch(()=>{});
};
window.askNote=()=>{if(!window.Notification)return toast('✖');Notification.requestPermission().then(p=>{toast(p==='granted'?'🔔 ✅':'🔕');if(p==='granted')armBg()})};
/* ऐप बंद होने पर भी (Android में इंस्टॉल किया PWA): पीछे से कभी-कभी जाँच, best-effort */
const armBg=async()=>{
  try{
    if(!sess||sess.role!=='parent'||!window.Notification||Notification.permission!=='granted'||!navigator.serviceWorker)return;
    const rt=S.get('alnoor_prt','');if(!rt||!sess.mobile)return;
    const reg=await navigator.serviceWorker.ready,w=reg.active;if(!w)return;
    w.postMessage({t:'cfg',cfg:{rt,mobile:sess.mobile,key:FB.apiKey,fs:FS,msg:Z('بچے کے ریکارڈ میں نیا اپڈیٹ','बच्चे के रिकॉर्ड में नया अपडेट','Bachche ke record mein naya update','New update in your child’s record')}});
    if(reg.periodicSync){try{await reg.periodicSync.register('alnoor-check',{minInterval:6*3600*1000})}catch(e){}}
  }catch(e){}
};
setTimeout(armBg,6000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')armBg()});

/* ---------- पूरी क्लास की एक महीने की PDF ---------- */
const hAll=(m,only)=>{
  if(!m)return;
  const db=DataSrc.get(),l=db.students.filter(s=>s.active).map(s=>[s,hIn(s.id,m,only)]).filter(x=>x[1]);
  if(!l.length)return toast('—');
  const d=document.createElement('div');d.id='rcp';d.style.zIndex='10050';
  d.innerHTML=l.map(([s,h])=>`<div class="sheet" style="break-after:page"><img class="lg-img" style="width:64px;height:64px;border-radius:50%;object-fit:cover;display:block;margin:0 auto" alt=""><h3 style="text-align:center">${E(db.set.name)}</h3><h3>${E(s.name)} — ${E(mname(m))}</h3>${h}${signH()}</div>`).join('')+`<div class="np" style="max-width:420px;margin:12px auto"><button class="btn" type="button" onclick="window.print()">🖨️ PDF</button><button class="btn alt" type="button" onclick="document.getElementById('rcp').remove()">✕</button></div>`;
  document.body.appendChild(d);d.querySelectorAll('.lg-img').forEach(i=>i.src=LOGO);
};

/* ---------- 💡 फ़ायदेमंद तहरीरें (इसी फ़ोन में) ---------- */
const BL=()=>Z('مفید باتیں','मुफ़ीद बातें','Mufeed baatein','Useful notes');
window.openBulb=function(){
  if(!sess)return;const T=sess.role==='teacher';
  let draw=null;const o=mkOv('bulb',null,()=>draw&&draw());if(!o)return;
  draw=()=>{const l=nGet().filter(x=>!x.x);
    o.el.innerHTML=hdr('💡 '+BL())+(T?`<textarea id="bt" class="rf" rows="3" dir="auto"></textarea><button id="ba" class="btn" type="button" style="width:100%">📤 ${Z('سب کو بھیجیں','सब को भेजें','Sab ko bhejein','Send to all')}</button><div class="rmu" style="text-align:center;margin:4px 0">${Z('یہاں لکھا نوٹ سب بچوں کو جائے گا (نئے داخل ہونے والوں کو بھی)۔ 🗑 دبانے پر سب سے ہٹ جائے گا۔','यहाँ लिखा नोट सब बच्चों को जाएगा (नए दाख़िल होने वालों को भी)। 🗑 दबाने पर सबके पास से हट जाएगा।','Yahan likha note sab bachchon ko jayega (naye dakhil bachchon ko bhi). 🗑 dabane par sabke paas se hat jayega.','A note written here goes to all children (new admissions too). 🗑 removes it for everyone.')}</div>`:'')+l.map(x=>`<div class="rc" dir="auto" style="white-space:pre-wrap">${E(x.t)}${T?`<br><button class="btn alt" type="button" data-i="${E(x.i)}">🗑</button>`:''}</div>`).join('');
    o.el.querySelector('.rx').onclick=o.close;
    if(!T)return;
    o.el.querySelector('#ba').onclick=()=>{const v=o.el.querySelector('#bt').value.trim();if(!v)return;nSet(nMerge(nGet(),[{i:'n'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),t:v,c:Date.now()}]));pubPush();draw();toast('✅')};
    o.el.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{if(!confirm(Z('یہ نوٹ سب کے پاس سے ہٹا دیں؟','यह नोट सबके पास से हटा दें?','Yeh note sabke paas se hata dein?','Remove this note for everyone?')))return;nSet(nGet().map(y=>y.i===b.dataset.i?{...y,x:Date.now()}:y));pubPush();draw()})};
  if(!T&&S.get(SEEN2,null)!==null){S.set(SEEN2,[...new Set([...S.get('alnoor_bulb',[]).map(x=>'N'+x),...S.get(SEEN2,[])])].slice(0,600));setTimeout(()=>{try{bellDraw()}catch(e){}},0)}
  draw();
};

/* ---------- इस महीने जिनका सबक़ रुका है ---------- */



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
  ${inp('rr_b',Z('کتاب','किताब','Kitab','Book'),'list="rr_bk"')+`<datalist id="rr_bk">${BOOKS.map(b=>`<option value="${b}">`).join('')}</datalist>`}
  ${inp('rr_tx',t==='p'?Z('ہدف (کیا، کب تک)','लक्ष्य (क्या, कब तक)','Target (kya, kab tak)','Target (what, by when)'):Z('امتحان کا حصہ','टेस्ट का हिस्सा','Test ka hissa','Test topic'))}
  ${t==='e'?`<div style="display:flex;gap:6px">${inp('rr_mk',Z('ملے ہوئے نمبر','मिले नंबर','Mile number','Marks'),'type="number" min="0" inputmode="decimal"')}${inp('rr_mt',Z('کل نمبر','कुल नंबर','Kul number','Out of'),'type="number" min="1" inputmode="decimal"')}</div>`+inp('rr_p','%','type="number" min="0" max="100" inputmode="decimal"')+inp('rr_r',Z('ریمارکس','रिमार्क्स','Remarks','Remarks')):''}
  ${t==='p'?`<label style="display:flex;gap:8px;padding:6px 0"><input type="checkbox" id="rr_all">${Z('پورے بیچ کے لیے','पूरे बैच के लिए','Poore batch ke liye','Whole batch')}</label>`:''}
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
    const ks=DataSrc.get().students,me=ks.find(s=>String(s.id)===sid),key=Date.now().toString(36);
    (q('rr_all')&&q('rr_all').checked&&me?ks.filter(s=>s.active&&s.bid===me.bid).map(s=>String(s.id)):[sid]).forEach(i=>put(i,key,{...rec}));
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
    const R=all(),names=PR(),ks0=kidsNow();let fl=0;
    const hk=s=>String(s.ph||s.ph2||'').replace(/\D/g,'').slice(-10),fam={};
    ks0.forEach(s=>{const h=hk(s);if(h)(fam[h]=fam[h]||[]).push(s)});
    const seenH=new Set(),ks=[];
    ks0.forEach(s=>{const h=hk(s);if(h&&fam[h].length>1){if(seenH.has(h))return;seenH.add(h);ks.push(...fam[h])}else ks.push(s)});   /* एक घर के बच्चे साथ-साथ, पर हर बच्चे की अपनी पंक्ति */
    const bnm=s=>(DataSrc.get().batches.find(b=>String(b.id)===String(s.bid))||{}).name||'';
    q('#rn_l').innerHTML=ks.map(s=>{
      const v=((R[s.id]||{}).namaz||{})[ND];if(v)fl++;
      const b=(i,label,on)=>`<button type="button" class="rn ${on?'on':''}" data-s="${E(s.id)}" data-i="${i}">${label}</button>`;
      const sib=fam[hk(s)]&&fam[hk(s)].length>1;
      return `<div class="rc"${sib?' style="border-inline-start:4px solid #c9a24a"':''}><b>${sib?'👨‍👧 ':''}${E(s.name)}</b>${bnm(s)?` <small class="rmu">· ${E(bnm(s))}</small>`:''}<div style="display:flex;gap:4px;margin-top:6px">${names.map((n,i)=>b(i,n,v&&v[i]==='1')).join('')}${b(-1,'✓5',v==='11111')}</div></div>`;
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
const stamp=()=>{const lp=S.get(LPK,0);if(!lp)return'';try{return new Date(lp).toLocaleString(LG==='ur'?'ur-IN-u-nu-latn':LG==='hi'?'hi-IN':'en-IN',{dateStyle:'medium',timeStyle:'short'})}catch(e){return''}};
function card(){
  const host=document.querySelector('#p-par .pp-body');
  if(!host)return;
  if(PV.tab!=='sum')return;
  ['#nmz','#rcx'].forEach(s=>{const e=host.querySelector(s);if(e)e.remove()});
  const sid=PV.sid,R=all()[sid]||{},days=R.namaz||{};
  const m=today().slice(0,7),ds=Object.keys(days).filter(d=>d.startsWith(m)).sort().reverse();
  const read=cnt(days,ds),tot=ds.length*5;
  const d=document.createElement('div');d.id='nmz';d.className='rc';
  d.innerHTML=`<b>🕌 ${NM()} — ${E(mname(m))}</b><div style="font-size:20px">${read} / ${tot}${tot?' ('+Math.round(read*100/tot)+'%)':''}</div>`+
    ds.map(x=>`<div class="rrow"><span>${fdd(x)}</span><span dir="ltr">${String(days[x]).replace(/1/g,'✅').replace(/0/g,'❌')}</span></div>`).join('');
  host.appendChild(d);
  const seen=(S.get(SEENK,{})[sid])||0,ms=rows(sid,'m'),nw=0;
  const x=document.createElement('div');x.id='rcx';
  x.innerHTML=(nw?`<div class="rc rnw"><b>🔴 ${nw} ${Z('نئے پیغام','नए पैग़ाम','Naye paigham','new messages')}</b></div>`:'')+
    ['p','s','e'].map(t=>{const l=rows(sid,t);return l.length?`<div class="rc"><b>${KD[t][0]} ${KD[t][1]()}</b>${l.slice(0,5).map(([k,r])=>`<div class="rl">${line(r)}</div>`).join('')}</div>`:''}).join('')+
    rows(sid,'c').map(([k,c])=>`<button class="rbtn" type="button" onclick="openCert('${E(sid)}','${k}')">🏅 ${E(c.b)} ›</button>`).join('')+
    (stamp()?`<div class="rmu" style="text-align:center">🔄 ${Z('آخری اپڈیٹ','आख़िरी अपडेट','Aakhri update','Last update')}: ${E(stamp())}</div>`:'');
  host.appendChild(x);
  if(nw){clearTimeout(MT);MT=setTimeout(()=>{const s=S.get(SEENK,{});s[sid]=Math.max(...ms.map(([k])=>parseInt(k,36)));S.set(SEENK,s)},4000)}
}
let busyP=false;
/* पैरेंट: अब हर कुछ सेकंड में (ऐप खुला हो तो) एक ही सवाल से सब ताज़ा; pRefresh (app.js) बच्चे+हाज़िरी+फ़ीस+रिकॉर्ड साथ लाता है */
window.onParentRecs=R=>{
  S.set(LPK,Date.now());
  if(JSON.stringify(R)!==JSON.stringify(all())){const had=Object.keys(all()).length;S.set(RK,R);try{card()}catch(e){}try{bellDraw()}catch(e){}if(had)newNote()}
};
async function pull(){}
{
  /* रीड बचाने के 3 नियम: (1) बदलाव न हो तो पोल धीमा; (2) 10 मिनट स्क्रीन न छुए तो पोल बंद, छूते ही चालू; (3) हर फ़ोन का रोज़ का हिसाब: 60 पोल के बाद 5 मिनट, 100 के बाद 15 मिनट */
  let idle=0,busy=false,lastRun=0,lastTouch=Date.now();
  const DAY=()=>{const d=new Date().toDateString();let z=S.get('alnoor_pb',null);if(!z||z.d!==d)z={d,n:0};return z};
  const gap=()=>{const n=DAY().n;if(n>=100)return 9e5;if(n>=60)return 3e5;return idle<10?30000:idle<30?60000:120000};
  const tick=async()=>{
    if(busy||!sess||sess.role!=='parent'||S.get('alnoor_rt','')||!S.get('alnoor_prt','')||document.visibilityState!=='visible'||!navigator.onLine)return;
    if(Date.now()-lastTouch>6e5)return;
    if(Date.now()-lastRun<gap())return;
    busy=true;lastRun=Date.now();
    try{const z=DAY();z.n++;S.set('alnoor_pb',z)}catch(e){}
    try{const b=JSON.stringify(S.get(DK,null))+JSON.stringify(all());await pRefresh();idle=(JSON.stringify(S.get(DK,null))+JSON.stringify(all())!==b)?0:idle+1}catch(e){}
    busy=false;
  };
  const wake=()=>{if(Date.now()-lastRun>2e4)lastRun=0;tick()};
  setInterval(tick,5000);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){idle=0;lastTouch=Date.now();wake()}});
  addEventListener('touchstart',()=>{idle=0;const sl=Date.now()-lastTouch>6e5;lastTouch=Date.now();if(sl)wake()},{passive:true});
}
{
  const par0=window.renderPar;let last=0;
  window.renderPar=function(){
    par0.apply(this,arguments);card();
    if(Date.now()-last>60000){last=Date.now();pull()}
  };
  if(sess&&sess.role==='parent')window.renderPar();
}
/* ---------- निसाब ट्रैकिंग (चरण 1): डेटा s.nis में, सूचियाँ db.set.nis में ---------- */
{
const TR=()=>({q:Z('قرآن','क़ुरआन','Quran'),k:Z('دینی و اردو کتابیں','दीनी व उर्दू किताबें','Deeni/Urdu kitabein')});
const ST=()=>['—',Z('سبق دیا','सबक़ दिया','Sabaq diya'),Z('سنا دیا','सुना दिया','Suna diya'),Z('سنا دیا','सुना दिया','Suna diya')];
const seq=(a,b,f)=>Array.from({length:b-a+1},(_,i)=>f(a+i));
const it=(p,a)=>a.map((n,i)=>({i:p+i,n}));
const DEF=()=>({
 q:[it('q1-',seq(1,28,n=>'नूरानी क़ायदा तख़्ती '+n)),it('q2-',['अम्म पारा',...seq(1,10,n=>'पारा '+n)]),it('q3-',seq(11,30,n=>'पारा '+n))],
 k:[[],it('k1-',['नूरानी उर्दू क़ायदा','तालीमुद्दीन 1']),[...it('k2-',['तालीमुद्दीन 2']),...it('k3-',['तालीमुद्दीन 3'])]]});
const lists=db=>(db.set&&db.set.nis)||DEF();
const nb=L=>(L&&L.b)||[];
const yrs=db=>+((db.set||{}).nisY)||3;
/* हर पारे के रुकू (हिंद-पाक मुस्हफ़, कुल 558)। पारा 30 = अम्म पारा (अलग सेक्शन, id q2-0) */
const RK30=[17,16,17,14,17,14,19,17,18,17,16,16,19,22,21,17,17,17,19,16,19,18,17,19,20,18,20,20,22,39];
const rukus=id=>{const m=/^q([23])-(\d+)$/.exec(id);if(!m)return 0;const n=+m[2];return m[1]==='3'?RK30[10+n]||0:n===0?39:RK30[n-1]||0};
const frac=(s,id)=>{const v=((s.nis||{}).d||{})[id];return!v?0:v[0]===3?1:rukus(id)?(v[2]||0)/rukus(id):0};
const stOf=(s,id)=>(((s.nis||{}).d||{})[id]||[0])[0];
const pct=(s,arr)=>arr.length?Math.round(100*arr.reduce((a,x)=>a+frac(s,x.i),0)/arr.length):0;
const jam=(s,L)=>(s.nis&&s.nis.j)||(L.q.findIndex(a=>a.some(x=>stOf(s,x.i)<3))+1)||3;
/* महफ़ूज़ात पन्ने के टिक (mah.d, कुंजी 'दर्जा.हिस्सा.सबक़', c = मुकम्मल)। दर्जा 1,2,3 के कुल सबक़: */
const MT=[32,52,79];
const mp=(s,j)=>{const d=((all()[s.id]||{}).mah||{}).d||{},ls=j?[j-1]:[0,1,2];
  const n=Object.keys(d).filter(k=>d[k]&&d[k].c&&ls.includes(+k.split('.')[0])&&k[0]!=='u').length;
  return Math.min(100,Math.round(100*n/ls.reduce((a,i)=>a+MT[i],0)))};
const yp=(s,L,j)=>{const a=[L.q[j-1],L.k[j-1]].filter(x=>x.length).map(x=>pct(s,x)).concat(mp(s,j));return Math.round(a.reduce((x,y)=>x+y,0)/a.length)};
/* हर किताब अलग */
const books=(s,L)=>{const q=L.q.flat();return[
  ['n',Z('نورانی قاعدہ','नूरानी क़ायदा','Noorani Qaida'),pct(s,L.q[0])],
  ['a',Z('عمّ پارہ','अम्म पारा','Amma para'),pct(s,q.filter(x=>x.i==='q2-0'))],
  ['q',Z('قرآن','क़ुरआन','Quran'),pct(s,[...L.q[1],...L.q[2]].filter(x=>x.i!=='q2-0'))],
  ['k',Z('اردو و دینی کتابیں','उर्दू व दीनी किताबें','Urdu/Deeni'),pct(s,L.k.flat())],
  ['m',Z('محفوظات','महफ़ूज़ात','Mahfuzat'),mp(s)],...nb(L).map(b=>[b.id,b.n,pct(s,b.items)])]};
const days=(a,b)=>Math.max(0,(new Date(b)-new Date(a))/864e5);
/* जितना होना चाहिए − जितना हुआ (तीनों ट्रैक का औसत) */
const withNew=(s,L,base)=>{const mine=nb(L).filter(b=>b.items.some(x=>stOf(s,x.i)>0));if(!mine.length)return Math.round(base);
  const N=L.q.flat().length+L.k.flat().length,M=mine.reduce((a,b)=>a+b.items.length,0);
  return Math.round((base*N+mine.reduce((a,b)=>a+pct(s,b.items)*b.items.length,0))/(N+M))};
const gap=(s,db,now)=>{
  const L=lists(db),done=withNew(s,L,(yp(s,L,1)+yp(s,L,2)+yp(s,L,3))/3),len=yrs(db)*365,n=s.nis||{};
  const from=n.base||s.start;if(!from)return{done,g:null};
  return{done,g:Math.round(Math.min(100,(n.base?n.bp:0)+100*days(from,now)/len)-done),all:s.start?Math.round(Math.min(100,100*days(s.start,now)/len)-done):null};
};
window.NIS={mp,lists,pct,jam,gap,stOf};
let SG='';
{const u=sess&&sess.role==='teacher'&&S.get('alnoor_sign','');if(u&&window.Image){const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=180;c.height=Math.max(1,Math.round(180*im.height/im.width));c.getContext('2d').drawImage(im,0,0,c.width,c.height);SG=c.toDataURL('image/png')};im.src=u}}
const stamp=(s,db)=>{const x=db.set||{};s.nis=s.nis||{};if(x.name)s.nis.org={name:x.name,phone:x.phone||'',addr:x.addr||''};if(SG&&SG.length<30000)s.nis.sg=SG};
const save=(sid,fn)=>{
  const db=DataSrc.get(),s=db.students.find(x=>String(x.id)===String(sid));if(!s)return;
  s.nis=s.nis||{};s.nis.d=s.nis.d||{};const was=JSON.stringify(s.nis.d),old=JSON.parse(was),hz0=hifz(s.nis.x||{}).all.size;fn(s,db);
  const hz1=hifz(s.nis.x||{}).all.size;if(hz1!==hz0){const H=s.nis.hh||[['',hz0]];s.nis.hh=H.filter(x=>x[0]!==today()).concat([[today(),hz1]])}
  const T=s.nis.t=s.nis.t||{};Object.entries(s.nis.d).forEach(([id,v])=>{if(!v[1]||JSON.stringify(v)===JSON.stringify(old[id]))return;
    if(!v[0]&&!v[2]){delete T[id];return}const e=T[id]||['',''];T[id]=[e[0]||today(),v[0]===3?e[1]||today():'']});
  /* हर बदलाव की तारीख़-वार हिस्ट्री (एक दिन में एक आइटम की एक ही लाइन) */
  const t=today();Object.entries(s.nis.d).forEach(([id,v])=>{if(v[1]&&JSON.stringify(v)!==JSON.stringify(old[id])){s.nis.h=(s.nis.h||[]).filter(x=>!(x[0]===t&&x[1]===id));const o0=old[id];if(o0&&(o0[0]||o0[2])&&!s.nis.h.some(x=>x[1]===id))s.nis.h.push(['',id,o0[0],o0[2]||0,'']);s.nis.h.push([t,id,v[0],v[2]||0,v[3]||''])}});
  if(db.set&&db.set.nis)s.nis.L=db.set.nis;stamp(s,db);S.set(DK,db);
  if(window.cloudSave)cloudSave(true);if(window.fresh)fresh('f-mgmt');
};
const saveSet=fn=>{const db=DataSrc.get();db.set.nis=lists(db);fn(db);db.students.forEach(s=>{if(s.nis)s.nis.L=db.set.nis});S.set(DK,db);if(window.cloudSave)cloudSave(true);if(window.fresh)fresh('f-mgmt')};
const col=g=>g===null?'#888':g>20?'#b91c1c':g>8?'#b45309':'#15803d';

const SURAH='الفاتحہ البقرہ آل‌عمران النساء المائدہ الانعام الاعراف الانفال التوبہ یونس ہود یوسف الرعد ابراہیم الحجر النحل الاسراء الکہف مریم طٰہٰ الانبیاء الحج المؤمنون النور الفرقان الشعراء النمل القصص العنکبوت الروم لقمان السجدہ الاحزاب سبا فاطر یٰسین الصافات ص الزمر المؤمن حٰم‌السجدہ الشوریٰ الزخرف الدخان الجاثیہ الاحقاف محمد الفتح الحجرات ق الذاریات الطور النجم القمر الرحمٰن الواقعہ الحدید المجادلہ الحشر الممتحنہ الصف الجمعہ المنافقون التغابن الطلاق التحریم الملک القلم الحاقہ المعارج نوح الجن المزمل المدثر القیامہ الدھر المرسلات النبا النازعات عبس التکویر الانفطار المطففین الانشقاق البروج الطارق الاعلیٰ الغاشیہ الفجر البلد الشمس اللیل الضحیٰ الانشراح التین العلق القدر البینہ الزلزال العادیات القارعہ التکاثر العصر الھمزہ الفیل قریش الماعون الکوثر الکافرون النصر اللھب الاخلاص الفلق الناس'.split(' ').map(n=>n.replace('\u200c',' '));
/* हर सूरत के रुकू (कुल 558) — पारा और सूरत के टिक एक ही रुकू-गिनती में जुड़ते हैं */
const SR=('1 40 20 24 16 20 24 10 16 11 10 12 6 7 6 16 12 12 6 8 7 10 6 9 6 11 7 9 7 6 4 3 9 6 5 5 5 5 8 9 6 5 7 3 4 4 4 4 2 3 3 2 3 3 3 3 4 3 3 2 '+'2 '.repeat(19)+'1 '.repeat(35)).trim().split(' ').map(Number);
const at=(a,i)=>a.slice(0,i).reduce((x,y)=>x+y,0);
const hifz=x=>{const pa=new Set(),su=new Set();Object.entries(x.hz||{}).forEach(([n,d])=>{const b=at(RK30,n-1);for(let i=0;i<d;i++)pa.add(b+i)});Object.keys(x.su||{}).forEach(n=>{const b=at(SR,n-1);for(let i=0;i<SR[n-1];i++)su.add(b+i)});const all=new Set([...pa,...su]);return{pa,su,all,pct:Math.round(100*all.size/558)}};
/* हिफ़्ज़ निशाना: बच्चे के रिकॉर्ड (nis.hg) में, और स्टडी प्लान के "लक्ष्य" में भी */
window.__hz={RK30,get:x=>hifz(x),setGoal:(sid,g,text)=>{const R=all(),r=R[sid]=merge({},R[sid]),s0=DataSrc.get().students.find(x=>String(x.id)===String(sid));if(!s0)return false;
  const old=s0.nis&&s0.nis.hg&&s0.nis.hg.k;if(old&&r.log[old])r.log[old]={...r.log[old],del:1};
  if(g){g.k='hz'+Date.now().toString(36);r.log[g.k]={t:'p',d:today(),b:'',x:text,p:'',r:'',mk:'',mt:''}}
  S.set(RK,R);dirty(sid);save(sid,s=>{if(g)s.nis.hg=g;else delete s.nis.hg});return true}};
/* स्टडी प्लान लिस्ट के कार्ड की जानकारी */
/* तख़्ती का नाम एक लाइन में आए: बटन छोटे */
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:'.rcv [data-c],.rcv [data-u]{width:auto!important;flex:none!important;min-height:40px;margin:0!important;padding:6px 8px!important;font-size:13px!important;white-space:nowrap}.rcv #bk,.rcv #pl{width:auto!important;padding:6px 12px!important}'}));
window.__spInfo=(k,db)=>{const L=lists(db),m=today().slice(0,7),j=jam(k,L),n=k.nis||{},x=n.x||{};
  const has=[n.d,x.hz,x.su,x.ra].some(o=>o&&Object.keys(o).length),g=gap(k,db,today()).g,[p,t]=mAtt(k,db,m);
  return{g:has?g:null,has,j,pct:yp(k,L,j),c:col(has?g:null),att:t?p+'/'+t:'—'}};
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
.rcv .sp-g{display:grid;grid-template-columns:1fr;gap:8px}.rcv .sp-g .btn{width:100%!important;margin:0!important}
.rcv .sp-bg{position:fixed;inset:0;background:#0007;z-index:20;display:none;align-items:flex-end}.rcv .sp-bg.on{display:flex}
.rcv .sp-sh{background:#faf6ea;color:#17502e;width:100%;max-height:80%;overflow:auto;border-radius:20px 20px 0 0;padding:14px 14px 24px}`}));
/* डेमो जैसा स्टडी प्लान: लिस्ट */
const SPF={bk:'',mo:'',sort:'behind',from:'',to:'',open:false,ex:''};
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
.rcv .btn.sp-b,.rcv .sp-row .btn{width:auto!important;margin:0!important;padding:8px 10px!important}.rcv .sp-row{display:flex;gap:6px;align-items:center;margin:6px 0;flex-wrap:wrap}.rcv .sp-f{flex:1;min-width:0}
.rcv .sp-sec{border:1px solid #c9a24a;border-radius:12px;padding:10px;margin:10px 0}.rcv .sp-sec h3{font-size:14px;margin:0 0 8px;padding-bottom:5px;border-bottom:1px solid #8884}
.rcv .sp-bar{display:flex;height:7px;border-radius:4px;background:#8883;overflow:hidden;margin:6px 0}.rcv .sp-bar i{display:block;background:#15803d}`}));
const spBar=p=>`<div class="sp-bar"><i style="width:${p}%"></i></div>`;
/* पुराने "याद हुआ" (2) को "सुना दिया" (3) बनाएँ, तारीख़ वही रहे */
const fixOld=()=>{if(sess.role!=='teacher')return;const db=DataSrc.get();let n=0;db.students.forEach(k=>{const N=k.nis;if(!N||!N.d)return;
  Object.entries(N.d).forEach(([id,v])=>{if(v[0]!==2)return;v[0]=3;n++;const T=N.t=N.t||{},e=T[id]||[v[1]||'',''];T[id]=[e[0],e[1]||v[1]||'']});(N.h||[]).forEach(h=>{if(h[2]===2)h[2]=3})});
  if(n){S.set(DK,db);if(window.cloudSave)cloudSave(true)}};
window.__spList=function(host,openKid){
  fixOld();
  const db=DataSrc.get(),L=lists(db),now=today().slice(0,7),m=SPF.mo||now,td=today(),ql=SF.q.trim().toLowerCase();
  const bl=[...books({id:0},L).map(b=>[b[0],b[1]]),['h',Z('حفظ','हिफ़्ज़','Hifz')]];
  const BM=new Map(),bks=k=>BM.get(k)||BM.set(k,books(k,L)).get(k);
  const bp=(k,key)=>key==='h'?hifz((k.nis&&k.nis.x)||{}).pct:bks(k).find(b=>b[0]===key)[2];
  const pk=SPF.bk==='a'?'q':SPF.bk;
  let ks=db.students.filter(k=>k.active&&(!SF.bat||String(k.bid)===SF.bat||String(k.b2)===SF.bat)&&(!ql||String(k.name).toLowerCase().includes(ql))&&(!SPF.from||(k.start||'')>=SPF.from)&&(!SPF.to||(k.start&&k.start<=SPF.to))&&(!k.start||k.start.slice(0,7)<=m)&&(!SPF.bk||(bp(k,SPF.bk)>0&&bp(k,SPF.bk)<100)))
    .map(k=>({k,I:__spInfo(k,db),it:mProg(k,(k.nis&&k.nis.L)||L,m,pk)})).map(x=>({...x,n:x.it.reduce((a,y)=>a+y.n,0)}));
  const g=x=>x.I.g===null?-1e9:x.I.g,nm=(a,b)=>String(a.k.name).localeCompare(String(b.k.name));
  ks.sort((a,b)=>(SPF.sort==='name'?0:SPF.sort==='month'?a.n-b.n:SPF.bk?bp(a.k,SPF.bk)-bp(b.k,SPF.bk):g(b)-g(a))||nm(a,b));
  const opt=(v,t,c)=>`<option value="${E(v)}" ${String(v)===c?'selected':''}>${E(t)}</option>`;
  const card=({k,I,it})=>{
    const[hp,ht]=mAtt(k,db,m),sm=u=>it.filter(y=>y.u===u).reduce((a,y)=>a+y.n,0),r=sm('r'),sb=sm('s');
    const aage=[r?r+' '+Z('رکوع','रुकू','Ruku'):'',sb?sb+' '+Z('سبق','सबक़','Sabaq'):''].filter(Boolean).join(' + ');
    const c=I.c,x=SPF.ex===String(k.id);
    const bn=(db.batches.find(b=>String(b.id)===String(k.bid))||{}).name||'';
    const st=!I.has?Z('اندراج باقی','एंट्री बाक़ी','Entry baaqi'):I.g===null?Z('داخلہ تاریخ نہیں','दाख़िला तारीख़ नहीं','Date nahi'):I.g>0?I.g+'% '+Z('پیچھے','पीछे','peeche'):Z('وقت پر','वक़्त पर','Waqt par');
    return`<div class="rc" data-nk="${E(k.id)}" style="cursor:pointer;border-inline-start:6px solid ${c}!important">
    <div class="sp-row"><b class="sp-f" style="font-size:18px">${E(k.name)}</b><span style="color:${I.c};font-weight:700">${st}</span><button type="button" class="btn alt" data-ex="${E(k.id)}">${x?'▴':'▾'}</button></div>
    <small>${E(bn)}, ${Z('جماعت','जमात','Jamaat')} ${I.j}, ${Z('حاضری','हाज़िरी','Hazri')} ${ht?hp+'/'+ht:'—'}</small>${aage?`<br><small style="color:#15803d;font-weight:700">📈 ${aage} ${Z('آگے','आगे','aage')}</small>`:''}${spBar(SPF.bk?bp(k,SPF.bk):I.pct)}
    <small>${(SPF.bk?bl.filter(b=>b[0]===SPF.bk):bl.filter(b=>bp(k,b[0]))).map(b=>b[1]+' '+bp(k,b[0])+'%').join(', ')}</small>
    ${x?`<div class="sx">${it.map(y=>`<small>${E(y.t)}${y.T?' / '+y.T:''}</small>${mBar(y)||'<br>'}`).join('')}${send(k.id,m)}</div>`:''}</div>`};
  host.innerHTML=`<div class="sp-row" style="flex-wrap:nowrap"><input class="rf sp-f" data-q placeholder="🔍 ${Z('نام','नाम','Naam')}" value="${E(SF.q)}" style="margin:0"><select class="rf" data-f="bat" style="width:100px;margin:0">${opt('',Z('سب بیچ','सब बैच','Sab batch'),SF.bat)}${db.batches.map(b=>opt(b.id,b.name,SF.bat)).join('')}</select><button type="button" class="btn sp-b ${SPF.open?'':'alt'}" data-op>🔽</button></div>
  ${SPF.open?`<div class="rc"><div class="sp-row"><select class="rf sp-f" data-f="bk">${opt('',Z('سب کتابیں','📚 सब किताबें','Sab kitabein'),SPF.bk)}${bl.map(b=>opt(b[0],b[1],SPF.bk)).join('')}</select><input type="month" class="rf sp-f" data-f="mo" value="${m}" max="${now}"></div>
  <select class="rf" data-f="sort" style="width:100%">${opt('behind',Z('سب سے پیچھے','क्रम: सबसे पीछे','Sabse peeche'),SPF.sort)}${opt('month',Z('مہینے میں کم ترقی','क्रम: महीने में कम तरक़्क़ी','Kam taraqqi'),SPF.sort)}${opt('name',Z('نام','क्रम: नाम','Naam'),SPF.sort)}</select>
  <div class="sp-row">${Z('داخلہ','दाख़िला','Dakhila')}<input type="date" class="rf sp-f" data-f="from" value="${SPF.from}"><input type="date" class="rf sp-f" data-f="to" value="${SPF.to}"></div>
  <div class="sp-row">${Z('نصاب سال','निसाब साल','Nisab saal')}<input type="number" min="1" max="10" class="rf" data-f="yr" value="${yrs(db)}" style="width:70px"></div></div>`:''}
  <div data-list>${ks.map(card).join('')||`<div class="rc">${Z('کوئی بچہ نہیں ملا','कोई बच्चा नहीं मिला। फ़िल्टर बदलें।','Koi bachcha nahi mila')}</div>`}</div>`;
  const re=()=>__spList(host,openKid),on=(c,f)=>host.querySelectorAll(c).forEach(e=>e.onclick=ev=>{ev.stopPropagation();f(e.dataset)});
  host.querySelector('[data-q]').oninput=e=>{SF.q=e.target.value;const t=document.createElement('div');__spList(t,openKid);host.querySelector('[data-list]').replaceWith(t.querySelector('[data-list]'))};
  host.querySelectorAll('[data-f]').forEach(e=>e.onchange=()=>{const f=e.dataset.f,v=e.value;if(f==='bat')SF.bat=v;else if(f==='yr')saveSet(d=>d.set.nisY=+v||3);else SPF[f]=v;re()});
  on('[data-op]',()=>{SPF.open=!SPF.open;re()});
  on('[data-ex]',d=>{SPF.ex=SPF.ex===d.ex?'':d.ex;re()});
  host.querySelectorAll('[data-nk]').forEach(c=>c.onclick=e=>{if(!e.target.closest('button,.sx'))openKid(c.dataset.nk)});
};
/* तेज़ी: लिस्ट बनाते समय रिकॉर्ड सिर्फ़ एक बार पढ़ें */
{const f=window.__spList;window.__spList=(h,k)=>{const was=RC;RC=was||S.get(RK,{});try{f(h,k)}finally{RC=was}}}
/* डेमो जैसा बच्चे का पन्ना */
window.__spTidy=(el,s,db)=>{
  /* नई किताब का मिटाने वाला बटन */
  const cur=el.querySelector('[data-t]:not(.alt)'),B=cur&&nb((s.nis&&s.nis.L)||lists(db)).find(b=>b.id===cur.dataset.t);
  const q=c=>el.querySelector(c),bk=q('#bk');if(!bk)return;
  const L=(s.nis&&s.nis.L)||lists(db),M=today().slice(0,7);
  const mk=(cls,html)=>Object.assign(document.createElement('div'),{className:cls,innerHTML:html||''});
  const btn=(t,c)=>Object.assign(document.createElement('button'),{type:'button',className:'btn sp-b '+(c||''),textContent:t});
  const name=bk.nextElementSibling,pl=q('#pl'),send_=q('[onclick^="nisPdf"]').parentElement,info=q('[data-inf]');
  const jm=q('[data-j]').parentElement,books_=q('[data-t]').parentElement,extra=q('[data-x]').parentElement,jl=jm.previousElementSibling,legend=jl.previousElementSibling;
  const rest=[];for(let n=books_.nextElementSibling;n;n=n.nextElementSibling)if(n!==extra)rest.push(n);
  const act=books_.querySelector('[data-t]:not(.alt)')||extra.querySelector('[data-x]:not(.alt)'),label=act?act.textContent.trim():'';
  const key=act?(act.dataset.t||act.dataset.x):'n',hit=label.match(/(\d+)\/35/),p=hit?Math.round(hit[1]/35*100):+((label.match(/(\d+)%/)||[])[1]||0);
  const top=mk('sp-row');name.className='sp-f';name.style.fontSize='19px';bk.textContent='← '+Z('سب بچے','सब बच्चे','Sab bachche');bk.classList.add('sp-b');
  bk.before(top);if(pl){pl.textContent='🎯 '+Z('ہدف','टारगेट','Target');pl.classList.add('sp-b')}top.append(bk,name,...(pl?[pl]:[]));
  const I=__spInfo(s,db);
  top.after(info);
  const sheet=(...nodes)=>{const bg=mk('sp-bg'),sh=mk('sp-sh');sh.append(...nodes);bg.append(sh);el.append(bg);bg.onclick=e=>{if(e.target===bg)bg.classList.remove('on')};return()=>bg.classList.add('on')};
  const pick=mk('sp-row'),jb=btn(Z('جماعت','जमात','Jamaat')+' '+I.j+' ▾','alt'),bb=btn('📚 '+label+' ▾');bb.classList.add('sp-f');pick.append(jb,bb);info.after(pick);
  books_.append(...extra.children);extra.remove();
  if(sess.role==='teacher'){const add=btn('➕ '+Z('نئی کتاب','नई किताब','Nayi kitab'),'alt');add.onclick=()=>{
    const n=(prompt(Z('کتاب کا نام','किताब का नाम','Kitab ka naam'))||'').trim();if(!n)return;
    const c=Math.min(200,parseInt(prompt(Z('کتنے سبق؟','कितने सबक़ हैं?','Kitne sabaq?'),'10'),10)||0);if(c<1)return;
    const id='b'+Date.now().toString(36);saveSet(D=>{(D.set.nis.b=D.set.nis.b||[]).push({id,n,items:Array.from({length:c},(_,i)=>({i:id+'-'+i,n:n+': '+Z('سبق','सबक़','Sabaq')+' '+(i+1)}))})});
    toast('✅ '+Z('کتاب جڑ گئی','किताब जुड़ गई','Kitab jud gayi'));add.closest('.sp-bg').classList.remove('on');if(window.__spRe)__spRe()};books_.append(add)}books_.removeAttribute('style');books_.className='sp-g';
  jb.onclick=sheet(jm);bb.onclick=sheet(books_);jl.remove();
  const card=mk('rc',`<b>${E(label)}</b>${spBar(p)}`);card.append(legend,...rest);pick.after(card);
  const sec=(t,...nodes)=>{const d=mk('sp-sec',`<h3>${t}</h3>`);d.append(...nodes);el.append(d);return d};
  auditUI(sec,s,db);
  sec(Z('والدین کو بھیجیں','वालिदैन को भेजें','Walidain ko bhejein'),send_);
  if(B&&sess.role==='teacher'){const del=btn('🗑 '+Z('یہ کتاب مٹائیں','यह किताब मिटाएँ','Kitab mitayein'),'alt');del.style.color='#b91c1c';del.onclick=()=>{
    if(!confirm(B.n+': '+Z('یہ کتاب سب بچوں سے ہٹ جائے گی۔ مٹائیں؟','यह किताब सब बच्चों से हट जाएगी और इसके टिक रिपोर्ट में नहीं दिखेंगे। मिटाएँ?','Sab bachchon se hat jayegi. Mitayein?')))return;
    saveSet(D=>{const i=(D.set.nis.b||[]).findIndex(x=>x.id===B.id);if(i>-1)setTrash(D,{type:'book',n:B.n,i,v:D.set.nis.b[i]});D.set.nis.b=(D.set.nis.b||[]).filter(x=>x.id!==B.id)});if(window.__spRe)__spRe()};el.append(del)}
};
window.openNisab=function(sid0){
  if(!sess||sess.role!=='teacher')return;
  const o=mkOv('nis',null,()=>draw());if(!o)return;
  let sid=(typeof sid0==='string'||typeof sid0==='number')&&sid0!==''?String(sid0):null,open='',tr='n',j=1,xt='',po=0,undo=null,lastU=null,till=false,from='',to='',bk='',more=false;
  const draw=()=>{
    window.__nisSid=sid;
    const db=DataSrc.get(),L=lists(db),s=db.students.find(x=>String(x.id)===String(sid));
    if(!['n','a','q','k','m'].includes(tr)&&!nb(L).some(b=>b.id===tr))tr='n';
    let h=hdr('🗂️ '+Z('نصاب کی ترقی','निसाब की तरक़्क़ी','Nisab progress'));
    if(!s){
      o.el.innerHTML=h+'<div id="spl"></div>';o.el.querySelector('.rx').onclick=o.close;
      __spList(o.el.querySelector('#spl'),id=>{sid=id;j=jam(db.students.find(x=>String(x.id)===id),L);draw()});return;
    }else{
      const S3=ST(),am=tr==='a',Q=L.q,G=tr==='n'?[[0,Q[0]]]:am?[[1,Q.flat().filter(x=>x.i==='q2-0')]]:tr==='q'?[[1,Q[1].filter(x=>x.i!=='q2-0')],[2,Q[2]]]:tr==='k'?L.k.map((a,n)=>[n,a]):[[0,(nb(L).find(b=>b.id===tr)||{items:[]}).items]];
      const row=x=>{const v=(s.nis&&s.nis.d||{})[x.i]||[0],N=rukus(x.i),dn=v[0]===3?N:v[2]||0,M=today().slice(0,7),b0=Math.min(mBase(s,x.i,N,N?dn:(v[0]===3?1:0),M),N?dn:1);
        return`<div class="rc"><div style="display:flex;gap:6px;align-items:center"><span style="flex:1;min-width:0;overflow-wrap:anywhere${N?';cursor:pointer':''}" ${N?`data-o="${x.i}"`:''}>${E(tn(x.n))}${N?`<br><b>${Z('رکوع','रुकू','Ruku')} ${dn}/${N} ▾</b>`:''}<br><small>${v[3]?E(v[3])+' · ':''}${E(v[1]||'')}${N&&dn?'<br>'+Z('پچھلے مہینے تک','पिछले महीने तक','Pichhle mahine tak')+': '+b0+' · '+Z('اس مہینے','इस महीने','Is mahine')+': '+(dn-b0):''}</small></span>
        <button class="btn ${v[0]===3?'':'alt'}" data-c="${x.i}" style="${v[0]===3?(b0?GRN:GLD):''}">${v[0]===3?'✔ ':''}${Z('مکمل','मुकम्मल','Mukammal')}</button><button class="btn alt" data-u="${x.i}">${lastU&&lastU.sid===sid&&lastU.id===x.i?'↩️ '+Z('واپس','वापस','Wapas'):Z('واپس لیں','वापस लें','Wapas lein')}</button></div>
        ${N&&(am||open===x.i)?`<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin-top:6px">${Array.from({length:N},(_,i)=>`<button class="btn ${i<dn?'':'alt'}" data-r="${i+1}" data-id="${x.i}" style="padding:8px 0;margin:0;${i<b0?GRN:i<dn?GLD:''}">${i+1}</button>`).join('')}</div>`:''}</div>`};
      h+=`<button class="btn alt" id="bk">⬅ ${Z('سب بچے','सब बच्चे','Sab bachche')}</button> <b>${E(s.name)}</b> <button class="btn alt" id="pl" aria-label="plan">✏️</button>${send(s.id)}
      ${(()=>{const I=__spInfo(s,db),a=mAtt(s,db,today().slice(0,7)),b=mAtt(s,db,prevM(today().slice(0,7)));return`<div class="rc" data-inf><small>${Z('حاضری','हाज़िरी','Hazri')}: <b>${a[1]?a[0]+'/'+a[1]:'—'}</b> · ${Z('پچھلے مہینے','पिछले महीने','Pichhle mahine')}: <b>${b[1]?b[0]+'/'+b[1]:'—'}</b> · <b style="color:${I.c}">${!I.has?Z('اندراج باقی','एंट्री बाक़ी','Entry baaqi'):I.g===null?Z('داخلہ تاریخ نہیں','दाख़िला तारीख़ नहीं','Date nahi'):I.g>0?I.g+'% '+Z('پیچھے','पीछे','peeche'):Z('وقت پر','वक़्त पर','Waqt par')}</b></small></div>`})()}
      <small style="display:block">🟩 ${Z('پچھلے مہینے تک','पिछले महीने तक','Pichhle mahine tak')} · 🟨 ${Z('اس مہینے','इस महीने','Is mahine')}</small>
      <small>${Z('بچہ کس سال میں ہے (جماعت دبائیں)','बच्चा किस साल में है (जमात दबाएँ)','Bachcha kis saal me hai')}</small>
      <div style="display:flex;gap:6px">${[1,2,3].map(n=>`<button class="btn ${jam(s,L)===n?'':'alt'}" data-j="${n}" style="flex:1">${Z('جماعت','जमात','Jamaat')} ${n}<br><small>${yp(s,L,n)}%</small></button>`).join('')}</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0">${books(s,L).map(([k,n,p])=>`<button class="btn ${k===tr?'':'alt'}" data-t="${k}" style="margin:0;width:auto;padding:6px 10px;font-size:13px">${n} ${p}%</button>`).join('')}</div>`+
      G.map(([g,a])=>`<div style="display:flex;justify-content:space-between;align-items:center"><b>${nb(L).some(b=>b.id===tr)?E(books(s,L).find(b=>b[0]===tr)[1]):Z('جماعت','जमात','Jamaat')+' '+(g+1)}</b>${am?'':`<button class="btn alt" data-e="${g}" style="width:auto">✏️</button>`}</div>`+a.map(row).join('')).join('');
    }
    if(s){
      const X=(s.nis&&s.nis.x)||{},hz=X.hz||{},su=X.su||{},ra=X.ra||{},RT=RK30.reduce((a,b)=>a+b,0);
      const tab=(k,n)=>`<button class="btn ${xt===k?'':'alt'}" data-x="${k}" style="margin:0;width:auto;padding:6px 10px;font-size:13px">${n}</button>`;
      const tabs=`<div style="display:flex;flex-wrap:wrap;gap:6px;margin:6px 0">${tab('hz',Z('حفظ','हिफ़्ज़','Hifz')+' '+hifz(X).pct+'%')}${tab('ra',Z('رحمتِ عالم','रहमते आलम','Rahmat-e-Aalam')+' '+Object.keys(ra).length+'/35')}</div>`;
      const allB=`<div style="display:flex;gap:6px;flex-wrap:wrap">${!xt&&!checks(s).length?`<button class="btn ${till?'':'alt'}" id="xtill" style="flex:1 1 100%">⏮ ${till?Z('جس سبق تک ہوا اس کا مکمل دبائیں','जहाँ तक हुआ, उस सबक़ का "मुकम्मल" दबाएँ','Jahan tak hua wahan mukammal dabayein'):Z('یہاں تک سب مکمل','यहाँ तक सब मुकम्मल','Yahan tak sab mukammal')}</button>`:''}<button class="btn" id="xall" style="flex:1">✅ ${Z('یہ سب مکمل','यह सब मुकम्मल','Yeh sab mukammal')}</button>${undo&&undo.sid===sid?`<button class="btn alt" id="xun">↩️ ${Z('واپس','वापस','Wapas')}</button>`:''}</div>`;
      if(!xt){const at=h.indexOf('<div style="display:flex;justify-content:space-between');h=at<0?h+tabs:h.slice(0,at)+tabs+allB+h.slice(at)}
      else{
        h=h.split('<div style="display:flex;justify-content:space-between')[0].replace(/class="btn " data-t=/g,'class="btn alt" data-t=')+tabs+allB;
        const tick=(a,id,n,on)=>`<button class="btn ${on?'':'alt'}" data-k="${a}" data-i="${id}" style="margin:0">${on?'✔ ':''}${n}</button>`;
        if(xt==='ra')h+=`<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">${Array.from({length:35},(_,i)=>tick('ra',i+1,Z('سوال','सवाल','Sawal')+' '+(i+1),ra[i+1])).join('')}</div>`;
        else h+=`<b>${Z('پارے (رکوع)','पारे (रुकू)','Paare (ruku)')}</b>`+RK30.map((N,i)=>{const n=i+1,H=hifz(X),b0=at(RK30,i),d=Array.from({length:N},(_,r)=>b0+r).filter(g=>H.all.has(g)).length;
          return`<div class="rc"><button class="btn ${d===N?'':'alt'}" data-po="${n}" style="width:100%">${Z('پارہ','पारा','Para')} ${n} · ${d}/${N}</button>${po===n?`<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:4px">${Array.from({length:N},(_,r)=>`<button class="btn ${H.all.has(b0+r)?'':'alt'}" data-hr="${r+1}" data-pn="${n}" style="padding:8px 0;margin:0">${r+1}</button>`).join('')}</div><button class="btn" data-hr="${N}" data-pn="${n}" data-f="1">✅ ${Z('پورا پارہ','पूरा पारा','Poora para')}</button>`:''}</div>`}).join('')
          +`<b>${Z('سورتیں','सूरतें','Surah')} ${SURAH.filter((_,i)=>Array.from({length:SR[i]},(_,k)=>at(SR,i)+k).every(g=>hifz(X).all.has(g))).length}/114 · ${hifz(X).pct}%</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px" dir="rtl">${SURAH.map((n,i)=>{const H=hifz(X),b=at(SR,i),c=Array.from({length:SR[i]},(_,k)=>b+k).filter(g=>H.all.has(g)).length;return tick('su',i+1,(i+1)+'. '+n+(c&&c<SR[i]?` (${c}/${SR[i]})`:''),c===SR[i])}).join('')}</div>`;
      }
    }
    const top=o.el.scrollTop;o.el.innerHTML=h;if(s)window.__spRe=draw;__spTidy(o.el,s,db);o.el.scrollTop=top;
    const q=c=>o.el.querySelector(c),each=(c,f)=>o.el.querySelectorAll(c).forEach(e=>e.onclick=()=>f(e.dataset));
    q('.rx').onclick=o.close;
    if(!s){
      q('#nm').ontoggle=e=>{more=e.target.open};q('#nk').onchange=e=>{bk=e.target.value;draw()};q('#nb').onchange=e=>{SF.bat=e.target.value;draw()};q('#nq').oninput=e=>{SF.q=e.target.value;draw();const i=q('#nq');i.focus();try{i.setSelectionRange(SF.q.length,SF.q.length)}catch(_){}};q('#nf').onchange=e=>{from=e.target.value;draw()};q('#nt').onchange=e=>{to=e.target.value;draw()};
      q('#ny').onchange=e=>{saveSet(d=>d.set.nisY=+e.target.value||3);draw()};
      each('[data-s]',d=>{sid=d.s;j=jam(db.students.find(x=>String(x.id)===sid),L);draw()});return;
    }
    till=till&&!xt;const am=tr==='a',tk=tr==='k'?'k':'q';
    const xs=fn=>{save(sid,k=>{const x=k.nis.x=k.nis.x||{};x.hz=x.hz||{};x.su=x.su||{};x.ra=x.ra||{};fn(x,k)});draw()};
    each('[data-x]',d=>{xt=d.x;po=0;draw()});each('[data-po]',d=>{po=po===+d.po?0:+d.po;draw()});
    each('[data-hr]',d=>xs(x=>{const n=+d.pn,r=+d.hr,g=at(RK30,n-1)+r-1,H=hifz(x);if(!d.f&&H.su.has(g)&&!H.pa.has(g))return alert(Z('یہ رکوع سورت کے ٹک سے ہے، ہٹانا ہو تو سورت سے ہٹائیں','यह रुकू सूरत के टिक से है, हटाना हो तो सूरत से हटाएँ','Yeh ruku surah ke tick se hai, surah se hatayen'));const v=!d.f&&x.hz[n]===r?r-1:r;if(v)x.hz[n]=v;else delete x.hz[n]}));
    each('[data-k]',d=>xs(x=>{if(d.k==='su'&&!x.su[d.i]){const b=at(SR,d.i-1),P=hifz(x).pa;if(Array.from({length:SR[d.i-1]},(_,k)=>b+k).every(g=>P.has(g)))return alert(Z('یہ سورت پارے کے ٹک سے مکمل ہے، ہٹانا ہو تو پارے سے ہٹائیں','यह सूरत पारे के टिक से पूरी है, हटाना हो तो पारे से हटाएँ','Yeh surah para ke tick se poori hai, para se hatayen'))}if(x[d.k][d.i])delete x[d.k][d.i];else x[d.k][d.i]=today()}));
    const xa=q('#xall');if(xa)xa.onclick=()=>{if(!confirm(Z('اس حصے کا سب کچھ مکمل لگائیں؟','इस हिस्से का सब कुछ मुकम्मल लगाएँ?','Is hisse ka sab mukammal lagayen?')))return;
      undo={sid,v:JSON.stringify({d:s.nis&&s.nis.d||{},x:s.nis&&s.nis.x||{}})};
      if(xt)xs(x=>{if(xt==='ra')for(let i=1;i<=35;i++)x.ra[i]=x.ra[i]||today();else{RK30.forEach((N,i)=>x.hz[i+1]=N);for(let i=1;i<=114;i++)x.su[i]=x.su[i]||today()}});
      else{const list=nb(L).some(b=>b.id===tr)?nb(L).find(b=>b.id===tr).items:tr==='n'?L.q[0]:tr==='k'?L.k.flat():[...L.q[1],...L.q[2]].filter(i=>(i.i==='q2-0')===(tr==='a'));
        save(sid,k=>list.forEach(i=>{if(stOf(k,i.i)!==3)k.nis.d[i.i]=[3,today(),0,(k.nis.d[i.i]||[])[3]||'']}));draw()}};
    const xu=q('#xun');if(xu)xu.onclick=()=>{const b=JSON.parse(undo.v);undo=null;save(sid,k=>{k.nis.d=b.d;k.nis.x=b.x});draw()};
    q('#bk').onclick=()=>{sid=null;draw()};q('#pl').onclick=()=>openPlan(s.id);
    each('[data-t]',d=>{if(d.t!=='m'){xt='';tr=d.t;draw();return}
    window.__mahSid=s.id;openMahfuzat();
      const m=[...document.querySelectorAll('.rcv')].pop(),iv=setInterval(()=>{if(!m.isConnected){clearInterval(iv);if(o.el.isConnected)draw()}},400)});
    each('[data-j]',d=>{save(sid,k=>k.nis.j=+d.j);draw()});
    const xtl=q('#xtill');if(xtl)xtl.onclick=()=>{till=!till;draw()};
    each('[data-c]',d=>{const id=d.c;
      if(till&&!checks(s).length){if(!confirm(Z('یہاں تک سب مکمل مانیں؟','यहाँ तक सब हो चुका मानें?','Yahan tak sab ho chuka?')))return;till=false;
        const all3=(nb(L).find(b=>b.id===tr)||{}).items||L[tk].flat(),ids=all3.slice(0,all3.findIndex(x=>x.i===id)+1).map(x=>x.i);
        save(sid,(k,db2)=>{ids.forEach(i=>{if(stOf(k,i)!==3)k.nis.d[i]=[3,'',rukus(i),(k.nis.d[i]||[])[3]||'']});k.nis.base=today();k.nis.bp=gap({...k,start:'',nis:{d:k.nis.d}},db2,today()).done});draw();return}
      if(stOf(s,id)===3)return;lastU=null;save(sid,k=>{const v=k.nis.d[id]||[0];k.nis.d[id]=[3,today(),rukus(id),v[3]||'']});draw()});
    each('[data-o]',d=>{open=open===d.o?'':d.o;draw()});
    /* रुकू 5 दबाया = 1 से 5 तक हो गए; वही दोबारा दबाएँ तो एक रुकू कम */
    each('[data-r]',d=>{const id=d.id,N=rukus(id);save(sid,k=>{const v=k.nis.d[id]||[0],was=v[0]===3?N:v[2]||0,n=+d.r===was?was-1:+d.r;
      k.nis.d[id]=[n===N?3:n?1:0,today(),n,v[3]||'']});draw();toast('✅ '+Z('محفوظ ہو گیا','सेव हो गया','Save ho gaya'))});
    each('[data-u]',d=>{const id=d.u;
      if(lastU&&lastU.sid===sid&&lastU.id===id){const t=lastU.t;lastU=null;save(sid,k=>trBack(k,t));draw();return}
      const v=(s.nis&&s.nis.d||{})[id]||[0];if(!v[0]&&!v[2])return toast(Z('واپس لینے کو کچھ نہیں','वापस लेने को कुछ नहीं','Kuch nahi'));
      if(!confirm(Z('اس سبق کا ٹک واپس لیں؟','इस सबक़ का टिक वापस लें?','Is sabaq ka tick wapas lein?')))return;
      const name=((nb(L).flatMap(b=>b.items).concat(L.q.flat(),L.k.flat())).find(x=>x.i===id)||{}).n||id;
      save(sid,k=>{lastU={sid,id,t:trAdd(k,'reset',name,v.slice(),id)};k.nis.d[id]=[0,today(),0,v[3]||'']});draw()});
    each('[data-e]',d=>{const B=nb(L).find(b=>b.id===tr);if(B){const t=prompt(Z('سبق کے نام، کاما سے','सबक़ के नाम, कॉमा (,) से अलग करें','Sabaq ke naam, comma se'),B.items.map(x=>x.n).join(', '));if(t===null)return;const names=t.split(/[,،\n]/).map(x=>x.trim()).filter(Boolean);if(!names.length)return;if(names.length<B.items.length&&!confirm(Z('کچھ سبق ہٹیں گے۔ ٹھیک ہے؟','कुछ सबक़ हटेंगे। ठीक है?','Kuch sabaq hatenge. Theek?')))return;saveSet(D=>{const b=D.set.nis.b.find(x=>x.id===tr),old=b.items;b.items=names.map((n,i)=>({i:old[i]?old[i].i:b.id+'-'+Date.now().toString(36)+i,n}));const gone=old.slice(names.length);if(gone.length)setTrash(D,{type:'les',n:B.n+': '+gone.map(x=>x.n).join(', '),b:tr,v:gone.map(x=>[old.indexOf(x),x])})});draw();return}const g=+d.e,keep=tk==='q'&&g===1?L.q[1].filter(x=>x.i==='q2-0'):[],arr=L[tk][g].filter(x=>x.i!=='q2-0');
      o.el.innerHTML=hdr('✏️ '+books(s,L).find(b=>b[0]===tr)[1]+' · '+(g+1))+`<p>${Z('ہر لائن میں ایک نام','हर लाइन में एक नाम','Har line me ek naam')}</p><textarea class="rf" id="ta" rows="18">${E(arr.map(x=>x.n).join('\n'))}</textarea><button class="btn" id="sv" style="width:100%">💾</button>`;
      o.el.querySelector('.rx').onclick=draw;
      o.el.querySelector('#sv').onclick=()=>{
        const names=o.el.querySelector('#ta').value.split('\n').map(x=>x.trim()).filter(Boolean);
        if(names.length<arr.length&&!confirm(Z('کچھ آئٹم ہٹ رہے ہیں۔ ٹھیک ہے؟','कुछ आइटम हट रहे हैं। ठीक है?','Kuch item hat rahe hain. Theek?')))return;
        const used=new Set(),same=names.length===arr.length;
        const nw=names.map((n,i)=>{let x=arr.find(a=>a.n===n&&!used.has(a.i));if(!x&&same&&!used.has(arr[i].i)&&!names.includes(arr[i].n))x=arr[i];const id=x?x.i:'u'+Date.now().toString(36)+i;used.add(id);return{i:id,n}});
        saveSet(d=>{const old=d.set.nis[tk][g],gone=old.filter(x=>!keep.includes(x)&&!nw.some(y=>y.i===x.i)&&!keep.some(y=>y.i===x.i));if(gone.length)setTrash(d,{type:'les',n:gone.map(x=>x.n).join(', '),tk,g,v:gone.map(x=>[old.indexOf(x),x])});d.set.nis[tk][g]=[...keep,...nw]});draw();
      };
    });
  };
  draw();
};
/* ---------- 📈 ماہانہ ترقی: تاریخ وار ہسٹری سے خود حساب ---------- */
const iso=x=>{const p=String(x||'').split('-');return p.length!==3?'':(p[0].length===4?p:p.reverse()).map(n=>n.padStart(2,'0')).join('-')};
const prevM=m=>{const[y,n]=m.split('-').map(Number);return n>1?y+'-'+String(n-1).padStart(2,'0'):(y-1)+'-12'};
/* महीना शुरू होने से पहले कहाँ तक था (हिस्ट्री न हो तो पुराना ही माना जाए) */
const mBase=(s,id,N,cur,m)=>{const h=((s.nis&&s.nis.h)||[]).filter(e=>e[1]===id).sort((a,b)=>a[0].localeCompare(b[0]));if(!h.length)return cur;const e=h.filter(e=>e[0]<=prevM(m)+'-31').pop();return!e?0:N?(e[2]===3?N:e[3]||0):e[2]===3?1:0};
const GRN='background:#15803d!important;color:#fff!important;border-color:#15803d!important;',GLD='background:#b8860b!important;color:#fff!important;border-color:#b8860b!important;';
/* हरा = पिछले महीने तक, सुनहरा = इस महीने */
const mBar=y=>y.T?`<div dir="ltr" style="display:flex;height:8px;background:#8884;border-radius:4px;overflow:hidden;margin:3px 0"><i style="width:${y.a/y.T*100}%;background:#15803d"></i><i style="width:${(y.b-y.a)/y.T*100}%;background:#b8860b"></i></div>`:'';
/* ek mahine me kitna aage: ruku wali cheez ke ruku, baaqi mukammal hone par 1 */
const mProg=(s,L,m,bk)=>{
  const end=m+'-31',start=prevM(m)+'-31',H=(s.nis&&s.nis.h)||[],out=[];
  const sets={n:L.q[0],q:[...L.q[1],...L.q[2]],k:L.k.flat()};nb(L).forEach(b=>sets[b.id]=b.items);
  for(const g of Object.keys(sets)){if(bk&&bk!==g)continue;
    for(const x of sets[g]){const h=H.filter(e=>e[1]===x.i).sort((a,b)=>a[0].localeCompare(b[0]));
      const at_=d=>{const e=h.filter(e=>e[0]<=d).pop(),N=rukus(x.i);return!e?0:N?(e[2]===3?N:e[3]||0):e[2]===3?1:0};
      if(!h.some(e=>e[0]>start&&e[0]<=end))continue;
      const a=at_(start),b=at_(end),N=rukus(x.i);
      if(b>a)out.push({n:b-a,t:tn(x.n)+(N?': '+Z('رکوع','रुकू','Ruku')+' '+a+' → '+b:' ✅'),u:N?'r':'s',...(N?{a,b,T:N}:{})})}}
  if(!bk||bk==='h'){const h=(s.nis&&s.nis.hh)||[],at_=d=>{const e=h.filter(e=>e[0]<=d).pop();return e?e[1]:h.length?h[0][1]:0},a=at_(start),b=at_(end);
    if(b>a)out.push({n:b-a,t:Z('حفظ','हिफ़्ज़','Hifz')+': '+Z('رکوع','रुकू','Ruku')+' '+a+' → '+b,u:'r',a,b,T:558})}
  if(!bk||bk==='m'){const d=((all()[s.id]||{}).mah||{}).d||{},c=Object.keys(d).filter(k=>d[k]&&d[k].c&&iso(d[k].c).startsWith(m)).length;
    if(c)out.push({n:c,t:Z('محفوظات','महफ़ूज़ात','Mahfuzat')+': '+c,u:'s'})}
  return out;
};
const mAtt=(s,db,m)=>{let p=0,t=0;Object.keys(db.att||{}).forEach(k=>{const v=db.att[k][s.id];if(k.startsWith(m)&&v&&v!=='Holiday'){t++;if(v==='Present')p++}});return[p,t]};
/* ---------- ✔ जाँच से जाँच तक की तरक़्क़ी (nis.checks) ---------- */
const trAdd=(k,type,n,v,ref)=>{const t=newId();k.nis=k.nis||{};k.nis.tr=[{i:t,t:today(),k:type,n,v,r:ref||''},...(k.nis.tr||[])].slice(0,200);return t};
const setTrash=(D,e)=>{D.set.tr=[{id:newId(),t:today(),...e},...(D.set.tr||[])].slice(0,100)};
const setBack=(D,id)=>{const e=(D.set.tr||[]).find(x=>x.id===id);if(!e||e.back)return false;const N=D.set.nis;
  if(e.type==='book'){N.b=N.b||[];if(!N.b.some(x=>x.id===e.v.id))N.b.splice(e.i,0,e.v)}
  else{const arr=e.b?((N.b||[]).find(x=>x.id===e.b)||{}).items:(N[e.tk]||[])[e.g];if(!arr)return false;e.v.forEach(([i,x])=>{if(!arr.some(y=>y.i===x.i))arr.splice(i,0,x)})}
  e.back=today();return true};
const trBack=(k,t)=>{const x=((k.nis||{}).tr||[]).find(x=>x.i===t);if(!x||x.back)return false;
  if(x.k==='reset'){k.nis.d=k.nis.d||{};k.nis.d[x.r]=[x.v[0],today(),x.v[2]||0,x.v[3]||'']}
  else{const P=planOf(k);if(x.k==='item'){const g=P.r.find(y=>y.i===x.r);if(!g)return false;g.it=(g.it||[]).filter(y=>y.i!==x.v.i).concat(x.v)}else if(!P.r.some(y=>y.i===x.v.i))P.r.push(x.v);k.plan=P}
  x.back=today();return true};
const checks=s=>((s.nis||{}).checks||[]).filter(c=>!c.x&&(!s.start||c.d>=s.start));
const unitsOf=(s,id)=>{const v=((s.nis||{}).d||{})[id];if(!v)return 0;const N=rukus(id);return N?(v[0]===3?N:v[2]||0):v[0]===3?1:0};
const cSets=(s,db)=>{const L=(s.nis&&s.nis.L)||lists(db);return[['n',Z('نورانی قاعدہ','नूरानी क़ायदा','Noorani Qaida'),L.q[0]],['q',Z('قرآن','क़ुरआन','Quran'),[...L.q[1],...L.q[2]]],['k',Z('اردو و دینی','उर्दू व दीनी','Urdu/Deeni'),L.k.flat()],...nb(L).map(b=>[b.id,b.n,b.items])]};
const snap=(s,db)=>{const u={};cSets(s,db).forEach(g=>g[2].forEach(x=>{const n=unitsOf(s,x.i);if(n)u[x.i]=n}));const X=(s.nis&&s.nis.x)||{},d=((all()[s.id]||{}).mah||{}).d||{};
  return{i:newId(),d:today(),u,h:hifz(X).all.size,ra:Object.values(X.ra||{}).filter(Boolean).length,m:Object.keys(d).filter(k=>d[k]&&d[k].c),p:sum(s,db).rows.filter(r=>r[1]>0)}};
const cDiff=(s,db,a,b)=>{const old=b.old||[],out=[],add=(t,n,u)=>{if(n>0)out.push({t,n,u})},R=Z('رکوع','रुकू','Ruku'),S_=Z('سبق','सबक़','Sabaq');
  cSets(s,db).forEach(g=>{let r=0,o=0;g[2].forEach(x=>{if(old.includes(x.i))return;const n=Math.max(0,(b.u[x.i]||0)-(a.u[x.i]||0));if(rukus(x.i))r+=n;else o+=n});add(g[1],r,R);add(g[1],o,S_)});
  if(!old.includes('h'))add(Z('حفظ','हिफ़्ज़','Hifz'),b.h-a.h,R);
  if(!old.includes('ra'))add(Z('رحمتِ عالم','रहमते आलम','Rahmat-e-Aalam'),b.ra-a.ra,S_);
  if(!old.includes('m'))add(Z('محفوظات','महफ़ूज़ात','Mahfuzat'),b.m.filter(k=>!a.m.includes(k)).length,S_);
  return out};
const attRange=(s,db,a,b)=>{let p=0,t=0;Object.keys(db.att||{}).forEach(k=>{const v=db.att[k][s.id],d=k.slice(0,10);if(d>a&&d<=b&&v&&v!=='Holiday'){t++;if(v==='Present')p++}});return t?p+'/'+t:'—'};
/* दाख़िले (या दोबारा दाख़िले) की तारीख़ से पहले के टिक = शुरुआत */
const preSnap=(s,db)=>{const n=s.nis||{},st=s.start||'',early=d=>!!d&&d<st,u={};
  cSets(s,db).forEach(g=>g[2].forEach(x=>{const h=(n.h||[]).filter(e=>e[1]===x.i&&early(e[0])).sort((a,b)=>a[0].localeCompare(b[0])).pop(),v=(n.d||{})[x.i],N=rukus(x.i);
    const c=h?(N?(h[2]===3?N:h[3]||0):h[2]===3?1:0):v&&early(v[1])?unitsOf(s,x.i):0;if(c)u[x.i]=c}));
  const X=n.x||{},d=((all()[s.id]||{}).mah||{}).d||{},hh=(n.hh||[]).filter(e=>early(e[0])).pop();
  return{u,h:hh?hh[1]:0,ra:Object.values(X.ra||{}).filter(early).length,m:Object.keys(d).filter(k=>d[k]&&d[k].c&&early(iso(d[k].c)))}};
const hasPre=p=>Object.keys(p.u).length>0||p.h>0||p.ra>0||p.m.length>0;
/* PDF / WhatsApp निकालते ही हिसाब अपने आप सेव */
const autoCheck=sid=>{if(sess.role!=='teacher')return;const db=DataSrc.get(),s=find(sid);if(!s)return;
  const n=snap(s,db);if(!Object.keys(n.u).length&&!n.h&&!n.ra&&!n.m.length)return;
  let rj=(s.nis||{}).rj;
  if(s.start&&(!rj||rj.s!==s.start)){const p=preSnap(s,db);if(hasPre(p)){
    const yes=confirm(s.name+': '+Z('داخلہ سے پہلے کے ٹک ملے۔ آج تک کے سب ٹک کو شروعات مانیں؟ (Cancel = صرف پہلے والے)','दाख़िला तारीख़ से पहले के टिक मिले हैं। आज तक के सब टिक को शुरुआत मानें? (Cancel = सिर्फ़ पहले वाले)','Aaj tak ke sab tick ko shuruaat maanein?'));
    rj={s:s.start,d:yes?n.d:s.start,b:yes?{u:n.u,h:n.h,ra:n.ra,m:n.m}:p}}}
  const c=checks(s),last=c[c.length-1],key=x=>JSON.stringify([Object.entries(x.u).sort(),x.h,x.ra,[...x.m].sort()]);
  const same=last&&key(last)===key(n),newRj=rj!==(s.nis||{}).rj;if(same&&!newRj)return;
  save(sid,k=>{if(rj)k.nis.rj=rj;if(same)return;const L=k.nis.checks=k.nis.checks||[];L.forEach(x=>{if(!x.x&&x.d===n.d)x.x=today()});L.push(n)})};
const auditText=(s,db)=>{const c=checks(s);if(!c.length)return[];const b=c[c.length-1],out=[];
  const rj=(s.nis||{}).rj,use=rj&&rj.s===s.start,from=use?rj.d:s.start,total=from?days(from,b.d):0;
  if(total>=15){const it=cDiff(s,db,use?rj.b:preSnap(s,db),b);if(it.length)out.push(Z('داخلہ سے اوسط','दाख़िले से औसत','Dakhile se avg')+' ('+dmy(from)+')',...it.map(x=>'• '+x.t+': '+(x.n*30/total).toFixed(1)+' '+x.u+' / '+Z('مہینہ','महीना','mahina')))}
  const older=c.slice(0,-1),a=older.filter(x=>days(x.d,b.d)>=30).pop()||older[0];
  if(!a)return[...out,Z('اب تک','अब तक','Ab tak')+' ('+dmy(b.d)+')',...b.p.map(r=>'• '+r[0]+': '+r[1]+'%')];
  const n=days(a.d,b.d),it=cDiff(s,db,a,b);
  return[...out,Z('حال کی ترقی','हाल की तरक़्क़ी','Haal ki taraqqi')+' ('+dmy(a.d)+' → '+dmy(b.d)+')',...(it.length?it.map(x=>'• '+x.t+': +'+x.n+' '+x.u+(n>=15?' ('+Z('ماہانہ اوسط','महीने का औसत','mahina avg')+' '+(x.n*30/n).toFixed(1)+')':'')):[Z('سبق آگے نہیں بڑھا','सबक़ आगे नहीं बढ़ा','Sabaq aage nahi badha')])]};
const auditHtml=(s,db)=>auditText(s,db).map(t=>t[0]==='•'?E(t):'<b style="display:block;margin-top:6px">'+E(t)+'</b>').map(t=>t[0]==='<'?t:'<div>'+t+'</div>').join('');
const auditUI=(sec,s,db)=>{if(sess.role!=='teacher')return;
  const mk=(h,f,cls)=>{const b=Object.assign(document.createElement('button'),{type:'button',className:'btn '+(cls||''),textContent:h,onclick:f});b.style.width='100%';return b};
  const c=checks(s),d=document.createElement('div');d.innerHTML=auditHtml(s,db);
  const box=sec('📈 '+Z('ترقی','तरक़्क़ी','Taraqqi'),d);
  const redraw=()=>{if(window.__spRe)__spRe()};
  if(c.length)box.append(mk('↩️ '+Z('آخری رپورٹ کا حساب منسوخ کریں','पिछली रिपोर्ट का हिसाब रद्द करें','Pichhli report ka hisab radd karein'),()=>{
    const last=c[c.length-1],p=c[c.length-2];
    if(!confirm(dmy(last.d)+': '+Z('یہ حساب منسوخ ہوگا۔','यह हिसाब रद्द होगा।','Yeh hisab radd hoga.')+' '+(p?dmy(p.d)+' '+Z('والا حساب لاگو ہوگا۔','वाला हिसाब लागू होगा।','wala lagu hoga.'):Z('کوئی پچھلا حساب نہیں بچے گا۔','कोई पिछला हिसाब नहीं बचेगा।','Koi pichhla hisab nahi.'))))return;
    save(s.id,k=>{const x=k.nis.checks.find(x=>x.i===last.i);if(x)x.x=today()});redraw()},'alt'));
  box.append(mk('🗑 '+Z('ہٹائی گئی چیزیں','हटाई गई चीज़ें','Hatayi gayi cheezein'),()=>openTrash(s.id),'alt'));
};
window.openTrash=function(sid){
  if(!sess||sess.role!=='teacher')return;
  const o=mkOv('trash',null,()=>draw());if(!o)return;
  const draw=()=>{
    const s=find(sid);if(!s)return;
    const tr=((s.nis||{}).tr||[]),log=Object.entries((all()[sid]||{}).log||{}).filter(([,r])=>r&&r.del),notes=nGet().filter(x=>x.x&&x.t),gl=db.set.tr||[];
    const TY={reset:Z('واپس لیا','वापस लिया','Wapas liya'),goal:Z('ہدف','टारगेट','Target'),item:Z('ہدف کی بات','टारगेट की बात','Item'),line:Z('پلان','प्लान','Plan')};
    const row=(t,a,done)=>`<div class="rc"><bdi>${E(t)}</bdi> ${done?'<small>✅ '+Z('واپس آ گیا','वापस आ गया','Restore ho gaya')+'</small>':`<button type="button" class="btn alt" ${a}>↩️ ${Z('واپس','वापस','Wapas')}</button>`}</div>`;
    o.el.innerHTML=hdr('🗑 '+Z('ہٹائی گئی چیزیں','हटाई गई चीज़ें','Hatayi gayi cheezein'))+
      (gl.map(x=>row(dmy(x.t)+' · '+(x.type==='book'?Z('کتاب','किताब','Kitab'):Z('سبق','सबक़','Sabaq'))+' · '+x.n,`data-g="${x.id}"`,x.back)).join('')+
       tr.map(x=>row(dmy(x.t)+' · '+(TY[x.k]||'')+' · '+(x.n||''),`data-a="${x.i}"`,x.back)).join('')+
       log.map(([k,r])=>row((r.d||'')+' · '+Z('ریکارڈ','रिकॉर्ड','Record')+' '+(r.t||''),`data-l="${E(k)}"`,r.back)).join('')+
       notes.map(x=>row('💡 '+x.t,`data-m="${E(x.i)}"`,x.back)).join('')||`<div class="rc">${Z('کچھ نہیں','कुछ नहीं','Kuch nahi')}</div>`);
    o.el.querySelector('.rx').onclick=o.close;
    const each=(c,f)=>o.el.querySelectorAll(c).forEach(e=>e.onclick=()=>{f(e.dataset);draw()});
    each('[data-g]',d=>{let ok;saveSet(D=>ok=setBack(D,d.g));if(!ok)toast('⚠️ '+Z('واپس نہیں ہو سکا (پہلے کتاب واپس لائیں)','वापस नहीं हो सका (पहले किताब वापस लाएँ)','Pehle kitab wapas layein'));else if(window.__spRe)__spRe()});
    each('[data-a]',d=>{let ok;save(sid,k=>ok=trBack(k,d.a));if(!ok)toast('⚠️ '+Z('واپس نہیں ہو سکا','वापस नहीं हो सका','Restore nahi hua'))});
    /* मिटाना sync में हावी रहता है, इसलिए वापसी नई कुंजी से */
    each('[data-l]',d=>{const R=all(),r=R[sid]=merge({},R[sid]),old=r.log[d.l],cp={...old};delete cp.del;delete cp.back;r.log[d.l+'r'+Date.now().toString(36)]=cp;r.log[d.l]={...old,back:today()};S.set(RK,R);dirty(sid);cloudSave(true)});
    each('[data-m]',d=>{const l=nGet(),x=l.find(y=>y.i===d.m);if(!x)return;nSet(nMerge(l.map(y=>y.i===d.m?{...y,back:today()}:y),[{i:'n'+newId(),t:x.t,c:Date.now()}]));pubPush()});
  };
  draw();
};
const mCard=host=>{const s=find(PV.sid),o=host.querySelector('#mtc');if(o)o.remove();if(!s||PV.tab!=='sum')return;
  const db=DataSrc.get(),m=today().slice(0,7);
  const h=auditHtml(s,db);if(h)host.insertAdjacentHTML('beforeend',`<div class="rc" id="mtc"><b>📈 ${Z('ترقی','तरक़्क़ी','Taraqqi')}</b>${h}</div>`);
};
/* ---------- ✏️ मेरा प्लान (चरण 2): s.plan={c:[कॉलम],r:[लाइनें]} — निसाब से अलग ---------- */
const P0=()=>[Z('سبق','सबक़','Sabaq'),Z('دہرائی','दोहराई','Dohrai'),Z('یاد','याद','Yaad'),Z('گھر کا کام','घर का काम','Ghar ka kaam')].map((n,i)=>({i:'c'+i,n}));
const planOf=s=>({c:(s.plan&&s.plan.c)||P0(),r:(s.plan&&s.plan.r)||[]});
const psave=(ids,fn)=>{
  const db=DataSrc.get();
  db.students.filter(s=>ids.includes(String(s.id))).forEach(s=>{const p=planOf(s);fn(p,s);s.plan=p;stamp(s,db)});
  S.set(DK,db);if(window.cloudSave)cloudSave(true);if(window.fresh)fresh('f-mgmt');
};
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const addD=(d,n)=>{const [y,m,k]=String(d).split('-').map(Number);const x=new Date(y,(m||1)-1,(k||1)+n);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
window.openPlan=function(sid0){
  if(!sess||sess.role!=='teacher')return;
  const o=mkOv('plan',null,()=>draw());if(!o)return;
  let sid=(typeof sid0==='string'||typeof sid0==='number')&&sid0!==''?String(sid0):'';
  const SUG=()=>[Z('سبق','सबक़','Sabaq'),Z('دہرائی','दोहराई','Dohrai'),Z('یاد','याद','Yaad'),Z('گھر کا کام','घर का काम','Ghar ka kaam')];
  const BS='flex:none;width:46px;padding:8px 0;margin:0';
  const card=(x,td)=>{const late=!x.ok&&x.e&&x.e<td;
    return `<div class="rc" style="border-inline-start:5px solid ${x.ok?'#15803d':late?'#b91c1c':'#c9a24a'}">
    <div style="display:flex;gap:6px;align-items:center"><input class="rf" data-xn="${x.i}" value="${E(x.n||'')}" placeholder="${Z('ہدف کا نام','टारगेट का नाम','Target ka naam')}" style="flex:1;min-width:0;margin:0"><button type="button" class="btn ${x.ok?'':'alt'}" data-xo="${x.i}" style="${BS}">✅</button><button type="button" class="btn alt" data-xx="${x.i}" style="${BS}">🗑</button></div>
    <div style="display:flex;gap:6px;margin-top:6px"><label style="flex:1;min-width:0"><small>${Z('سے','से','Se')}</small><input type="date" class="rf" data-xd="${x.i}" value="${E(x.d||'')}" style="margin:0"></label><label style="flex:1;min-width:0"><small>${Z('تک','तक','Tak')}</small><input type="date" class="rf" data-xe="${x.i}" value="${E(x.e||'')}" style="margin:0"></label></div>
    <div style="display:flex;gap:6px;margin:6px 0">${[[7,Z('ہفتہ','हफ़्ता','Hafta')],[30,Z('مہینہ','महीना','Mahina')],[365,Z('سال','साल','Saal')]].map(([n,t])=>`<button type="button" class="btn alt" data-xp="${x.i}|${n}" style="flex:1;margin:0;padding:6px 0">+ ${t}</button>`).join('')}</div>
    ${late?`<div style="color:#b91c1c;font-weight:700">⏰ ${Z('تاریخ نکل گئی','तारीख़ निकल गई','Tareekh nikal gayi')}</div>`:''}
    ${(x.it||[]).map(t=>`<div style="margin-top:8px"><div style="display:flex;gap:6px;align-items:center"><input class="rf" data-in="${x.i}|${t.i}" value="${E(t.n||'')}" style="flex:1;min-width:0;margin:0;font-weight:700"><button type="button" class="btn ${t.ok?'':'alt'}" data-io="${x.i}|${t.i}" style="${BS}">✅</button><button type="button" class="btn alt" data-ix="${x.i}|${t.i}" style="${BS}">🗑</button></div><textarea class="rf" rows="1" data-iv="${x.i}|${t.i}" placeholder="${Z('کیا کرنا ہے','क्या करना है','Kya karna hai')}" style="width:100%;margin:4px 0 0">${E(t.v||'')}</textarea></div>`).join('')}
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">${SUG().map(n=>`<button type="button" class="btn alt" data-ia="${x.i}|${E(n)}" style="width:auto;margin:0;padding:6px 10px">➕ ${E(n)}</button>`).join('')}<button type="button" class="btn alt" data-ia="${x.i}|" style="width:auto;margin:0;padding:6px 10px">➕ ${Z('اور','और','Aur')}</button></div>
    <button type="button" class="btn alt" data-xb="${x.i}" style="width:100%;margin-top:8px">👥 ${Z('پورے بیچ کو لگائیں','पूरे बैच को लगाएँ','Poore batch ko lagayein')}</button></div>`};
  const old=(x,p)=>`<div class="rc"><div style="display:flex;gap:6px;align-items:center"><small style="flex:1">${x.t==='m'?Z('ماہانہ','महाना','Mahana'):Z('ہفتہ وار','हफ़्तावार','Hafta')}</small><input type="date" class="rf" data-rd="${x.i}" value="${E(x.d)}" style="flex:2;min-width:0;margin:0"><button type="button" class="btn ${x.ok?'':'alt'}" data-ok="${x.i}" style="${BS}">✅</button><button type="button" class="btn alt" data-rx="${x.i}" style="${BS}">🗑</button></div>
    ${p.c.map(c=>`<label style="display:block"><small>${E(c.n)}</small><textarea class="rf" rows="1" data-v="${x.i}" data-c="${c.i}" style="width:100%">${E((x.v||{})[c.i]||'')}</textarea></label>`).join('')}</div>`;
  const draw=()=>{
    const db=DataSrc.get(),kids=db.students.filter(k=>k.active);
    if(!kids.some(k=>String(k.id)===sid))sid=String((kids.find(k=>SF.q&&String(k.name).toLowerCase().includes(SF.q.toLowerCase()))||kids[0]||{}).id||'');
    window.__planSid=sid;
    const s=kids.find(k=>String(k.id)===sid);
    let h=hdr('✏️ '+Z('میرا پلان','मेरा प्लान','Mera plan'));
    if(s){
      const p=planOf(s),td=today();
      const rs=p.r.slice().sort((a,b)=>(a.ok?1:0)-(b.ok?1:0)||(a.ok?String(b.d).localeCompare(String(a.d)):String(a.e||a.d).localeCompare(String(b.e||b.d))));
      h+=`<select class="rf" id="ps">${kids.map(k=>`<option value="${E(k.id)}" ${String(k.id)===sid?'selected':''}>${E(k.name)}</option>`).join('')}</select>${send(s.id)}
      <button type="button" class="btn" id="pn" style="width:100%;margin:6px 0">➕ ${Z('نیا ہدف','नया टारगेट','Naya target')}</button>`+
      (rs.length?rs.map(x=>x.t==='x'?card(x,td):old(x,p)).join(''):`<div class="rc" style="text-align:center">${Z('پہلا ہدف بنانے کے لیے ➕ دبائیں','पहला टारगेट बनाने के लिए ➕ दबाएँ','Pehla target banane ke liye ➕ dabayein')}</div>`);
    }
    o.el.innerHTML=h;
    const q=c=>o.el.querySelector(c),on=(c,ev,f)=>o.el.querySelectorAll(c).forEach(e=>e[ev]=()=>f(e.dataset,e));
    q('.rx').onclick=o.close;if(!s)return;
    const row=(p,id)=>p.r.find(x=>x.i===id),ch=fn=>{psave([sid],fn);draw()},sp=v=>String(v).split('|'),item=(p,v)=>{const [a,b2]=sp(v),x=row(p,a);return x&&(x.it||[]).find(t=>t.i===b2)};
    q('#ps').onchange=e=>{sid=e.target.value;draw()};
    q('#pn').onclick=()=>ch(p=>p.r.push({i:newId(),t:'x',n:'',d:today(),e:addD(today(),7),it:[{i:newId(),n:SUG()[0],v:'',ok:false}],ok:false}));
    on('[data-xn]','onchange',(d,e)=>psave([sid],p=>row(p,d.xn).n=e.value.trim()));
    on('[data-xd]','onchange',(d,e)=>{if(e.value)ch(p=>{const x=row(p,d.xd);x.d=e.value;if(x.e&&x.e<x.d)x.e=x.d})});
    on('[data-xe]','onchange',(d,e)=>{const x=row(planOf(s),d.xe);if(!e.value||(x&&e.value<x.d)){toast('⚠️ '+Z('تاریخ ٹھیک نہیں','तारीख़ ठीक नहीं','Tareekh theek nahi'));draw();return}ch(p=>row(p,d.xe).e=e.value)});
    on('[data-xp]','onclick',d=>{const [id,n]=sp(d.xp);ch(p=>{const x=row(p,id);x.e=addD(x.d||today(),+n)})});
    on('[data-xo]','onclick',d=>ch(p=>{const x=row(p,d.xo);x.ok=!x.ok}));
    on('[data-xx]','onclick',d=>{if(confirm(Z('یہ ہدف مٹائیں؟','यह टारगेट मिटाएँ?','Yeh target mitayein?')))ch((p,k)=>{const x=p.r.find(x=>x.i===d.xx);if(x)trAdd(k,'goal',x.n||x.d,x);p.r=p.r.filter(x=>x.i!==d.xx)})});
    on('[data-in]','onchange',(d,e)=>psave([sid],p=>{const t=item(p,d.in);if(t)t.n=e.value.trim()}));
    on('[data-iv]','onchange',(d,e)=>psave([sid],p=>{const t=item(p,d.iv);if(t)t.v=e.value.trim()}));
    on('[data-io]','onclick',d=>ch(p=>{const t=item(p,d.io);if(t)t.ok=!t.ok}));
    on('[data-ix]','onclick',d=>{if(confirm(Z('یہ بات ہٹائیں؟','यह बात हटाएँ?','Yeh baat hatayein?')))ch((p,k)=>{const [a,b2]=sp(d.ix),x=row(p,a),t=x&&(x.it||[]).find(t=>t.i===b2);if(t)trAdd(k,'item',t.n||t.v,t,a);if(x)x.it=(x.it||[]).filter(t=>t.i!==b2)})});
    on('[data-ia]','onclick',d=>{const [a,...r]=sp(d.ia);ch(p=>{const x=row(p,a);if(x)(x.it=x.it||[]).push({i:newId(),n:r.join('|'),v:'',ok:false})})});
    on('[data-xb]','onclick',d=>{
      const me=db.students.find(k=>String(k.id)===sid),src=row(planOf(me),d.xb);
      const ids=db.students.filter(k=>k.active&&String(k.bid)===String(me.bid)&&String(k.id)!==sid).map(k=>String(k.id));
      if(!src||!ids.length)return toast('⚠️ '+Z('بیچ میں کوئی اور بچہ نہیں','बैच में कोई और बच्चा नहीं','Batch me koi aur bachcha nahi'));
      if(!confirm(ids.length+' '+Z('اور بچوں کو یہی ہدف دیں؟','और बच्चों को यही टारगेट दें?','aur bachchon ko yahi target?')))return;
      const cp=JSON.stringify({...src,ok:false,it:(src.it||[]).map(t=>({...t,ok:false}))});
      psave(ids,p=>{if(!p.r.some(x=>x.i===src.i))p.r.push(JSON.parse(cp))});toast('✅ '+ids.length)});
    /* पुरानी हफ़्ता/महीना लाइनें जैसी थीं वैसी चलती रहती हैं */
    on('[data-v]','onchange',(d,e)=>psave([sid],p=>{const x=row(p,d.v);if(x){x.v=x.v||{};x.v[d.c]=e.value.trim()}}));
    on('[data-rd]','onchange',(d,e)=>{if(e.value)ch(p=>row(p,d.rd).d=e.value)});
    on('[data-ok]','onclick',d=>ch(p=>{const x=row(p,d.ok);x.ok=!x.ok}));
    on('[data-rx]','onclick',d=>{if(confirm(Z('یہ لائن مٹائیں؟','यह लाइन मिटाएँ?','Yeh line mitayen?')))ch((p,k)=>{const x=p.r.find(x=>x.i===d.rx);if(x)trAdd(k,'line',x.d,x);p.r=p.r.filter(x=>x.i!==d.rx)})});
  };
  draw();
};
/* स्टडी प्लान का पहला पन्ना: बैच + नाम सर्च, बच्चे पर सीधे 🎯 टारगेट / 🗂️ निसाब; पुराना फ़ॉर्म नीचे बंद डिब्बे में */
window.__finder=function(el){
  const h=el.querySelector('.rbar');
  if(!h||!el.querySelector('#rr_st')||el.querySelector('.fp'))return;
  const rest=[];for(let n=h.nextElementSibling;n;n=n.nextElementSibling)rest.push(n);
  const det=document.createElement('details');det.className='rc';
  det.innerHTML='<summary>📨 '+Z('پیرنٹ کو ہدف کا پیغام بھیجیں','पैरेंट को टारगेट का पैग़ाम भेजें','Parent ko target ka paigham bhejein')+'</summary>';
  rest.forEach(n=>det.appendChild(n));
  const box=document.createElement('div');box.className='fp';
  h.after(box);box.after(det);
  el.classList.add('cmp');
  const draw=()=>__spList(box,id=>openNisab(id));
  /* एंट्री के बाद वापस आने पर लिस्ट ताज़ा हो */
  const mo=new MutationObserver(r=>{if(!box.isConnected)return mo.disconnect();if(r.some(x=>x.removedNodes.length))draw()});mo.observe(document.body,{childList:true});
  window.__sfSync=()=>{if(box.isConnected)draw()};
  draw();
};
/* ---------- रिपोर्ट / PDF / WhatsApp / वालिदैन (चरण 3) ---------- */
const sum=(s,db)=>{const L=(s.nis&&s.nis.L)||lists(db),q=L.q.flat();const rows=books(s,L).map(b=>[b[1],b[2]]),X=(s.nis&&s.nis.x)||{},h=hifz(X),r=Object.values(X.ra||{}).filter(Boolean).length;
  if(h.all.size)rows.push([Z('حفظ','हिफ़्ज़','Hifz')+' ('+h.all.size+'/558 '+Z('رکوع','रुकू','Ruku')+')',h.pct]);
  if(r)rows.push([Z('رحمتِ عالم','रहमत-ए-आलम','Rahmat-e-Aalam')+' ('+r+'/35)',Math.round(r/35*100)]);return{L,rows}};
const state=(id,st,rk)=>rukus(id)?`${Z('رکوع','रुकू','Ruku')} ${st===3?rukus(id):rk||0}/${rukus(id)}`:ST()[st];
let MN=null;
const loadMN=async()=>{if(MN)return;try{const t=await(await fetch('mahfuzat.html')).text(),i=t.indexOf('var N=['),a=t.lastIndexOf('<script',i),b=t.indexOf('function esc(',i);
  const N=new Function('localStorage','location','document',t.slice(t.indexOf('>',a)+1,b)+';return N')({getItem:()=>null,setItem(){}},{hash:''},{getElementById:()=>({})});
  const m={};N.slice(0,3).forEach((l,d)=>l.forEach((c,i)=>c[2].forEach((x,j)=>m[d+'.'+i+'.'+j]={hi:c[0]+': '+x[0],ur:c[1]+': '+x[1]})));MN=m}catch(e){}};
/* उर्दू ज़ुबान में तय नाम उर्दू में */
const tn=n=>LG!=='ur'?n:[['नूरानी उर्दू क़ायदा','نورانی اردو قاعدہ'],['नूरानी क़ायदा तख़्ती','نورانی قاعدہ تختی'],['अम्म पारा','عمّ پارہ'],['पारा','پارہ'],['तालीमुद्दीन','تعلیم الدین']].reduce((a,[h,u])=>a.replace(h,u),String(n));
const dmy=x=>{const p=String(x||'').split('-');return p.length!==3?'':(p[0].length===4?p.reverse():p).map(n=>n.padStart(2,'0')).join('-')};
const report=(s,db,rm)=>{rm=rm||today().slice(0,7);
  const{L,rows}=sum(s,db),d=(s.nis&&s.nis.d)||{},T=(s.nis&&s.nis.t)||{},H=(s.nis&&s.nis.h)||[],X=(s.nis&&s.nis.x)||{};
  const org={...(s.nis&&s.nis.org),...(sess.role==='teacher'?db.set:{})},bn=((db.batches||[]).find(b=>String(b.id)===String(s.bid))||{}).name;
  const h4=t=>`<div style="margin:16px 0 6px;background:#14532d;color:#fff;padding:6px 10px;border-radius:6px;font-weight:700;break-after:avoid">${t}</div>`;
  const row=(a,b)=>`<tr style="break-inside:avoid"><td style="border-bottom:1px solid #d5e0d5;padding:5px 4px;vertical-align:top;width:66%;white-space:normal;overflow-wrap:anywhere">${a}</td><td style="border-bottom:1px solid #d5e0d5;padding:5px 4px;vertical-align:top;text-align:end;white-space:normal">${b||''}</td></tr>`;
  const table=x=>`<table style="width:100%;table-layout:fixed;border-collapse:collapse">${x}</table>`,sec=(t,x)=>x?h4(t)+table(x):'';
  const bar=(n,v)=>`<div style="margin:7px 0;break-inside:avoid"><div style="display:flex;justify-content:space-between;gap:8px"><span>${E(n)}</span><b>${v}%</b></div><div style="height:8px;background:#e5e7eb;border-radius:4px;overflow:hidden"><div style="width:${v}%;height:100%;background:#15803d"></div></div></div>`;
  const head=`<div style="text-align:center;border-bottom:3px double #14532d;padding-bottom:8px"><img class="lg-img" alt="" style="width:64px;height:64px;border-radius:50%;object-fit:cover"><h2 style="margin:4px 0;color:#14532d">${E(org.name||'Al Noor Islamic Academy')}</h2><div style="font-size:.85em">${E(org.addr||(db.set&&db.set.addr)||'')}<br>📞 <span dir="ltr">${E(org.phone||(db.set&&db.set.phone)||'')}</span></div></div>`;
  const info=[[Z('والد','वालिद','Walid'),String(s.guard||'').replace(/^\.$/,'')],[Z('آئی ڈی','आईडी','ID'),s.id],[Z('بیچ','बैच','Batch'),bn],[Z('داخلہ','दाख़िला','Dakhila'),dmy(s.start)],[Z('تاریخ پیدائش','पैदाइश','Paidaish'),dmy(s.dob)],[Z('موبائل','मोबाइल','Mobile'),[s.ph,s.ph2].filter(Boolean).join(', ')],[Z('پتہ','पता','Pata'),s.addr]].filter(x=>x[1]).map(([k,v])=>`<div><small>${k}</small><br><b>${E(v)}</b></div>`).join('');
  const who=`<div style="text-align:center;margin:10px 0 6px"><b style="font-size:1.45em">${E(s.name)}</b><br><small>${Z('رپورٹ','रिपोर्ट','Report')} <span dir="ltr">${dmy(today())}</span></small></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;border:1px solid #b7c4b7;border-radius:8px;padding:8px">${info}</div>`;
  const names={n:Z('نورانی قاعدہ','नूरानी क़ायदा','Noorani Qaida'),q:Z('قرآن','क़ुरआन','Quran'),k:Z('اردو و دینی','उर्दू व दीनी','Urdu/Deeni'),h:Z('حفظ','हिफ़्ज़','Hifz'),m:Z('محفوظات','महफ़ूज़ात','Mahfuzat')};nb(L).forEach(b=>names[b.id]=b.n);
  const au=auditHtml(s,db),att=[rm,prevM(rm)].map(m=>{const[p,t]=mAtt(s,db,m);return t?row(`<span dir="ltr">${m.split('-').reverse().join('-')}</span>`,p+'/'+t):''}).join('');
  /* सबक़: जो चल रहा है अलग, जो हो गया वो तारीख़ के हिसाब से एक लाइन में */
  const done=x=>(d[x.i]||[])[0]===3,when=x=>dmy((T[x.i]||[])[1]||(H.find(e=>e[1]===x.i&&e[2]===3)||[])[0]);
  const live=[],fin=[];
  [[names.n,L.q[0]],[names.q,[...L.q[1],...L.q[2]]],...L.k.flat().map(x=>[x.n,[x]]),...nb(L).map(b=>[b.n,b.items])].forEach(([title,a])=>{
    a.forEach(x=>{const v=d[x.i];if(v&&!done(x)&&(v[0]||v[2]||v[3]))live.push(row(E(tn(x.n))+(v[3]?`<br><small>📝 ${E(v[3])}</small>`:''),E(rukus(x.i)?state(x.i,v[0],v[2]):ST()[v[0]||1])))});
    const runs=[];a.forEach((x,i)=>{if(!done(x))return;const w=when(x),r=runs[runs.length-1];if(r&&r.w===w&&r.i===i-1){r.i=i;r.z=x;r.c++}else runs.push({w,i,a:x,z:x,c:1})});
    if(runs.length)fin.push(row(`<b>${E(tn(title))}</b>`,''),...runs.map(r=>row(E(tn(r.a.n))+(r.c>1?' — '+E(tn(r.z.n))+` <small>(${r.c})</small>`:''),`<span dir="ltr">${r.w||'✅'}</span>`)));
  });
  const mah=((all()[s.id]||{}).mah||{}).d||{},ord=k=>k.split('.').reduce((a,n)=>a*1000+ +n,0),mg={};
  const mine={};((((all()[s.id]||{}).mah||{}).u)||[]).forEach(c=>(c.items||[]).forEach(u=>mine['u.'+u.id]=c.n+': '+u.n));
  Object.keys(mah).filter(k=>mah[k]&&(mah[k].g||mah[k].c)).sort((a,b)=>ord(a)-ord(b)).forEach(k=>{const full=mine[k]||((MN||{})[k]||{})[LG==='ur'?'ur':'hi']||k,i=full.indexOf(': '),g=i<0?'':full.slice(0,i),n=i<0?full:full.slice(i+2),c=mah[k].c;
    if(!c){live.push(row(E(n),ST()[1]));return}const key=g+'|'+dmy(c);(mg[key]=mg[key]||[]).push(n)});
  const mahRows=Object.entries(mg).map(([k,a])=>{const[g,w]=k.split('|');return row((g?`<b>${E(g)}</b><br>`:'')+a.map(E).join('، '),`<span dir="ltr">${w}</span>`)}).join('');
  const hz=hifz(X),paras=RK30.map((N,i)=>{const b=at(RK30,i);let n=0;for(let j=0;j<N;j++)if(hz.all.has(b+j))n++;return n?row(Z('پارہ','पारा','Para')+' '+(i+1),n===N?'✅ '+Z('مکمل','मुकम्मल','Mukammal'):n+'/'+N+' '+Z('رکوع','रुकू','Ruku')):''}).join('');
  const P=planOf(s),plan=t=>P.r.filter(x=>x.t===t).sort((a,b)=>b.d.localeCompare(a.d)).map(x=>{const h=[x.n?'<b>'+E(x.n)+'</b>':'',...(x.it||[]).filter(y=>y.n||y.v).map(y=>E(y.n||'')+(y.v?': '+E(y.v):'')+(y.ok?' ✅':'')),...P.c.filter(c=>x.v&&x.v[c.i]).map(c=>E(c.n)+': '+E(x.v[c.i]))].filter(Boolean).join('<br>');return h?row(h,dmy(x.d)+(x.ok?' ✅':'')):''}).join('');
  const tg=P.r.filter(x=>x.t==='x').sort((a,b)=>String(b.d).localeCompare(String(a.d))).map(x=>row((x.n?'<b>'+E(x.n)+'</b><br>':'')+(x.it||[]).filter(t=>t.n||t.v).map(t=>E(t.n||'')+(t.v?': '+E(t.v):'')+(t.ok?' ✅':'')).join('<br>'),dmy(x.e||x.d)+(x.ok?' ✅':''))).join('');
  /* उर्दू व दीनी की हर किताब अलग, नई जोड़ी हुई भी */
  const kb=L.k.flat().filter(x=>d[x.i]&&(d[x.i][0]||d[x.i][2])).map(x=>bar(tn(x.n),pct(s,[x]))).join('');
  return head+who+((rows.some(r=>r[1]>0)||kb)?h4(Z('ترقی','तरक़्क़ी','Taraqqi')):'')+rows.filter(r=>r[1]>0).map(r=>bar(r[0],r[1])).join('')+kb+
    (au?h4(Z('رفتار','रफ़्तार','Raftaar'))+au:'')+sec(Z('حاضری','हाज़िरी','Hazri'),att)+
    sec(Z('ابھی چل رہا ہے','अभी चल रहा है','Abhi chal raha hai'),live.join(''))+sec(Z('مکمل ہو چکا','मुकम्मल हो चुका','Mukammal ho chuka'),fin.join(''))+
    sec(names.h,paras)+sec(names.m,mahRows)+sec(Z('ہدف','टारगेट','Targets'),tg)+sec(Z('ہفتہ وار پلان','हफ़्तावार प्लान','Weekly plan'),plan('w'))+sec(Z('ماہانہ پلان','महाना प्लान','Monthly plan'),plan('m'));
};
/* दो मोड: 📱 फ़ोन पर पढ़ने के लिए, 📄 A4 पर छापने के लिए */
window.nisMode=m=>{const e=document.getElementById('nmode');if(!e)return;const p=m==='p';
  e.textContent=`#rcp .sheet{width:100%!important;max-width:${p?'480px':'794px'}!important;box-sizing:border-box;margin:0 auto!important;font-size:${p?'15px':'13px'};overflow-wrap:anywhere}#rcp .sheet *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
@media print{@page{size:${p?'105mm 186mm':'A4'};margin:${p?'4mm':'10mm'}}html,body{margin:0!important;padding:0!important;height:auto!important}#rcp{position:absolute!important;left:0;top:0;width:100%!important;height:auto!important;padding:0!important;overflow:visible!important}#rcp .sheet{max-width:none!important;border:0!important;box-shadow:none!important;padding:0!important;font-size:${p?'12px':'12.5px'}}#rcp thead{display:table-header-group}#rcp .np{display:none!important}}`};
const find=sid=>DataSrc.get().students.find(x=>String(x.id)===String(sid));
window.nisPdf=async(sid,rm)=>{
  fixOld();
  await loadMN();autoCheck(sid);const s=find(sid);if(!s)return;const d=document.createElement('div');d.id='rcp';d.style.zIndex='10050';
  d.dir=LG==='ur'?'rtl':'ltr';
  d.innerHTML=`<style id="nmode"></style><div class="np" style="max-width:480px;margin:8px auto;display:flex;gap:6px"><button class="btn alt" type="button" onclick="nisMode('p')">📱 ${Z('فون','फ़ोन','Phone')}</button><button class="btn alt" type="button" onclick="nisMode('a')">📄 A4</button></div><div class="sheet">${report(s,DataSrc.get(),rm)}<div class="nsign" style="margin:28px 8px 0;padding-top:16px;display:flex;justify-content:flex-end;break-inside:avoid"><div style="width:220px;text-align:center">${(sess.role==='teacher'&&S.get('alnoor_sign',''))||(s.nis&&s.nis.sg)?`<img src="${E((sess.role==='teacher'&&S.get('alnoor_sign',''))||s.nis.sg)}" style="display:block;margin:0 auto -8px;height:64px;max-width:200px;object-fit:contain;filter:grayscale(1) brightness(1.12) contrast(1.8);mix-blend-mode:multiply">`:'<div style="height:56px"></div>'}<div style="border-top:1.5px solid #333;padding-top:4px">${Z('دستخط استاد','दस्तख़त उस्ताद','Dastkhat Ustad')}</div></div></div></div><div class="np" style="max-width:420px;margin:12px auto"><button class="btn" type="button" onclick="window.print()">🖨️ PDF</button><button class="btn alt" type="button" onclick="document.getElementById('rcp').remove()">✕</button></div>`;
  document.body.appendChild(d);nisMode('p');d.querySelectorAll('.lg-img').forEach(i=>{try{i.src=LOGO}catch(e){}});
};
/* पेरेंट: टिक करके जो चाहें उसकी एक PDF */
window.pdfPick=sid=>{
  const o=mkOv('pdfpick',null,null);if(!o)return;
  const s=find(sid);if(!s)return;
  const T=[['att',Z('حاضری','हाज़िरी','Hazri','Attendance')],['nmz',Z('نماز حاضری','नमाज़ हाज़िरी','Namaz hazri','Namaz')],['p',Z('تعلیمی منصوبہ','पढ़ाई की योजना (टारगेट)','Taleemi plan (target)','Study plan')],['e',Z('امتحان','इम्तिहान','Imtihan','Exams')],['prog',Z('تعلیمی ترقی','तालीमी तरक़्क़ी','Taleemi taraqqi','Learning progress')],['fee',Z('فیس اور رسیدیں','फ़ीस और रसीदें','Fees aur raseedein','Fees and receipts')],['c',Z('سرٹیفکیٹ','सर्टिफ़िकेट','Certificate','Certificates')]];
  const ms=new Set(HM(sid));
  Object.keys(DataSrc.get().att||{}).forEach(k=>ms.add(k.slice(0,7)));
  DataSrc.get().fees.filter(f=>String(f.sid)===String(sid)).forEach(f=>ms.add(String(f.date||f.from).slice(0,7)));
  const row='display:flex;gap:12px;align-items:center;margin:6px 0',box='width:22px;height:22px;flex:none';
  o.el.innerHTML=hdr(Z('PDF ڈاؤن لوڈ','PDF डाउनलोड','PDF download','Download PDF'))+
    `<select id="pk_m" class="rf"><option value="">${Z('سارے مہینے','सारे महीने','Saare mahine','All months')}</option>${[...ms].filter(Boolean).sort().reverse().map(m=>`<option value="${m}">${E(mname(m))}</option>`).join('')}</select>`+
    `<label class="rc" style="${row}"><input type="checkbox" id="pk_all" style="${box}"><b>${Z('سب چنیں','सब चुनें','Sab chunein','Select all')}</b></label>`+
    T.map(([k,n])=>`<label class="rc" style="${row}"><input type="checkbox" class="pk" value="${k}" style="${box}">${n}</label>`).join('')+
    `<button id="pk_go" class="btn" type="button" style="width:100%;margin-bottom:80px">${Z('PDF بنائیں','PDF बनाएँ','PDF banayein','Make PDF')}</button>`;
  const q=x=>o.el.querySelector(x),all_=[...o.el.querySelectorAll('.pk')];
  q('.rx').onclick=o.close;
  q('#pk_all').onchange=e=>all_.forEach(c=>c.checked=e.target.checked);
  all_.forEach(c=>c.onchange=()=>q('#pk_all').checked=all_.every(x=>x.checked));
  q('#pk_go').onclick=()=>{
    const sel=all_.filter(c=>c.checked).map(c=>c.value);
    if(!sel.length)return toast(Z('کم از کم ایک چنیں','कम से कम एक पर टिक करें','Kam se kam ek chunein','Tick at least one'));
    pdfMake(sid,sel,q('#pk_m').value,Object.fromEntries(T));
  };
};
const pdfMake=async(sid,sel,mon,N)=>{
  if(sel.includes('prog'))await loadMN();
  const db=DataSrc.get(),s=find(sid),inM=d=>!mon||String(d||'').startsWith(mon);
  const tbl=(h,r)=>r.length?`<table style="width:100%;border-collapse:collapse">${[h,...r].map((x,i)=>`<tr style="break-inside:avoid;${i?'':'background:#f6efd8;font-weight:700'}">${x.map(c=>`<td style="border:1px solid #c9a24b;padding:4px 6px;white-space:normal">${c}</td>`).join('')}</tr>`).join('')}</table>`:'<div>—</div>';
  const date=Z('تاریخ','तारीख़','Tareekh','Date');
  const part=async k=>{
    if(k==='att'){
      const ST={Present:Z('حاضر','हाज़िर','Hazir','Present'),Absent:Z('غیر حاضر','ग़ैर हाज़िर','Ghair hazir','Absent'),Leave:Z('چھٹی','छुट्टी','Chhutti','Leave'),Holiday:Z('تعطیل','तातील','Taateel','Holiday')},n={};
      const r=Object.keys(db.att||{}).sort().reverse().map(x=>[x.split('|')[0],(db.att[x]||{})[s.id]]).filter(x=>x[1]&&inM(x[0]));
      r.forEach(x=>n[x[1]]=(n[x[1]]||0)+1);
      return `<p>${Object.keys(n).map(x=>`${ST[x]||x}: <b>${n[x]}</b>`).join(' · ')}</p>`+tbl([date,N.att],r.map(x=>[fdd(x[0]),ST[x[1]]||x[1]]));
    }
    if(k==='nmz'){
      const z=(all()[sid]||{}).namaz||{};
      return tbl([date,N.nmz],Object.keys(z).filter(inM).sort().reverse().map(d=>[fdd(d),String(z[d]).replace(/1/g,'✅').replace(/0/g,'❌')]));
    }
    if(k==='prog')return tbl([N.prog,'%'],sum(s,db).rows.map(([n,v])=>[n,v+'%']));
    if(k==='fee'){
      const f=db.fees.filter(x=>String(x.sid)===String(sid)&&inM(x.date||x.from)).sort((a,b)=>String(b.from).localeCompare(String(a.from))),due=dueList(db).find(x=>String(x.s.id)===String(sid));
      return `<p>${Z('جمع','जमा','Jama','Paid')}: <b>₹${f.reduce((a,x)=>a+(+x.paid||0),0)}</b> · ${Z('باقی','बाक़ी','Baaqi','Due')}: <b>₹${due?due.amt:0}</b></p>`+
        tbl([Z('رسید','रसीद','Raseed','Receipt'),Z('مدت','अवधि','Muddat','Period'),Z('فیس','फ़ीस','Fees','Fee'),Z('رعایت','छूट','Chhoot','Discount'),Z('جمع','जमा','Jama','Paid'),date],f.map(x=>[x.id,fdd(x.from)+' – '+fdd(x.to),'₹'+x.amount,'₹'+(x.dis||0),'₹'+x.paid,fdd(x.date)]));
    }
    if(k==='c'){
      let h='';
      for(const [,r] of rows(sid,'c').filter(x=>inM(x[1].d)))h+=`<img src="${await drawCert(kidName(sid),r.b,r.x)}" style="width:100%;margin-bottom:8px;break-inside:avoid">`;
      return h||'<div>—</div>';
    }
    if(k==='p'){
      const P=planOf(s),TY={x:Z('ہدف','टारगेट','Target'),w:Z('ہفتہ وار','हफ़्तावार','Weekly'),m:Z('ماہانہ','महाना','Monthly')};
      const own=P.r.filter(x=>TY[x.t]&&inM(x.d)).sort((a,b)=>String(b.d).localeCompare(String(a.d))).map(x=>[fdd(x.d)+(x.e?' – '+fdd(x.e):''),
        [`<b>${TY[x.t]}${x.n?': '+E(x.n):''}</b>${x.ok?' ✅':''}`,...(x.it||[]).map(y=>E(y.n)+': '+E(y.v)+(y.ok?' ✅':'')),...P.c.filter(c=>x.v&&x.v[c.i]).map(c=>E(c.n)+': '+E(x.v[c.i]))].join('<br>')]);
      const old=rows(sid,k).filter(x=>inM(x[1].d)).map(([,r])=>[fdd(r.d),E([r.b,r.x,r.r].filter(Boolean).join(' — '))]);
      return tbl([date,N.p],own.concat(old));
    }
    return tbl([date,N[k]],rows(sid,k).filter(x=>inM(x[1].d)).map(([,r])=>{const mk=(r.mk!==''&&r.mk!=null&&r.mt)?r.mk+'/'+r.mt:'';return [fdd(r.d),E([r.b,r.x,mk,r.p!==''&&r.p!=null?r.p+'%':'',r.r].filter(Boolean).join(' — '))]}));
  };
  let body='';
  for(const k of sel)body+=`<h3 style="color:#14522d;margin:16px 0 6px;break-after:avoid">${N[k]}</h3>${await part(k)}`;
  document.getElementById('rcp')?.remove();
  const d=document.createElement('div');d.id='rcp';d.style.zIndex='10050';d.dir=LG==='ur'?'rtl':'ltr';
  d.innerHTML=`<style id="nmode"></style><div class="sheet"><div style="text-align:center;border-bottom:3px solid #c9a24b;padding-bottom:8px"><h2 style="color:#14522d;margin:0">${Z('النور اسلامک اکیڈمی','अल नूर इस्लामिक अकादमी','Al Noor Islamic Academy','Al Noor Islamic Academy')}</h2><div><b>${E(s.name)}</b> · ID ${E(String(s.id))}${s.guard?' · '+E(s.guard):''}</div><div>${mon?E(mname(mon)):Z('سارے مہینے','सारे महीने','Saare mahine','All months')}</div></div>${body}</div><div class="np" style="max-width:420px;margin:12px auto"><button class="btn" type="button" onclick="window.print()" style="width:100%">⬇️ ${Z('PDF ڈاؤن لوڈ کریں','PDF डाउनलोड करें','PDF download karein','Download PDF')}</button><button class="btn alt" type="button" id="pk_x" style="width:100%">✕</button></div>`;
  document.body.appendChild(d);nisMode('a');
  d.querySelector('#pk_x').onclick=()=>d.remove();
};
window.nisWa=(sid,rm)=>{
  if(find(sid)&&find(sid).ph)autoCheck(sid);const s=find(sid),db=DataSrc.get();if(!s)return;
  if(!s.ph)return toast('⚠️ '+Z('موبائل نمبر نہیں','मोबाइल नंबर नहीं है','Mobile number nahi'));
  const{L,rows}=sum(s,db),d=(s.nis&&s.nis.d)||{},P=planOf(s),last=P.r.slice().sort((a,b)=>b.d.localeCompare(a.d))[0];
  const cur=[...L.q.flat(),...L.k.flat(),...nb(L).flatMap(b=>b.items)].filter(x=>d[x.i]&&d[x.i][1]).sort((a,b)=>d[b.i][1].localeCompare(d[a.i][1])).slice(0,8);
  const txt=['*'+((db.set&&db.set.name)||'Al Noor Islamic Academy')+'*',s.name+' — '+(rm||today()),...(rm&&mAtt(s,db,rm)[1]?[Z('حاضری','हाज़िरी','Hazri')+': '+mAtt(s,db,rm).join('/')]:[]),'',...rows.map(([n,v])=>n+': '+v+'%'),'',...auditText(s,db),'',
    ...cur.map(x=>'• '+x.n+' — '+state(x.i,d[x.i][0],d[x.i][2])+(d[x.i][3]?' ('+d[x.i][3]+')':'')),
    ...(last?(last.t==='x'?['','🎯 '+(last.n?last.n+' ':'')+last.d+(last.e?' → '+last.e:''),...(last.it||[]).filter(t=>t.n||t.v).map(t=>'• '+(t.n||'')+(t.v?': '+t.v:'')+(t.ok?' ✅':''))]:['','📝 '+last.d,...P.c.filter(c=>last.v&&last.v[c.i]).map(c=>c.n+': '+last.v[c.i])]):[]),'',
    Z('پوری تفصیل پیرنٹ لاگ اِن میں دیکھیں','पूरी तफ़सील पैरेंट लॉगिन में देखें','Poori tafseel parent login me dekhein')].join('\n');
  window.open(waLink(s.ph,txt),'_blank');
};
const send=(sid,rm)=>`<div style="display:flex;gap:6px;margin:6px 0"><button type="button" class="btn alt" onclick="nisPdf('${E(sid)}'${rm?`,'${rm}'`:''})" style="flex:1">📄 PDF</button>${sess.role==='teacher'?`<button type="button" class="btn" onclick="nisWa('${E(sid)}'${rm?`,'${rm}'`:''})" style="flex:1">🟢 WhatsApp</button>`:''}</div>`;
const SV=p=>`<svg viewBox="0 0 24 24">${p}</svg>`,
 IC={sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
 rec:'<path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z"/>',rep:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',tip:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',mah:'<rect x="3" y="4" width="4" height="16" rx="1"/><rect x="9" y="4" width="4" height="16" rx="1"/><path d="M15 6l4-1 3 14-4 1z"/>'},
 DKK='alnoor_dk',isDk=()=>{try{return localStorage.getItem(DKK)==='1'}catch(e){return false}};
function applyDk(){document.body.classList.toggle('dk',isDk()&&!document.body.classList.contains('prl'));const b=document.getElementById('hthm');if(b)b.innerHTML=SV(isDk()?IC.moon:IC.sun)}
window.toggleDk=()=>{try{localStorage.setItem(DKK,isDk()?'0':'1')}catch(e){}applyDk()};
function fitHdr(){const hb=document.getElementById('hb');if(!hb)return;
const fit=(el,mx,mn)=>{let s=mx;const set=v=>el.style.setProperty('font-size',v+'px','important');set(s);while(el.scrollWidth>el.clientWidth+1&&s>mn){s-=0.5;set(s)}};
const n=hb.querySelector('.ht'),d=hb.querySelector('.hdt');
if(n)fit(n,17,7);
if(d){if(!d.dataset.f)d.dataset.f=d.textContent;d.textContent=d.dataset.f;fit(d,12,10);
if(d.scrollWidth>d.clientWidth+1&&LG!=='ur'){d.textContent=d.dataset.f.split(' \u00b7 ').map(x=>x.indexOf(',')>-1?x.slice(x.indexOf(',')+1).trim():x).join(' \u00b7 ')}
fit(d,12,6)}}
addEventListener('resize',()=>setTimeout(fitHdr,50));
function backBar(host){const tb=host.querySelector('.pp-tabs');if(!tb)return;const b=document.createElement('button');b.type='button';b.className='pd-back';b.setAttribute('onclick',"ppTab('sum')");
b.textContent=(LG==='ur'?'\u203a ':'\u2039 ')+Z('\u0648\u0627\u067e\u0633','\u0935\u093e\u092a\u0938','Wapas','Back');tb.replaceWith(b)}
function parHdr(){
  const hd=document.getElementById('hd');if(!hd)return;
  if(!hd.dataset.tap){hd.dataset.tap=1;
    const hl=hd.querySelector('.hl');if(hl)hl.addEventListener('click',()=>{if(document.body.classList.contains('prl'))openSet()});
  }
  applyDk();fitHdr();setTimeout(fitHdr,150);setTimeout(fitHdr,700);try{document.fonts&&document.fonts.ready.then(fitHdr)}catch(e){}
}
applyDk();
function phint(){const hd=document.querySelector('#p-par .pp-hd');if(!hd)return;const o=hd.querySelector('.phint');if(o)o.remove();
hd.insertAdjacentHTML('beforeend','<div class="phint" dir="'+(LG==='ur'?'rtl':'ltr')+'">'+Z('\u06a9\u0633\u06cc \u0628\u06be\u06cc \u0688\u0628\u06d2 \u06a9\u06cc \u067e\u0648\u0631\u06cc \u062a\u0641\u0635\u06cc\u0644 \u062f\u06cc\u06a9\u06be\u0646\u06d2 \u06a9\u06d2 \u0644\u06cc\u06d2 \u0627\u0633 \u067e\u0631 \u06a9\u0644\u06a9 \u06a9\u0631\u06cc\u06ba','\u0915\u093f\u0938\u0940 \u092d\u0940 \u0921\u093f\u092c\u094d\u092c\u0947 \u0915\u0940 \u092a\u0942\u0930\u0940 \u0921\u093f\u091f\u0947\u0932 \u0926\u0947\u0916\u0928\u0947 \u0915\u0947 \u0932\u093f\u090f \u0909\u0938 \u092a\u0930 \u0915\u094d\u0932\u093f\u0915 \u0915\u0930\u0947\u0902','Kisi bhi dibbe ki poori detail dekhne ke liye us par click karein','Click any box to see its full details')+'</div>')}
function tapBox(e,tab){if(!e)return;e.classList.add('tapb');e.addEventListener('click',ev=>{if(ev.target.closest('a,button,summary,details,select,input'))return;if(tab==='mah')openMahfuzat();else ppTab(tab)})}
function mahCard(host){const s=find(PV.sid);const o=host.querySelector('#mhc');if(o)o.remove();if(!s)return;
const d=((all()[s.id]||{}).mah||{}).d||{},ord=k=>k.split('.').reduce((a,n)=>a*1000+ +n,0);
const ks=Object.keys(d).filter(k=>k[0]!=='u'&&d[k]&&d[k].g&&!d[k].c).sort((a,b)=>ord(b)-ord(a)).slice(0,3);
if(!ks.length)return;
if(!MN&&typeof loadMN==='function'&&!mahCard.w){mahCard.w=1;loadMN().then(()=>{mahCard.w=0;const h=document.querySelector('#p-par .pp-body');if(h&&PV.tab==='sum')mahCard(h)})}
const nm=k=>E(((MN||{})[k]||{})[LG==='ur'?'ur':'hi']||k);
const x=document.createElement('div');x.id='mhc';x.className='rc';
x.innerHTML='<b>\U0001f4d6 '+Z('\u0645\u062d\u0641\u0648\u0638\u0627\u062a','\u092e\u0939\u092b\u093c\u0942\u091c\u093c\u093e\u0924','Mahfuzat','Mahfuzat')+'</b>'+ks.map(k=>'<div class="rl">'+nm(k)+' <span class="rmu" dir="ltr">'+dmy(d[k].g)+'</span></div>').join('');
(host.querySelector('#pdx')||host).appendChild(x);tapBox(x,'mah')}
window.parDet=function(t){
const sid=PV.sid,o=mkOv('pd-'+t,null,()=>{});if(!o)return;
const done=()=>{o.el.querySelector('.rx').onclick=o.close};
if(t==='nmz'){
const days=(all()[sid]||{}).namaz||{},nm=PR();
let ms=[...new Set(Object.keys(days).map(d=>d.slice(0,7)))].sort().reverse();if(!ms.length)ms=[today().slice(0,7)];
o.el.innerHTML=hdr('\U0001f54c '+NM())+'<select id="pn_m" class="rf">'+ms.map(m=>'<option value="'+m+'">'+E(mname(m))+'</option>').join('')+'</select><div id="pn_s" class="rc"></div><div id="pn_l"></div>';
const draw=()=>{const m=o.el.querySelector('#pn_m').value,ds=Object.keys(days).filter(d=>d.startsWith(m)).sort().reverse(),rd=cnt(days,ds),tt=ds.length*5;
o.el.querySelector('#pn_s').innerHTML='<b>'+rd+' / '+tt+(tt?' ('+Math.round(rd*100/tt)+'%)':'')+'</b>';
o.el.querySelector('#pn_l').innerHTML=ds.map(x=>{const v=String(days[x]);return '<div class="rc"><b>'+fdd(x)+'</b><div style="display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:4px">'+nm.map((n,i)=>'<span>'+(v[i]==='1'?'\u2705':'\u274c')+' '+n+'</span>').join('')+'</div></div>'}).join('')||'<div class="rc">\u2014</div>'};
o.el.querySelector('#pn_m').onchange=draw;draw();done();return}
o.el.innerHTML=hdr(KD[t][0]+' '+KD[t][1]())+(rows(sid,t).map(([k,r])=>'<div class="rc"><div class="rl">'+line(r)+'</div></div>').join('')||'<div class="rc">\u2014</div>');done()};
function phome(host){
if(PV.tab!=='sum')return;
const q=s=>host.querySelector(s),RTL=LG==='ur',sid=E(String(PV.sid));
const st=q('.pp-st'),du=q('.pp-due'),mo=q('.pp-mon .rg2'),tm=q('.pp-tm'),wa=q('a.pp-b.wa'),pic=q('#pic'),nsc=q('#nsc'),rcx=q('#rcx'),nmz=q('#nmz'),mhc=q('#mhc');
if(!st||!du||!pic)return;
const pay=du.querySelector('a.pp-b'),upi=du.querySelector('details'),fb=du.querySelector('b'),fl=du.querySelector('.pp-l');
const tone=e=>e.classList.contains('ok')?'t-gr':(e.classList.contains('no')?'t-rd':'t-am');
const pct=parseInt((mo&&mo.textContent)||'')||0,mv=mo&&/\d/.test(mo.textContent)?mo.textContent:'\u2014';
let nr=0,nt=0;if(nmz){const cd=nmz.querySelector('div'),m=cd&&cd.textContent.match(/(\d+)\s*\/\s*(\d+)/);if(m){nr=+m[1];nt=+m[2]}}
const dots=nt?Math.round(nr*5/nt):0,npc=nt?Math.round(nr*100/nt):0;
const msg=tm&&tm.children[1]?tm.children[1].textContent:'';
const cols=['#1B8A4B','#12857F','#3A6BC8','#D99A12','#8452C4'];
const prog=nsc?[...nsc.querySelectorAll('.rrow')].reduce((a,row,i,all)=>{if(i%2===0&&all[i+1]!==undefined||true){}return a},[]):[];
const pr=[];if(nsc){const rr=[...nsc.querySelectorAll('.rrow')];rr.forEach(x=>{const s=x.querySelectorAll('span');if(s.length>1)pr.push([s[0].textContent,parseInt(s[1].textContent)||0])})}
const C=(cls,lab,body,oc)=>'<div class="pdc pdt '+cls+'" onclick="'+oc+'"><div class="pdl">'+lab+'</div>'+body+'</div>';
const L={a:Z('\u0622\u062c \u06a9\u06cc \u062d\u0627\u0636\u0631\u06cc','\u0906\u091c \u0915\u0940 \u0939\u093e\u091c\u093c\u093f\u0930\u0940','Aaj ki haziri','Today\'s attendance'),f:Z('\u0641\u06cc\u0633','\u092b\u093c\u0940\u0938','Fees','Fees'),m:Z('\u0627\u0633 \u0645\u06c1\u06cc\u0646\u06d2 \u06a9\u06cc \u062d\u0627\u0636\u0631\u06cc','\u0907\u0938 \u092e\u0939\u0940\u0928\u0947 \u0915\u0940 \u0939\u093e\u091c\u093c\u093f\u0930\u0940','Is mahine ki haziri','This month\'s attendance'),u:Z('\u0627\u0633\u062a\u0627\u062f \u06a9\u0627 \u067e\u06cc\u063a\u0627\u0645','\u0909\u0938\u094d\u0924\u093e\u0926 \u0915\u093e \u092a\u0948\u0917\u093c\u093e\u092e','Ustaad ka paigham','Teacher\'s message'),p:Z('\u062a\u0639\u0644\u06cc\u0645\u06cc \u062a\u0631\u0642\u06cc','\u0924\u093e\u0932\u0940\u092e\u0940 \u0924\u0930\u0915\u093c\u094d\u0915\u093c\u0940','Taleemi taraqqi','Learning progress')};
const h='<div class="pd" dir="'+(RTL?'rtl':'ltr')+'"><div id="pdi"></div>'+
C(tone(st),Z('حاضری','हाज़िरी','Haziri','Attendance'),'<div class="pdv">'+st.textContent+'</div><div class="pdl">'+L.m+': '+mv+'</div><div class="pbar"><i style="width:'+pct+'%"></i></div>',"ppTab('att')")+
C(tone(du),L.f,'<div class="pdv">'+(fb?fb.textContent:'')+'</div>'+(fl?'<div class="pdl">'+fl.textContent+'</div>':'')+'<div id="pdp" onclick="event.stopPropagation()"></div>',"ppTab('fee')")+
'<div class="pdnh">'+C('t-bl',(typeof NM==='function'?NM():'')||'',(function(){let d='';for(let i=0;i<5;i++)d+='<i'+(i<dots?' class="on"':'')+'></i>';return '<div class="pdots">'+d+'</div><div class="pdn">'+nr+' / '+nt+'</div>'})(),"parDet('nmz')")+'</div>'+
(pr.length?C('t-wh pdtr',L.p,pr.map((x,i)=>'<div class="ppr"><b>'+x[0]+'</b><span class="pbar" style="--c:'+cols[i%5]+'"><i style="width:'+x[1]+'%"></i></span><em>'+x[1]+'%</em></div>').join('')+'<div class="pdmore">'+Z('اور دیکھیں ›','और देखें ›','Aur dekhein ›','See more ›')+'</div>',"parTar('"+sid+"')"):'')+
'<div id="pdx"></div><div class="pdchat" role="button" tabindex="0" onclick="__chatCard()">'+__chatBar('',0)+'</div></div>';
host.innerHTML=h;
host.querySelector('#pdi').replaceWith(pic);
const pp=host.querySelector('#pdp');if(pay)pp.appendChild(pay);if(upi)pp.appendChild(upi);
const x=host.querySelector('#pdx');
if(rcx){[...rcx.querySelectorAll(':scope>.rc')].forEach(b=>{const bb=b.querySelector('b');const tx=bb?bb.textContent:'';for(const t in KD){if(tx.indexOf(KD[t][0])>-1){b.classList.add('pdt');b.setAttribute('onclick',"parDet('"+t+"')");break}}});x.appendChild(rcx)}
if(mhc){mhc.classList.add('pdt');x.appendChild(mhc)}
}
/* उस्ताद से बात: message box जैसी पट्टी (chat.js भी यही बनाता है) */
window.__chatBar=(last,n)=>{const T=(u,h,r,e)=>({ur:u,hi:h,ro:r,en:e})[LG];
return '<div class="pch"><b>'+T('استاد سے بات','उस्ताद से बात','Ustad se baat','Talk to Ustad')+'</b>'+(n?'<em>'+n+'</em>':'')+'</div>'+(last?'<div class="pcl" dir="auto">'+E(last)+'</div>':'')+
'<div class="pci"><span>'+T('اپنا پیغام یہاں لکھیں…','अपना पैग़ाम यहाँ लिखें…','Apna paigham yahan likhein…','Type your message…')+'</span><i><svg viewBox="0 0 24 24"><path d="M4 12l16-8-6 16-3-6z"/></svg></i></div>'};
/* पढ़ाई की तरक़्क़ी का पूरा पन्ना: सारे प्रतिशत + औसत */
window.parTar=sid=>{const o=mkOv('tar',null,()=>{});if(!o)return;const c=document.querySelector('#p-par .pdtr'),m=document.querySelector('#p-par #mtc');
const b=c?c.cloneNode(true):null;if(b){b.removeAttribute('onclick');const x=b.querySelector('.pdmore');if(x)x.remove()}
o.el.innerHTML=hdr('📈 '+Z('تعلیمی ترقی','तालीमी तरक़्क़ी','Taleemi taraqqi','Learning progress'))+'<div class="pd" dir="'+(LG==='ur'?'rtl':'ltr')+'">'+(b?b.outerHTML:'')+(m?'<div class="rc">'+m.innerHTML+'</div>':'')+'<button type="button" class="btn" onclick="nisPdf(\''+sid+'\')">📄 PDF</button></div>';
o.el.querySelector('.rx').onclick=o.close};
/* ---------- पेरेंट होम: बच्चा चुनने का पॉपअप, बैनर, नई तरतीब, गोल घेरे ---------- */
document.head.insertAdjacentHTML('beforeend',`<style>
body.prl #p-par .pp .pp-hd{display:flex!important;align-items:center;gap:8px;background:#14532d!important;color:#fff!important;margin:0 0 8px;border:0;border-bottom:3px solid #c9a441;border-radius:0 0 14px 14px}
#p-par .pp-hd .kname{flex:1}
.phk,.phc{background:none;border:0;color:inherit;font:inherit;min-height:44px;cursor:pointer}
.phc{min-width:44px;position:relative}.phc svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2}
.phc em{position:absolute;top:2px;right:0;background:#c0261c;color:#fff;border-radius:10px;font:700 11px sans-serif;padding:1px 5px}.phc em:empty{display:none}
.phb{display:block;width:100%;border-radius:12px;margin-bottom:8px}
.phg{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#p-par .pdchat,#p-par .pdtr .ppr,.phr{display:none}
#p-par .phr{display:flex;flex-wrap:wrap;justify-content:center;row-gap:10px}
.phr div{display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;font-size:11px;padding:0 2px;box-sizing:border-box}
.phr i{width:50px;height:50px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(closest-side,#fff 76%,transparent 78%),conic-gradient(var(--c) var(--d),#e8e2cc 0);color:#14281f;font:700 12px sans-serif}
.phm{position:fixed;inset:0;z-index:9999;background:#0008;display:flex;align-items:center;justify-content:center}
.phm>div{background:#fff;border-radius:14px;padding:12px;width:min(300px,86vw);max-height:80vh;overflow:auto}
.phm button{display:block;width:100%;min-height:48px;margin:6px 0;border:1.5px solid #c9a24a;border-radius:10px;background:#fff;color:#14532d;font-family:inherit;font-size:16px;font-weight:700}
.phm button.on{background:#14532d;color:#fff}
body.prl #p-par .pp .pp-hd{display:none!important}
#hb .phk img{width:22px;height:22px;border-radius:50%;object-fit:cover}
#p-par .phfee{display:grid;grid-template-columns:1fr auto;column-gap:10px;align-items:center;padding-top:8px;padding-bottom:8px}
#p-par .phfee>*{grid-column:1;margin:0}
#p-par .phfee>.pdl:first-child,#p-par .phfee details{display:none}
#p-par .phfee #pdp{grid-column:2;grid-row:1/span 3;margin-right:14px}
#p-par .phfee #pdp a{margin:0;padding:8px 16px;min-height:44px;width:auto;display:flex;align-items:center;white-space:nowrap}
#n-msg.new i{position:relative}#n-msg.new i::after{content:'';position:absolute;top:0;right:-4px;width:10px;height:10px;border-radius:50%;background:#d6281c}
body.ur #p-par .pdn,body.ur #p-par .pdn *{font-family:'Jameel Noori Nastaleeq','Noto Nastaliq Urdu',serif!important;direction:rtl;font-size:14px;line-height:2}
#p-par .phg .pdc{padding-top:5px;padding-bottom:5px;min-height:0}
#p-par .phg .pdc>*{margin-top:0;margin-bottom:0;line-height:1.35}
#p-par .phg .pdv{font-size:14px}#p-par .phg .pdl{font-size:12px}
body.ur #p-par .phg .pdc>*{line-height:1.7}
#p-par .phg .pbar{height:5px;margin-top:3px}
#p-par .phfee{grid-template-columns:1fr auto auto}
#p-par .phfee #pdp{grid-column:3;margin-right:12px}
#p-par .phfee .phq{grid-column:2;grid-row:1/span 3;width:46px;height:46px;border:1.5px solid #c9a24a;border-radius:10px;background:#fff;padding:7px;cursor:pointer}
.phq svg{width:100%;height:100%;fill:#14532d}
.phm .phqb{text-align:center;color:#14281f}.phqb img{width:100%;height:auto}
.phr2{display:flex;flex-direction:column;gap:8px;line-height:1.7}
.phr2 h3{margin:8px 0 0;font-size:15px;color:#14532d}
.phr2 p{margin:0;background:#fff;color:#14281f;border:1px solid #e2d6ac;border-radius:4px 14px 14px 14px;padding:9px 12px;font-size:14px;white-space:pre-line}
.phr2 button{align-self:center;margin:8px;padding:8px 22px;border-radius:20px;border:1px solid #c9a24a;background:#14532d;color:#fff;font:inherit}
body.prl #hd{position:relative;gap:6px}
body.prl #hd>button:not(.phk){width:40px!important;min-width:40px!important;height:32px!important;min-height:0!important;padding:0;background:none!important;border:0!important;box-shadow:none!important;transform:translateY(-10px)}
body.prl #hd>button.phk{position:absolute;right:8px;bottom:1px;width:90px;min-height:22px;padding:0 4px;border:0;border-radius:11px;background:linear-gradient(#f8e7ab,#dcb654);color:#0e2f1d;font-family:inherit;font-weight:700;line-height:1.25;text-align:center}
body.prl #hd>#mnb{background:linear-gradient(#fff,#fff) center 7px/22px 2.5px no-repeat,linear-gradient(#fff,#fff) center 14px/22px 2.5px no-repeat,linear-gradient(#fff,#fff) center 21px/22px 2.5px no-repeat!important}
.phr2 bdi{white-space:nowrap}
.phr2 select{font:inherit;padding:8px;border-radius:10px;border:1.5px solid #c9a24a;background:#fff;color:#14281f}
.phr2 section{border:1.5px solid #c9a24a;border-radius:14px;overflow:hidden;background:#fff;color:#14281f;margin-bottom:10px}
.phr2 section h3{margin:0;padding:6px 12px;background:#14532d;color:#fff;display:flex;justify-content:space-between}
.phr2 ul{list-style:none;margin:0;padding:0 12px}.phr2 li{display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid #eee3bf}.phr2 li small{text-align:end;color:#55605a}
#p-par .phfee{grid-template-columns:1fr 38px auto 56px;column-gap:6px;padding-left:8px;padding-right:8px}
#p-par .phfee::after,#p-par .phfee::before{display:none!important}
#p-par .phfee .phq{width:38px;height:42px;padding:5px}
#p-par .phfee #pdp{margin:0}#p-par .phfee #pdp a{padding:6px 10px}
#p-par .phfee .phrc{grid-column:4;grid-row:1/span 3;align-self:stretch;border:1px solid #c9a24a;border-radius:10px;background:#fff;color:#14532d;font-family:inherit;font-size:10.5px;font-weight:700;line-height:1.5;padding:2px}
.phrc span{display:block;font-size:18px;line-height:1.2}
</style>`);
function phQR(){const m=document.createElement('div');m.className='phm';m.onclick=()=>m.remove();m.innerHTML='<div class="phqb"><img src="'+UPI_QR+'" alt="UPI QR"><p dir="ltr"><b>'+UPI_ID+'</b></p></div>';document.body.appendChild(m)}
function phBooks(s){const db=DataSrc.get(),L=(s.nis&&s.nis.L)||lists(db),q=L.q.flat(),D=(s.nis||{}).d||{};
 const line=(name,tx,d)=>'<li><span>'+E(name)+'</span><small>'+tx+(d?' · <bdi dir="ltr">'+dmy(d)+'</bdi>':'')+'</small></li>';
 const items=a=>a.filter(x=>D[x.i]&&D[x.i][0]>0).map(x=>{const v=D[x.i];return line(x.n,ST()[v[0]]+(v[0]!==3&&rukus(x.i)&&v[2]?' ('+Z('رکوع','रुकू','Ruku')+' '+v[2]+'/'+rukus(x.i)+')':''),v[1])});
 const B=books(s,L),set={n:L.q[0],a:q.filter(x=>x.i==='q2-0'),q:[...L.q[1],...L.q[2]].filter(x=>x.i!=='q2-0'),k:L.k.flat()};nb(L).forEach(x=>set[x.id]=x.items);
 const md=((all()[s.id]||{}).mah||{}).d||{};
 const out=B.map(([id,n,p])=>({n,p,li:id==='m'?Object.keys(md).filter(k=>md[k]&&(md[k].g||md[k].c)&&(MN||{})[k]).map(k=>line(MN[k][LG==='ur'?'ur':'hi'],md[k].c?Z('مکمل','मुकम्मल','Mukammal','Completed'):Z('سبق دیا','सबक़ दिया','Sabaq diya'),md[k].g)):items(set[id]||[])}));
 sum(s,db).rows.slice(B.length).forEach(([n,p])=>out.push({n,p,li:[]}));
 return out.filter(x=>x.li.length||x.p>0)}
const phSec=x=>'<section><h3>'+E(x.n)+' <bdi dir="ltr">'+x.p+'%</bdi></h3><ul>'+x.li.join('')+'</ul></section>';
window.phRep=async sid=>{const o=mkOv('phrep',null,()=>{});if(!o)return;await loadMN();const s=find(sid);if(!s)return;const B=phBooks(s),dir=LG==='ur'?'rtl':'ltr';
 o.el.innerHTML=hdr('📄 '+E(s.name))+'<div class="phr2" dir="'+dir+'"><select><option value="">'+Z('سب کتابیں','सब किताबें','Sab kitabein','All books')+'</option>'+B.map((x,i)=>'<option value="'+i+'">'+E(x.n)+'</option>').join('')+'</select><div></div><button type="button">⬇ PDF</button></div>';
 const sel=o.el.querySelector('.phr2 select'),box=o.el.querySelector('.phr2>div'),pick=()=>sel.value===''?B:[B[+sel.value]];
 const draw=()=>box.innerHTML=pick().map(phSec).join('')||'<section>'+Z('ابھی درج نہیں','अभी दर्ज नहीं','Abhi darj nahi','Not recorded yet')+'</section>';
 sel.onchange=draw;draw();o.el.querySelector('.phr2>button').onclick=()=>phPdf(s,pick(),dir);o.el.querySelector('.rx').onclick=o.close};
/* वही सामग्री, ऐप के मौजूदा PDF बनाने वाले (rpDl) से */
function phPdf(s,B,dir){const old=$('rcp');if(old)old.remove();const d=document.createElement('div');d.id='rcp';d.dir=dir;d.style.zIndex='10050';
 d.innerHTML='<div class="sheet phr2"><h2>Al Noor Islamic Academy</h2><h2>'+E(s.name)+'</h2>'+B.map(phSec).join('')+'</div><div class="np" style="max-width:420px;margin:8px auto;display:flex;gap:6px"><button class="btn" type="button" onclick="rpDl(this)">⬇ PDF</button><button class="btn alt" type="button" onclick="document.getElementById(\'rcp\').remove()">✕</button></div>';
 document.body.appendChild(d);rpDl(d.querySelector('.np button'))}
function phPick(){const m=document.createElement('div');m.className='phm';m.onclick=()=>m.remove();const b=document.createElement('div');
 childrenOf(DataSrc.get(),sess.mobile).forEach(k=>{const x=document.createElement('button');x.type='button';x.textContent=k.name;if(k.id===PV.sid)x.className='on';x.onclick=()=>{m.remove();PV={sid:k.id,m:null,open:false,tab:PV.tab};window.renderPar()};b.appendChild(x)});
 m.appendChild(b);document.body.appendChild(m)}
function phTop(){const hd=document.querySelector('#p-par .pp-hd'),kn=hd&&hd.querySelector('.kname');if(!kn)return;
 const sel=kn.querySelector('select');
 if(sel){const b=document.createElement('button');b.type='button';b.className='phk';b.textContent=sel.options[sel.selectedIndex].text+' ▾';b.onclick=phPick;sel.replaceWith(b)}
 phHead();}
function phHead(){const hd=$('hd'),hb=$('hb');if(!hd||!hb)return;let c=hd.querySelector('.phk');
 if(!sess||sess.role!=='parent'){if(c)c.remove();return}
 const k=childrenOf(DataSrc.get(),sess.mobile),s=k.find(x=>x.id===PV.sid);if(!s)return;
 if(!c){c=document.createElement('button');c.type='button';c.className='phk';hd.appendChild(c)}
 const tx=s.name+(k.length>1?' ▾':'');if(c.textContent!==tx){c.textContent=tx;c.onclick=k.length>1?phPick:null}
 let z=12;c.style.whiteSpace='nowrap';c.style.fontSize=z+'px';while(c.scrollWidth>c.clientWidth&&z>8.5)c.style.fontSize=(z-=0.5)+'px';if(c.scrollWidth>c.clientWidth)c.style.whiteSpace='normal';
 [['.tnm,.ht',19],['small,.hdt',12]].forEach(([q,m])=>{const e=hb.querySelector(q);if(!e)return;let v=m;const put=()=>e.style.setProperty('font-size',v+'px','important');e.style.display='block';e.style.whiteSpace='nowrap';put();while(e.scrollWidth>e.clientWidth+1&&v>9){v-=0.5;put()}})}
setTimeout(phHead,900);
function phNav(){const nv=$('nav');if(!sess||sess.role!=='parent'||!nv.lastElementChild)return;let b=$('n-msg');
 if(!b){b=document.createElement('button');b.type='button';b.id='n-msg';b.innerHTML='<i>💬</i><u style="text-decoration:none"></u>';b.onclick=()=>window.__chatCard&&__chatCard();nv.insertBefore(b,nv.lastElementChild)}
 const u=b.querySelector('u'),tx=Z('میسج','मैसेज','Message','Message');if(u.textContent!==tx)u.textContent=tx;
 const n=!!document.querySelector('#cfab .dot');if(b.classList.contains('new')!==n)b.classList.toggle('new',n)}
{const go=()=>{phHead();phNav()},ob=new MutationObserver(go);['hb','nav','p-par'].forEach(i=>ob.observe($(i),{childList:true,subtree:true}));setInterval(phNav,4000)}
const pk0=window.pdfPick;window.pdfPick=sid=>{pk0(sid);const g=$('pk_go');if(!g||!sess||sess.role!=='parent')return;const b=document.createElement('button');b.type='button';b.className='btn alt';b.style.cssText='width:100%;margin-top:8px';b.textContent='📄 '+Z('بچے کی رپورٹ','बच्चे की रिपोर्ट','Bachche ki report','Child report');b.onclick=()=>phRep(sid);g.after(b)};
const due=f=>!!f.querySelector('#pdp>a');
function phLay(host){
 const pd=host.querySelector('.pd'),pic=host.querySelector('#pic');if(!pd||!pic)return;
 const c=[...pd.children].filter(e=>e.classList.contains('pdc')),att=c[0],fee=c[1],nm=pd.querySelector('.pdnh');
 if(att&&fee&&nm){const g=document.createElement('div');g.className='phg';pic.after(fee,g);g.append(att,nm)}
 const d=dueList(DataSrc.get()).find(x=>x.s.id===PV.sid);
 if(d&&d.from&&fee){let l=fee.querySelector(':scope>.pdl ~ .pdl');if(!l){l=document.createElement('div');l.className='pdl';fee.querySelector('.pdv').after(l)}
  l.textContent=Z('بقایا: ','बक़ाया: ','Baqaya: ','Due: ')+fdd(d.from)+Z(' سے',' से',' se',' onwards')}
 if(fee){const r=document.createElement('button');r.type='button';r.className='phrc';r.innerHTML='<span>🧾</span>'+Z('سب رسیدیں','सब रसीदें','Sab raseedein','All receipts')+' ›';r.onclick=e=>{e.stopPropagation();ppTab('fee')};fee.appendChild(r)}
 if(fee){fee.classList.add('phfee');if(due(fee)){const q=document.createElement('button');q.type='button';q.className='phq';q.setAttribute('aria-label','QR');q.innerHTML='<svg viewBox="0 0 21 21"><path d="M0 0h8v8H0zm2 2v4h4V2zM13 0h8v8h-8zm2 2v4h4V2zM0 13h8v8H0zm2 2v4h4v-4zM10 0h2v5h-2zM10 7h2v5H7v-2h3zM0 10h5v2H0zM14 10h7v2h-7zM10 14h3v3h-3zM15 14h2v2h-2zM18 16h3v5h-3zM10 19h6v2h-6z"/></svg>';q.onclick=e=>{e.stopPropagation();phQR()};fee.appendChild(q)}}
 const nd=nm&&nm.querySelector('.pdn');if(nd&&/\/ *0$/.test(nd.textContent)){nm.querySelector('.pdots').remove();nd.textContent=Z('ابھی درج نہیں','अभी दर्ज नहीं','Abhi darj nahi','Not recorded yet')}
 const tr=pd.querySelector('.pdtr');if(!tr)return;
 const rows=[...tr.querySelectorAll('.ppr')],n=rows.length,cols=n<=5?n:n===6?3:n<=8?4:5,r=document.createElement('div');r.className='phr';
 rows.forEach(x=>{const p=parseInt(x.querySelector('em').textContent)||0,q=document.createElement('div');q.style.width=(100/cols)+'%';
  q.innerHTML='<i style="--d:'+p*3.6+'deg;--c:'+x.querySelector('.pbar').style.getPropertyValue('--c')+'">'+p+'%</i>'+x.querySelector('b').innerHTML;r.appendChild(q)});
 tr.insertBefore(r,tr.querySelector('.pdmore'))}
const rp0=window.renderPar;
window.renderPar=function(){
  rp0.apply(this,arguments);
  if(!sess||sess.role!=='parent')return;
  parHdr();phTop();
  {const h0=document.querySelector('#p-par .pp-body');if(h0&&PV.tab!=='sum')backBar(h0)}
  if(PV.tab!=='sum')return;
  const host=document.querySelector('#p-par .pp-body'),s=find(PV.sid);if(!host||!s)return;
  ['#nsc','#pic'].forEach(q=>{const e=host.querySelector(q);if(e)e.remove()});
  const ic=(f,p,n)=>`<button class="pp-ic" type="button" onclick="${f}"><i>${SV(p)}</i><span>${n}</span></button>`,
   sid=E(String(PV.sid));
  const tb=host.querySelector('.pp-tabs');
  const ics=`<div class="pp-ics" id="pic">${ic(`pdfPick('${sid}')`,IC.rec,Z('PDF ڈاؤن لوڈ','PDF डाउनलोड','PDF download','Download PDF'))}${ic(`phRep('${sid}')`,IC.rep,Z('بچے کی رپورٹ','बच्चे की रिपोर्ट','Bachche ki report','Child report'))}${ic('openBulb()',IC.tip,BL())}${ic('openMahfuzat()',IC.mah,Z('محفوظات','महफ़ूज़ात','Mahfuzat','Mahfuzat'))}</div>`;
  (tb||host).insertAdjacentHTML(tb?'afterend':'afterbegin',ics);
  const nsc=`<div class="rc" id="nsc"><b>🗂️ ${Z('تعلیمی ترقی','तालीमी तरक़्क़ी','Taleemi taraqqi')}</b>${sum(s,DataSrc.get()).rows.filter((x,i,a)=>a.findIndex(y=>y[0]===x[0])===i).map(([n,v])=>`<div class="rrow"><span>${n}</span><span>${v}%</span></div><progress value="${v}" max="100" style="width:100%"></progress>`).join('')}${send(s.id)}</div>`,
   tm=host.querySelector('#ptm');
  tm?tm.insertAdjacentHTML('afterend',nsc):host.insertAdjacentHTML('beforeend',nsc);
  mahCard(host);phome(host);mCard(host);window.__hzCard&&window.__hzCard(host,s);
  phLay(host);
};
if(sess&&sess.role==='parent')window.renderPar();
const or0=window.openRec;
window.openRec=function(t){
  or0.apply(this,arguments);
  if(t!=='p'||!sess||sess.role!=='teacher')return;
  const el=[...document.querySelectorAll('.rcv')].pop();
  if(el&&window.__finder)try{window.__finder(el)}catch(e){}
};
}
})();


/* अल-नूर: उस्ताद होम के सारे बटन + बैनर एक स्क्रीन में (3 x 4) */
(function(){
const ORDER=["nav('bat')","nav('stm')","nav('atp')","nav('fem')","openMahfuzat","openNamaz","openRec('e')","openRec('m')","money(","nav('ng')","task"];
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
addEventListener('hashchange',()=>{if(location.hash.startsWith('#lk='))linkLogin()});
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

/* ===== हर जगह एक जैसी ऊपरी पट्टी + 1600×400 बैनर (होम और तालीम) ===== */
(()=>{
const SHOW=['fee0','home','pub','par','edu','aca','stu'];
const NM={ur:'النور اسلامک اکیڈمی',hi:'अल नूर इस्लामिक अकादमी',ro:'Al Noor Islamic Academy',en:'Al Noor Islamic Academy'};
const im=window.UBN=$('ubn');
im.onload=()=>tcHd(im);im.onerror=()=>{im.onerror=null;im.src=BAN};
if(im.complete&&im.naturalWidth)tcHd(im);
const fit=el=>{if(!el)return;el.style.fontSize='';let s=parseFloat(getComputedStyle(el).fontSize);while(el.scrollWidth>el.clientWidth&&s>7)el.style.setProperty('font-size',(--s)+'px','important')};
function title(){
  const tmp=document.createElement('div');tmp.innerHTML=dates();
  const h=((tmp.firstElementChild||tmp).textContent.match(/\d+\s[^\d]+?\s\d{4}/)||[''])[0];
  const g=new Intl.DateTimeFormat({ur:'ur-IN-u-nu-latn',hi:'hi-IN',ro:'en-GB',en:'en-GB'}[LG],{day:'numeric',month:'short',year:'numeric'}).format(new Date());
  $('hb').innerHTML=`<span class="tnm">${NM[LG]}</span><small dir="${LG==='ur'?'rtl':'ltr'}">${h?h+' · ':''}${g}</small>`;
  fit($('hb').querySelector('.tnm'));fit($('hb').querySelector('small'));
}
function paint(){
  const on=!!sess&&SHOW.includes(curTab);
  document.body.classList.toggle('uni',on);
  const want=!on||bannerPage();
  document.body.classList.toggle('nob',on&&!want);
  putBanner(want);
  if(!sess)return;
  title();setTimeout(title,300);
  if(!on)return;
  const src=tcBanner()||'banner.jpg';if(im.getAttribute('src')!==src)im.src=src;
}
new MutationObserver(()=>{if(sess&&!$('hb').querySelector('.tnm'))title()}).observe($('hb'),{childList:true});
const prev=go;go=(tab,f)=>{prev(tab,f);paint();};
addEventListener('resize',()=>{if(sess)title()});
paint();
document.fonts&&document.fonts.ready.then(()=>{if(sess)title()});
})();

/* बिना लॉगिन / पैरेंट तालीम: 12 बॉक्स बैनर के नीचे बची जगह में फ़िट */
{const s=document.createElement('style');s.textContent=`html body.uni.uni #shell #main #p-pub .pub{height:100%!important;min-height:0!important;display:flex!important;flex-direction:column;box-sizing:border-box;gap:6px;padding:6px 8px;margin:0}
html body.uni.uni #shell #main #p-pub .g12{flex:1 1 0!important;height:auto!important;min-height:0!important;display:grid!important;grid-template-columns:repeat(3,1fr)!important;grid-template-rows:repeat(4,minmax(0,1fr))!important;grid-auto-rows:0!important;gap:6px!important;margin:0!important}
html body.uni.uni #shell #main #p-pub .g12 button{height:auto!important;min-height:0!important;aspect-ratio:auto!important;overflow:hidden}
html body.uni.uni #shell #main #p-pub .pub>.btn{flex:none!important}`;document.head.appendChild(s)}

/* ===== v90: बैनर सिर्फ़ होम + तालीम पर, तालीम के डिब्बे फ़िट, बैनर सबके लिए क्लाउड से ===== */
const eduDoc=()=>{try{return $('f-edu').contentDocument}catch(e){return null}};
const eduView=()=>{const v=eduDoc()?.querySelector('.view.on');return v?v.id:'v-home'};
function bannerPage(){
  if(curTab==='par')return (PV.tab||'sum')==='sum';
  if(curTab==='edu')return eduView()==='v-home';
  /* टीचर: स्टूडेंट, हाज़िरी और फ़ीस के पन्नों में बैनर नहीं */
  if(curTab==='home'&&sess&&sess.role==='teacher'&&['bs','stm','atp','fem'].includes(mgRoute()))return false;
  return true;
}
function mgRoute(){try{return $('f-mgmt').contentWindow.eval('st[1]?st[1][0]:""')}catch(e){return ''}}
/* जहाँ बैनर नहीं चाहिए वहाँ वह पेज से निकाल दिया जाता है (छिपाया नहीं जाता) */
function putBanner(want){const im=window.UBN;if(!want)im.remove();else if(!im.isConnected)$('main').before(im)}
const nob=()=>{if(!document.body.classList.contains('uni'))return;const want=bannerPage();document.body.classList.toggle('nob',!want);putBanner(want)};
/* मैनेजमेंट के अंदर पन्ना बदलते ही जाँचो */
function mgWatch(){try{const d=$('f-mgmt').contentDocument,a=d&&d.getElementById('app');if(!a||a.dataset.bw)return;a.dataset.bw='1';new MutationObserver(nob).observe(a,{childList:true});nob()}catch(e){}}
{const prev=window.mgReady;window.mgReady=w=>{prev(w);mgWatch()}}
new MutationObserver(nob).observe($('p-par'),{childList:true,subtree:true});
/* तालीम के 12 डिब्बे बिना स्क्रॉल के; अंदर के पन्ने पर बैनर हटे */
function eduFit(){const d=eduDoc();if(!d||!d.head||!d.getElementById('v-home')||d.getElementById('ufit'))return;
  const s=d.createElement('style');s.id='ufit';s.textContent=`#v-home.on{display:flex!important;flex-direction:column;height:calc(100vh - 16px);overflow:hidden}
body:has(#v-home.on){overflow:hidden!important;padding:0!important;margin:0}body:has(#v-home.on) .wrap{padding:8px!important;margin:0 auto}
#v-home.on>:not(.grid){display:none!important}
#v-home.on .grid{flex:1;min-height:0;margin:0!important;grid-template-rows:repeat(4,minmax(0,1fr))}
#v-home.on .grid>*{height:auto!important;min-height:0!important;padding:3px!important;overflow:hidden;gap:2px!important;line-height:1.35!important}
#v-home.on .grid>* i{width:clamp(30px,6.5vh,48px)!important;height:clamp(30px,6.5vh,48px)!important;font-size:clamp(15px,3vh,22px)!important;margin:0!important;flex:none}`;
  d.head.appendChild(s);
  new MutationObserver(()=>{nob();oneGrid()}).observe(d.body,{subtree:true,attributes:true,attributeFilter:['class']});nob();}
$('f-edu').addEventListener('load',()=>setTimeout(eduFit,100));
/* बिना लॉगिन / पैरेंट: 12 डिब्बों वाला सिर्फ़ पहला पन्ना */
function oneGrid(){setTimeout(()=>{if(sess&&['guest','parent'].includes(sess.role)&&curTab==='edu'&&$('f-edu').dataset.ready==='1'&&eduView()==='v-home'){const h=sess.role==='guest'?'pub':'aca';NAVS=NAVS.filter(x=>x!=='edu'&&x!==h);go(h,true)}},60)}
{const prev=go;go=(tab,f)=>{prev(tab,f);eduFit();setTimeout(eduFit,800);oneGrid();mgWatch();nob()}}
mgWatch();
/* बैनर: टीचर बदले तो सबके फ़ोन पर बदले */
const BDOC='feeLinks/appbanner';
const redraw=()=>{if(curTab)go(curTab,true)};
async function bannerPull(){try{
  const r=await fetch(FS+BDOC,{cache:'no-store'});if(!r.ok)return;
  const img=JSON.parse((await r.json()).fields.j.stringValue).img;
  if(img===tcBanner())return;
  img?localStorage.setItem('alnoor_tbanner',img):localStorage.removeItem('alnoor_tbanner');redraw();
}catch(e){}}
async function bannerPush(img){
  try{await fsPut(await fsHead(),BDOC,'',{img});toast('✅ बैनर सबके लिए बदल गया')}
  catch(e){toast('❌ बैनर सिर्फ़ इस फ़ोन पर बदला: '+e.message)}
}
window.tcPick=inp=>{const f=inp.files[0];if(!f)return;const u=URL.createObjectURL(f),im=new Image();
  im.onload=()=>{const c=document.createElement('canvas');c.width=1600;c.height=400;
    const k=Math.max(1600/im.width,400/im.height);c.getContext('2d').drawImage(im,(1600-im.width*k)/2,0,im.width*k,im.height*k);URL.revokeObjectURL(u);
    const d=c.toDataURL('image/jpeg',.82);try{localStorage.setItem('alnoor_tbanner',d)}catch(e){return toast('❌ फ़ोटो सेव नहीं हुई')}
    renderAcc();bannerPush(d)};
  im.onerror=()=>toast('❌ यह फ़ोटो नहीं खुली');im.src=u};
window.tcReset=()=>{try{localStorage.removeItem('alnoor_tbanner')}catch(e){}renderAcc();bannerPush('')};
eduFit();bannerPull();addEventListener('online',bannerPull);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)bannerPull()});
