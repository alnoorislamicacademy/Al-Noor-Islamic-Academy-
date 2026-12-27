/* तालीम की खोज — बिना AI, बिना ख़र्च */
(function(){'use strict';
/* हम-मानी लफ़्ज़: नया अंदाज़ जोड़ना हो तो उसी क़तार में लिख दें */
const SYN=['फीस फीज पैसे रुपये खर्च فیس پیسے خرچ fee fees paise kharch','दाखिला एडमिशन भर्ती داخلہ ایڈمیشن dakhila admission','पता कहां जगह पहुंचें پتہ کہاں جگہ pata address kahan location','नंबर फोन मोबाइल राब्ता व्हाट्सएप نمبر فون رابطہ number phone contact whatsapp','वक्त समय टाइम औकात कब اوقات وقت کب time timing auqaat waqt','दुआ دعا dua','कलमा कलिमा کلمہ kalma kalima','नमाज نماز namaz salah','वुजू वजू وضو wudu wazu','गुस्ल غسل ghusl gusl','हदीस अहादीस حدیث احادیث hadith hadees','कोर्स پڑھائی کورس पढाई course'].map(s=>s.split(' '));
const STOP=' क्या है हैं का की के कैसे में और मुझे आप कितनी कितना کیا ہے ہیں کا کی کے کیسے میں اور کتنی kya hai hain ka ki ke kaise me mein aur kitni kitna the is of ';
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u064B-\u065F\u0670\u093C]/g,'').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[?؟!.,:।()"']/g,' ');
const ur=()=>typeof LG!=='string'||LG==='ur',T=(u,h)=>ur()?u:h;
let box,list,idx;
async function build(){
  const out=[],add=(t,all,go,ans)=>out.push({t,n:norm(t[0]+' '+t[1]),a:norm(all),go,ans});
  const all=e=>[e,...e.querySelectorAll('[data-h]')].map(x=>[x.textContent,x.dataset.h,x.dataset.r].join(' ')).join(' ');
  const d=new DOMParser().parseFromString((window.__SRC||{})['src-edu']||'','text/html');
  d.querySelectorAll('.view').forEach(v=>{
    if(v.id==='v-home')return;const go=()=>openEdu(v.id);
    v.querySelectorAll('h2,h3,summary').forEach(h=>{
      const q=h.tagName==='SUMMARY',p=q&&h.parentElement;let ans;
      if(q){const c=p.cloneNode(true);c.querySelector('summary').remove();const hi=[...c.querySelectorAll('[data-h]')].map(x=>x.dataset.h).join(' ');ans=[c.textContent.trim(),hi||c.textContent.trim()]}
      add([h.textContent.trim(),h.dataset.h||h.textContent.trim()],all(q?p:h),go,ans);
    });
    add([(v.querySelector('h2')||v).textContent.slice(0,40),(v.querySelector('h2[data-h]')||{dataset:{}}).dataset.h||v.id],all(v),go);
  });
  const P=['नंबर पता address phone','Near Bashir Uddin Masjid, Pahalwan Chowk, Batla House, Okhla, New Delhi 110025 · 📞 9608480708'];
  add(['پتہ اور نمبر','पता और नंबर'],SYN[2].concat(SYN[3]).join(' '),()=>openEdu('v-time'),[P[1],P[1]]);
  add(['پڑھنے کا خزانہ','पढ़ने का ख़ज़ाना'],'khazana',()=>openKhazana());
  add(['اردو سیکھیں','उर्दू सीखें'],'urdu seekhein اردو उर्दू',()=>openUrdu());
  try{(await kzList()).forEach(x=>add([x.ur,x.hi],x.hi+' '+x.ur+' '+x.extra+' '+x.cat,()=>openKhazana(x.id,x.hi)))}catch(e){}
  return out;
}
function find(q){
  const w=norm(q).split(/\s+/).filter(x=>x.length>1&&!STOP.includes(' '+x+' '));
  if(!w.length)return[];
  const sets=w.map(x=>{const g=SYN.find(g=>g.some(y=>{y=norm(y);return y===x||(x.length>2&&y.startsWith(x))}));return g?[x,...g.map(norm)]:[x]});
  return idx.map(it=>({it,s:sets.reduce((s,set)=>s+(set.some(y=>it.n.includes(y))?3:set.some(y=>it.a.includes(y))?1:0),0)+(it.ans?.5:0)})).filter(r=>r.s>=1).sort((a,b)=>b.s-a.s).slice(0,12).map(r=>r.it);
}
function draw(){
  const q=box.querySelector('input').value,r=idx?find(q):[];list=r;
  box.querySelector('.srr').innerHTML=r.map((x,i)=>'<button data-i="'+i+'"><b>'+x.t[ur()?0:1]+'</b>'+(i===0&&x.ans?'<span>'+x.ans[ur()?0:1]+'</span>':'')+'</button>').join('')||(q.length>1&&idx?'<p>'+T('کچھ نہیں ملا۔ واٹس ایپ 9608480708 پر پوچھیں','कुछ नहीं मिला। WhatsApp 9608480708 पर पूछें')+'</p>':'');
}
function close(){if(box){box.remove();box=null}}
addEventListener('popstate',e=>{if(box){e.stopImmediatePropagation();close()}},true);
window.openSearch=async function(){
  close();box=document.createElement('div');box.id='sr';box.dir=ur()?'rtl':'ltr';
  box.innerHTML='<style>#sr{position:fixed;inset:0;z-index:9999;overflow:auto;background:#f9f6ea;color:#14532d;padding:10px 12px}#sr header{display:flex;gap:8px}#sr input,#sr button{font:inherit;color:#14532d;background:#fff;border:2px solid #c9a24a;border-radius:14px;padding:10px 14px}#sr input{flex:1;min-width:0}#sr .srr button{display:block;width:100%;margin-top:8px;text-align:start}#sr span{display:block;margin-top:6px;font-size:.92em}</style><header><button class="srx">←</button><input type="search" placeholder="'+T('لکھیں یا سوال پوچھیں','लिखें या सवाल पूछें')+'"></header><div class="srr"></div>';
  box.oninput=draw;
  box.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.className==='srx')return close();const it=list[b.dataset.i];close();it.go()};
  document.body.appendChild(box);history.pushState({sr:1},'');box.querySelector('input').focus();
  if(!idx){idx=await build()}if(box)draw();
};
})();

/* हेडर में खोज का आइकन; पैरेंट की पीली घंटी, कोने वाली घंटी में */
(function(){
const st=document.createElement('style');
st.textContent='html body #shell #hd#hd#hd{gap:4px!important;padding-inline:6px!important}html body #shell #hd#hd#hd>button:not(#bk):not(#plb){width:30px!important;min-width:30px!important;padding:0!important;margin:0!important;flex:none!important}html body #shell #hd#hd#hd>#plb{padding:0 6px!important;margin:0!important;flex:none!important}html body #shell #hd#hd#hd>#rbell{display:none!important}#hsr{display:inline-flex;align-items:center;justify-content:center}#hbell{position:relative}#hbell i{position:absolute;top:-5px;inset-inline-end:-4px;background:#d32f2f;color:#fff;border-radius:9px;min-width:16px;font:700 11px/16px sans-serif}';
document.head.appendChild(st);
setInterval(()=>{
  const lg=document.getElementById('lgb');if(!lg)return;
  let b=document.getElementById('hsr');
  if(!b){b=document.createElement('button');b.id='hsr';b.type='button';b.setAttribute('aria-label','Search');b.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';b.onclick=()=>openSearch();lg.before(b)}
  const c=getComputedStyle(lg);['backgroundColor','color','border','borderRadius','height'].forEach(k=>{if(b.style[k]!==c[k])b.style[k]=c[k]});
  const r=document.getElementById('rbell'),h=document.getElementById('hbell');
  if(h){const n=r?+r.dataset.n||0:0;let i=h.querySelector('i');if(n){if(!i){i=document.createElement('i');h.appendChild(i)}if(i.textContent!==String(n))i.textContent=n}else if(i)i.remove()}
},600);
document.addEventListener('click',e=>{
  const r=document.getElementById('rbell');if(!r||!e.target.closest||!e.target.closest('#hbell'))return;
  if(!window.Notification||Notification.permission!=='default')e.stopImmediatePropagation();
  r.click();
},true);
})();
