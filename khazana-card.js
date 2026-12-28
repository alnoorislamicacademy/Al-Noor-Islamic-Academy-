/* ख़ज़ाने का शेयर/डाउनलोड कार्ड (WhatsApp स्टेटस के साइज़ 1080x1920 में)। नंबर, पता या जुमला बदलना हो तो नीचे INFO में बदलें।
   लिंक बदले तो QR भी नया बनाना होगा। */
(function(){'use strict';
const INFO={phone:'9608480708',link:'https://al-noor-islamic-academy.alnooracademy.workers.dev/',
ur:{name:'النور اسلامک اکیڈمی',place:'اوکھلا، نئی دہلی',tag:'اپنے بچوں کو قرآن اور دینی تعلیم دلانے کے لیے رابطہ کریں',mode:'مکتب میں بھی، آن لائن بھی',info:'داخلہ اور معلومات کے لیے',scan:'ہماری ایپ کے لیے QR اسکین کریں'},
hi:{name:'अल-नूर इस्लामिक अकादमी',place:'ओखला, नई दिल्ली',tag:'अपने बच्चों को क़ुरआन और दीनी तालीम दिलाने के लिए राब्ता करें',mode:'मकतब में भी, ऑनलाइन भी',info:'दाख़िले और मालूमात के लिए',scan:'हमारी ऐप के लिए QR स्कैन करें'}};
const QR='data:image/png;base64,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';
const CSS=`.kzc{width:1080px;height:1920px;display:flex;flex-direction:column;background:#f9f6ea;color:#14532d;font-family:KzHindi,KzNastaliq,sans-serif;line-height:1.6;text-align:center}
.kzc *{box-sizing:border-box;margin:0;padding:0}.kzc.ur{font-family:KzNastaliq,serif;line-height:2.2}
.kzc .hd{background:#14532d;color:#fff;padding:34px 40px 24px;border-bottom:10px solid #c9a24a}
.kzc .top{display:flex;align-items:center;gap:30px}.kzc .top img{width:196px;height:196px;border-radius:50%;background:#fff;padding:6px}
.kzc .top div{flex:1}.kzc .nm{font-size:54px;font-weight:700;line-height:1.5}.kzc.ur .nm{line-height:2}.kzc .pl{font-size:32px}
.kzc .tg{background:#fff8e1;color:#14532d;border-radius:22px;font-size:34px;font-weight:700;padding:10px 20px 18px;margin-top:22px}
.kzc .md{display:inline-block;background:#14532d;color:#fff;border-radius:40px;padding:0 40px}
.kzc .mn{flex:1;min-height:0;position:relative;margin:34px;border:4px solid #c9a24a;border-radius:30px;background:#fffdf6;display:flex;flex-direction:column;padding:16px 34px 26px;overflow:hidden}
.kzc .wm{position:absolute;width:760px;left:50%;top:50%;margin:-380px 0 0 -380px;opacity:.08}
.kzc h3{position:relative;font-size:46px;font-weight:700;border-bottom:3px solid #c9a24a;padding-bottom:8px}
.kzc h3 small{font-size:28px;color:#8a6a14;display:block}
.kzc .bd{position:relative;flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center}
.kzc .nx{position:relative;font-size:32px;font-weight:700;color:#8a6a14;border-top:3px solid #c9a24a;padding-top:6px}
.kzc .fl{display:flow-root;color:#1f2937;font-size:calc(36px*var(--s,1))}
.kzc .fl p{padding:6px 0}
.kzc .kza{font-family:KzQuran,serif;font-size:calc(54px*var(--s,1));line-height:2.3;color:#10231a;padding:6px 0}
.kzc .kzl{color:#8a6a14;font-size:28px;border-top:2px solid #c9a24a;margin-top:12px}
.kzc .kzn{display:flex;gap:16px;text-align:start;padding:8px 0;border-bottom:2px dashed #d9c48c}.kzc .kzn b{flex:0 0 1.8em}.kzc .kzn span{flex:1}
.kzc ul{list-style:none}.kzc li{padding:10px 0;border-bottom:2px dashed #d9c48c}
.kzc .two{display:grid;grid-auto-flow:column;column-gap:30px}
.kzc .two div{display:flex;align-items:center;gap:18px;border-bottom:2px dashed #d9c48c;font-family:KzQuran,KzHindi,KzNastaliq,serif;font-size:calc(46px*var(--s,1));text-align:start;padding:6px 0}
.kzc.ur .two div{font-family:KzQuran,KzNastaliq,serif}
.kzc .two b{flex:0 0 60px;height:60px;border-radius:50%;background:#14532d;color:#fff;font:700 28px/60px sans-serif;text-align:center}
.kzc table{width:100%;table-layout:fixed;border-collapse:collapse;font-size:28px}.kzc th,.kzc td{border:2px solid #c9a24a;padding:10px 0}.kzc th{background:#f4ecd2;color:#14532d;font-size:23px}.kzc tr>*:first-child{width:120px}
.kzc td i{font-style:normal;display:inline-block;min-width:46px;height:46px;line-height:42px;border:3px solid #14532d;border-radius:50%}
.kzc .bk{background-position:center;background-size:100% 100%;background-repeat:no-repeat;margin:8px auto}
.kzc .ft{background:#14532d;color:#fff;display:flex;align-items:center;gap:34px;padding:26px 40px;border-top:10px solid #c9a24a}
.kzc .ft img{width:250px;height:250px;border-radius:18px}.kzc .ft div{flex:1}.kzc .ft p{font-size:31px}
.kzc .ft .ph{direction:ltr;font:700 68px/1.5 KzHindi,sans-serif;background:#c9a24a;color:#0d2e1a;border-radius:60px;margin:8px 0}
.kzc .ln{direction:ltr;font:22px/1.4 sans-serif;background:#0d3b20;color:#fff;padding:14px}`;
const ur=()=>typeof LG!=='string'||LG==='ur';
const blobURL=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)});
let logo,fonts,style;
/* कार्ड तस्वीर बनता है, इसलिए लोगो और फ़ॉन्ट उसके अंदर ही रखने पड़ते हैं */
async function assets(){
  if(!style){style=document.createElement('style');style.textContent=CSS;document.head.append(style)}
  if(!logo)logo=await blobURL(await(await fetch('icon-512.png')).blob());
  /* फ़ॉन्ट ऐप की अपनी फ़ाइल से: न आए तो कार्ड न बने, सादे फ़ॉन्ट वाला कार्ड बाहर न जाए */
  if(!fonts){
    if(!window.KZFONTS)await new Promise((ok,no)=>{const j=el('script');j.src='khazana-fonts.js';j.onload=ok;j.onerror=()=>{j.remove();no(new Error('fonts'))};document.head.append(j)});
    const f=el('style');f.textContent=window.KZFONTS;document.head.append(f);fonts=window.KZFONTS;
  }
  await Promise.all([['KzNastaliq','اردو 1'],['KzQuran','بِسْمِ'],['KzHindi','क़ 1']].flatMap(([f,t])=>[400,700].map(w=>document.fonts.load(w+' 40px '+f,t))));
}
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
function card(title){
  const L=ur()?INFO.ur:INFO.hi,c=el('div','kzc'+(ur()?' ur':''));c.dir=ur()?'rtl':'ltr';
  c.innerHTML=`<div class="hd"><div class="top"><img src="${logo}"><div><p class="nm">${L.name}</p><p class="pl">${L.place}</p></div></div><div class="tg"><p>${L.tag}</p><p class="md">${L.mode}</p></div></div>
<div class="mn"><img class="wm" src="${logo}"><h3><span></span><small></small></h3><div class="bd"><div class="fl"></div></div><p class="nx"></p></div>
<div class="ft"><img src="${QR}"><div><p>${L.info}</p><p class="ph">📞 ${INFO.phone}</p><p>${L.scan}</p></div></div><p class="ln">${INFO.link}</p>`;
  c.querySelector('h3 span').textContent=title;return c;
}
/* ऐप में खुले मवाद को टुकड़ों में बाँटो। हर टुकड़ा एक कार्ड पर पूरा आता है */
function units(pg,cat){
  const out=[];
  for(const n of pg.children){
    if(n.classList.contains('kzact'))continue;
    /* महीनों के नाम: नंबर के साथ दो कॉलम */
    if(cat==='mahine'&&n.matches('.kza')){const m=n.textContent.split(/[،,]/).map(y=>y.trim()).filter(Boolean);
      if(m.length===12){out.push({two:m.map((y,i)=>[ur()?String(i+1).replace(/\d/g,c=>'۰۱۲۳۴۵۶۷۸۹'[c]):i+1,y])});continue}}
    const bk=n.matches('.bk')?n:n.querySelector('.bk');
    if(bk){
      for(const b of n.matches('.bk')?[n]:n.querySelectorAll('.bk')){
        const s=getComputedStyle(b),r=s.aspectRatio.match(/([\d.]+)\s*\/\s*([\d.]+)/),d=el('div','bk');
        d.style.backgroundImage=s.backgroundImage;d.dataset.r=r?r[1]/r[2]:b.offsetWidth/b.offsetHeight;out.push({node:d});
      }
    }else if(n.matches('ul')){
      const li=[...n.children];
      if(li.length>5&&li.every(x=>x.textContent.length<32))out.push({two:li.map((x,i)=>[i+1,x.innerHTML])});
      else li.forEach(x=>{const u=el('ul');u.append(x.cloneNode(true));out.push({node:u})});
    }else out.push({node:n.cloneNode(true)});
  }
  return out;
}
function grid(list){
  const g=el('div','two'),half=Math.ceil(list.length/2);g.style.gridTemplateRows=`repeat(${half},auto)`;
  list.forEach(([n,h])=>{const d=el('div');d.append(el('b','',n),el('span','',h));g.append(d)});return g;
}
const ORD={ur:['پہلا','دوسرا','تیسرا','چوتھا','پانچواں','چھٹا','ساتواں','آٹھواں','نواں','دسواں'],hi:['पहला','दूसरा','तीसरा','चौथा','पाँचवाँ','छठा','सातवाँ','आठवाँ','नौवाँ','दसवाँ']};
/* "पहला हिस्सा (कुल 3)" और नीचे "बाक़ी अगले कार्ड में" */
function label(c,i,k){
  const u=ur();
  c.querySelector('h3 small').textContent=(ORD[u?'ur':'hi'][i]||i+1)+(u?' حصہ (کل ':' हिस्सा (कुल ')+k+')';
  c.querySelector('.nx').textContent=i<k-1?(u?'باقی اگلے کارڈ میں ←':'बाक़ी अगले कार्ड में →'):(u?'✓ مکمل ہوا':'✓ पूरा हुआ');
}
/* आधा करो: पहले लाइनों (<br>) से, वरना शब्दों से */
function halves(u){
  if(u.two){if(u.two.length<=2)return null;const h=Math.ceil(u.two.length/4)*2;return [{two:u.two.slice(0,h)},{two:u.two.slice(h)}]}
  if(u.node.classList.contains('bk')||u.node.querySelector('table')||u.node.matches('table,.kzn,.kzl,ul'))return null;
  let parts=u.node.innerHTML.split(/<br\s*\/?>/),sep='<br>';
  if(parts.length<2){parts=u.node.textContent.trim().split(/\s+/);sep=' '}
  if(parts.length<2)return null;
  const m=Math.ceil(parts.length/2);
  return [parts.slice(0,m),parts.slice(m)].map(p=>{const x=u.node.cloneNode(false);x.innerHTML=p.join(sep);return {node:x}});
}
/* n टुकड़ों को k कार्डों में ऐसे बाँटो कि हर कार्ड पर लगभग बराबर मवाद आए */
function split(h,H,k){
  const n=h.length,sum=[0];h.forEach(x=>sum.push(sum[sum.length-1]+x));
  const avg=sum[n]/k;let best=[0],from=[];
  for(let j=1;j<=k;j++){
    const next=[],f=[];
    for(let i=j;i<=n;i++)for(let p=j-1;p<i;p++){
      const w=sum[i]-sum[p];if(best[p]===undefined||(w>H&&i-p>1))continue;
      const v=best[p]+(w-avg)**2;if(next[i]===undefined||v<next[i]){next[i]=v;f[i]=p}
    }
    best=next;from[j]=f;
  }
  const cuts=[n];for(let j=k,i=n;j>0;j--){i=from[j][i];cuts.unshift(i)}
  return cuts.slice(1).map((e,i)=>[cuts[i],e]);
}
function pages(list,title){
  const host=el('div');host.style.cssText='position:fixed;left:-3000px;top:0;visibility:hidden';document.body.append(host);
  const probe=card(title);host.append(probe);
  const fl=probe.querySelector('.fl'),bd=probe.querySelector('.bd');
  const size=(node,H)=>{const w=Math.min(fl.clientWidth,(H-20)*node.dataset.r);node.style.width=w+'px';node.style.height=w/node.dataset.r+'px'};
  const build=(u,H)=>{const x=u.two?grid(u.two):u.node.cloneNode(true);if(x.classList.contains('bk'))size(x,H);return x};
  const height=(nodes,s)=>{fl.style.setProperty('--s',s);fl.replaceChildren(...nodes);return fl.offsetHeight};
  let out;
  /* सब एक कार्ड में आ जाए तो वही सबसे अच्छा: थोड़ा मवाद हो तो अक्षर बड़े, ज़रा ज़्यादा हो तो ज़रा छोटे */
  const whole=bd.clientHeight,all=list.map(u=>build(u,whole));
  const one=[1.5,1.35,1.2,1.1,1,.92,.85].find(s=>height(all,s)<=whole);
  if(one){
    fl.style.setProperty('--s',one);probe.querySelector('h3 small').remove();probe.querySelector('.nx').remove();out=[probe];
  }else{
    label(probe,0,9); /* "हिस्सा" वाली लाइनों की जगह छोड़कर नापो */
    const H=bd.clientHeight;
    const plan=(s,max)=>{
      const atoms=[];
      const add=u=>{const h=height([build(u,H)],s),two=h>max-90&&halves(u);if(two)two.forEach(add);else atoms.push({u,h})};
      list.forEach(add);
      /* "तर्जुमा" की सुर्ख़ी अकेली नीचे न रह जाए */
      const g=[];for(let i=0;i<atoms.length;i++){const a=atoms[i];if(a.u.node&&a.u.node.matches('.kzl')&&atoms[i+1])g.push({us:[a.u,atoms[i+1].u],h:a.h+atoms[++i].h});else g.push({us:[a.u],h:a.h})}
      let k=1,w=0;for(const a of g){if(w&&w+a.h>H){k++;w=0}w+=a.h}
      const cuts=split(g.map(a=>a.h),H,k),load=cuts.map(([x,y])=>g.slice(x,y).reduce((n,a)=>n+a.h,0));
      return {s,k,g,cuts,even:Math.min(...load)/Math.max(...load)};
    };
    let best=plan(1,H);
    for(const s of [.92,.85]){const p=plan(s,H);if(p.k<best.k)best=p}
    /* फिर भी कोई कार्ड लगभग ख़ाली रहे तो बड़े टुकड़ों को और तोड़ो */
    for(const f of [2,3,4]){if(best.even>=.6)break;const p=plan(best.s,H/f);if(p.k<=best.k&&p.even>best.even)best=p}
    out=best.cuts.map(([x,y],i)=>{
      const c=card(title),f=c.querySelector('.fl');f.style.setProperty('--s',best.s);
      best.g.slice(x,y).forEach(a=>a.us.forEach(u=>f.append(build(u,H))));label(c,i,best.k);return c;
    });
  }
  host.remove();return out;
}
async function png(c){
  const x=new XMLSerializer().serializeToString(c);
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920"><style>${fonts+CSS}</style><foreignObject width="1080" height="1920">${x}</foreignObject></svg>`;
  const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await img.decode();
  const v=document.createElement('canvas');v.width=1080;v.height=1920;const g=v.getContext('2d');
  g.drawImage(img,0,0);await new Promise(r=>setTimeout(r,350));g.drawImage(img,0,0); /* दूसरी बार: अंदर के फ़ॉन्ट/तस्वीरें पक्के लग जाएँ */
  return new Promise((ok,no)=>v.toBlob(b=>b?ok(b):no(new Error('png')),'image/png'));
}
/* पहले सिर्फ़ बाँटकर देखो कि कितने कार्ड बनेंगे (जल्दी होता है) */
async function plan(d){
  await assets();
  const title=d.querySelector('summary').textContent;
  return {title,list:pages(units(d.querySelector('.kzpg'),d.closest('#kz').dataset.c),title)};
}
async function make({title,list}){
  const files=[],t=Date.now();
  for(let i=0;i<list.length;i++)files.push(new File([await png(list[i])],'AlNoor-'+t+'-'+(i+1)+'-of-'+list.length+'.png',{type:'image/png'}));
  return {title,files};
}
async function save(files){
  for(const f of files){const a=el('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(u=>URL.revokeObjectURL(u),20000,a.href);await new Promise(r=>setTimeout(r,400))}
}
/* हर खुली चीज़ पर दो छोटे बटन */
window.kzButtons=function(root){
  root.querySelectorAll('details').forEach(d=>{
    const pg=d.querySelector('.kzpg');
    if(!pg||pg.textContent.includes('⚠️'))return; /* जिस मवाद को उस्ताद ने अभी जाँचा नहीं, वह बाहर न जाए */
    const u=ur(),bar=el('div','kzact'),dl=el('button','','⬇ '+(u?'ڈاؤن لوڈ':'डाउनलोड')),sh=el('button','','📤 '+(u?'شیئر':'शेयर')),msg=el('small');msg.style.opacity=1;
    dl.type=sh.type='button';bar.append(dl,sh,msg);pg.prepend(bar);
    let planned,ready,at=0;
    /* एक से ज़्यादा कार्ड हों तो पहले बता दो */
    const ask=async share=>{
      const u=ur();dl.disabled=sh.disabled=true;msg.textContent=u?'ذرا رکیے…':'ज़रा रुकिए…';
      try{
        planned=planned||plan(d);const k=(await planned).list.length;
        if(k===1||ready)return run(share);
        const yes=el('button','',share?(u?'سب بھیجیں':'सब भेजें'):(u?'سب ڈاؤن لوڈ کریں':'सब डाउनलोड करें')),no=el('button','',u?'رہنے دیں':'रहने दें');
        yes.type=no.type='button';yes.onclick=()=>run(share);no.onclick=()=>{msg.textContent='';dl.disabled=sh.disabled=false};
        msg.textContent=u?`یہ لمبا ہے، اس کے ${k} کارڈ (حصے) بنیں گے۔ `:`यह लंबा है, इसके ${k} कार्ड (हिस्से) बनेंगे। `;msg.append(yes,' ',no);
      }catch(e){planned=null;console.error(e);msg.textContent=u?'کارڈ نہیں بنا، دوبارہ کوشش کریں':'कार्ड नहीं बना, दोबारा कोशिश करें';dl.disabled=sh.disabled=false}
    };
    const run=async share=>{
      dl.disabled=sh.disabled=true;msg.textContent=u?'کارڈ بن رہا ہے…':'कार्ड बन रहा है…';
      try{
        ready=ready||make(await planned);const r=await ready;msg.textContent='';
        const L=u?INFO.ur:INFO.hi,group=r.files.slice(at,at+10);
        if(share&&navigator.canShare&&navigator.canShare({files:group})){
          try{
            await navigator.share({files:group,text:`${r.title}\n${L.tag} (${L.mode})\n📞 ${INFO.phone}\n${INFO.link}`});
            at=at+10<r.files.length?at+10:0;
            if(at)msg.textContent=u?'باقی کارڈ کے لیے دوبارہ شیئر دبائیں':'बाक़ी कार्ड के लिए दोबारा शेयर दबाएँ';
          }catch(e){if(e.name==='NotAllowedError')msg.textContent=u?'کارڈ تیار ہے، دوبارہ شیئر دبائیں':'कार्ड तैयार है, दोबारा शेयर दबाएँ';else if(e.name!=='AbortError')throw e}
        }else{
          await save(r.files);msg.textContent=r.files.length>1?(u?`${r.files.length} تصویریں Downloads میں محفوظ ہو گئیں`:`${r.files.length} तस्वीरें Downloads में सेव हो गईं`):(u?'ڈاؤن لوڈ ہو گیا':'डाउनलोड हो गया');
        }
      }catch(e){ready=null;console.error(e);msg.textContent=u?'کارڈ نہیں بنا، دوبارہ کوشش کریں':'कार्ड नहीं बना, दोबारा कोशिश करें'}
      dl.disabled=sh.disabled=false;
    };
    dl.onclick=()=>ask(false);sh.onclick=()=>ask(true);
  });
};
})();
