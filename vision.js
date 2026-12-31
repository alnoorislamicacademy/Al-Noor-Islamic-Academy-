/* मेरा प्लान: नोटपैड */
(function(){'use strict';
var KEY='alnoor_vision',box=null,view='',msg='',timer=null,broken=false;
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
function typing(){var f=document.activeElement;return f&&box.contains(f)&&/INPUT|TEXTAREA|SELECT/.test(f.tagName)}
function say(k){msg=k;if(!box)return;if(!typing())return draw();var s=box.querySelector('#vst');if(s)s.textContent=status()}
function status(){return msg==='ok'?'☁️✓':msg?'☁️✗':''}
function pages(){var base=[{id:'pg-income',lv:'pg',t:T('کمائی','कमाई','Kamai','Income')},{id:'pg-self',lv:'pg',t:T('میرا اپنا','मेरा अपना','Mera apna','Myself')}];
 return base.filter(function(b){return !get(b.id)}).concat(load().filter(function(x){return x.lv==='pg'&&!x.del}))}
function page(id){return pages().filter(function(p){return p.id===id})[0]}
function lines(p){return load().filter(function(x){return x.lv==='it'&&x.p===p&&!x.del&&String(x.t||'').trim()}).sort(function(a,b){return a.id<b.id?-1:1})}
function done(x){return x.rep?(x.log||[]).indexOf(day())>=0:!!x.done}
function count(p){var l=lines(p);return l.filter(done).length+'/'+l.length}
var UNITS=['d','m','y'];
function unit(u){return u==='d'?T('دن','दिन','din','days'):u==='m'?T('مہینے','महीने','mahine','months'):T('سال','साल','saal','years')}
function btn(a,id,label){return '<button data-a="'+a+'" data-id="'+(id||'')+'">'+label+'</button>'}
function area(f,id,v,ph){return '<textarea data-f="'+f+'" data-id="'+id+'" rows="1" dir="'+(!v&&li()===0?'rtl':'auto')+'" placeholder="'+(ph||'')+'">'+esc(v)+'</textarea>'}
function index(){var h='<h2>'+T('فہرست','फ़हरिस्त','Fehrist','Index')+'</h2>';
 if(window.Daur)h+='<div class="ln" data-a="daur"><b>۞</b><span>'+Daur.label()+'</span></div>';
 h+=pages().map(function(p,i){var all=lines(p.id),l=all.filter(function(x){return x.t&&(x.rep||!x.done||x.done===day())});
  return '<div class="ln sec" data-a="open" data-id="'+p.id+'"><b>'+(i+1)+'</b><span dir="auto"><u>'+esc(p.t)+'</u>'+(p.dur?' · '+esc(p.dur)+' '+unit(p.unit||'y'):'')+'</span><small>'+count(p.id)+' ›</small></div>'+
  l.map(function(x){return '<div class="ln sub'+(done(x)?' dn':'')+'"><b data-a="tick" data-id="'+x.id+'">'+(done(x)?'✓':'')+'</b><span data-a="open" data-id="'+p.id+'" dir="auto">'+esc(x.t)+'</span></div>'}).join('')}).join('');
 return h+btn('newpg','',T('+ نیا صفحہ','+ नया सफ़ा','+ Naya safha','+ New page'))}
function dur(p){return '<div class="dur">'+T('مدت','मुद्दत','Muddat','Duration')+' <input type="number" min="1" data-f="dur" data-id="'+p.id+'" value="'+esc(p.dur)+'"> <select data-f="unit" data-id="'+p.id+'">'+UNITS.map(function(u){return '<option value="'+u+'"'+((p.unit||'y')===u?' selected':'')+'>'+unit(u)+'</option>'}).join('')+'</select></div>'}
function sheet(p){var h='<input class="title" data-f="t" data-id="'+p.id+'" dir="auto" value="'+esc(p.t)+'">';
 if(p.goal)h+=area('goal',p.id,p.goal);
 h+=lines(p.id).map(function(x,i){return '<div class="ln'+(done(x)?' dn':'')+'"><b data-a="tick" data-id="'+x.id+'">'+(done(x)?'✓':i+1)+'</b>'+area('t',x.id,x.t)+'</div>'}).join('');
 return h+'<div class="ln"><b>+</b>'+area('new',p.id,'',T('یہاں لکھیں','यहाँ लिखें','Yahan likhein','Write here'))+'</div>'+(p.id.indexOf('pg-')?btn('tear',p.id,T('صفحہ پھاڑیں','सफ़ा फाड़ें','Safha phadein','Tear page')):'')}
function grow(e){if(e.tagName==='TEXTAREA'){e.style.height='auto';if(e.scrollHeight)e.style.height=e.scrollHeight+'px'}}
function draw(){var p=view&&page(view);if(!p)view='';var y=box.scrollTop,all=pages(),n=p?all.map(function(q){return q.id}).indexOf(view)+1:0;
 box.innerHTML='<header>'+btn(p?'home':'close','',p?'☰':'✕')+'<span>'+new Date().toLocaleDateString('en-GB')+' <i id="vst">'+status()+'</i></span></header>'+(p?dur(p):'')+'<main>'+(p?sheet(p):index())+'</main><footer dir="ltr">'+btn('prev','','‹')+'<span>'+n+' / '+all.length+'</span>'+btn('next','','›')+'</footer>';
 box.querySelectorAll('textarea').forEach(grow);box.scrollTop=y}
function turn(d){var ids=[''].concat(pages().map(function(p){return p.id}));view=ids[(ids.indexOf(view)+d+ids.length)%ids.length];box.scrollTop=0;draw()}
function focus(id){var e=box.querySelector('textarea[data-id="'+id+'"]');if(e){e.focus();e.setSelectionRange(e.value.length,e.value.length)}}
function input(e){var el=e.target,f=el.dataset.f,id=el.dataset.id;if(!f)return;grow(el);
 if(f==='new'){if(!el.value.trim())return;var n={id:'it'+Date.now(),lv:'it',p:id,t:el.value};put(n);el.dataset.f='t';el.dataset.id=n.id;var r=el.parentNode,c=r.cloneNode(true),w=c.querySelector('textarea');w.value='';w.dataset.f='new';w.dataset.id=id;w.style.height='';r.firstChild.dataset.a='tick';r.firstChild.dataset.id=n.id;r.firstChild.textContent=lines(id).length;r.parentNode.insertBefore(c,r.nextSibling);return}
 var x=get(id)||page(id);if(!x)return;x[f]=el.value;put(x)}
function key(e){var el=e.target;if(e.key==='Enter'&&!e.shiftKey&&el.tagName==='TEXTAREA'&&el.dataset.f!=='goal'){e.preventDefault();var w=box.querySelector('textarea[data-f="new"]');if(w)w.focus()}}
function blur(e){var el=e.target,x=el.dataset.f==='t'&&get(el.dataset.id);if(x&&x.lv==='it'&&!el.value.trim()){x.del=1;put(x);setTimeout(function(){if(box&&!typing())draw()},100)}}
function click(e){var b=e.target.closest('[data-a]');if(!b)return;var a=b.dataset.a,id=b.dataset.id;
 if(a==='close')return close();
 if(a==='daur')return Daur.open();
 if(a==='prev')return turn(-1);
 if(a==='next')return turn(1);
 if(a==='home')view='';
 if(a==='open')view=id;
 if(a==='newpg'){var p={id:'pg'+Date.now(),lv:'pg',t:T('نیا صفحہ','नया सफ़ा','Naya safha','New page')};put(p);view=p.id}
 if(a==='tick'){var x=get(id);if(x.rep){x.log=x.log||[];var i=x.log.indexOf(day());if(i<0)x.log.push(day());else x.log.splice(i,1)}else x.done=x.done?'':day();put(x)}
 if(a==='tear'){if(!b.dataset.sure){b.dataset.sure=1;b.textContent=T('پکا؟ دوبارہ دبائیں','पक्का? दोबारा दबाएँ','Pakka? Dobara dabayein','Sure? Tap again');return}var q=page(id);q.del=1;put(q);view=''}
 draw()}
var sx=0,sy=0;
function close(){if(box){box.remove();box=null}}
function open(){if(box)return;
 if(!document.getElementById('vcss')){var s=document.createElement('style');s.id='vcss';s.textContent='#vis{position:fixed;inset:0;z-index:999;overflow:auto;background:#fff;color:#222;font-size:19px}#vis header,#vis footer{display:flex;justify-content:space-between;align-items:center;padding:8px 14px;background:#fff;position:sticky;z-index:1}#vis header{top:0}#vis .dur{display:flex;justify-content:center;align-items:center;gap:8px;padding:0 14px;font-size:16px}#vis .dur input,#vis .dur select{width:auto!important;margin:0;min-height:0;border:0}#vis .dur input{width:3.5em!important}#vis footer{bottom:0}#vis main{min-height:80%;padding:0 14px 40px;line-height:40px;background:#fff}#vis h2,#vis .title{display:block;width:100%;margin:0;text-align:center;font-size:22px;line-height:40px;text-decoration:underline}#vis input,#vis textarea,#vis select{font:inherit;color:#b3202a;background:transparent;border:0;outline:0;padding:0}#vis textarea{flex:1;width:100%;resize:none;overflow:hidden;line-height:40px;display:block}#vis .dur input{width:4em;text-align:center}#vis .ln{display:flex;gap:10px;align-items:flex-start}#vis .ln span{flex:1;color:#b3202a}#vis .ln b{flex:none;width:28px;height:28px;line-height:28px;margin-top:6px;border:2px solid #b3202a;border-radius:50%;text-align:center;font-size:15px;color:#b3202a;display:flex;align-items:center;justify-content:center;font-family:sans-serif;padding:0;box-sizing:content-box}#vis .sec{margin-top:40px}#vis .sub{padding:0 20px}#vis .sub span{color:#222}#vis .dn span{text-decoration:line-through;color:#999}#vis .dn textarea{text-decoration:line-through;color:#999}#vis button{font:inherit;background:none;border:0;color:#222;padding:4px 14px}';document.head.appendChild(s)}
 box=document.createElement('div');box.id='vis';view='';box.onclick=click;box.oninput=input;box.onkeydown=key;box.addEventListener('focusout',blur);
 box.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
 box.addEventListener('touchend',function(e){var dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>80&&Math.abs(dy)<50&&!typing())turn(dx<0?1:-1)},{passive:true});
 document.body.appendChild(box);draw();sync()}
if(window.Tasks){var old=Tasks.back;Tasks.back=function(){if(!box)return old();if(view){view='';draw()}else close();return true}}
window.Vision={open:open};
})();
