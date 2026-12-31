/* मेरा प्लान: सफ़े + आज (सादा डायरी) */
(function(){'use strict';
var KEY='alnoor_vision',box=null,view='',edit=null,msg='',timer=null,broken=false;
function li(){var l='';try{l=String(localStorage.getItem('alnoor_lang')).replace(/"/g,'')}catch(e){}var i=['ur','hi','ro','en'].indexOf(l);return i<0?0:i}
function T(){return arguments[li()]}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function day(){var x=new Date();return x.getFullYear()+'-'+(x.getMonth()+1)+'-'+x.getDate()}
function isNew(x){return x&&(x.lv==='pg'||x.lv==='it')}
function load(){try{var a=JSON.parse(localStorage.getItem(KEY)||'[]');if(!Array.isArray(a))throw 1;return a.filter(isNew)}catch(e){broken=true;return[]}}
function store(a){if(broken)return;try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){msg='bad'}}
function merge(far){var m={};load().concat((far||[]).filter(isNew)).forEach(function(x){if(x&&x.id&&(!m[x.id]||x.u>m[x.id].u))m[x.id]=x});var a=Object.keys(m).sort().map(function(k){return m[k]});store(a);return a}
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
function say(k){msg=k;if(box&&!edit)draw()}
function pages(){var base=[{id:'pg-income',lv:'pg',t:T('کمائی','कमाई','Kamai','Income')},{id:'pg-self',lv:'pg',t:T('میرا اپنا','मेरा अपना','Mera apna','Myself')}];
 var all=load().filter(function(x){return x.lv==='pg'});
 return base.filter(function(b){return !get(b.id)}).concat(all.filter(function(x){return !x.del}))}
function page(id){return pages().filter(function(p){return p.id===id})[0]}
function items(p){return load().filter(function(x){return x.lv==='it'&&!x.del&&(!p||x.p===p)})}
function done(x){return x.rep?(x.log||[]).indexOf(day())>=0:!!x.done}
function pct(p){if(+p.num>0)return Math.min(100,Math.round((+p.cur||0)*100/p.num));
 var k=items(p.id).filter(function(x){return !x.rep});return k.length?Math.round(k.filter(done).length*100/k.length):0}
function bar(n){return '<div class="bar"><i style="width:'+n+'%"></i></div>'}
function btn(a,id,label,cls){return '<button data-a="'+a+'" data-id="'+(id||'')+'" class="'+(cls||'')+'">'+label+'</button>'}
function row(x,tag){var p=tag&&page(x.p);return '<div class="ln'+(done(x)?' dn':'')+'">'+btn('tick',x.id,done(x)?'☑':'☐')+'<span data-a="edit" data-id="'+x.id+'" dir="auto">'+esc(x.t)+(p?'<small>'+esc(p.t)+'</small>':'')+'</span></div>'}
var WHEN=['m','w','d'];
function when(k){return k==='m'?T('اس مہینے','इस महीने','Is mahine','This month'):k==='w'?T('اس ہفتے','इस हफ़्ते','Is hafte','This week'):T('آج','आज','Aaj','Today')}
function front(){var d=items().filter(function(x){return x.w==='d'&&(x.rep||!x.done||x.done===day())&&page(x.p)});
 d.sort(function(a,b){return done(a)-done(b)});
 var h='<h3>'+when('d')+'</h3>'+d.slice(0,3).map(function(x){return row(x,1)}).join('');
 if(d.length>3)h+='<small>+'+(d.length-3)+'</small>';
 h+='<h3>'+T('میرے صفحے','मेरे सफ़े','Mere safhe','My pages')+'</h3>';
 if(window.Daur)h+='<div class="pg" data-a="daur">'+Daur.label()+'</div>';
 h+=pages().map(function(p){return '<div class="pg" data-a="open" data-id="'+p.id+'"><span dir="auto">'+esc(p.t)+'</span><small>'+pct(p)+'%</small>'+bar(pct(p))+'</div>'}).join('');
 return h+btn('newpg','',T('+ نیا صفحہ','+ नया सफ़ा','+ Naya safha','+ New page'))+'<p>'+btn('bk','',T('بیک اپ لیں','बैकअप लें','Backup lein','Take backup'))+'<label class="file">'+T('بیک اپ واپس لائیں','बैकअप वापस लाएँ','Backup wapas layein','Restore backup')+'<input type="file" id="vf" accept=".json" hidden></label></p>'}
function inside(p){var h='<p dir="auto">'+esc(p.goal)+'</p>'+bar(pct(p));
 if(+p.num>0){var left=Math.max(0,p.num-(+p.cur||0));h+='<p>'+(+p.cur||0)+' / '+(+p.num);
  if(p.by){var n=new Date(),q=p.by.split('-'),m=Math.max(1,(q[0]-n.getFullYear())*12+(q[1]-1-n.getMonth()));h+='<br>'+T('ہر مہینے بڑھانا','हर महीने बढ़ाना','Har mahine badhana','Add each month')+': '+Math.ceil(left/m)}h+='</p>'}
 h+=btn('editpg',p.id,T('ٹارگٹ لکھیں','टारगेट लिखें','Target likhein','Set target'));
 WHEN.forEach(function(k){var l=items(p.id).filter(function(x){return x.w===k});
  h+='<details data-k="'+k+'"'+(k==='m'?' open':'')+'><summary>'+when(k)+' ('+l.filter(done).length+'/'+l.length+')</summary>'+l.map(function(x){return row(x)}).join('')+btn('new',k,'+')+'</details>'});
 return h}
function inp(id,label,v,type){return '<label>'+label+(type?'<input type="'+type+'" id="'+id+'" value="'+esc(v)+'">':'<textarea id="'+id+'" rows="2" dir="auto">'+esc(v)+'</textarea>')+'</label>'}
function form(){var x=edit,h=inp('vt',x.lv==='pg'?T('صفحے کا نام','सफ़े का नाम','Safhe ka naam','Page name'):T('کام','काम','Kaam','Task'),x.t);
 if(x.lv==='pg')h+=inp('vg',T('مقصد / دو سال کا ٹارگٹ','मक़सद / 2 साल का टारगेट','Maqsad / 2 saal ka target','Goal / 2-year target'),x.goal)+
  inp('vn',T('گنتی والا ٹارگٹ (اختیاری)','गिनती वाला टारगेट (इख़्तियारी)','Ginti wala target','Number target (optional)'),x.num,'number')+
  inp('vc',T('ابھی کتنا','अभी कितना','Abhi kitna','Current'),x.cur,'number')+inp('vb',T('کب تک','कब तक','Kab tak','By when'),x.by,'month');
 else h+='<label><input type="checkbox" id="vr"'+(x.rep?' checked':'')+'> '+T('روز دہرائیں','रोज़ दोहराएँ','Roz dohrayein','Repeat daily')+'</label>';
 return h+btn('save','',T('محفوظ کریں','सेव करें','Save karein','Save'),'main')+btn('cancel','',T('واپس','वापस','Wapas','Back'))+(x.u?btn('del',x.id,T('مٹائیں','मिटाएँ','Mitayein','Delete')):'')}
function draw(){var p=view&&page(view),y=box.scrollTop,open={};
 box.querySelectorAll('details').forEach(function(d){open[d.dataset.k]=d.open});
 var st=msg==='ok'?T('☁️ محفوظ','☁️ सेव','☁️ Saved','☁️ Saved'):msg?T('کلاؤڈ سنک باقی','Cloud सिंक बाक़ी','Cloud sync baaki','Not synced'):'';
 box.innerHTML='<header>'+btn(p?'home':'close','',p?'←':'✕')+'<h2 dir="auto">'+esc(p?p.t:T('میرا پلان','मेरा प्लान','Mera plan','My plan'))+'</h2><small>'+st+'</small></header>'+(edit?form():p?inside(p):front());
 box.querySelectorAll('details').forEach(function(d){if(d.dataset.k in open)d.open=open[d.dataset.k]});box.scrollTop=y}
function val(i){var e=box.querySelector('#'+i);return e?e.value.trim():''}
function click(e){var b=e.target.closest('[data-a]');if(!b)return;var a=b.dataset.a,id=b.dataset.id,x=id&&get(id);
 if(a==='close')return close();
 if(a==='daur')return Daur.open();
 if(a==='home')view='';
 if(a==='open')view=id;
 if(a==='newpg')edit={id:'pg'+Date.now(),lv:'pg',t:''};
 if(a==='editpg')edit=Object.assign({},page(id));
 if(a==='new')edit={id:'it'+Date.now(),lv:'it',p:view,w:id,t:''};
 if(a==='edit')edit=x;
 if(a==='cancel')edit=null;
 if(a==='tick'){if(x.rep){x.log=x.log||[];var i=x.log.indexOf(day());if(i<0)x.log.push(day());else x.log.splice(i,1)}else x.done=x.done?'':day();put(x)}
 if(a==='save'){if(!val('vt'))return;edit.t=val('vt');
  if(edit.lv==='pg'){edit.goal=val('vg');edit.num=val('vn');edit.cur=val('vc');edit.by=val('vb')}else edit.rep=box.querySelector('#vr').checked;
  put(edit);edit=null}
 if(a==='del'){if(!edit.sure){edit.sure=1;b.textContent=T('پکا؟ دوبارہ دبائیں','पक्का? दोबारा दबाएँ','Pakka? Dobara dabayein','Sure? Tap again');return}delete edit.sure;x=edit;x.del=1;put(x);if(x.lv==='pg')view='';edit=null}
 if(a==='bk'){var f=document.createElement('a');f.href=URL.createObjectURL(new Blob([JSON.stringify(load())],{type:'application/json'}));f.download='mera-plan-'+day()+'.json';f.click();return}
 draw()}
function restore(e){if(e.target.id!=='vf')return;var r=new FileReader();r.onload=function(){try{var a=JSON.parse(r.result);if(Array.isArray(a)){store(merge(a));sync();draw()}}catch(x){say('bad')}};r.readAsText(e.target.files[0])}
function close(){if(box){box.remove();box=null;edit=null}}
function open(){if(box)return;
 if(!document.getElementById('vcss')){var s=document.createElement('style');s.id='vcss';s.textContent='#vis{position:fixed;inset:0;z-index:999;overflow:auto;background:#fdfbf4;color:#222;padding:12px 16px 60px;font-size:18px;line-height:1.8}#vis header{display:flex;gap:8px;align-items:center}#vis h2{flex:1;font-size:20px}#vis h3{font-size:17px;margin:18px 0 4px}#vis button,#vis .file{font:inherit;color:#222;background:none;border:1px solid #ccc;border-radius:8px;padding:4px 12px;margin:4px}#vis .main{background:#0b6b3a;color:#fff}#vis .ln,#vis .pg{display:flex;flex-wrap:wrap;align-items:center;gap:8px;border-bottom:1px solid #ddd;padding:8px 0}#vis .ln button{border:0;color:#0b6b3a;font-size:24px}#vis .ln span,#vis .pg span{flex:1}#vis .dn span{text-decoration:line-through;color:#888}#vis .ln small{display:block;color:#777}#vis .bar{width:100%;height:4px;background:#e5e2d8}#vis .bar i{display:block;height:4px;background:#0b6b3a}#vis textarea,#vis input:not([type=checkbox]){display:block;width:100%;box-sizing:border-box;font:inherit;margin-bottom:10px}#vis summary{margin-top:14px}';document.head.appendChild(s)}
 box=document.createElement('div');box.id='vis';box.onclick=click;box.onchange=restore;view='';document.body.appendChild(box);draw();sync()}
if(window.Tasks){var old=Tasks.back;Tasks.back=function(){if(!box)return old();if(edit){edit=null;draw()}else if(view){view='';draw()}else close();return true}}
window.Vision={open:open};
})();
