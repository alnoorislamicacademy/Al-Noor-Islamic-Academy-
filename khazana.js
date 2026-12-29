/* पढ़ने का ख़ज़ाना — सिर्फ़ पढ़ने के लिए। मवाद mahfuzat.html से आता है। */
(function(){'use strict';
/* ===== नया मवाद यहाँ डालें (AI के लिए): key के आगे [['हिंदी नाम','اردو نام','عربی متن','हिंदी तर्जुमा','اردو ترجمہ'], ...]
   मवाद डालते ही "जल्द आ रहा है" ख़ुद हट जाएगा। ===== */
const EXTRA={wazu:[],masail:[],adab:[],sunnat:[],waqiat:[]};
const CATS=[['kalima','کلمے','कलिमे',/कलमे|ईमान/],['namaz','نماز','नमाज़',/कलमात-ए-नमाज़|जनाज़ा|ईदैन|रकअत/],
['dua','دعائیں','दुआएँ',/दुआ/],['hadith','احادیث','अहादीस',/हदीस|अहादीस/],['wazu','وضو و غسل','वुज़ू व ग़ुस्ल',/वुज़ू|ग़ुस्ल/],
['masail','مسائل','मसाइल',/मसाइल/],['adab','آداب','आदाब',/आदाब|अख़लाक़/],['sunnat','سنتیں','सुन्नतें',/सुन्नत/],['waqiat','واقعات','वाक़िआत',/वाक़|सीरत/],['asma','اسمائے حسنیٰ','अस्मा-ए-हुस्ना',/(?!)/],['mahine','اسلامی مہینے','इस्लामी महीने',/(?!)/],['rakat','رکعتیں','रकअतें',/(?!)/],
['kalimat','مسنون کلمات','मसनून कलमात',/मसनून कलमात/],['taqrir','تقریر','तक़रीर',/तक़रीर/],['hamd','حمد و نعت','हम्द व नात',/हम्द/],['kitab','دینی کتابیں','दीनी किताबें',/दीनी किताब/],['other','مزید','और',null]];
/* हिस्से से अलग, चीज़ के नाम से खाना (यह पहले लगता है) */
const ONE=[['wazu',/^किताब: (तयम्मुम|वुज़ू का तरीक़ा|ग़ुस्ल का)/],['kalima',/^किताब: सिफ़त-ए-ईमान/],['namaz',/^किताब: (औरतों की नमाज़|अज़ान|नमाज़ का|वित्र|सलातुत|जनाज़े|आख़िरी दरूद|रब्बना|फ़र्ज़ों)/],['asma',/अस्मा-ए-हुस्ना/],['mahine',/महीनों के नाम/],['rakat',/रकअत/],['dua',/^आयतुल कुर्सी|^नमाज़ के बाद/]];
/* मसनून कलमात: किताब के पन्ने की तस्वीर (bk37 से bk76) की जगह साफ़ लिखा हुआ मतन। ग़लती दिखे तो यहीं ठीक करें।
   क्रम: अरबी, कब पढ़ें (اردو), कब पढ़ें (हिंदी) */
const KAL=[["اَللّٰهُ اَكْبَرُ","اونچی جگہ پر چڑھتے ہوئے","ऊँची जगह पर चढ़ते हुए"],
["سُبْحَانَ اللّٰهِ","نیچے اترتے ہوئے","नीचे उतरते हुए"],
["بِسْمِ اللّٰهِ","ہر اچھا کام شروع کرتے وقت","हर अच्छा काम शुरू करते वक़्त"],
["اَلْحَمْدُ لِلّٰهِ","کوئی نعمت حاصل ہو","कोई नेमत हासिल हो"],
["مَا شَاءَ اللّٰهُ","کوئی چیز اچھی لگے","कोई चीज़ अच्छी लगे"],
["سُبْحَانَ اللّٰهِ","کسی بات پر تعجب ہو","किसी बात पर तअज्जुब हो"],
["اِنْ شَاءَ اللّٰهُ","کسی کام کا ارادہ کرتے وقت","किसी काम का इरादा करते वक़्त"],
["اَلْحَمْدُ لِلّٰهِ عَلٰى كُلِّ حَالٍ","چھینک آنے پر","छींक आने पर"],
["يَرْحَمُكَ اللّٰهُ","چھینک کا جواب","छींक का जवाब"],
["يَهْدِيْكُمُ اللّٰهُ وَيُصْلِحُ بَالَكُمْ","چھینکنے والا پھر یہ دعا پڑھے","फिर छींकने वाला यह दुआ पढ़े"],
["اِنَّا لِلّٰهِ وَاِنَّا اِلَيْهِ رَاجِعُوْنَ","کوئی چیز گم ہو جائے یا غم کی خبر ملے","कोई चीज़ गुम हो जाए या ग़म की ख़बर मिले"],
["جَزَاكُمُ اللّٰهُ خَيْرًا","جب کوئی اچھا سلوک کرے یا ہدیہ دے تو","जब कोई अच्छा सुलूक करे या हदिया दे तो"],
["لَا بَأْسَ طَهُوْرٌ اِنْ شَاءَ اللّٰهُ","بیمار پُرسی کے وقت","बीमार-पुर्सी के वक़्त"],
["بِسْمِ اللّٰهِ وَبِاللّٰهِ وَعَلٰى مِلَّةِ رَسُوْلِ اللّٰهِ","میت کو قبر میں اتارے تو پڑھے","मय्यित को क़ब्र में उतारे तो पढ़े"],
["مِنْهَا خَلَقْنَاكُمْ","قبر پر مٹی کی پہلی مٹھی ڈالتے وقت پڑھے","क़ब्र पर मिट्टी की पहली मुट्ठी डालते वक़्त पढ़े"],
["وَفِيْهَا نُعِيْدُكُمْ","دوسری مٹھی ڈالتے وقت پڑھے","दूसरी मुट्ठी डालते वक़्त पढ़े"],
["وَمِنْهَا نُخْرِجُكُمْ تَارَةً اُخْرٰى","تیسری مٹھی ڈالتے وقت پڑھے","तीसरी मुट्ठी डालते वक़्त पढ़े"],
["اَعُوْذُ بِاللّٰهِ مِنَ الشَّيْطَانِ الرَّجِيْمِ","جب غصہ آئے تو","जब ग़ुस्सा आए तो"],
["اَضْحَكَ اللّٰهُ سِنَّكَ","جب کسی کو ہنستا ہوا دیکھے تو","जब किसी को हँसता हुआ देखे तो"],
["مَا شَاءَ اللّٰهُ لَا قُوَّةَ اِلَّا بِاللّٰهِ","جب اچھی چیز دیکھے تو","जब अच्छी चीज़ देखे तो"],
["اَلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ","جب کسی مسلمان سے ملے تو","जब किसी मुसलमान से मिले तो"],
["وَعَلَيْكُمُ السَّلَامُ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ","سلام کا جواب","सलाम का जवाब"],
["عَلَيْكَ وَعَلَيْهِ السَّلَامُ","غائبانہ سلام کا جواب اس طرح دیں","ग़ायबाना सलाम का जवाब इस तरह दें"],
["يَغْفِرُ اللّٰهُ لَنَا وَلَكُمْ","مصافحہ کرتے وقت","मुसाफ़ा करते वक़्त"],
["اَلسَّلَامُ عَلَيْنَا وَعَلٰى عِبَادِ اللّٰهِ الصَّالِحِيْنَ","اگر گھر خالی ہو تو اِس طرح سلام کریں","अगर घर ख़ाली हो तो इस तरह सलाम करें"],
["لَا حَوْلَ وَلَا قُوَّةَ اِلَّا بِاللّٰهِ","حَيَّ عَلَى الصَّلٰوةِ کا جواب","हय्या अलस्सलाह का जवाब"],
["لَا حَوْلَ وَلَا قُوَّةَ اِلَّا بِاللّٰهِ","حَيَّ عَلَى الْفَلَاحِ کا جواب","हय्या अलल-फ़लाह का जवाब"],
["صَدَقْتَ وَبَرَرْتَ","اَلصَّلٰوةُ خَيْرٌ مِّنَ النَّوْمِ کا جواب<br>(آپ نے سچ کہا اور بھلائی کا کام کیا۔)","अस्सलातु ख़ैरुम-मिनन-नौम का जवाब<br>(आप ने सच कहा और भलाई का काम किया।)"],
["اَقَامَهَا اللّٰهُ وَاَدَامَهَا","قَدْ قَامَتِ الصَّلٰوةُ کا جواب","क़द क़ामतिस्सलाह का जवाब"],
["اَللّٰهُ اَكْبَرُ","کسی جگہ آگ لگی دیکھے","किसी जगह आग लगी देखे"],
["اَعُوْذُ بِاللّٰهِ مِنَ الشَّيْطَانِ الرَّجِيْمِ","گدھے یا کتے کی آواز سنے تو پڑھے","गधे या कुत्ते की आवाज़ सुने तो पढ़े"],
["اَللّٰهُمَّ اِنِّيْ اَسْئَلُكَ مِنْ فَضْلِكَ","جب مرغ کی آواز سنے تو کہے","जब मुर्ग़ की आवाज़ सुने तो कहे"],
["قَدَّرَ اللّٰهُ وَمَا شَاءَ فَعَلَ","جب کوئی ناپسند بات پیش آئے تو کہے","जब कोई नापसंद बात पेश आए तो कहे"],
["اَلْحَمْدُ لِلّٰهِ الَّذِيْ بِنِعْمَتِهٖ تَتِمُّ الصَّالِحَاتُ","جب کسی اچھی چیز کو دیکھے تو پڑھے","जब किसी अच्छी चीज़ को देखे तो पढ़े"],
["اَلْحَمْدُ لِلّٰهِ عَلٰى كُلِّ حَالٍ","جب ناپسندیدہ چیز دیکھے تو پڑھے","जब नापसंदीदा चीज़ देखे तो पढ़े"],
["يَاذَا الْجَلَالِ وَالْإِكْرَامِ","دعا مانگتے وقت زیادہ سے زیادہ پڑھیں","दुआ माँगते वक़्त ज़्यादा से ज़्यादा पढ़ें"],
["الْحَمْدُ لِلّٰهِ، اللّٰهُمَّ كَمَا حَسَّنْتَ خَلْقِيْ فَحَسِّنْ خُلُقِيْ","آئینہ میں دیکھے تو پڑھے","आईना देखे तो पढ़े"],
["صَلَّى اللّٰهُ عَلَيْهِ وَسَلَّمَ","حضور ﷺ کا مبارک نام آئے تو پڑھے","हुज़ूर ﷺ का मुबारक नाम आए तो पढ़े"],
["عَلَيْهِ السَّلَامُ","کسی نبی یا رسول کا نام آئے تو پڑھے","किसी नबी या रसूल का नाम आए तो पढ़े"],
["رَضِيَ اللّٰهُ عَنْهُ<br>رَضِيَ اللّٰهُ عَنْهَا","صحابی کا نام آئے تو پڑھے<br>صحابیہ کا نام آئے تو پڑھے","सहाबी का नाम आए तो पढ़े<br>सहाबिया का नाम आए तो पढ़े"]];
let data,box;
  /* अरबी मतन न हो तो यह आम बात है, तर्जुमा नहीं: बिना सुर्ख़ी के दिखाएँ */
  function plain(v){const m=v.match(/(<br\s*\/?>\s*)*<(small|span)[\s\S]*$/),note=m?m[0].replace(/^(<br\s*\/?>\s*)+/,''):'',t=m?v.slice(0,m.index):v;
    /* गिनती वाली सूची: हर नंबर एक सीध में, अगली लाइन भी मतन के नीचे से */
    const g=t.split(/<br\s*\/?>/),re=/^\s*(\d+)\.\s*/;
    if(g.filter(y=>re.test(y)).length>1)return g.map(y=>{const n=y.match(re);return n?'<div class="kzn"><b>'+n[1]+'.</b><span>'+y.slice(n[0].length)+'</span></div>':'<p>'+y+'</p>'}).join('')+(note?'<p>'+note+'</p>':'');
    const a=t.split(/[،,]\s*|<br\s*\/?>/).map(y=>y.trim()).filter(Boolean);
    const list=a.length>2&&a.every(y=>y.length<60&&!y.includes('<')&&y.split('(').length===y.split(')').length);
    return (list?'<ul class="kzu">'+a.map(y=>'<li>'+y+'</li>').join('')+'</ul>':'<p>'+t+'</p>')+(note?'<p>'+note+'</p>':'')}
/* रकअतों का नक़्शा, किताब (मुआविन-ए-नमाज़ पन्ना 38) की तरह। नंबर mahfuzat.html की लाइनों से आते हैं:
   "नाम: 4 सुन्नत*, 4 फ़र्ज़ = 8" (* = मुअक्कदा, दायरा)। कोई लाइन समझ न आए तो सादा मतन दिखता है */
function naqsha(t){
  const N=s=>s.normalize('NFD'),num=s=>s.replace(/[۰-۹]/g,d=>d.charCodeAt(0)-1776).replace(/[०-९]/g,d=>d.charCodeAt(0)-2406);
  const COL=['s','f','s','n','s','w','n'],KIND=[['s',/^(سنت|सुन्नत)/],['f',/^(فرض|फ़र्ज़)/],['n',/^(نفل|नफ़्ल)/],['w',/^(وتر|वित्र)/]].map(k=>[k[0],new RegExp(N(k[1].source))]);
  const rows=[],rest=[];
  for(const line of t.split(/<br\s*\/?>/)){
    const m=num(N(line)).match(/^\s*([^:]+):\s*(\d.*?)\s*=\s*(\d+)\s*[۔।.]?\s*$/);
    if(!m){if(/=/.test(line))return plain(t);rest.push(line);continue}
    const c=['','','','','','',''];let at=0;
    for(const part of m[2].split(/[،,]/)){
      const p=part.trim().match(/^(\d+)\s*(.+?)\s*(\*?)$/),k=p&&KIND.find(x=>x[1].test(p[2])),i=k?COL.indexOf(k[0],at):-1;
      if(i<0)return plain(t);
      c[i]=p[1]+p[3];at=i+1;
    }
    rows.push([m[1],c,m[3]]);
  }
  if(!rows.length)return plain(t);
  const cell=v=>!v?'·':v.endsWith('*')?'<i>'+v.slice(0,-1)+'</i>':v,S=T('سنت','सुन्नत'),F=T('نفل','नफ़्ल');
  const head=[T('نماز','नमाज़'),S,T('فرض','फ़र्ज़'),S,F,S,T('وتر','वित्र'),F,T('میزان','कुल')];
  return '<table class="kzt"><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr>'+rows.map(r=>'<tr><th>'+r[0]+'</th>'+r[1].map(v=>'<td>'+cell(v)+'</td>').join('')+'<td>'+r[2]+'</td></tr>').join('')+'</table>'+rest.map(y=>'<p>'+y.replace(/\s*\([^)]*\*[^)]*\)/,'')+'</p>').join('')}
const ur=()=>typeof LG!=='string'||LG==='ur', T=(u,h)=>ur()?u:h;
async function load(){
  const h=await(await fetch('mahfuzat.html')).text();
  const src=h.match(/<script>\s*(var L=1[\s\S]*?)<\/script>/)[1].replace(/draw\(\);\s*$/,'');
  const el={addEventListener(){}},doc={getElementById:()=>el,addEventListener(){}};
  const d=new Function('document','localStorage','window','location',src+';return{N:N,C:C}')(doc,{getItem:()=>null,setItem(){}},el,{hash:''});
  d.css=(h.match(/\.bk\d*\{[^}]*\}/g)||[]).join('');return d;
}
function items(cat){
  const seen={},out=[];
  data.N.forEach((lv,d)=>lv.forEach((s,i)=>{
    const sec=CATS.find(c=>!c[3]||c[3].test(s[0]))[0];
    s[2].forEach((x,j)=>{if(((ONE.find(o=>o[1].test(x[0]))||[])[0]||sec)!==cat)return;const v=data.C[d+'.'+i+'.'+j]||data.C[x[0]];if(v&&!seen[x[0]]){seen[x[0]]=1;const p=v.split('|');
      /* तर्जुमा अगर असल मतन ही का दोहराव हो तो न दिखाएँ */
      const n=t=>(t||'').normalize('NFD').replace(/[^\p{L}]|\u0640/gu,'').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[هةھۃ]/g,'ہ');
      if(n(p[2])&&n(p[0])===n(p[2]))p[1]=p[2]='';
      const k=cat==='kalimat'&&p[0].match(/class="bk bk(\d+)"/),t=k&&KAL[k[1]-37];
      out.push(t?[x[0],x[1],t[0],t[2],t[1],1]:[x[0],x[1],...p])}});
  }));
  return out.concat(EXTRA[cat]||[]);
}
/* बॉक्स पर गिनती: मसाइल और वुज़ू में अंदर की हर नंबर वाली बात गिनी जाती है */
const UNIT={kalima:['کلمے','कलिमे'],namaz:['چیزیں','चीज़ें'],dua:['دعائیں','दुआएँ'],hadith:['حدیثیں','हदीसें'],wazu:['باتیں','बातें'],masail:['مسئلے','मसले'],asma:['نام','नाम'],mahine:['مہینے','महीने'],kalimat:['کلمات','कलमात'],taqrir:['تقریریں','तक़रीरें'],hamd:['کلام','कलाम'],kitab:['کتابیں','किताबें']};
function count(cat){
  const list=items(cat);
  if(cat==='asma')return list.length?99:0;
  if(cat==='mahine')return list.reduce((n,x)=>n+String(x[2]||'').split(/[،,]/).filter(y=>y.trim()).length,0)||list.length;
  if(cat!=='masail'&&cat!=='wazu')return list.length;
  return list.reduce((n,x)=>n+(String(x[3]||'').match(/(^|<br\s*\/?>)\s*\d+\./g)||[1]).length,0);
}
function badge(cat){const n=count(cat);return n?'<em>'+n+' '+T(...(UNIT[cat]||['چیزیں','चीज़ें']))+'</em>':'<small>'+T('جلد','जल्द')+'</small>'}
function show(cat){
  const b=box.querySelector('.kzb');box.dataset.c=cat||'';box.dir=ur()?'rtl':'ltr';
  box.querySelector('h2').textContent=cat?T(...CATS.find(c=>c[0]===cat).slice(1,3)):T('پڑھنے کا خزانہ','पढ़ने का ख़ज़ाना');
  const soon='<p class="kzs">'+T('جلد آ رہا ہے، ان شاء اللہ','जल्द आ रहा है, इन शा अल्लाह')+'</p>';
  if(!cat){b.innerHTML='<div class="kzg">'+CATS.filter(c=>c[0]!=='other'||items('other').length).map(c=>'<button data-c="'+c[0]+'">'+T(c[1],c[2])+badge(c[0])+'</button>').join('')+'</div>';return}
  b.innerHTML=items(cat).map(x=>'<details><summary>'+x[ur()?1:0]+'</summary><div class="kzpg">'+(x[2]?'<div class="kza" dir="rtl">'+x[2]+'</div>'+(x[ur()?4:3]?'<div class="kzl"><span>'+(x[5]?T('کب پڑھیں','कब पढ़ें'):T('ترجمہ','तर्जुमा'))+'</span></div><p>'+x[ur()?4:3]+'</p>':''):(x[0]==='किताब: रकअतों का नक़्शा'?naqsha:plain)(x[ur()?4:3]||''))+'</div></details>').join('')||soon;
  /* खाने में एक ही चीज़ हो तो सीधे खुली दिखे */
  const d=b.querySelectorAll('details');if(d.length===1){d[0].open=true;d[0].querySelector('summary').style.display='none'}
  if(window.kzButtons)kzButtons(b);
  box.scrollTop=0;
}
const push=()=>history.pushState({kz:1},'');
function back(){if(box.dataset.c)show('');else{box.remove();box=null}}
/* मोबाइल का Back: पहले खाना बंद, फिर ख़ज़ाना। app.js से पहले लगता है */
addEventListener('popstate',e=>{if(box){e.stopImmediatePropagation();back()}},true);
async function ensure(){
  if(data)return;data=await load();
  const l=document.createElement('link');l.rel='stylesheet';l.href='mahfuzat-img.css';const s=document.createElement('style');s.textContent=data.css;const q=document.createElement('link');q.rel='stylesheet';q.href='https://fonts.googleapis.com/css2?family=Amiri+Quran&display=swap';
  document.head.append(q,s,l);
}
window.kzList=async()=>{await ensure();return CATS.flatMap(c=>items(c[0]).map(x=>({id:c[0],cat:c[1]+' '+c[2],hi:x[0],ur:x[1],extra:/</.test(x[2]||'')?'':x.slice(2,5).join(' ')})))};
window.openKhazana=async function(cat,name){
  if(box)box.remove();
  box=document.createElement('div');box.id='kz';
  box.innerHTML='<style>#kz{position:fixed;inset:0;z-index:9999;overflow:auto;background:#f9f6ea;color:#14532d;padding:0 12px 24px}#kz header{position:sticky;top:0;background:#f9f6ea;display:flex;gap:12px;align-items:center;padding:10px 0}#kz h2{margin:0;font-size:20px}#kz button{font:inherit;background:#fff;color:#14532d;border:2px solid #c9a24a;border-radius:14px;padding:8px 14px}#kz .kzg{display:grid;grid-template-columns:1fr 1fr;gap:10px}#kz .kzg button{padding:22px 6px;font-weight:700}#kz small{display:block;opacity:.6}#kz details{background:#fff;border:1px solid #c9a24a;border-radius:12px;padding:10px;margin:8px 0}#kz summary{font-weight:700}#kz .kzpg{margin-top:10px;border:3px double #c9a24a;border-radius:10px;padding:14px 12px;background:#fffdf6}#kz .kza{font-family:"Amiri Quran","Amiri",serif;font-size:26px;line-height:2.3;text-align:justify;text-align-last:center;color:#10231a}#kz .kzl{display:flex;align-items:center;gap:10px;margin:14px 0 6px;color:#8a6a14;font-size:14px}#kz .kzl:before,#kz .kzl:after{content:"";flex:1;border-top:1px solid #c9a24a}#kz .kzpg p{margin:0;text-align:justify;text-align-last:center;line-height:2;color:#1f2937}#kz .kzu{margin:0;padding:0;list-style:none;color:#1f2937}#kz .kzu li{padding:8px 4px;line-height:2;border-bottom:1px solid #eadfbe}#kz .kzu li:last-child{border-bottom:0}#kz .kzu li:before{content:"◆";color:#c9a24a;font-size:10px;margin-inline-end:10px}#kz .kzn{display:flex;gap:8px;text-align:start;line-height:2;color:#1f2937;padding:3px 0}#kz .kzn b{flex:0 0 2em;font-weight:400}#kz .kzn span{flex:1}#kz .kzt{width:100%;table-layout:fixed;border-collapse:collapse;text-align:center;color:#1f2937;font-size:14px;margin-bottom:12px}#kz .kzt th,#kz .kzt td{border:1px solid #c9a24a;padding:8px 0;line-height:1.8;text-align:center}#kz .kzt tr>*:first-child{width:44px}#kz .kzt th{font-size:11px;background:#f4ecd2;color:#14532d}#kz .kzt i{font-style:normal;display:inline-block;width:22px;height:22px;line-height:22px;border:1.5px solid #14532d;border-radius:50%;text-align:center}#kz .kzpg:has(.kzt){padding:10px 3px}#kz .kzs{text-align:center;padding:40px 0}#kz .bk{height:auto;min-width:0;transform:none}#kz .kzg em{display:table;margin:6px auto 0;background:#14532d;color:#fff;border-radius:20px;padding:0 12px;font-style:normal;font-size:13px;font-weight:400}#kz .kzact{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;margin-bottom:10px}#kz .kzact button{font-size:13px;padding:3px 12px}#kz .kzact small{width:100%;text-align:center}</style><header><button class="kzx">←</button><h2></h2></header><div class="kzb">…</div>';
  box.onclick=e=>{const t=e.target.closest('button');if(!t)return;if(t.className==='kzx')back();else if(t.dataset.c){show(t.dataset.c);push()}};
  document.body.appendChild(box);push();
  try{
    await ensure();
    if(box){show('');if(cat){show(cat);push();const i=items(cat).findIndex(x=>x[0]===name),d=box.querySelectorAll('details')[i];if(d){d.open=true;d.scrollIntoView({block:'center'})}}}
  }catch(e){if(box)box.querySelector('.kzb').textContent=T('مواد نہیں کھلا، انٹرنیٹ دیکھ کر دوبارہ کھولیں','मवाद नहीं खुला, इंटरनेट देखकर दोबारा खोलें')}
};
})();
