/* دाख़िला दरख़्वास्त: फ़ॉर्म → Firestore, tracking नंबर, उस्ताद की list, Trash */
(function(){
const KEY=()=>'?key='+FB.apiKey, ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const enc=o=>({fields:Object.fromEntries(Object.entries(o).map(([k,v])=>[k,{stringValue:String(v)}]))});
const dec=d=>Object.fromEntries(Object.entries(d.fields||{}).map(([k,v])=>[k,v.stringValue]));
const kidsOf=x=>{try{const a=JSON.parse(x.kids||'[]');return Array.isArray(a)?a:[]}catch(e){return []}};
const TN={get new(){return L('نئی','नई','Nayi')},get wait(){return L('انتظار','इंतज़ार','Intezaar')},get ok(){return L('منظور','मंज़ूर','Manzoor')},get no(){return L('نامنظور','नामंज़ूर','Namanzoor')},get trash(){return L('ٹریش','ट्रैश','Trash')}};
async function send(method,path,body,head){
  const r=await fetch(FS+path,{method,cache:'no-store',headers:head||{'Content-Type':'application/json'},body:body&&JSON.stringify(body)});
  if(!r.ok){const e=Error('Cloud '+r.status);e.status=r.status;throw e}
  return method==='DELETE'?{}:r.json();
}

/* एक वक़्त में एक ही ज़ुबान: [اردو, हिंदी, Roman] */
const li=()=>LG==='ur'?0:LG==='hi'?1:2, L=(...a)=>a[li()];
const W_={fee:['ہر عمر کے لیے داخلہ · سوموار تا سنیچر · اتوار چھٹی<br>فیس مناسب ہے، فارم بھیجنے کے بعد بات کر کے طے ہوگی','हर उम्र के लिए दाख़िला · सोमवार से शनिवार · इतवार छुट्टी<br>फ़ीस मुनासिब है, फ़ॉर्म भेजने के बाद बात करके तय होगी','Har umr ke liye dakhila · Somwar se Shaniwar · Itwar chhutti<br>Fees munasib hai, form bhejne ke baad baat karke tay hogi'],
send:['درخواست بھیجیں','दरख़्वास्त भेजें','Darkhwast bhejein'],stat:['درخواست کا حال دیکھیں','दरख़्वास्त का हाल देखें','Darkhwast ka haal dekhein'],see:['حال دیکھیں','हाल देखें','Haal dekhein'],
g:['لڑکا / لڑکی','लड़का / लड़की','Ladka / Ladki'],pick:['— چنیں —','— चुनें —','— Chunein —'],m:['لڑکا','लड़का','Ladka'],f:['لڑکی','लड़की','Ladki'],
m2:['دوسرا موبائل نمبر (اگر ہو)','दूसरा मोबाइल नंबर (अगर हो)','Doosra mobile number (agar ho)'],em:['ای میل (اگر ہو، ایپ میں لاگ اِن کے لیے)','ईमेल (अगर हो, ऐप में लॉग-इन के लिए)','Email (agar ho, app mein login ke liye)'],
bt:['بیچ / وقت چنیں','बैच / वक़्त चुनें','Batch / waqt chunein'],want:['آپ کو کون سا وقت چاہیے؟','आपको कौन-सा वक़्त चाहिए?','Aapko kaun sa waqt chahiye?'],
home:['ہوم ٹیوشن','होम ट्यूशन','Home tuition'],online:['آن لائن','ऑनलाइन','Online'],other:['مجھے الگ وقت چاہیے','मुझे अलग वक़्त चाहिए','Mujhe alag waqt chahiye'],
add:['+ دوسرا بچہ شامل کریں','+ दूसरा बच्चा जोड़ें','+ Doosra bachcha jodein'],del:['✕ ہٹائیں','✕ हटाएँ','✕ Hatayein'],kn:['بچے کا نام','बच्चे का नाम','Bachche ka naam'],kd:['تاریخِ پیدائش','तारीख़े पैदाइश','Tareekh-e-paidaish'],
c0:['نورانی قاعدہ','नूरानी क़ायदा','Noorani Qaida'],c1:['ناظرہ قرآن','नाज़िरा क़ुरआन','Nazira Quran'],c2:['حفظ قرآن','हिफ़्ज़े क़ुरआन','Hifz Quran'],c3:['اردو اور اسلامی تعلیم','उर्दू और इस्लामी तालीम','Urdu aur Islami taleem'],
t1:['صبح 10:30 – 11:30','सुबह 10:30 – 11:30','Subah 10:30 – 11:30'],t2:['دوپہر 2:00 – 3:00','दोपहर 2:00 – 3:00','Dopahar 2:00 – 3:00'],t3:['شام 4:30 – 5:30','शाम 4:30 – 5:30','Shaam 4:30 – 5:30'],
n10:['10 ہندسوں کا موبائل نمبر لکھیں۔','10 अंकों का मोबाइल नंबर लिखें।','10 digit ka mobile number likhein.'],n2:['دوسرا نمبر پورا لکھیں یا خالی چھوڑیں۔','दूसरा नंबर पूरा लिखें या ख़ाली छोड़ें।','Doosra number poora likhein ya khali chhodein.'],
wait:['بھیجا جا رہا ہے…','भेजा जा रहा है…','Bheja ja raha hai…'],ok:['آپ کی درخواست پہنچ گئی۔ اس نمبر کی تصویر رکھ لیں:','आपकी दरख़्वास्त पहुँच गई। इस नंबर की तस्वीर रख लें:','Aapki darkhwast pahunch gayi. Is number ka screenshot rakh lein:'],
fail:['درخواست نہیں گئی، انٹرنیٹ دیکھ کر دوبارہ کوشش کریں۔','दरख़्वास्त नहीं गई, इंटरनेट देखकर दोबारा कोशिश करें।','Darkhwast nahi gayi, internet dekhkar dobara koshish karein.'],
full:['پورا نمبر لکھیں','पूरा नंबर लिखें','Poora number likhein'],nf:['یہ نمبر نہیں ملا۔','यह नंबर नहीं मिला।','Yeh number nahi mila.'],
snew:['زیرِ غور','ज़ेर-ए-ग़ौर','Zer-e-ghaur'],sok:['منظور، اکیڈمی سے رابطہ کریں','मंज़ूर, अकादमी से राब्ता करें','Manzoor, academy se rabta karein'],sno:['ابھی داخلہ ممکن نہیں','अभी दाख़िला मुमकिन नहीं','Abhi dakhila mumkin nahi']};
const T=k=>W_[k]?W_[k][li()]:'';
const paint=root=>root.querySelectorAll('[data-k]').forEach(e=>{const v=T(e.dataset.k);if(v&&e.innerHTML!==v)e.innerHTML=v});
const lab=k=>'<label data-k="'+k+'"></label>', opt=(v,k)=>'<option value="'+v+'" data-k="'+k+'"></option>';
let pubList=[];
function hookForm(f){
  const d=f.contentDocument, af=d&&d.getElementById('af'); if(!af||af.dataset.dk)return; af.dataset.dk=1;
  const w=f.contentWindow, $d=i=>d.getElementById(i), btn=af.querySelector('[type=submit]');
  const G=c=>'<select '+c+' required>'+opt('','pick')+opt('Male','m')+opt('Female','f')+'</select>';
  btn.innerHTML='<span data-k="send"></span>';
  [...$d('acl').options].forEach((o,i)=>{if(i>3)return o.remove();o.value=o.textContent;o.dataset.k='c'+i});
  $d('ad').insertAdjacentHTML('afterend',lab('g')+G('id="dkg"'));
  $d('ac').insertAdjacentHTML('afterend',lab('m2')+'<input id="dkm2" type="tel">'+lab('em')+'<input id="dkem" type="email">');
  $d('acl').insertAdjacentHTML('afterend',lab('bt')+'<select id="dkbt" required></select><div id="dktw" hidden>'+lab('want')+'<input id="dkt" maxlength="60"></div>');
  btn.insertAdjacentHTML('beforebegin','<div id="dkkids"></div><button type="button" class="cta alt" id="dkadd" data-k="add" style="margin-top:8px"></button>');
  af.insertAdjacentHTML('afterend','<div id="dkmsg" style="margin:10px 0;text-align:center;line-height:1.9"></div><hr>'+lab('stat')+'<input id="dkc" placeholder="AN-XXXXXX" dir="ltr"><button type="button" class="cta alt" id="dkb" data-k="see" style="margin-top:8px"></button><div id="dks" style="text-align:center;margin-top:8px"></div>');
  const sel=$d('dkbt'), info=d.querySelector('#v-time .sec'), form=af.closest('.sec');
  const fillB=()=>{const v=sel.value;
    sel.innerHTML=opt('','pick')+(pubList.length?pubList.map(b=>'<option value="'+esc(b.id)+'">'+esc(b.n)+'</option>').join(''):opt('t1','t1')+opt('t2','t2')+opt('t3','t3'))+opt('home','home')+opt('online','online')+opt('other','other');
    sel.value=v; paint(d);
    const li_=d.getElementById('dktimes'); if(li_)li_.innerHTML=pubList.length?pubList.map(b=>esc(b.n)).join(' &nbsp;|&nbsp; '):['t1','t2','t3'].map(T).join(' &nbsp;|&nbsp; ');
  };
  if(info&&form){
    info.innerHTML='<p style="margin:0;text-align:center;font-size:14px" data-k="fee"></p><p id="dktimes" style="margin:4px 0 0;text-align:center;font-size:14px;font-weight:700"></p>';
    info.after(form);
    d.addEventListener('click',e=>{const a=e.target.closest('[data-adm]');if(!a)return;e.stopPropagation();if(a.dataset.adm)$d('acl').value=a.dataset.adm;w.show('v-time');form.scrollIntoView()},true);
  }
  fillB();
  send('GET','dakhlaInfo/batches'+KEY()).then(j=>{pubList=JSON.parse(dec(j).j);fillB()}).catch(()=>{});
  let lang=LG; const tm=setInterval(()=>{if(!f.isConnected||f.contentDocument!==d)return clearInterval(tm);if(LG!==lang){lang=LG;fillB()}},500);
  sel.onchange=()=>{$d('dktw').hidden=sel.value!=='other';$d('dkt').required=sel.value==='other'};
  $d('dkadd').onclick=()=>{
    if(d.querySelectorAll('.dkk').length>=4)return;
    $d('dkkids').insertAdjacentHTML('beforeend','<div class="dkk" style="border-top:2px dashed #c9a24a;margin-top:10px">'+lab('kn')+'<input class="kn" required>'+lab('kd')+'<input class="kd" type="date" required>'+lab('g')+G('class="kx"')+'<button type="button" class="cta alt" data-k="del"></button></div>');
    const k=$d('dkkids').lastElementChild; k.querySelector('button').onclick=()=>k.remove(); paint(k);
  };
  const say=(id,k,extra)=>{$d(id).innerHTML='<span data-k="'+k+'"></span>'+(extra||'');paint($d(id))};
  af.onsubmit=async e=>{
    e.preventDefault();
    const m=$d('ac').value.replace(/\D/g,'').slice(-10);
    if(m.length!==10)return say('dkmsg','n10');
    const m2=$d('dkm2').value.replace(/\D/g,'').slice(-10);
    if($d('dkm2').value.trim()&&m2.length!==10)return say('dkmsg','n2');
    const kids=[...d.querySelectorAll('.dkk')].map(k=>({name:k.querySelector('.kn').value.trim().slice(0,60),dob:k.querySelector('.kd').value,g:k.querySelector('.kx').value}));
    const bid=sel.value, batch=(sel.options[sel.selectedIndex].text+(bid==='other'?': '+$d('dkt').value.trim():'')).slice(0,120);
    const code='AN-'+Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>ABC[x%32]).join('');
    const o={name:$d('an').value.trim().slice(0,60),guard:$d('afa').value.trim().slice(0,60),dob:$d('ad').value,mobile:m,course:$d('acl').value,addr:$d('aa').value.trim().slice(0,200),at:new Date().toISOString(),status:'new',gender:$d('dkg').value,mobile2:m2,email:$d('dkem').value.trim().toLowerCase().slice(0,80),kids:JSON.stringify(kids),bid,batch};
    btn.disabled=true; say('dkmsg','wait');
    try{
      await send('POST','dakhlaStatus'+KEY()+'&documentId='+code,enc({s:'new'}));
      await send('POST','dakhla'+KEY()+'&documentId='+code,enc(o));
      af.reset(); $d('dkkids').innerHTML=''; $d('dktw').hidden=true; $d('dkt').required=false;
      say('dkmsg','ok','<br><b style="font-size:22px" dir="ltr">'+code+'</b>');
    }catch(x){say('dkmsg','fail')}
    btn.disabled=false;
  };
  $d('dkb').onclick=async()=>{
    const c=$d('dkc').value.trim().toUpperCase();
    if(!/^AN-[A-Z0-9]{6}$/.test(c))return say('dks','full');
    try{const st=dec(await send('GET','dakhlaStatus/'+c+KEY())).s;say('dks',st==='ok'?'sok':st==='no'?'sno':'snew')}
    catch(x){say('dks',x.status===404?'nf':'fail')}
  };
}
document.addEventListener('load',e=>{if(e.target.id==='f-edu')hookForm(e.target)},true);

/* ---- 'हमारे बारे में' में WhatsApp की जगह दाख़िला फ़ॉर्म ---- */
const admBtn='<button type="button" class="btn" style="display:block;width:100%;text-align:center" onclick="openEdu(\'v-time\')">📝 <span data-adl></span></button>';
const oldAbout=window.aboutHTML;
window.aboutHTML=function(){return oldAbout.apply(this,arguments).replace(/<a class="btn wa"[^>]*>WhatsApp<\/a>/,()=>admBtn)};
const wb=document.querySelector('#abt a.btn.wa'); if(wb)wb.outerHTML=admBtn;

const ADL=()=>L('داخلہ فارم','दाख़िला फ़ॉर्म','Dakhila Form');
setInterval(()=>document.querySelectorAll('[data-adl]').forEach(e=>{if(e.textContent!==ADL())e.textContent=ADL()}),300);

/* ---- उस्ताद ---- */
let LIST=[], TAB='new';
const teacher=()=>typeof sess!=='undefined'&&sess&&sess.role==='teacher';
async function load(){
  const h=await fsHead(); let all=[],t='';
  do{const j=await send('GET','dakhla?pageSize=300'+(t?'&pageToken='+t:''),null,h);
    all=all.concat((j.documents||[]).map(d=>Object.assign(dec(d),{id:d.name.split('/').pop()})));t=j.nextPageToken}while(t);
  const old=all.filter(x=>x.status==='trash'&&Date.now()-Date.parse(x.del)>30*864e5);
  for(const x of old)await wipe(x.id,h);
  LIST=all.filter(x=>!old.includes(x)).sort((a,b)=>b.at.localeCompare(a.at)); pill();
}
let sent='',busy=false;
async function pub(){
  const j=JSON.stringify(DataSrc.get().batches.map(b=>({id:String(b.id),n:b.name+(b.time?' · '+b.time:'')})));
  if(j===sent||busy)return; busy=true;
  try{await patch('dakhlaInfo/batches',{j},await fsHead());sent=j}catch(e){console.warn('batch',e)}
  busy=false;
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
  p.textContent='🔔 '+L('نئی داخلہ درخواست','नई दाख़िला दरख़्वास्त','Nayi dakhila darkhwast')+' ('+n+')'; p.onclick=()=>open_('new');
  p.hidden=!(n&&teacher()&&curTab===HOME.teacher);
}
async function open_(tab){
  TAB=tab; const w=box('dkwin','position:fixed;inset:0;z-index:90;overflow:auto;background:#f4f6f4;color:#111;padding:12px');
  w.hidden=false; w.innerHTML='…';
  try{await load();draw()}catch(e){w.innerHTML='<p>'+L('فہرست نہیں کھلی: ','सूची नहीं खुली: ','List nahi khuli: ')+esc(e.message)+'</p><button onclick="this.parentNode.hidden=true">✕</button>'}
}
function draw(){
  const w=document.getElementById('dkwin'); if(!w||w.hidden)return;
  const B='style="padding:9px 12px;margin:3px;border:1px solid #0a5c36;border-radius:8px;background:#fff;color:#0a5c36;font-weight:700"';
  const btn=(a,t,id)=>'<button '+B+' data-a="'+a+'" data-id="'+(id||'')+'">'+t+'</button>';
  w.innerHTML=btn('close',L('← بند کریں','← बंद करें','← Band karein'))+'<h3>'+L('داخلہ درخواستیں','दाख़िला दरख़्वास्तें','Dakhila darkhwastein')+'</h3>'+Object.keys(TN).map(k=>btn('tab:'+k,(k===TAB?'● ':'')+TN[k]+' '+LIST.filter(x=>x.status===k).length)).join('')+
  (LIST.filter(x=>x.status===TAB).map(x=>'<div style="background:#fff;border-radius:12px;padding:10px;margin:10px 0;line-height:1.7"><b>'+esc(x.name)+'</b> · <span dir="ltr">'+x.id+'</span><br>'+L('والد','वालिद','Walid')+': '+esc(x.guard)+'<br>'+L('پیدائش','पैदाइश','Paidaish')+': '+esc(x.dob)+' · '+T(x.gender==='Female'?'f':'m')+' · '+esc(x.course)+kidsOf(x).map(k=>'<br>➕ <b>'+esc(k.name)+'</b> · '+esc(k.dob)+' · '+T(k.g==='Female'?'f':'m')).join('')+(x.mobile2?'<br>'+L('دوسرا نمبر','दूसरा नंबर','Doosra number')+': '+esc(x.mobile2):'')+(x.email?'<br>'+L('ای میل','ईमेल','Email')+': '+esc(x.email):'')+'<br>'+L('بیچ','बैच','Batch')+': '+esc(x.batch||'—')+'<br>'+L('پتہ','पता','Pata')+': '+esc(x.addr)+'<br>📱 '+esc(x.mobile)+' · '+esc(x.at.slice(0,10))+'<br>'+
    (TAB==='trash'?btn('back',L('↩ واپس لائیں','↩ वापस लाएँ','↩ Wapas layein'),x.id)+btn('wipe',L('ہمیشہ کے لیے ہٹائیں','हमेशा के लिए हटाएँ','Hamesha ke liye hatayein'),x.id):btn('call','📞 '+L('کال','कॉल','Call'),x.id)+btn('wa',L('واٹس ایپ','व्हाट्सऐप','WhatsApp'),x.id)+(TAB==='ok'?'':btn('ok','✅ '+L('منظور کریں','मंज़ूर करें','Manzoor karein'),x.id))+btn('s:wait',TN.wait,x.id)+btn('s:no',TN.no,x.id)+btn('s:trash','🗑 '+L('ہٹائیں','हटाएँ','Hatayein'),x.id))+'</div>').join('')||'<p>'+L('یہاں کچھ نہیں ہے۔','यहाँ कुछ नहीं है।','Yahan kuch nahi hai.')+'</p>');
  w.onclick=async e=>{
    const b=e.target.closest('button[data-a]'); if(!b)return;
    const a=b.dataset.a, x=LIST.find(y=>y.id===b.dataset.id);
    try{
      if(a==='close')w.hidden=true;
      else if(a.startsWith('tab:')){TAB=a.slice(4);draw()}
      else if(a==='call')location.href='tel:'+x.mobile.replace(/\D/g,'');
      else if(a==='wa')wa(x,L('السلام علیکم، آپ کی داخلہ درخواست کے بارے میں: ','अस्सलामु अलैकुम, आपकी दाख़िला दरख़्वास्त के बारे में: ','Assalamu alaikum, aapki dakhila darkhwast ke bare mein: ')+x.id);
      else if(a==='ok')approve(x);
      else if(a==='back')await setStatus(x,x.prev||'new');
      else if(a==='wipe'){if(confirm(L('ہمیشہ کے لیے ہٹا دیں؟','हमेशा के लिए हटा दें?','Hamesha ke liye hata dein?'))){await wipe(x.id,await fsHead());LIST=LIST.filter(y=>y!==x);draw()}}
      else await setStatus(x,a.slice(2));
    }catch(err){alert(L('کام نہیں ہوا: ','काम नहीं हुआ: ','Kaam nahi hua: ')+err.message)}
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
      if(f.dataset.ready!=='1'){if(++tries>40){clearInterval(WATCH);alert(L('فارم نہیں کھلا، دوبارہ منظور کریں دبائیں۔','फ़ॉर्म नहीं खुला, दोबारा मंज़ूर करें दबाएँ।','Form nahi khula, dobara Manzoor karein dabayein.'))}return}
      filled=true; w.eval("root('home');SIBP=0;nav('sf',0)");
      const v={sn:x.name,sg:x.guard,sd:x.dob,sp:x.mobile,sa:x.addr,su:x.course,sf:0,sx:x.gender,sq:x.mobile2,sem:x.email};
      for(const k in v){const el=w.document.getElementById(k);if(el)el.value=v[k]}
      const sb=w.document.getElementById('sb'); if(sb&&+x.bid)sb.value=x.bid;
      if(sb&&!+x.bid&&x.batch)alert(L('والدین نے چنا ہے: ','वालिदैन ने चुना है: ','Walidain ne chuna hai: ')+x.batch);
      for(const k of kidsOf(x)){
        w.eval('addKid()'); const el=[...w.document.querySelectorAll('.kid')].pop();
        for(const [c,val] of [['kn',k.name],['kd',k.dob],['kx',k.g],['ku',x.course]])el.querySelector('.'+c).value=val||'';
      }
      alert(L('فارم بھر دیا ہے۔ بیچ دیکھیں، فیس لکھیں (طے نہ ہو تو 0 رہنے دیں)، پھر محفوظ کریں۔','फ़ॉर्म भर दिया है। बैच जाँचें, फ़ीस लिखें (तय न हो तो 0 रहने दें), फिर सेव करें।','Form bhar diya hai. Batch jaanchein, fees likhein (tay na ho to 0 rehne dein), phir SAVE karein.')); return;
    }
    if(!w.document.getElementById('sn')){
      clearInterval(WATCH);
      const all=DataSrc.get().students.filter(s=>!before.has(s.id)&&String(s.ph).replace(/\D/g,'').slice(-10)===x.mobile.slice(-10)),s=all[0];
      if(!s)return;
      try{await setStatus(x,'ok')}catch(e){return alert(L('طالب علم بن گیا، مگر درخواست پر منظوری نہیں لگی: ','स्टूडेंट बन गया, पर दरख़्वास्त पर मंज़ूरी नहीं लगी: ','Student ban gaya, par darkhwast par manzoori nahi lagi: ')+e.message)}
      const ids=all.map(s=>s.name+' (ID '+s.id+')').join(', ');
      if(confirm(ids+L(' کا داخلہ ہو گیا۔ والدین کو پیغام بھیجیں؟',' का दाख़िला हो गया। वालिदैन को पैग़ाम भेजें?',' ka dakhila ho gaya. Walidain ko paigham bhejein?')))wa(x,L('السلام علیکم۔ داخلہ منظور ہو گیا ہے: ','अस्सलामु अलैकुम। दाख़िला मंज़ूर हो गया है: ','Assalamu alaikum. Dakhila manzoor ho gaya hai: ')+ids);
    }
  },700);
}

/* Settings में entry, और Home पर नई दरख़्वास्त की पट्टी */
const oldSet=window.teacherSet;
window.teacherSet=function(){
  oldSet.apply(this,arguments);
  const s=document.getElementById('setc'), b=document.createElement('button');
  b.className='sr'; b.innerHTML='<span>📝 '+L('داخلہ درخواستیں','दाख़िला दरख़्वास्तें','Dakhila darkhwastein')+'</span><span>›</span>';
  b.onclick=()=>{document.getElementById('set').hidden=true;open_('new')};
  s.insertBefore(b,s.querySelector('.sr'));
};
let last=0;
setInterval(()=>{
  if(teacher()&&Date.now()-last>3e5&&S.get('alnoor_rt','')){last=Date.now();load().catch(()=>{})}
  if(teacher()&&S.get('alnoor_rt',''))pub();
  pill();
},3000);
})();
