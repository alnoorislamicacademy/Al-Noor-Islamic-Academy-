/* तालीम में दूसरी किताब: तजवीद के आसान क़वाइद */
(function(){
var D=window.TJ_DATA, view=document.getElementById('v-free'); if(!D||!view) return;
var U={ur:{old:'نورانی قاعدہ',oldS:'پڑھیں · مشق · ٹیسٹ',pick:'کتاب چنیں',pdf:'⬇ پی ڈی ایف ڈاؤن لوڈ (A4 · 6 صفحے)',list:'← کتابیں',sg:'حرکات کے نشان',w:'600'},
 hi:{old:'नूरानी क़ायदा',oldS:'पढ़ो · प्रैक्टिस · टेस्ट',pick:'किताब चुनें',pdf:'⬇ PDF डाउनलोड (A4 · 6 पन्ने)',list:'← किताबें',sg:'निशान'},
 ro:{old:'Noorani Qaida',oldS:'Padho · Practice · Test',pick:'Kitab chunein',pdf:'⬇ PDF download (A4 · 6 pages)',list:'← Kitabein',sg:'Nishan'},
 en:{old:'Noorani Qaida',oldS:'Read · Practise · Test',pick:'Choose a book',pdf:'⬇ Download PDF (A4 · 6 pages)',list:'← Books',sg:'Signs'}};
function lang(){var l;try{l=JSON.parse(localStorage.getItem('alnoor_lang'))}catch(e){}
  var h=document.documentElement.lang;                       /* ur / hi / en(r) */
  if(h==='ur')return 'ur'; if(h==='hi')return 'hi'; return l==='en'?'en':'ro';}
var css=document.createElement('style');
css.textContent="@font-face{font-family:TJAr;src:url(tajweed-arabic.ttf)}#v-free.tj-pick>:not(#tj),#v-free.tj-read>:not(#tj){display:none!important}#tj{display:none;padding:10px;max-width:640px;margin:0 auto}#v-free.tj-pick #tj,#v-free.tj-read #tj{display:block}"+
"#tj *{box-sizing:border-box}#tj .card{display:block;width:100%;background:#1b5e3a;color:#fff;border:0;border-radius:14px;padding:22px 14px;margin:12px 0;font:inherit;font-size:21px;line-height:1.8;cursor:pointer}#tj .card small{display:block;font-size:14px;color:#ffe27a}"+
"#tj h2{color:#1b5e3a;text-align:center;font-size:21px;line-height:1.8;margin:6px 0}#tj .bar{display:flex;gap:8px;justify-content:space-between;margin:6px 0}#tj .b{border:1px solid #1b5e3a;background:#fff;color:#1b5e3a;border-radius:9px;padding:8px 14px;font:inherit;cursor:pointer}"+
"#tj .dl{display:block;text-align:center;background:#8a6d1d;color:#fff;border-radius:10px;padding:13px;margin:8px 0 12px;text-decoration:none;line-height:1.8}"+
"#tj details{background:#fff;color:#111;border:1px solid #c3aa5c;border-radius:12px;margin:9px 0}#tj summary{padding:14px;font-size:1.12em;color:#1b5e3a;cursor:pointer;line-height:1.9}#tj .in{padding:0 13px 13px;line-height:2}#tj .in p{margin:8px 0}#tj b{color:#1b5e3a}"+
"#tj .ar{font-family:TJAr,'Amiri',serif;direction:rtl;unicode-bidi:isolate}#tj span.ar{font-size:1.3em}"+
"#tj .g{display:grid;grid-template-columns:1fr 1fr;gap:8px;direction:rtl}#tj .g>div{background:#fdf8e8;border:1px solid #d6c992;border-radius:10px;text-align:center;padding:4px;font-size:30px;line-height:2.1}#tj .g small{display:block;font-size:14px;line-height:1.8;color:#1b5e3a}"+
"#tj .r{display:flex;gap:10px;border-bottom:1px solid #eee4c4;padding:7px 0}#tj .r>span:first-child{min-width:74px;text-align:center;color:#1b5e3a;font-size:1.25em}#tj img{width:100%;background:#fff;border-radius:8px}"+
"#tj .kzact{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;align-items:center;margin:4px 0 10px}#tj .kzact button{font:inherit;font-size:14px;background:#fff;color:#1b5e3a;border:2px solid #c9a24a;border-radius:12px;padding:3px 14px}#tj .kzact small{width:100%;text-align:center}"+
"#tj[dir=rtl]{font-family:'Jameel Noori Nastaleeq','Noto Nastaliq Urdu',serif}";
document.head.appendChild(css);
var f=document.createElement('link');f.rel='stylesheet';f.href='https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu&display=swap';document.head.appendChild(f);
var box=document.createElement('div');box.id='tj';view.appendChild(box);
var mode='pick',zoom=17,open={};
function A(t){return '<span class="ar">'+t+'</span>'}
function fmt(t,ur){if(t.charAt(0)==='*'){t=t.slice(1);var i=t.indexOf(':');t='<b>'+t.slice(0,i+1)+'</b>'+t.slice(i+1)}return ur?t:t.replace(/\[(.*?)\]/g,function(m,a){return A(a)})}
function det(id,h,body){return '<details data-k="'+id+'"'+(open[id]?' open':'')+'><summary>'+h+'</summary><div class="in">'+body+'</div></details>'}
function draw(){
  var l=lang(),d=D[l],u=U[l],ur=l==='ur';box.dir=ur?'rtl':'ltr';
  view.classList.toggle('tj-pick',mode==='pick');view.classList.toggle('tj-read',mode==='read');
  if(mode==='old')return;
  if(mode==='pick'){box.style.fontSize='';box.innerHTML='<h2>'+u.pick+'</h2><button class="card" data-tj="old">📖 '+u.old+'<small>'+u.oldS+'</small></button><button class="card" data-tj="read">🎓 '+d.title+'<small>'+d.sub+'</small></button><button class="card" onclick="event.stopPropagation();parent.openUrdu()">🔤 '+({ur:'اردو سیکھیں',hi:'उर्दू सीखें'}[l]||'Urdu Seekhein')+'</button>';return}
  box.style.fontSize=zoom+'px';
  var h='<div class="bar"><button class="b" data-tj="pick">'+u.list+'</button><span><button class="b" data-tj="minus">A−</button> <button class="b" data-tj="plus">A+</button></span></div><h2>'+d.title+'</h2><a class="dl" href="tajweed-6-'+l+'.pdf" download>'+u.pdf+'</a>';
  h+=det('in',d.intro,'<b>'+d.h1+'</b><p>'+d.p1+'</p><b>'+d.h2+'</b>'+d.steps.map(function(s,i){return '<p>'+(i+1)+'. '+s+'</p>'}).join('')+'<b>'+d.h4+'</b><p>'+d.p4+'<br>'+d.addr+'<br><span dir="ltr">9608480708</span></p>');
  h+=det('mk',d.h3,'<img loading="lazy" src="tajweed-makharij.jpg" alt="">'+d.mk.map(function(t,i){return '<div class="r"><span class="ar">'+D.makhLetters[i]+'</span><span>'+t+'</span></div>'}).join(''));
  h+=det('sg',u.sg,'<div class="g">'+D.signs.map(function(s,i){return '<div><span class="ar">'+s+'</span><small>'+d.signs[i]+'</small></div>'}).join('')+'</div>');
  h+=d.rules.map(function(r,i){var n=i+1,x=D.examples[n],b=r.p.map(function(t){return '<p>● '+fmt(t,ur)+'</p>'}).join('');
    if(x)b+='<b>'+d.ex+'</b><div class="g">'+x.map(function(w){return '<div class="ar">'+w+'</div>'}).join('')+'</div>';
    else b+=d.waqf.map(function(w){return '<div class="r"><span class="ar">'+w[0]+'</span><span>'+w[1]+'</span></div>'}).join('');
    return det('r'+n,n+'. '+r.h,b)}).join('');
  box.innerHTML=h;
  /* हर सबक़ पर डाउनलोड/शेयर (कार्ड मुख्य ऐप की khazana-card.js बनाती है) */
  if(window.parent.kzTajweed)window.parent.kzTajweed(box,l);
}
function set(m){mode=m;draw();window.scrollTo(0,0)}
box.addEventListener('toggle',function(e){var k=e.target.getAttribute('data-k');if(k)open[k]=e.target.open},true);
box.addEventListener('click',function(e){var t=e.target.closest('[data-tj]');if(!t)return;var a=t.getAttribute('data-tj');
  if(a==='plus'){zoom=Math.min(26,zoom+2);draw()}else if(a==='minus'){zoom=Math.max(15,zoom-2);draw()}else set(a)});
/* तालीम का बटन दबे तो पहले दो किताबें */
var was=view.classList.contains('on');if(was)draw();
new MutationObserver(function(){var on=view.classList.contains('on');if(on&&!was){was=on;set('pick')}else was=on}).observe(view,{attributes:true,attributeFilter:['class']});
/* ज़ुबान बदलते ही किताब भी बदले */
new MutationObserver(function(){if(was)draw()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
window.addEventListener('storage',function(e){if(e.key==='alnoor_lang'&&was)setTimeout(draw,0)});
/* हमारे कोर्सेज़ में भी बटन (बिना लॉग-इन वालों के लिए रास्ता) */
var courses=document.getElementById('v-courses');
if(courses){var go=document.createElement('button');go.className='card';go.setAttribute('data-go','v-free');
  var wrap=document.createElement('div');wrap.id='tj-go';wrap.appendChild(go);courses.insertBefore(wrap,courses.firstChild);
  css.textContent+="#tj-go{padding:8px 10px;max-width:640px;margin:0 auto}#tj-go button{width:100%;background:#1b5e3a;color:#fff;border:0;border-radius:14px;padding:14px;font:inherit;font-size:19px;line-height:1.8;cursor:pointer}";
  var label=function(){var l=lang();go.textContent='🎓 '+{ur:'مفت آن لائن تعلیم',hi:'मुफ़्त ऑनलाइन तालीम',ro:'Muft Online Taleem',en:'Free Online Learning'}[l]};
  label();new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  window.addEventListener('storage',function(){setTimeout(label,0)});}
/* फ़ोन का बैक बटन */
var back=window.appBack;
window.appBack=function(){if(view.classList.contains('on')){
  if(mode==='read'){set('pick');return true}
  if(mode==='old'){if(window.qbBack&&window.qbBack())return true;set('pick');return true}}
  return back?back():false};
})();

/* तालीम के बटन: फ़ीस हटी, पढ़ने का ख़ज़ाना आया, तय तरतीब */
(function(){var g=document.querySelector('#v-home .grid')||document.querySelector('.grid'),f=g&&g.querySelector('[data-go="v-fee"]');if(!f)return;
var b=document.createElement('button');b.className='gb';b.innerHTML='<i class="fas fa-book-open"></i><span></span>';
var s=b.lastChild;s.dataset.u='پڑھنے کا خزانہ';s.dataset.h='पढ़ने का ख़ज़ाना';s.dataset.r='Padhne Ka Khazana';
var l=document.documentElement.lang;s.textContent=l==='hi'?s.dataset.h:l==='en'?s.dataset.r:s.dataset.u;
b.onclick=function(){parent.openKhazana()};f.remove();g.appendChild(b);
['courses',0,'free','hz','nisab','sabaq','books','videos','time','modes','faq','fb'].forEach(function(k){var e=k?g.querySelector(k==='hz'?'[data-hz]':'[data-go="v-'+k+'"]'):b;if(e)g.appendChild(e)});})();
