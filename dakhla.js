/* دाख़िला दरख़्वास्त: फ़ॉर्म → Firestore, tracking नंबर, उस्ताद की list, Trash */
(function(){
const KEY=()=>'?key='+FB.apiKey, ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const enc=o=>({fields:Object.fromEntries(Object.entries(o).map(([k,v])=>[k,{stringValue:String(v)}]))});
const dec=d=>Object.fromEntries(Object.entries(d.fields||{}).map(([k,v])=>[k,v.stringValue]));
const ST={new:'🟡 زیرِ غور · ज़ेर-ए-ग़ौर',wait:'🟡 زیرِ غور · ज़ेर-ए-ग़ौर',ok:'🟢 منظور · मंज़ूर, अकादमी से राब्ता करें',no:'🔴 अभी दाख़िला मुमकिन नहीं'};
const kidsOf=x=>{try{const a=JSON.parse(x.kids||'[]');return Array.isArray(a)?a:[]}catch(e){return []}};
const TN={new:'नई',wait:'इंतज़ार',ok:'मंज़ूर',no:'नामंज़ूर',trash:'Trash'};
async function send(method,path,body,head){
  const r=await fetch(FS+path,{method,cache:'no-store',headers:head||{'Content-Type':'application/json'},body:body&&JSON.stringify(body)});
  if(!r.ok){const e=Error('Cloud '+r.status);e.status=r.status;throw e}
  return method==='DELETE'?{}:r.json();
}

/* ---- वालिदैन का फ़ॉर्म (तालीम वाले frame के अंदर) ---- */
function hookForm(f){
  const d=f.contentDocument, af=d&&d.getElementById('af'); if(!af||af.dataset.dk)return; af.dataset.dk=1;
  const $d=i=>d.getElementById(i), btn=af.querySelector('[type=submit]');
  btn.innerHTML='درخواست بھیجیں · दरख़्वास्त भेजें';
  af.insertAdjacentHTML('beforebegin','<p>فیس داخلے کے وقت بات چیت سے طے ہوگی۔<br>फ़ीस दाख़िले के वक़्त बातचीत से तय होगी। आपके दिए हुए नंबर पर ही राब्ता होगा।</p>');
  af.insertAdjacentHTML('afterend','<div id="dkmsg" style="margin:10px 0;text-align:center;line-height:1.9"></div><hr><label>दरख़्वास्त का हाल देखें</label><input id="dkc" placeholder="AN-XXXXXX"><button type="button" class="cta alt" id="dkb" style="margin-top:8px">हाल देखें</button><div id="dks" style="text-align:center;margin-top:8px"></div>');
  const G='<option value="Male">لڑکا · लड़का (Male)</option><option value="Female">لڑکی · लड़की (Female)</option>';
  const ac=$d('ac'); ac.previousElementSibling.textContent='رابطہ نمبر · मोबाइल नंबर (ज़रूरी)';
  $d('ad').insertAdjacentHTML('afterend','<label>جنس · लड़का / लड़की</label><select id="dkg" required><option value="">— चुनें —</option>'+G+'</select>');
  ac.insertAdjacentHTML('afterend','<label>दूसरा मोबाइल नंबर (अगर हो)</label><input id="dkm2" type="tel"><label>Gmail / ईमेल (अगर हो, app में लॉग-इन के लिए)</label><input id="dkem" type="email">');
  btn.insertAdjacentHTML('beforebegin','<div id="dkkids"></div><button type="button" class="cta alt" id="dkadd" style="margin-top:8px">+ दूसरा बच्चा जोड़ें</button>');
  $d('dkadd').onclick=()=>{
    if(d.querySelectorAll('.dkk').length>=4)return;
    $d('dkkids').insertAdjacentHTML('beforeend','<div class="dkk" style="border-top:2px dashed #c9a24a;margin-top:10px"><label>बच्चे का नाम</label><input class="kn" required><label>तारीख़े पैदाइश</label><input class="kd" type="date" required><label>लड़का / लड़की</label><select class="kx" required><option value="">— चुनें —</option>'+G+'</select><button type="button" class="cta alt">✕ हटाएँ</button></div>');
    const k=$d('dkkids').lastElementChild; k.querySelector('button').onclick=()=>k.remove();
  };
  [...$d('acl').options].slice(4).forEach(o=>o.remove());
  $d('acl').insertAdjacentHTML('afterend','<label>Batch / वक़्त चुनें</label><select id="dkbt" required></select><div id="dktw" hidden><label>आपको कौन-सा वक़्त चाहिए?</label><input id="dkt" maxlength="60"></div>');
  const sel=$d('dkbt');
  const fillB=list=>{const v=sel.value;sel.innerHTML='<option value="">— चुनें —</option>'+list.map(b=>'<option value="'+esc(b.id)+'">'+esc(b.n)+'</option>').join('')+'<option value="home">होम ट्यूशन</option><option value="online">ऑनलाइन</option><option value="other">मुझे अलग वक़्त चाहिए</option>';sel.value=v};
  fillB([]); send('GET','dakhlaInfo/batches'+KEY()).then(j=>fillB(JSON.parse(dec(j).j))).catch(()=>{});
  sel.onchange=()=>{$d('dktw').hidden=sel.value!=='other';$d('dkt').required=sel.value==='other'};
  /* औक़ात वाले पन्ने पर: 2 लाइन जानकारी, नीचे सीधा फ़ॉर्म */
  const w=f.contentWindow, box=d.querySelector('#v-time .sec'), form=af.closest('.sec');
  if(box&&form){
    box.innerHTML='<p style="margin:0;text-align:center;font-size:14px" data-h="हर उम्र · सोम से शनि (इतवार छुट्टी) · फ़ीस बातचीत से" data-r="Har umr · Som se Shani (Itwar chhutti) · Fees baatchit se">ہر عمر · سوموار تا سنیچر (اتوار چھٹی) · فیس بات چیت سے</p><p style="margin:4px 0 0;text-align:center;font-size:14px;font-weight:700">☀️ 10:30–11:30 &nbsp; 🌤️ 2:00–3:00 &nbsp; 🌇 4:30–5:30</p>';
    if(af.previousElementSibling&&af.previousElementSibling.tagName==='P')af.previousElementSibling.remove();
    box.after(form);
    try{w.setLang(EL[LG])}catch(e){}
    d.addEventListener('click',e=>{
      const a=e.target.closest('[data-adm]'); if(!a)return;
      e.stopPropagation(); const c=a.dataset.adm; if(c)$d('acl').value=c;
      w.show('v-time'); form.scrollIntoView();
    },true);
  }
  af.onsubmit=async e=>{
    e.preventDefault();
    const m=$d('ac').value.replace(/\D/g,'').slice(-10);
    if(m.length!==10)return void($d('dkmsg').textContent='10 अंकों का mobile नंबर लिखें।');
    const m2=$d('dkm2').value.replace(/\D/g,'').slice(-10);
    if($d('dkm2').value.trim()&&m2.length!==10)return void($d('dkmsg').textContent='दूसरा नंबर 10 अंकों का लिखें, या ख़ाली छोड़ें।');
    const kids=[...d.querySelectorAll('.dkk')].map(k=>({name:k.querySelector('.kn').value.trim().slice(0,60),dob:k.querySelector('.kd').value,g:k.querySelector('.kx').value}));
    const bid=sel.value, batch=(sel.options[sel.selectedIndex].text+(bid==='other'?': '+$d('dkt').value.trim():'')).slice(0,120);
    const code='AN-'+Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>ABC[x%32]).join('');
    const o={name:$d('an').value.trim().slice(0,60),guard:$d('afa').value.trim().slice(0,60),dob:$d('ad').value,mobile:m,course:$d('acl').value,addr:$d('aa').value.trim().slice(0,200),at:new Date().toISOString(),status:'new',gender:$d('dkg').value,mobile2:m2,email:$d('dkem').value.trim().toLowerCase().slice(0,80),kids:JSON.stringify(kids),bid,batch};
    btn.disabled=true; $d('dkmsg').textContent='भेजा जा रहा है…';
    try{
      await send('POST','dakhlaStatus'+KEY()+'&documentId='+code,enc({s:'new'}));
      await send('POST','dakhla'+KEY()+'&documentId='+code,enc(o));
      af.reset(); $d('dkkids').innerHTML=''; $d('dktw').hidden=true; $d('dkt').required=false;
      $d('dkmsg').innerHTML='✅ آپ کی درخواست پہنچ گئی۔<br>आपकी दरख़्वास्त पहुँच गई।<br><b style="font-size:22px" dir="ltr">'+code+'</b><br>इसका screenshot रख लें। दिए हुए नंबर पर राब्ता होगा, इन-शा-अल्लाह।';
    }catch(x){$d('dkmsg').textContent='दरख़्वास्त नहीं गई। Internet जाँचकर दोबारा कोशिश करें।'}
    btn.disabled=false;
  };
  $d('dkb').onclick=async()=>{
    const c=$d('dkc').value.trim().toUpperCase(), out=$d('dks');
    if(!/^AN-[A-Z0-9]{6}$/.test(c))return void(out.textContent='पूरा नंबर लिखें, जैसे AN-7K4P9Q');
    out.textContent='…';
    try{out.textContent=ST[dec(await send('GET','dakhlaStatus/'+c+KEY())).s]||'—'}
    catch(x){out.textContent=x.status===404?'यह नंबर नहीं मिला।':'अभी हाल नहीं देख सके।'}
  };
}
document.addEventListener('load',e=>{if(e.target.id==='f-edu')hookForm(e.target)},true);

/* ---- 'हमारे बारे में' में WhatsApp की जगह दाख़िला फ़ॉर्म ---- */
const admBtn='<button type="button" class="btn" style="display:block;width:100%;text-align:center" onclick="openEdu(\'v-time\')">📝 داخلہ فارم · दाख़िला फ़ॉर्म</button>';
const oldAbout=window.aboutHTML;
window.aboutHTML=function(){return oldAbout.apply(this,arguments).replace(/<a class="btn wa"[^>]*>WhatsApp<\/a>/,()=>admBtn)};
const wb=document.querySelector('#abt a.btn.wa'); if(wb)wb.outerHTML=admBtn;

/* ---- उस्ताद ---- */
let LIST=[], TAB='new';
const teacher=()=>typeof sess!=='undefined'&&sess&&sess.role==='teacher';
async function load(){
  const h=await fsHead(); let all=[],t='';
  do{const j=await send('GET','dakhla?pageSize=300'+(t?'&pageToken='+t:''),null,h);
    all=all.concat((j.documents||[]).map(d=>Object.assign(dec(d),{id:d.name.split('/').pop()})));t=j.nextPageToken}while(t);
  const old=all.filter(x=>x.status==='trash'&&Date.now()-Date.parse(x.del)>30*864e5);
  for(const x of old)await wipe(x.id,h);
  const bs=DataSrc.get().batches.map(b=>({id:String(b.id),n:b.name+(b.time?' · '+b.time:'')}));
  await patch('dakhlaInfo/batches',{j:JSON.stringify(bs)},h).catch(()=>{});
  LIST=all.filter(x=>!old.includes(x)).sort((a,b)=>b.at.localeCompare(a.at)); pill();
}
async function wipe(id,h){await send('DELETE','dakhla/'+id,null,h);await send('DELETE','dakhlaStatus/'+id,null,h)}
async function patch(path,o,h){await send('PATCH',path+'?'+Object.keys(o).map(k=>'updateMask.fieldPaths='+k).join('&'),enc(o),h)}
async function setStatus(x,s){
  const h=await fsHead(), o={status:s}; if(s==='trash'){o.del=new Date().toISOString();o.prev=x.status}
  await patch('dakhla/'+x.id,o,h);
  if(s!=='trash')await patch('dakhlaStatus/'+x.id,{s},h);
  Object.assign(x,o); draw(); pill();
}
function box(id,css){let e=document.getElementById(id);if(!e){e=document.createElement('div');e.id=id;e.style.cssText=css;document.body.appendChild(e)}return e}
function pill(){
  const n=LIST.filter(x=>x.status==='new').length;
  const p=box('dkpill','position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:40;background:#b8860b;color:#fff;padding:8px 14px;border-radius:20px;font-weight:700;white-space:nowrap');
  p.textContent='🔔 नई दाख़िला दरख़्वास्त ('+n+')'; p.onclick=()=>open_('new');
  p.hidden=!(n&&teacher()&&curTab===HOME.teacher);
}
async function open_(tab){
  TAB=tab; const w=box('dkwin','position:fixed;inset:0;z-index:90;overflow:auto;background:#f4f6f4;color:#111;padding:12px');
  w.hidden=false; w.innerHTML='…';
  try{await load();draw()}catch(e){w.innerHTML='<p>list नहीं खुली: '+esc(e.message)+'</p><button onclick="this.parentNode.hidden=true">बंद करें</button>'}
}
function draw(){
  const w=document.getElementById('dkwin'); if(!w||w.hidden)return;
  const B='style="padding:9px 12px;margin:3px;border:1px solid #0a5c36;border-radius:8px;background:#fff;color:#0a5c36;font-weight:700"';
  const btn=(a,t,id)=>'<button '+B+' data-a="'+a+'" data-id="'+(id||'')+'">'+t+'</button>';
  w.innerHTML=btn('close','← बंद करें')+'<h3>दाख़िला दरख़्वास्तें</h3>'+Object.keys(TN).map(k=>btn('tab:'+k,(k===TAB?'● ':'')+TN[k]+' '+LIST.filter(x=>x.status===k).length)).join('')+
  (LIST.filter(x=>x.status===TAB).map(x=>'<div style="background:#fff;border-radius:12px;padding:10px;margin:10px 0;line-height:1.7"><b>'+esc(x.name)+'</b> · <span dir="ltr">'+x.id+'</span><br>वालिद: '+esc(x.guard)+'<br>पैदाइश: '+esc(x.dob)+' · '+esc(x.gender)+' · '+esc(x.course)+kidsOf(x).map(k=>'<br>➕ <b>'+esc(k.name)+'</b> · '+esc(k.dob)+' · '+esc(k.g)).join('')+(x.mobile2?'<br>दूसरा नंबर: '+esc(x.mobile2):'')+(x.email?'<br>Email: '+esc(x.email):'')+'<br>Batch: '+esc(x.batch||'—')+'<br>पता: '+esc(x.addr)+'<br>📱 '+esc(x.mobile)+' · '+esc(x.at.slice(0,10))+'<br>'+
    (TAB==='trash'?btn('back','↩ वापस लाएँ',x.id)+btn('wipe','हमेशा के लिए हटाएँ',x.id):btn('call','📞 Call',x.id)+btn('wa','WhatsApp',x.id)+(TAB==='ok'?'':btn('ok','✅ Approve',x.id))+btn('s:wait','इंतज़ार',x.id)+btn('s:no','Reject',x.id)+btn('s:trash','🗑 Delete',x.id))+'</div>').join('')||'<p>यहाँ कुछ नहीं है।</p>');
  w.onclick=async e=>{
    const b=e.target.closest('button[data-a]'); if(!b)return;
    const a=b.dataset.a, x=LIST.find(y=>y.id===b.dataset.id);
    try{
      if(a==='close')w.hidden=true;
      else if(a.startsWith('tab:')){TAB=a.slice(4);draw()}
      else if(a==='call')location.href='tel:'+x.mobile.replace(/\D/g,'');
      else if(a==='wa')wa(x,'अस्सलामु अलैकुम, आपकी दाख़िला दरख़्वास्त ('+x.id+') के बारे में।');
      else if(a==='ok')approve(x);
      else if(a==='back')await setStatus(x,x.prev||'new');
      else if(a==='wipe'){if(confirm('हमेशा के लिए हटा दें?')){await wipe(x.id,await fsHead());LIST=LIST.filter(y=>y!==x);draw()}}
      else await setStatus(x,a.slice(2));
    }catch(err){alert('काम नहीं हुआ: '+err.message)}
  };
}
const wa=(x,t)=>window.open('https://wa.me/91'+x.mobile.replace(/\D/g,'').slice(-10)+'?text='+encodeURIComponent(t),'_blank');

/* Approve: भरा हुआ दाख़िला फ़ॉर्म खोलो; SAVE के बाद ही मंज़ूर */
let WATCH=0;
function approve(x){
  document.getElementById('dkwin').hidden=true; clearInterval(WATCH);
  const before=new Set(DataSrc.get().students.map(s=>s.id));
  go(Object.keys(MG)[0],true); if(!document.getElementById('f-mgmt').srcdoc)mgmtLoad();
  let tries=0, filled=false;
  WATCH=setInterval(async()=>{
    const f=document.getElementById('f-mgmt'), w=f.contentWindow;
    if(!filled){
      if(f.dataset.ready!=='1'){if(++tries>40){clearInterval(WATCH);alert('फ़ॉर्म नहीं खुला, दोबारा Approve दबाएँ।')}return}
      filled=true; w.eval("root('home');SIBP=0;nav('sf',0)");
      const v={sn:x.name,sg:x.guard,sd:x.dob,sp:x.mobile,sa:x.addr,su:x.course,sf:0,sx:x.gender,sq:x.mobile2,sem:x.email};
      for(const k in v){const el=w.document.getElementById(k);if(el)el.value=v[k]}
      const sb=w.document.getElementById('sb'); if(sb&&+x.bid)sb.value=x.bid;
      if(sb&&!+x.bid&&x.batch)alert('वालिदैन ने चुना है: '+x.batch);
      for(const k of kidsOf(x)){
        w.eval('addKid()'); const el=[...w.document.querySelectorAll('.kid')].pop();
        for(const [c,val] of [['kn',k.name],['kd',k.dob],['kx',k.g],['ku',x.course]])el.querySelector('.'+c).value=val||'';
      }
      alert('फ़ॉर्म भर दिया है। Batch जाँचें, फ़ीस लिखें (अभी तय न हो तो 0 रहने दें), फिर SAVE दबाएँ।'); return;
    }
    if(!w.document.getElementById('sn')){
      clearInterval(WATCH);
      const all=DataSrc.get().students.filter(s=>!before.has(s.id)&&String(s.ph).replace(/\D/g,'').slice(-10)===x.mobile.slice(-10)),s=all[0];
      if(!s)return;
      try{await setStatus(x,'ok')}catch(e){return alert('Student बन गया, पर दरख़्वास्त पर मंज़ूर नहीं लगा: '+e.message)}
      const ids=all.map(s=>s.name+' (ID '+s.id+')').join(', ');
      if(confirm(ids+' का दाख़िला हो गया। वालिदैन को WhatsApp पैग़ाम भेजें?'))wa(x,'अस्सलामु अलैकुम। दाख़िला मंज़ूर हो गया है: '+ids+'। अल-नूर इस्लामिक अकादमी');
    }
  },700);
}

/* Settings में entry, और Home पर नई दरख़्वास्त की पट्टी */
const oldSet=window.teacherSet;
window.teacherSet=function(){
  oldSet.apply(this,arguments);
  const s=document.getElementById('setc'), b=document.createElement('button');
  b.className='sr'; b.innerHTML='<span>📝 दाख़िला दरख़्वास्तें</span><span>›</span>';
  b.onclick=()=>{document.getElementById('set').hidden=true;open_('new')};
  s.insertBefore(b,s.querySelector('.sr'));
};
let last=0;
setInterval(()=>{
  if(teacher()&&Date.now()-last>3e5&&S.get('alnoor_rt','')){last=Date.now();load().catch(()=>{})}
  pill();
},2000);
})();
