/* मेरी ज़िंदगी का प्लान: 5 साल → 4 साल → 1 साल → महीना → आज */
(function(){'use strict';
var KEY='alnoor_vision',box=null,tab='d',edit=null,msg='',dirty=false,timer=null,broken=false;
var W={
 title:['میری زندگی کا پلان','मेरी ज़िंदगी का प्लान'],d:['آج','आज'],m:['اس مہینے','इस महीने'],y:['سالانہ','साल'],yn:['سال','साल'],yrs:['کتنے سال کا مقصد؟ (کوئی بھی عدد)','कितने साल का मक़सद? (कोई भी गिनती)'],mon:['کون سا مہینہ؟','कौन सा महीना?'],step:['➕ چھوٹا قدم','➕ छोटा क़दम'],p:['ترقی','तरक़्क़ी'],
 hy:['جتنے سال چاہیں: 10، 5، 3، 2، 1','जितने साल चाहें: 10, 5, 3, 2, 1'],hm:['کسی بھی مہینے کا حصہ','किसी भी महीने का हिस्सा'],hd:['آج کا چھوٹا کام۔ 3 سے 5 کافی ہیں۔','आज का छोटा काम। 3 से 5 काफ़ी हैं।'],
 why:['میرا اصل مقصد (کیوں؟)','मेरा असल मक़सद (क्यों?)'],add:['+ نیا','+ नया'],name:['کیا کرنا ہے؟','क्या करना है?'],par:['کس بڑے مقصد کا حصہ؟','किस बड़े मक़सद का हिस्सा?'],none:['کوئی نہیں','कोई नहीं'],type:['قسم','क़िस्म'],have:['حاصل کرنا','हासिल करना'],do:['کرنا','करना'],be:['بننا','बनना'],
 rep:['روز دہرائیں','रोज़ दोहराएँ'],save:['محفوظ کریں','सेव करें'],cancel:['واپس','वापस'],del:['مٹائیں','मिटाएँ'],ask:['پکا مٹانا ہے؟','पक्का मिटाना है?'],empty:['ابھی کچھ نہیں۔ "+ نیا" دبائیں۔','अभी कुछ नहीं। "+ नया" दबाएँ।'],
 week:['پچھلے 7 دن میں مکمل کام','पिछले 7 दिन में पूरे काम'],how:['شروع سب سے بڑے خواب سے کریں، پھر نیچے اترتے جائیں۔','शुरू सबसे बड़े ख़्वाब से करें, फिर नीचे उतरते जाएँ।'],
 bk:['بیک اپ لیں','बैकअप लें'],rs:['بیک اپ واپس لائیں','बैकअप वापस लाएँ'],ok:['☁️ کلاؤڈ میں محفوظ','☁️ Cloud में सेव'],no:['⚠️ کلاؤڈ سنک باقی','⚠️ Cloud सिंक बाक़ी'],off:['📱 صرف اس فون میں','📱 सिर्फ़ इस फ़ोन में'],bad:['محفوظ نہیں ہوا','सेव नहीं हुआ']};
var Q=[['کیوں چاہیے؟','क्यों चाहिए?'],['کیسے ہوگا؟','कैसे होगा?'],['کہاں اور کس کے ساتھ؟','कहाँ और किसके साथ?'],['کیا رکاوٹ آ سکتی ہے؟','क्या रुकावट आ सकती है?'],['کیسے پتہ چلے گا کہ پورا ہوا؟','कैसे पता चलेगा कि पूरा हुआ?']];
var R=[['کیا اچھا ہوا؟','क्या अच्छा हुआ?'],['کیا رہ گیا؟','क्या रह गया?'],['کیوں رہ گیا؟','क्यों रह गया?'],['اگلے ہفتے کیا بدلوں؟','अगले हफ़्ते क्या बदलूँ?']];
W.q=['گہرائی سے سوچیں (اختیاری)','गहराई से सोचें (इख़्तियारी)'];W.rev=['ہفتہ وار محاسبہ','हफ़्तावार मुहासबा'];W.old=['پچھلے محاسبے','पिछले मुहासबे'];W.saved=['✔ محفوظ ہو گیا','✔ सेव हो गया'];
var X={title:['Meri zindagi ka plan','My life plan'],d:['Aaj','Today'],m:['Is mahine','This month'],y:['Saal','Years'],yn:['saal','year(s)'],p:['Taraqqi','Progress'],
yrs:['Kitne saal ka maqsad? (koi bhi ginti)','Goal for how many years? (any number)'],mon:['Kaun sa mahina?','Which month?'],step:['➕ Chhota qadam','➕ Smaller step'],
hy:['Jitne saal chahein: 10, 5, 3, 2, 1','Any number of years: 10, 5, 3, 2, 1'],hm:['Kisi bhi mahine ka hissa','The part for any month'],hd:['Aaj ka chhota kaam. 3 se 5 kaafi hain.','Small tasks for today. 3 to 5 are enough.'],
why:['Mera asal maqsad (kyun?)','My main purpose (why?)'],add:['+ Naya','+ New'],name:['Kya karna hai?','What will you do?'],par:['Kis bade maqsad ka hissa?','Part of which bigger goal?'],none:['Koi nahi','None'],type:['Qism','Type'],have:['Haasil karna','Have'],do:['Karna','Do'],be:['Banna','Be'],
rep:['Roz dohrayein','Repeat daily'],save:['Save karein','Save'],cancel:['Wapas','Back'],del:['Mitayein','Delete'],ask:['Pakka mitana hai?','Delete for sure?'],empty:['Abhi kuch nahi. "+ Naya" dabayein.','Nothing yet. Tap "+ New".'],
week:['Pichhle 7 din mein poore kaam','Tasks done in the last 7 days'],how:['Shuru sabse bade khwab se karein, phir neeche utarte jayein.','Start with your biggest dream, then work downwards.'],
bk:['Backup lein','Take backup'],rs:['Backup wapas layein','Restore backup'],ok:['☁️ Cloud mein save','☁️ Saved to cloud'],no:['⚠️ Cloud sync baaki','⚠️ Cloud sync pending'],off:['📱 Sirf is phone mein','📱 Only on this phone'],bad:['Save nahi hua','Not saved'],
q:['Gehrai se sochein (ikhtiyari)','Think deeper (optional)'],rev:['Haftawar muhasaba','Weekly review'],old:['Pichhle muhasabe','Past reviews'],saved:['✔ Save ho gaya','✔ Saved']};
var XQ=[['Kyun chahiye?','Why do you want it?'],['Kaise hoga?','How will it happen?'],['Kahan aur kiske saath?','Where and with whom?'],['Kya rukawat aa sakti hai?','What could get in the way?'],['Kaise pata chalega ki poora hua?','How will you know it is done?']];
var XR=[['Kya achha hua?','What went well?'],['Kya reh gaya?','What was left?'],['Kyun reh gaya?','Why was it left?'],['Agle hafte kya badloon?','What will I change next week?']];
for(var k in X)W[k]=W[k].concat(X[k]);
XQ.forEach(function(v,i){Q[i]=Q[i].concat(v)});XR.forEach(function(v,i){R[i]=R[i].concat(v)});
function li(){var l='';try{l=String(localStorage.getItem('alnoor_lang')).replace(/"/g,'')}catch(e){}var i=['ur','hi','ro','en'].indexOf(l);return i<0?1:i}
function week(){return 'r-'+day((new Date().getDay()+6)%7)}
function boxes(list,v){return list.map(function(q,i){return '<label>'+q[li()]+'<textarea class="vq" dir="auto" rows="2">'+esc((v||[])[i])+'</textarea></label>'}).join('')}
function answers(){return Array.prototype.map.call(box.querySelectorAll('.vq'),function(e){return e.value.trim()})}
function ur(){return li()===0}
function t(k){return W[k]?W[k][li()]:''}
function esc(s){return String(s||'').replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function day(n){var x=new Date();x.setDate(x.getDate()-(n||0));return x.getFullYear()+'-'+(x.getMonth()+1)+'-'+x.getDate()}
function load(){try{var a=JSON.parse(localStorage.getItem(KEY)||'[]');if(!Array.isArray(a))throw 1;return a}catch(e){broken=true;return[]}}
function store(a){if(broken)return;try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){msg='bad'}}
function merge(far){var m={};load().concat(far||[]).forEach(function(x){if(x&&x.id&&(!m[x.id]||x.u>m[x.id].u))m[x.id]=x});var a=Object.keys(m).sort().map(function(k){return m[k]});store(a);return a}
function put(x){x.u=Date.now();var a=load().filter(function(y){return y.id!==x.id});a.push(x);store(a);clearTimeout(timer);timer=setTimeout(sync,1200)}
function live(l){return load().filter(function(x){return !x.del&&(!l||x.lv===l)})}
function get(id){return load().filter(function(x){return x.id===id})[0]}
async function sync(){
 try{if(!sess||sess.role!=='teacher'||!S.get('alnoor_rt',''))return say('off');
  if(!navigator.onLine)return say('no');
  var h=await fsHead(),r=await fetch(FS+'private/vision',{headers:h,cache:'no-store'});
  if(!r.ok&&r.status!==404)throw 1;
  var far=r.ok?JSON.parse((await r.json()).fields.j.stringValue):[],now=merge(far);
  if(!broken&&JSON.stringify(now)!==JSON.stringify(far))await fsPut(h,'private/vision','',now);
  say('ok')}catch(e){say('no')}}
function say(k){msg=k;if(!box||edit)return;var f=document.activeElement;if(tab==='p'&&box.querySelector('.vq')&&(f&&f.className==='vq'||dirty)){var m=box.querySelector('header small');if(m)m.textContent=t(k);return}draw()}
function isDone(x){return x.rep?(x.log||[]).indexOf(day())>=0:!!x.done}
function name(y){return y.lv==='y'?y.yr+' '+t('yn'):y.lv==='m'&&y.mon?y.mon:t(y.lv)}
function ym(){var x=new Date();return x.getFullYear()+'-'+('0'+(x.getMonth()+1)).slice(-2)}
function prog(x){var k=live().filter(function(y){return y.p===x.id&&!y.rep});if(!k.length)return'';var n=k.filter(function(y){return y.done}).length;return '<progress max="'+k.length+'" value="'+n+'"></progress> '+n+'/'+k.length}
function row(x){var p=x.p&&get(x.p);return '<div class="it'+(isDone(x)?' dn':'')+'"><button data-a="tick" data-id="'+x.id+'">'+(isDone(x)?'✅':'⬜')+'</button><div data-a="edit" data-id="'+x.id+'"><b dir="auto">'+esc(x.t)+'</b>'+(x.type?' <small>'+t(x.type)+'</small>':'')+(p&&!p.del?'<small dir="auto">↳ '+name(p)+': '+esc(p.t)+'</small>':'')+'<small>'+prog(x)+'</small></div>'+(x.lv!=='d'?'<button data-a="step" data-id="'+x.id+'">'+t('step')+'</button>':'')+'</div>'}
function form(){var x=edit,up={y:['y'],m:['y'],d:['m','y']}[x.lv]||[];
 var ps=live().filter(function(y){return up.indexOf(y.lv)>=0&&y.id!==x.id&&(x.lv!=='y'||y.yr>x.yr)});
 return '<label>'+t('name')+'<textarea id="vt" dir="auto" rows="2">'+esc(x.t)+'</textarea></label>'+
 (x.lv==='y'?'<label>'+t('yrs')+'<input type="number" id="vn" min="1" value="'+x.yr+'"></label>':'')+
 (x.lv==='m'?'<label>'+t('mon')+'<input type="month" id="vm" value="'+esc(x.mon)+'"></label>':'')+
 (up.length?'<label>'+t('par')+'<select id="vp"><option value="">'+t('none')+'</option>'+ps.map(function(y){return '<option value="'+y.id+'"'+(y.id===x.p?' selected':'')+'>'+name(y)+': '+esc(y.t)+'</option>'}).join('')+'</select></label>':'')+
 (x.lv==='d'?'<label><input type="checkbox" id="vr"'+(x.rep?' checked':'')+'> '+t('rep')+'</label>':'<label>'+t('type')+'<select id="vy">'+['do','have','be'].map(function(k){return '<option value="'+k+'"'+(k===x.type?' selected':'')+'>'+t(k)+'</option>'}).join('')+'</select></label>')+
 (x.lv==='y'||x.lv==='m'?'<details'+((x.q||[]).join('')?' open':'')+'><summary>'+t('q')+'</summary>'+boxes(Q,x.q)+'</details>':'')+
 '<button class="main" data-a="save">'+t('save')+'</button><button data-a="cancel">'+t('cancel')+'</button>'+(x.u?'<button data-a="del">'+t('del')+'</button>':'')}
function draw(){
 var h='<header><button data-a="close">✕</button><h2>'+t('title')+'</h2><small>'+t(msg)+'</small></header>';
 if(edit)h+=form();else{
  h+='<nav>'+['d','m','y','p'].map(function(k){return '<button data-a="tab" data-id="'+k+'"'+(k===tab?' class="on"':'')+'>'+t(k)+'</button>'}).join('')+'</nav>';
  var why=get('why');
  h+='<div class="why" data-a="why">🌟 '+t('why')+'<b dir="auto">'+esc(why&&why.t)+'</b></div>';
  h+='<button class="main" data-a="hz">'+Daur.label()+'</button>';
  if(tab==='p'){h+='<p>'+t('how')+'</p><h3>'+t('week')+'</h3>';
   for(var i=0;i<7;i++){var d=day(i),n=live('d').filter(function(x){return x.rep?(x.log||[]).indexOf(d)>=0:x.done===d}).length;h+='<p>'+d+' : '+('🟩'.repeat(Math.min(n,10))||'—')+' '+n+'</p>'}
   var rv=get(week());h+='<h3>'+t('rev')+'</h3>'+boxes(R,rv&&rv.q)+'<button class="main" data-a="rev">'+t('save')+'</button>';
   var past=live('rev').filter(function(x){return x.id!==week()}).sort(function(a,b){return b.u-a.u});
   if(past.length)h+='<details><summary>'+t('old')+'</summary>'+past.map(function(x){return '<p><b>'+x.id.slice(2)+'</b>'+R.map(function(q,i){return '<small dir="auto">'+q[li()]+' '+esc(x.q[i])+'</small>'}).join('')+'</p>'}).join('')+'</details>';
   h+='<button data-a="bk">'+t('bk')+'</button><label class="file">'+t('rs')+'<input type="file" id="vf" accept=".json"></label>';
  }else{var l=live(tab).filter(function(x){return tab!=='d'||x.rep||!x.done||x.done===day()});
   if(tab==='y')l.sort(function(a,b){return b.yr-a.yr});if(tab==='m')l.sort(function(a,b){return String(a.mon).localeCompare(String(b.mon))});
   h+='<p>'+t('h'+tab)+'</p><button class="main" data-a="new">'+t('add')+'</button>'+(l.map(row).join('')||'<p>'+t('empty')+'</p>')}
 }
 box.dir=ur()?'rtl':'ltr';box.innerHTML=h}
function click(e){var b=e.target.closest('[data-a]');if(!b)return;var a=b.dataset.a,id=b.dataset.id,x=id&&get(id);
 if(a==='close')return close();
 if(a==='hz')return Daur.open();
 if(a==='tab'){tab=id;dirty=false}
 if(a==='rev'){dirty=false;put({id:week(),lv:'rev',q:answers()});msg='saved'}
 if(a==='new')edit={id:'v'+Date.now(),lv:tab,t:'',type:'do',yr:5,mon:ym()};
 if(a==='step')edit={id:'v'+Date.now(),lv:x.lv==='m'?'d':x.yr>1?'y':'m',p:x.id,t:'',type:x.type||'do',yr:x.yr-1,mon:ym()};
 if(a==='edit')edit=x;
 if(a==='why')edit=get('why')||{id:'why',lv:'why',t:''};
 if(a==='cancel')edit=null;
 if(a==='tick'){if(x.rep){x.log=x.log||[];var i=x.log.indexOf(day());if(i<0)x.log.push(day());else x.log.splice(i,1)}else x.done=x.done?'':day();put(x)}
 if(a==='save'){var v=box.querySelector('#vt').value.trim();if(!v)return;edit.t=v;
  var p=box.querySelector('#vp'),r=box.querySelector('#vr'),y=box.querySelector('#vy');
  if(p)edit.p=p.value;if(r)edit.rep=r.checked;if(y&&edit.lv!=='why')edit.type=y.value;else delete edit.type;
  if(box.querySelector('.vq'))edit.q=answers();
  var n=box.querySelector('#vn'),mm=box.querySelector('#vm');if(n)edit.yr=Math.max(1,parseInt(n.value,10)||1);if(mm)edit.mon=mm.value;
  tab=edit.lv==='why'?tab:edit.lv;put(edit);edit=null}
 if(a==='del'){if(!confirm(t('ask')))return;edit.del=1;put(edit);edit=null}
 if(a==='bk'){var f=document.createElement('a');f.href=URL.createObjectURL(new Blob([JSON.stringify(load())],{type:'application/json'}));f.download='mera-plan-'+day()+'.json';f.click();return}
 draw()}
function restore(e){if(e.target.id!=='vf')return;var r=new FileReader();r.onload=function(){try{var a=JSON.parse(r.result);if(Array.isArray(a)){merge(a);sync();draw()}}catch(x){say('bad')}};r.readAsText(e.target.files[0])}
function close(){if(box){box.remove();box=null;edit=null}}
function open(){if(box)return;
 if(!document.getElementById('vcss')){var s=document.createElement('style');s.id='vcss';s.textContent='#vis{position:fixed;inset:0;z-index:999;overflow:auto;background:#f6f8f5;color:#17301f;padding:12px 12px 60px}#vis header{display:flex;gap:8px;align-items:center}#vis h2{flex:1;font-size:18px}#vis button,#vis .file{font:inherit;padding:8px 12px;border:1px solid #bcd;border-radius:10px;background:#fff;color:#17301f;margin:3px}#vis .main,#vis .on{background:#0b6b3a;color:#fff}#vis nav{display:flex;flex-wrap:wrap}#vis .why{background:#0b6b3a;color:#fff;border-radius:14px;padding:12px;margin:8px 0}#vis .why b,#vis small{display:block}#vis .it{display:flex;gap:8px;background:#fff;border-radius:12px;padding:8px;margin:8px 0}#vis .it>div{flex:1}#vis .dn b{text-decoration:line-through;opacity:.6}#vis label{display:block;margin:10px 0}#vis input[type=number],#vis input[type=month],#vis textarea,#vis select{display:block;width:100%;font:inherit;padding:8px}';document.head.appendChild(s)}
 box=document.createElement('div');box.id='vis';box.onclick=click;box.onchange=restore;box.oninput=function(e){if(tab==='p'&&e.target.className==='vq')dirty=true};dirty=false;document.body.appendChild(box);tab='d';draw();sync()}
if(window.Tasks){var old=Tasks.back;Tasks.back=function(){if(!box)return old();if(edit){edit=null;draw()}else close();return true}}
window.Vision={open:open};
})();
