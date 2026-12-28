/* ख़ज़ाने का शेयर/डाउनलोड कार्ड (WhatsApp स्टेटस के साइज़ 1080x1920 में)। नंबर, पता या जुमला बदलना हो तो नीचे INFO में बदलें।
   लिंक बदले तो QR भी नया बनाना होगा। */
(function(){'use strict';
const INFO={phone:'9608480708',link:'https://al-noor-islamic-academy.alnooracademy.workers.dev/',
ur:{name:'النور اسلامک اکیڈمی',place:'اوکھلا، نئی دہلی',tag:'اپنے بچوں کو قرآن اور دینی تعلیم دلانے کے لیے رابطہ کریں',mode:'مکتب میں بھی، آن لائن بھی',info:'داخلہ اور معلومات کے لیے',scan:'ہماری ایپ کے لیے QR اسکین کریں'},
hi:{name:'अल-नूर इस्लामिक अकादमी',place:'ओखला, नई दिल्ली',tag:'अपने बच्चों को क़ुरआन और दीनी तालीम दिलाने के लिए राब्ता करें',mode:'मकतब में भी, ऑनलाइन भी',info:'दाख़िले और मालूमात के लिए',scan:'हमारी ऐप के लिए QR स्कैन करें'}};
const QR='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARgAAAEYCAYAAACHjumMAAAAAklEQVR4AewaftIAAAnDSURBVO3BUbEd2qpF0RFqWcAGapCJGmwgIi8GLvmYRe118nprv37/IQA4YAKAIyYAOGICgCMmADhiAoAjJgA4YgKAIx/9hWfoXzbVuuQZ2ky1Np6hF1OtF56hzVRr4xm6NNV64RnaTLVeeIb+ZVOtjQkAjpgA4IgJAI6YAOCICQCOmADgiAkAjnz0aKr1zTxDlzxDm6nWi6nWxjO08Qxd8gy9mGptPEMbz9BmqrWZav2kqdY38wy9MAHAERMAHDEBwBETABwxAcAREwAcMQHAkY+OeYYuTbUueYY2U60XnqHNVOvFVGvjGXox1fpmnqEXU62f5Bm6NNW6ZAKAIyYAOGICgCMmADhiAoAjJgA4YgKAIx/hiWfoxVRr4xnaTLU2nqFLnqGfNNV64RnCHRMAHDEBwBETABwxAcAREwAcMQHAERMAHPkIT6ZaG8/Qi6nWxjO0mWptPEObqdbGMwT8LyYAOGICgCMmADhiAoAjJgA4YgKAIyYAOPLRsanWv8wzdMkztJlqbTxDLzxDm6nWxjO0mWpd8gxtplrfbKr1X2YCgCMmADhiAoAjJgA4YgKAIyYAOGICgCMfPfIM/X821dp4hr7ZVGvjGfpJnqHNVOuSZ2gz1XrhGfqXmQDgiAkAjpgA4IgJAI6YAOCICQCOmADgyK/ffwj/k2foxVRr4xl6MdXaeIZeTLUueYY2U62NZ+jFVAt3TABwxAQAR0wAcMQEAEdMAHDEBABHTABw5KO/8Axtplobz9A3m2ptplobz9ClqdbGM/STPEObqdZmqvViqrXxDG08Qy+mWhvP0Debal0yAcAREwAcMQHAERMAHDEBwBETABwxAcCRj/5iqrXxDP2kqdYLz9BmqrWZam08Q5up1sYztJlqbTxDm6nWxjP0wjN0aap1aar1k6ZaG8/QJc/QZqq1MQHAERMAHDEBwBETABwxAcAREwAcMQHAkY8eTbUueYZeeIYueYYuTbVeTLU2nqHNVGvjGdpMtV54hi5NtTaeoc1UazPVeuEZ2ky1Np6hjWdoM9V6YQKAIyYAOGICgCMmADhiAoAjJgA4YgKAIx/9hWfom3mGNlOtjWfo0lRr4xnaTLVeeIZeeIY2U62NZ2gz1dpMtTaeoc1Ua+MZ2ky1Np6hzVTrkmfom5kA4IgJAI6YAOCICQCOmADgiAkAjpgA4MhHfzHV+kmeoc1Ua+MZujTV+mZTrY1naDPV2niGNlOtF56hzVRr4xl64Rm65Bm6NNX6SSYAOGICgCMmADhiAoAjJgA4YgKAIyYAOPLr9x964BnaTLU2nqFLU61LnqEXU62NZ2gz1dp4hi5NtTaeof+yqdYLz9BmqvXCM7SZam08Qy+mWhsTABwxAcAREwAcMQHAERMAHDEBwBETABz59fsPHfIMvZhqvfAMvZhqbTxDm6nWxjO0mWp9M8/Qi6nWxjO0mWr9JM/QT5pqbTxDL6ZaL0wAcMQEAEdMAHDEBABHTABwxAQAR0wAcOSjL+cZejHV2niGXky1vplnaDPV2niGNlOtn+QZ2ky1/sumWhvP0Iup1iUTABwxAcAREwAcMQHAERMAHDEBwBETABz59fsPPfAMvZhqvfAMvZhqbTxD/7Kp1gvP0Iup1jfzDL2Yam08Qy+mWpc8Q5up1sYEAEdMAHDEBABHTABwxAQAR0wAcMQEAEc++gvP0Iup1sYztJlqvZhqbTxD32yq9cIz9MIztJlqbTxDG8/QpanWxjO0mWq98Ay9mGptPEMvplqXTABwxAQAR0wAcMQEAEdMAHDEBABHTABw5NfvP/TAM/RiqnXJM7SZam08Qy+mWj/JM3RpqvXNPEObqdZP8gy9mGptPEMvplovTABwxAQAR0wAcMQEAEdMAHDEBABHTABw5KNjU61LnqHNVOvFVOuFZ2gz1XrhGdpMtTaeoc1U64VnaDPV2niGvpln6Cd5hl5MtTaeoc1Ua2MCgCMmADhiAoAjJgA4YgKAIyYAOGICgCO/fv+hQ56hF1OtF56hzVRr4xnaTLUueYZ+0lRr4xnaTLU2nqHNVOuFZ+gnTbVeeIZeTLU2nqEXU62NCQCOmADgiAkAjpgA4IgJAI6YAOCICQCOfPQXnqHNVOvFVOuFZ2gz1dp4hi55hl5MtTaeoc1Ua+MZuuQZeuEZ2ky1NlOtjWdoM9V64RnaTLU2U62NZ+jFVGvjGXphAoAjJgA4YgKAIyYAOGICgCMmADhiAoAjv37/oYVnaDPV2niGNlOtS56hS1OtF56h/7Kp1iXP0KWp1sYztJlqXfIMbaZaLzxDm6nWCxMAHDEBwBETABwxAcAREwAcMQHAERMAHPno2FRr4xl6MdXaTLU2nqFvNtXaeIZeTLU2nqFLnqHNVGvjGbo01dp4hjZTrUueoRdTrY1naDPV2pgA4IgJAI6YAOCICQCOmADgiAkAjpgA4MhHP2yqtfEMbTxDl6ZaG8/Qi6nWN5tqbTxDm6nWpanWxjP0wjP0wjN0aar1zUwAcMQEAEdMAHDEBABHTABwxAQAR0wAcOSjv5hq/aSp1k/yDL2Yar3wDP0kz9BmqrXxDL3wDG2mWpup1qWp1iXP0AvP0GaqdckEAEdMAHDEBABHTABwxAQAR0wAcMQEAEc++gvP0L9sqrWZar3wDG2mWpup1gvP0MYzdGmq9cIz9MIz9JM8Q5up1jebar0wAcAREwAcMQHAERMAHDEBwBETABwxAcCRjx5Ntb6ZZ+iFZ+gneYZeTLW+mWdoM9XaeIZeTLU2nqEXU61LnqEXnqHNVOuFCQCOmADgiAkAjpgA4IgJAI6YAOCICQCOfHTMM3RpqvWTplobz9DGM3TJM/RiqrXxDG2mWpup1oup1sYzdMkz9M2mWi88Q5up1sYEAEdMAHDEBABHTABwxAQAR0wAcMQEAEc+wo+aar3wDL2Yar2Yar3wDL2Yan2zqdYLz9Alz9AlEwAcMQHAERMAHDEBwBETABwxAcAREwAc+QinplovPEObqdbGM7TxDG2mWi88Q5up1gvP0GaqtfEMbaZaLzxDL6ZaG8/Qi6nWJRMAHDEBwBETABwxAcAREwAcMQHAERMAHPn1+w8tPEObqdY38wxtplqXPEObqdYLz9CLqdbGM7SZar3wDG2mWhvP0Iup1jfzDF2aal0yAcAREwAcMQHAERMAHDEBwBETABwxAcCRjx55hv5lnqHNVOuSZ+iSZ2gz1dp4hjZTrc1Ua+MZ2ky1Np6hjWfo0lRr4xnaTLUueYY2U60XJgA4YgKAIyYAOGICgCMmADhiAoAjJgA48uv3HwKAAyYAOGICgCMmADhiAoAjJgA4YgKAIyYAOPJ/KS4YUSS0RkUAAAAASUVORK5CYII=';
const CSS=`.kzc{width:1080px;height:1920px;display:flex;flex-direction:column;background:#f9f6ea;color:#14532d;font-family:'Noto Sans Devanagari','Noto Nastaliq Urdu',sans-serif;line-height:1.6;text-align:center}
.kzc *{box-sizing:border-box;margin:0;padding:0}.kzc.ur{font-family:'Noto Nastaliq Urdu','Amiri',serif;line-height:2.2}
.kzc .hd{background:#14532d;color:#fff;padding:34px 40px 24px;border-bottom:10px solid #c9a24a}
.kzc .top{display:flex;align-items:center;gap:30px}.kzc .top img{width:196px;height:196px;border-radius:50%;background:#fff;padding:6px}
.kzc .top div{flex:1}.kzc .nm{font-size:54px;font-weight:700;line-height:1.5}.kzc.ur .nm{line-height:2}.kzc .pl{font-size:32px}
.kzc .tg{background:#fff8e1;color:#14532d;border-radius:22px;font-size:34px;font-weight:700;padding:10px 20px 18px;margin-top:22px}
.kzc .md{display:inline-block;background:#14532d;color:#fff;border-radius:40px;padding:0 40px}
.kzc .mn{flex:1;min-height:0;position:relative;margin:34px;border:4px solid #c9a24a;border-radius:30px;background:#fffdf6;display:flex;flex-direction:column;padding:16px 34px 26px;overflow:hidden}
.kzc .wm{position:absolute;width:760px;left:50%;top:50%;margin:-380px 0 0 -380px;opacity:.08}
.kzc h3{position:relative;font-size:46px;font-weight:700;border-bottom:3px solid #c9a24a;padding-bottom:8px}
.kzc h3 small{font-size:28px;color:#8a6a14;display:block;direction:ltr}
.kzc .bd{position:relative;flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center}
.kzc .fl{display:flow-root;color:#1f2937;font-size:calc(36px*var(--s,1))}
.kzc .fl p{padding:6px 0}
.kzc .kza{font-family:'Amiri Quran','Amiri',serif;font-size:calc(54px*var(--s,1));line-height:2.3;color:#10231a;padding:6px 0}
.kzc .kzl{color:#8a6a14;font-size:28px;border-top:2px solid #c9a24a;margin-top:12px}
.kzc .kzn{display:flex;gap:16px;text-align:start;padding:8px 0;border-bottom:2px dashed #d9c48c}.kzc .kzn b{flex:0 0 1.8em}.kzc .kzn span{flex:1}
.kzc ul{list-style:none}.kzc li{padding:10px 0;border-bottom:2px dashed #d9c48c}
.kzc .two{display:grid;grid-auto-flow:column;column-gap:30px}
.kzc .two div{display:flex;align-items:center;gap:18px;border-bottom:2px dashed #d9c48c;font-family:'Amiri Quran','Noto Sans Devanagari','Noto Nastaliq Urdu',serif;font-size:calc(46px*var(--s,1));text-align:start;padding:6px 0}
.kzc.ur .two div{font-family:'Amiri Quran','Noto Nastaliq Urdu',serif}
.kzc .two b{flex:0 0 60px;height:60px;border-radius:50%;background:#14532d;color:#fff;font:700 28px/60px sans-serif;text-align:center}
.kzc table{width:100%;table-layout:fixed;border-collapse:collapse;font-size:28px}.kzc th,.kzc td{border:2px solid #c9a24a;padding:10px 0}.kzc th{background:#f4ecd2;color:#14532d;font-size:23px}.kzc tr>*:first-child{width:120px}
.kzc td i{font-style:normal;display:inline-block;min-width:46px;height:46px;line-height:42px;border:3px solid #14532d;border-radius:50%}
.kzc .bk{background-position:center;background-size:100% 100%;background-repeat:no-repeat;margin:8px auto}
.kzc .ft{background:#14532d;color:#fff;display:flex;align-items:center;gap:34px;padding:26px 40px;border-top:10px solid #c9a24a}
.kzc .ft img{width:250px;height:250px;border-radius:18px}.kzc .ft div{flex:1}.kzc .ft p{font-size:31px}
.kzc .ft .ph{direction:ltr;font:700 68px/1.5 'Poppins',sans-serif;background:#c9a24a;color:#0d2e1a;border-radius:60px;margin:8px 0}
.kzc .ln{direction:ltr;font:22px/1.4 sans-serif;background:#0d3b20;color:#fff;padding:14px}`;
const ur=()=>typeof LG!=='string'||LG==='ur';
const blobURL=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)});
let logo,fonts,style;
/* कार्ड तस्वीर बनता है, इसलिए लोगो और फ़ॉन्ट उसके अंदर ही रखने पड़ते हैं */
async function assets(){
  if(!style){style=document.createElement('style');style.textContent=CSS;document.head.append(style)}
  if(!logo)logo=await blobURL(await(await fetch('icon-512.png')).blob());
  if(fonts===undefined){
    try{
      let css='';
      for(const l of document.querySelectorAll('link[href*="fonts.googleapis.com/css"]')){
        const t=await(await fetch(l.href)).text();
        for(const m of t.matchAll(/\/\*\s*(arabic|devanagari|latin)\s*\*\/\s*(@font-face\s*\{[^}]*\})/g))
          if(/Amiri|Nastaliq|Devanagari|Poppins/.test(m[2]))css+=m[2];
      }
      const got={};
      await Promise.all([...new Set([...css.matchAll(/url\((https:[^)]+)\)/g)].map(m=>m[1]))].map(async u=>{const r=await fetch(u);if(!r.ok)throw 0;got[u]=await blobURL(await r.blob())}));
      fonts=css.replace(/url\((https:[^)]+)\)/g,(a,u)=>'url('+got[u]+')');
      if(!css)fonts=undefined;
    }catch(e){fonts=undefined} /* इंटरनेट न हो तो फ़ोन के फ़ॉन्ट से बनेगा, अगली बार फिर कोशिश */
  }
  await Promise.all(["'Amiri Quran'","'Noto Nastaliq Urdu'","'Noto Sans Devanagari'"].map(f=>document.fonts.load('40px '+f,'بِسْمِ क़').catch(()=>{})));
}
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
function card(title){
  const L=ur()?INFO.ur:INFO.hi,c=el('div','kzc'+(ur()?' ur':''));c.dir=ur()?'rtl':'ltr';
  c.innerHTML=`<div class="hd"><div class="top"><img src="${logo}"><div><p class="nm">${L.name}</p><p class="pl">${L.place}</p></div></div><div class="tg"><p>${L.tag}</p><p class="md">${L.mode}</p></div></div>
<div class="mn"><img class="wm" src="${logo}"><h3><span></span><small></small></h3><div class="bd"><div class="fl"></div></div></div>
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
function pages(list,title){
  const host=el('div');host.style.cssText='position:fixed;left:-3000px;top:0;visibility:hidden';document.body.append(host);
  const out=[];let c,fl,bd;
  const fresh=()=>{c=card(title);host.replaceChildren(c);fl=c.querySelector('.fl');bd=c.querySelector('.bd');c.querySelector('h3 small').textContent='0/0';out.push(c)};
  const fits=()=>fl.offsetHeight<=bd.clientHeight;
  const size=b=>{const w=Math.min(fl.clientWidth,(bd.clientHeight-20)*b.dataset.r);b.style.width=w+'px';b.style.height=w/b.dataset.r+'px'};
  function add(u){
    const node=u.two?grid(u.two):u.node.cloneNode(true);fl.append(node);
    if(node.classList.contains('bk'))size(node);
    if(fits())return;
    node.remove();
    if(fl.children.length){fresh();return add(u)}
    /* अकेला टुकड़ा भी न आए तो उसे आधा करो */
    if(u.two&&u.two.length>2){const h=Math.ceil(u.two.length/4)*2;add({two:u.two.slice(0,h)});add({two:u.two.slice(h)});return}
    const h=u.node&&u.node.innerHTML;
    if(h){
      let parts=h.split(/(<br\s*\/?>)/),sep='';
      if(parts.length<3){parts=u.node.textContent.split(/\s+/);sep=' '}
      if(parts.length>1){const m=Math.ceil(parts.length/2);[parts.slice(0,m),parts.slice(m)].forEach(p=>{const x=u.node.cloneNode(false);x.innerHTML=p.join(sep);add({node:x})});return}
    }
    fl.append(node);
  }
  fresh();list.forEach(add);
  /* थोड़ा मवाद हो तो अक्षर बड़े करो */
  if(out.length===1)for(const s of [1.5,1.35,1.2,1.1,1]){fl.style.setProperty('--s',s);if(fits())break}
  out.forEach((p,i)=>{const s=p.querySelector('h3 small');if(out.length>1)s.textContent=(i+1)+'/'+out.length;else s.remove()});
  host.remove();return out;
}
async function png(c){
  const x=new XMLSerializer().serializeToString(c);
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920"><style>${(fonts||'')+CSS}</style><foreignObject width="1080" height="1920">${x}</foreignObject></svg>`;
  const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await img.decode();
  const v=document.createElement('canvas');v.width=1080;v.height=1920;const g=v.getContext('2d');
  g.drawImage(img,0,0);await new Promise(r=>setTimeout(r,350));g.drawImage(img,0,0); /* दूसरी बार: अंदर के फ़ॉन्ट/तस्वीरें पक्के लग जाएँ */
  return new Promise((ok,no)=>v.toBlob(b=>b?ok(b):no(new Error('png')),'image/png'));
}
async function make(d){
  await assets();
  const title=d.querySelector('summary').textContent,list=pages(units(d.querySelector('.kzpg'),d.closest('#kz').dataset.c),title),files=[];
  for(let i=0;i<list.length;i++)files.push(new File([await png(list[i])],'AlNoor-'+Date.now()+'-'+(i+1)+'.png',{type:'image/png'}));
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
    const u=ur(),bar=el('div','kzact'),dl=el('button','','⬇ '+(u?'ڈاؤن لوڈ':'डाउनलोड')),sh=el('button','','📤 '+(u?'شیئر':'शेयर')),msg=el('small');
    dl.type=sh.type='button';bar.append(dl,sh,msg);pg.prepend(bar);
    let ready,at=0;
    const run=async share=>{
      dl.disabled=sh.disabled=true;msg.textContent=u?'کارڈ بن رہا ہے…':'कार्ड बन रहा है…';
      try{
        ready=ready||make(d);const r=await ready;msg.textContent='';
        const L=u?INFO.ur:INFO.hi,group=r.files.slice(at,at+10);
        if(share&&navigator.canShare&&navigator.canShare({files:group})){
          try{
            await navigator.share({files:group,text:`${r.title}\n${L.tag} (${L.mode})\n📞 ${INFO.phone}\n${INFO.link}`});
            at=at+10<r.files.length?at+10:0;
            if(at)msg.textContent=u?'باقی کارڈ کے لیے دوبارہ شیئر دبائیں':'बाक़ी कार्ड के लिए दोबारा शेयर दबाएँ';
          }catch(e){if(e.name==='NotAllowedError')msg.textContent=u?'کارڈ تیار ہے، دوبارہ شیئر دبائیں':'कार्ड तैयार है, दोबारा शेयर दबाएँ';else if(e.name!=='AbortError')throw e}
        }else{
          await save(r.files);msg.textContent=(u?'ڈاؤن لوڈ ہو گیا':'डाउनलोड हो गया')+(r.files.length>1?' ('+r.files.length+')':'');
        }
      }catch(e){ready=null;console.error(e);msg.textContent=u?'کارڈ نہیں بنا، دوبارہ کوشش کریں':'कार्ड नहीं बना, दोबारा कोशिश करें'}
      dl.disabled=sh.disabled=false;
    };
    dl.onclick=()=>run(false);sh.onclick=()=>run(true);
  });
};
})();
