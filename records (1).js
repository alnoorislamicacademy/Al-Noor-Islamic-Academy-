/* Al Noor: महफ़ूज़ात बटन + नमाज़ हाज़िरी, महाना सबक़, इम्तिहान, पैग़ाम + होम की सजावट। app.js के बाद लोड होती है; app.js में कोई बदलाव नहीं। */
(function(){
const RK='alnoor_rec', NM=()=>W('نماز حاضری','नमाज़ हाज़िरी','Namaz Haziri');
const PR=()=>({ur:['فجر','ظہر','عصر','مغرب','عشاء'],hi:['फ़ज्र','ज़ुहर','अस्र','मग़रिब','इशा']}[LG]||['Fajr','Zuhr','Asr','Maghrib','Isha']);
const all=()=>S.get(RK,{});
/* दो जगह का रिकॉर्ड जोड़ो; इस फ़ोन वाला भारी */
const merge=(cloud,local)=>({...cloud,...local,namaz:{...(cloud||{}).namaz,...(local||{}).namaz},log:{...(cloud||{}).log,...(local||{}).log}});
const KD={s:['📘',()=>W('ماہانہ سبق','महाना सबक़','Mahana Sabaq')],e:['📝',()=>W('امتحان','इम्तिहान','Imtihan')],m:['🔔',()=>W('پیغام','पैग़ाम','Paigham')]};
const BOOKS=['نورانی قاعدہ','روزۃ الاطفال','تعلیم الدین','قرآن شریف','عم پارہ','اردو','اردو نورانی قاعدہ','ہندوستانی قاعدہ','اردو زبان کی پہلی'];
const rows=(sid,t)=>Object.entries(((all()[sid]||{}).log)||{}).filter(x=>x[1].t===t&&!x[1].del).sort((a,b)=>b[1].d.localeCompare(a[1].d)||b[0].localeCompare(a[0]));
const line=r=>`<b>${fdd(r.d)}</b> ${E([r.b,r.x,r.p!==''&&r.p!=null?r.p+'%':'',r.r].filter(Boolean).join(' — '))}`;

/* ---------- महफ़ूज़ात: हर बच्चे की अपनी प्रगति ---------- */
const lsw=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
const mahOf=sid=>(all()[sid]||{}).mah||{};
const mahPut=(sid,d,u)=>{const R=all(),o=R[sid]=merge({},R[sid]);o.mah={d,u};S.set(RK,R);dirty(sid)};
const kidName=sid=>{const k=DataSrc.get().students.find(x=>String(x.id)===String(sid));return k?k.name:''};
window.openMahfuzat=function(){
  const role=sess&&sess.role, teacher=role==='teacher';
  const db=DataSrc.get(), kids=db.students.filter(s=>s.active);
  let sid=teacher?(window.__mahSid&&kids.some(k=>String(k.id)===String(window.__mahSid))?window.__mahSid:(kids[0]||{}).id):role==='parent'?PV.sid:null;
  const box=document.createElement('div');
  box.style.cssText='position:fixed;inset:0;z-index:9999;background:#fff;display:flex;flex-direction:column';
  const x=document.createElement('button');
  x.textContent='✕ '+W('بند کریں','बंद करें','Band karein');
  x.style.cssText='padding:12px;border:0;background:#2a651b;color:#fff;font-size:16px';
  box.appendChild(x);
  let sel=null;
  if(teacher&&kids.length){
    sel=document.createElement('select');
    sel.style.cssText='padding:10px;font:inherit;border:0;border-bottom:1px solid #c9a24a;background:#faf6ea;color:#14532d';
    sel.innerHTML=kids.map(k=>`<option value="${k.id}" ${String(k.id)===String(sid)?'selected':''}>${E(k.name)}</option>`).join('');
    box.appendChild(sel);
  }else if(sid){
    const nm=document.createElement('div'); nm.textContent=kidName(sid);
    nm.style.cssText='padding:8px;text-align:center;background:#faf6ea;color:#14532d;font-weight:700';
    box.appendChild(nm);
  }
  let f=null,seen={d:'{}',u:'[]'};
  const old=()=>{if(!localStorage.getItem('alnoor_mah_old'))lsw('alnoor_mah_old',JSON.stringify({d:localStorage.getItem('r1dates'),u:localStorage.getItem('r1custom')}))};
  const load=()=>{
    if(f)f.remove();
    if(sid){old();const m=mahOf(sid);seen={d:JSON.stringify(m.d||{}),u:JSON.stringify(m.u||[])};lsw('r1dates',seen.d);lsw('r1custom',seen.u)}
    f=document.createElement('iframe');
    f.style.cssText='flex:1;border:0;width:100%';
    f.onload=function(){
      if(teacher)return;
      try{const st=f.contentDocument.createElement('style');
      st.textContent='.r>nav,[data-a],nav:has([data-v]){display:none!important}[data-k],[data-f]{pointer-events:none!important}';
      f.contentDocument.head.appendChild(st)}catch(e){}
    };
    f.src='mahfuzat.html'+(typeof LG!=='undefined'&&LG==='ur'?'#ur':'#hi');
    box.appendChild(f);
  };
  const tick=()=>{
    if(!teacher||!sid)return;
    const d=localStorage.getItem('r1dates')||'{}',u=localStorage.getItem('r1custom')||'[]';
    if(d!==seen.d||u!==seen.u){seen={d,u};try{mahPut(sid,JSON.parse(d),JSON.parse(u))}catch(e){}}
  };
  const iv=setInterval(tick,700);
  if(sel)sel.onchange=()=>{tick();sid=sel.value;window.__mahSid=sid;load()};
  x.onclick=()=>{tick();clearInterval(iv);lsw('r1dates');lsw('r1custom');box.remove();if(typeof autoSync==='function')autoSync()};
  document.body.appendChild(box); load();
};
{const hd=document.getElementById('hd');
 if(hd){const b=document.createElement('button');b.textContent='📖';b.setAttribute('aria-label','महफ़ूज़ात');
  b.style.cssText='font-size:20px;background:none;border:0;padding:6px;cursor:pointer';hd.appendChild(b);b.onclick=()=>window.openMahfuzat()}}

/* ---------- पूरा रिकॉर्ड (शुरू से आज तक) + महीने चुनकर PDF ---------- */
const HM=sid=>{const r=all()[sid]||{},s=new Set();Object.keys(r.namaz||{}).forEach(d=>s.add(d.slice(0,7)));Object.values(r.log||{}).forEach(x=>{if(!x.del&&x.d)s.add(x.d.slice(0,7))});return[...s].sort().reverse()};
const hIn=(sid,m)=>{
  const nz=(all()[sid]||{}).namaz||{},ds=Object.keys(nz).filter(d=>d.startsWith(m)).sort().reverse();
  const read=ds.reduce((a,d)=>a+nz[d].split('1').length-1,0);
  let h=ds.length?`<div style="margin-top:6px"><b>🕌 ${NM()}</b> — ${read} / ${ds.length*5}</div>`+ds.map(d=>`<div style="display:flex;justify-content:space-between;font-size:13px"><span>${fdd(d)}</span><span dir="ltr">${nz[d].replace(/1/g,'✅').replace(/0/g,'❌')}</span></div>`).join(''):'';
  ['s','e','m'].forEach(t=>{const l=rows(sid,t).filter(x=>x[1].d.startsWith(m));if(l.length)h+=`<div style="margin-top:8px"><b>${KD[t][0]} ${KD[t][1]()}</b>${l.map(([,r])=>`<div style="font-size:14px;margin-top:3px">${line(r)}</div>`).join('')}</div>`});
  return h;
};
const hHtml=(sid,keep)=>{
  const ms=HM(sid);
  if(!ms.length)return `<div class="pp-c">—</div>`;
  return `<div style="display:flex;gap:8px;margin:6px 0"><button class="pp-b" id="rha" style="flex:1">☑ ${W('سب چنیں','सब चुनें','Sab chunein')}</button><button class="pp-b pri" id="rhp" style="flex:1">🖨️ PDF</button></div>`+
  ms.map(m=>`<div class="pp-c"><label style="display:flex;gap:10px;align-items:center"><input type="checkbox" class="rhm" value="${m}" ${keep&&keep.has(m)?'checked':''} style="width:22px;height:22px"><b>${E(mname(m))}</b></label><details><summary>${W('دیکھیں','देखें','Dekhein')}</summary>${hIn(sid,m)}</details></div>`).join('');
};
const hPdf=(sid,ms)=>{
  if(!ms.length)return toast('⚠️ '+W('مہینہ چنیں','महीना चुनें','Mahina chunein'));
  const db=DataSrc.get(),nm=kidName(sid);
  const sheet=m=>`<div class="sheet"><img class="logo lg-img" style="width:64px;height:64px" alt=""><h3 style="text-align:center;color:var(--p)">${E(db.set.name)}</h3><h3 style="margin:6px 0">${E(nm)} — ${E(mname(m))}</h3>${hIn(sid,m)}</div>`;
  const d=document.createElement('div');d.id='rcp';d.style.zIndex='10000';
  d.innerHTML=ms.slice().sort().map(sheet).join('')+`<div class="np" style="max-width:420px;margin:12px auto"><button class="btn" onclick="window.print()">🖨️ ${W('پرنٹ / PDF','प्रिंट / PDF','Print / PDF')}</button><button class="btn alt" onclick="document.getElementById('rcp').remove()">✕</button></div>`;
  document.body.appendChild(d);d.querySelectorAll('.lg-img').forEach(i=>{try{i.src=LOGO}catch(e){}});
};
const hMount=(host,sid)=>{
  const keep=new Set([...host.querySelectorAll('.rhm:checked')].map(e=>e.value));
  host.innerHTML=hHtml(sid,keep);
  const a=host.querySelector('#rha'),p=host.querySelector('#rhp');
  if(a)a.onclick=()=>{const c=[...host.querySelectorAll('.rhm')],on=c.every(e=>e.checked);c.forEach(e=>e.checked=!on)};
  if(p)p.onclick=()=>hPdf(sid,[...host.querySelectorAll('.rhm:checked')].map(e=>e.value));
};
window.openHist=function(sid0){
  if(!sess||sess.role!=='teacher')return;
  const w=document.createElement('div');
  w.style.cssText='position:fixed;inset:0;z-index:9998;background:#faf6ea;color:#14532d;overflow:auto;padding:10px';
  w.dir=LG==='ur'?'rtl':'ltr';
  const kids=DataSrc.get().students.filter(s=>s.active);
  w.innerHTML=`<button id="hx" class="btn alt">✕</button> <b>📚 ${W('مکمل ریکارڈ','पूरा रिकॉर्ड','Poora record')}</b><select id="hs" style="padding:10px;border:1px solid #c9a24a;border-radius:10px;font:inherit;width:100%;box-sizing:border-box;margin:6px 0">${kids.map(k=>`<option value="${k.id}" ${String(k.id)===String(sid0)?'selected':''}>${E(k.name)}</option>`).join('')}</select><div id="hh"></div>`;
  document.body.appendChild(w);
  const q=i=>w.querySelector(i),go=()=>hMount(q('#hh'),q('#hs').value);
  q('#hx').onclick=()=>w.remove();q('#hs').onchange=go;go();
};
const cardEdu=host=>{
  let x=host.querySelector('#rhx');
  if(!x){x=document.createElement('div');x.id='rhx';host.appendChild(x)}
  const t=document.createElement('div');
  if(!x.firstChild){x.innerHTML=`<div class="pp-c"><b>📚 ${W('مکمل ریکارڈ','पूरा रिकॉर्ड','Poora record')}</b></div><div id="rhb"></div>`}
  hMount(x.querySelector('#rhb'),PV.sid);
};

const dirty=id=>{const sent=S.get('alnoor_sent',{});delete sent['students/'+id];S.set('alnoor_sent',sent)};

/* ---------- Cloud: रिकॉर्ड बच्चे के मौजूदा document के अंदर ही जाता है ---------- */
const put0=fsPut;
fsPut=async function(h,path,mobile,obj){
  if(path.startsWith('students/')){
    const id=path.split('/')[1];
    const res=await fetch(FS+path,{headers:h});
    if(!res.ok&&res.status!==404)throw Error('Cloud error '+res.status);
    const old=res.ok?(JSON.parse((await res.json()).fields.j.stringValue).r||{}):{};
    const R=all(); R[id]=merge(old,R[id]); S.set(RK,R);
    obj={...obj,r:R[id]};
  }
  return put0(h,path,mobile,obj);
};

/* ---------- उस्ताद ---------- */
const btn0=window.absHtml;
const rb=(f,i,n)=>`<button class="rnd" onclick="parent.${f}"><i>${i}</i><span>${n}</span></button>`;
window.absHtml=()=>`<style>#app .st,#app .card[style*="fff3cd"]{display:none!important}#app:has(>.tiles){display:grid!important;grid-template-columns:repeat(3,1fr);gap:9px;padding-left:6px;padding-right:6px;align-content:start;direction:ltr}#app:has(>.tiles)>*{grid-column:1/-1}#app:has(>.tiles)>.tiles,#app:has(>.tiles)>.rnds{display:contents!important}#app:has(>.tiles) .tiles button,#app:has(>.tiles) .rnds button.rnd{grid-column:auto}#app .tiles button,#app .rnds button.rnd{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:8px!important;height:128px!important;min-height:0!important;padding:8px 4px!important;background:linear-gradient(180deg,#fff,#f6efd8)!important;border:1.5px solid #c9a24a!important;border-bottom:4px solid #b88a2e!important;border-radius:16px!important;box-shadow:0 6px 12px rgba(20,83,45,.22)!important;color:#14532d!important;font-size:14px!important;font-weight:700!important;line-height:1.3!important;text-align:center!important}#app .rnds button.rnd span{font-size:14px!important}#app .rnds button.rnd i{width:56px!important;height:56px!important;margin:0!important;background:linear-gradient(180deg,#1d7a43,#14532d)!important;border:0!important;box-shadow:none!important;font-size:26px!important}#app .tiles button svg{display:block;box-sizing:border-box;width:56px!important;height:56px!important;padding:15px;margin:0;border-radius:50%;background:linear-gradient(180deg,#1d7a43,#14532d);stroke:#fff!important}</style><div class="rnds">${rb('openMahfuzat()','📖',W('محفوظات','महफ़ूज़ात','Mahfuzat'))}${rb('openNamaz()','🕌',NM())}${Object.keys(KD).map(t=>rb(`openRec('${t}')`,KD[t][0],KD[t][1]())).join('')}</div>`+(btn0?btn0():'');

window.openRec=function(t){
  if(!sess||sess.role!=='teacher')return;
  const w=document.createElement('div');
  w.style.cssText='position:fixed;inset:0;z-index:9999;background:#faf6ea;color:#14532d;overflow:auto;padding:10px';
  w.dir=LG==='ur'?'rtl':'ltr';
  const f='padding:10px;border:1px solid #c9a24a;border-radius:10px;font:inherit;width:100%;box-sizing:border-box;margin:4px 0';
  const inp=(id,ph,more='')=>`<input id="${id}" placeholder="${ph}" style="${f}" ${more}>`;
  w.innerHTML=`<button id="x" class="btn alt">✕</button> <b>${KD[t][0]} ${KD[t][1]()}</b>
  ${inp('q','🔍')}<select id="st" style="${f}"></select>${inp('d','','type="date"')}
  ${t!=='m'?inp('b',W('کتاب','किताब','Kitab'),'list="bk"')+`<datalist id="bk">${BOOKS.map(b=>`<option value="${b}">`).join('')}</datalist>`:''}
  ${inp('tx',t==='m'?KD.m[1]():t==='s'?W('سبق / تختی','सबक़ / तख्ती','Sabaq / takhti'):W('امتحان کا حصہ','टेस्ट का हिस्सा','Test ka hissa'))}
  ${t==='e'?inp('p','%','type="number" min="0" max="100"')+inp('r',W('ریمارکس','रिमार्क्स','Remarks')):''}
  <button id="ok" class="btn" style="width:100%">💾 ${W('محفوظ کریں اور بھیجیں','सेव करें और भेजें','Save aur bhejein')}</button><button id="hs" class="btn alt" style="width:100%;margin-top:6px">📚 ${W('مکمل ریکارڈ / PDF','पूरा रिकॉर्ड / PDF','Poora record / PDF')}</button><div id="ls"></div>`;
  document.body.appendChild(w);
  const q=i=>w.querySelector('#'+i), val=i=>q(i)?q(i).value.trim():'';
  q('d').value=today(); q('d').max=today();
  const kids=()=>{q('st').innerHTML=DataSrc.get().students.filter(s=>s.active&&String(s.name).toLowerCase().includes(val('q').toLowerCase())).map(s=>`<option value="${s.id}">${E(s.name)}</option>`).join('');list()};
  const list=()=>{q('ls').innerHTML=rows(q('st').value,t).map(([k,r])=>`<div class="cd">${line(r)} <button data-k="${k}" class="btn alt">🗑</button></div>`).join('')};
  const put=(sid,k,v)=>{const R=all(),o=R[sid]=merge({},R[sid]);o.log[k]=v;S.set(RK,R);dirty(sid);list();cloudSave(false)};
  q('hs').onclick=()=>openHist(q('st').value);
  q('x').onclick=()=>w.remove(); q('q').oninput=kids; q('st').onchange=list;
  q('ok').onclick=()=>{
    const sid=q('st').value, d=val('d'), p=val('p');
    if(!sid||!d||d>today()||!(val('tx')||p))return toast('⚠️');
    if(p!==''&&(+p<0||+p>100))return toast('⚠️ 0-100');
    const rec={t,d,b:val('b'),x:val('tx'),p,r:val('r')};
    ['tx','p','r'].forEach(i=>{if(q(i))q(i).value=''});
    put(sid,Date.now().toString(36),rec);
  };
  q('ls').onclick=e=>{const b=e.target.closest('[data-k]');if(!b||!confirm('🗑 ?'))return;const sid=q('st').value;put(sid,b.dataset.k,{...all()[sid].log[b.dataset.k],del:1})};
  kids();
};

let D=today(), BID='', Q='', box=null;
window.openNamaz=function(){
  if(!sess||sess.role!=='teacher')return;
  box=document.createElement('div');
  box.style.cssText='position:fixed;inset:0;z-index:9999;background:#faf6ea;color:#14532d;overflow:auto;padding:10px';
  box.dir=LG==='ur'?'rtl':'ltr';
  const fld='padding:10px;border:1px solid #c9a24a;border-radius:10px;font:inherit;width:100%;box-sizing:border-box;margin:4px 0';
  box.innerHTML=`<button id="nx" class="btn alt">✕</button> <b>🕌 ${NM()}</b>
  <input id="nd" type="date" max="${today()}" value="${D}" style="${fld}">
  <select id="nb" style="${fld}"><option value="">${W('تمام بیچ','सभी बैच','Sabhi batch')}</option>${DataSrc.get().batches.map(b=>`<option value="${b.id}">${E(b.name)}</option>`).join('')}</select>
  <input id="nq" placeholder="🔍" style="${fld}"><div id="nl"></div>
  <button id="ns" class="btn" style="position:sticky;bottom:8px;width:100%">💾 ${W('محفوظ کریں اور بھیجیں','सेव करें और भेजें','Save aur bhejein')}</button>`;
  document.body.appendChild(box);
  const q=s=>box.querySelector(s);
  q('#nb').value=BID; q('#nq').value=Q;
  q('#nx').onclick=()=>box.remove();
  q('#nd').onchange=e=>{D=e.target.value&&e.target.value<=today()?e.target.value:today();e.target.value=D;list()};
  q('#nb').onchange=e=>{BID=e.target.value;list()};
  q('#nq').oninput=e=>{Q=e.target.value.toLowerCase();list()};
  q('#ns').onclick=()=>cloudSave(false);
  q('#nl').onclick=e=>{
    const b=e.target.closest('[data-s]'); if(!b)return;
    const id=b.dataset.s, i=+b.dataset.i, R=all();
    const r=R[id]=merge({},R[id]);
    const v=(r.namaz[D]||'00000').split('');
    if(i<0)v.fill(v.includes('0')?'1':'0'); else v[i]=v[i]==='1'?'0':'1';
    r.namaz[D]=v.join(''); S.set(RK,R);
    dirty(id);
    list();
  };
  list();
};
function list(){
  const R=all(), names=PR();
  const kids=DataSrc.get().students.filter(s=>s.active&&(!BID||String(s.bid)===BID)&&(!s.start||s.start<=D)&&String(s.name).toLowerCase().includes(Q));
  box.querySelector('#nl').innerHTML=kids.map(s=>{
    const v=((R[s.id]||{}).namaz||{})[D];
    const b=(i,label,on)=>`<button data-s="${s.id}" data-i="${i}" style="flex:1;min-width:0;padding:8px 0;border-radius:8px;border:1px solid #c9a24a;font:inherit;font-size:12px;background:${on?'#2a651b':'#fff'};color:${on?'#fff':'#14532d'}">${label}</button>`;
    return `<div class="cd"><b>${E(s.name)}</b><div style="display:flex;gap:4px;margin-top:6px">${names.map((n,i)=>b(i,n,v&&v[i]==='1')).join('')}${b(-1,'✓5',v==='11111')}</div></div>`;
  }).join('')||'<div class="cd">—</div>';
}

/* ---------- वालिदैन: खुलासा टैब ---------- */
function card(){
  const host=document.querySelector('#p-par .pp-body');
  if(!host)return;
  if(PV.tab==='edu'){cardEdu(host);return}
  if(PV.tab!=='sum')return;
  host.querySelector('#nmz')?.remove();
  const days=((all()[PV.sid]||{}).namaz)||{};
  const m=today().slice(0,7), ds=Object.keys(days).filter(d=>d.startsWith(m)).sort().reverse();
  const read=ds.reduce((a,d)=>a+days[d].split('1').length-1,0);
  const d=document.createElement('div'); d.id='nmz'; d.className='pp-c';
  d.innerHTML=`<b>🕌 ${NM()} — ${mname(m)}</b><div style="font-size:20px">${read} / ${ds.length*5}</div>`+
    ds.map(x=>`<div style="display:flex;justify-content:space-between;font-size:13px"><span>${fdd(x)}</span><span dir="ltr">${days[x].replace(/1/g,'✅').replace(/0/g,'❌')}</span></div>`).join('');
  host.appendChild(d);
  host.querySelector('#rcx')?.remove();
  const x=document.createElement('div'); x.id='rcx';x.style.cssText='display:grid;gap:8px;margin-top:8px';
  x.innerHTML=['m','s','e'].map(t=>{const l=rows(PV.sid,t);return l.length?`<div class="pp-c"><b>${KD[t][0]} ${KD[t][1]()}</b>${l.slice(0,5).map(([,r])=>`<div style="font-size:14px;margin-top:4px">${line(r)}</div>`).join('')}</div>`:''}).join('')+`<button class="pp-b" onclick="ppTab('edu')">📚 ${W('مکمل ریکارڈ','सारा रिकॉर्ड','Poora record')} ›</button>`;
  host.appendChild(x);
}
let busy=false;
async function pull(){
  const rt=S.get('alnoor_prt','');
  if(busy||!rt||!sess||sess.role!=='parent'||S.get('alnoor_rt',''))return;
  busy=true;
  try{
    const tk=await(await fetch('https://securetoken.googleapis.com/v1/token?key='+FB.apiKey,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(rt)})).json();
    const res=await fetch(FS.slice(0,-1)+':runQuery',{method:'POST',headers:{Authorization:'Bearer '+tk.id_token,'Content-Type':'application/json'},body:JSON.stringify({structuredQuery:{from:[{collectionId:'students'}],where:{fieldFilter:{field:{fieldPath:'mobile'},op:'EQUAL',value:{stringValue:L10(sess.mobile)}}}}})});
    if(res.ok){
      const R={};
      for(const x of await res.json()){if(!x.document)continue;const j=JSON.parse(x.document.fields.j.stringValue);R[j.s.id]=j.r||{}}
      S.set(RK,R); card();
    }
  }catch(e){}
  busy=false;
}
const par0=renderPar;
let last=0;
renderPar=function(){
  par0.apply(this,arguments); card();
  if(Date.now()-last>60000||(PV.tab==='edu'&&Date.now()-last>4000)){last=Date.now();pull()}
};
if(sess&&sess.role==='parent')renderPar();
})();
