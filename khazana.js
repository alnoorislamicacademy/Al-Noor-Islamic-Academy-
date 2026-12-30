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
      out.push(p[0].includes('class="kw"')&&p[1]?[x[0],x[1],...p,1]:[x[0],x[1],...p])}});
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
/* कार्ड पर छपने वाला पूरा नाम [हिंदी, اردو] — ताकि अकेले कार्ड देख कर भी बात समझ आए। ऐप की सूची में नाम पहले जैसा रहता है। */
const CARD={"masail|शराइत (7)":["नमाज़ की शराइत (7)","نماز کی شرائط"],
"masail|फ़राइज़ / अरकान (7)":["नमाज़ के फ़राइज़ / अरकान (7)","نماز کے فرائض و ارکان"],
"masail|वाजिबात":["नमाज़ के वाजिबात","نماز کے واجبات"],
"masail|सुनन":["नमाज़ की सुन्नतें","نماز کی سنتیں"],
"masail|नमाज़ के मुस्तहब्बात":["नमाज़ के मुस्तहब्बात","نماز کے مستحبات"],
"masail|मुफ़सिदात":["नमाज़ तोड़ने वाली चीज़ें","نماز توڑنے والی چیزیں"],
"masail|नमाज़ के मकरूहात":["नमाज़ के मकरूहात","نماز کے مکروہات"],
"wazu|फ़राइज़ (4)":["वुज़ू के फ़राइज़ (4)","وضو کے فرائض"],
"wazu|सुन्नतें":["वुज़ू की सुन्नतें","وضو کی سنتیں"],
"wazu|मुस्तहब्बात":["वुज़ू के मुस्तहब्बात","وضو کے مستحبات"],
"wazu|मकरूहात":["वुज़ू के मकरूहात","وضو کے مکروہات"],
"wazu|वुज़ू तोड़ने वाली चीज़ें":["वुज़ू तोड़ने वाली चीज़ें","وضو توڑنے والی چیزیں"],
"wazu|फ़राइज़ (3)":["ग़ुस्ल के फ़राइज़ (3)","غسل کے فرائض"],
"wazu|ग़ुस्ल की सुन्नतें":["ग़ुस्ल की सुन्नतें","غسل کی سنتیں"],
"namaz|सना":["नमाज़ की सना","نماز کی ثنا"],
"namaz|तअव्वुज़":["तअव्वुज़ (अऊज़ु बिल्लाह)","تعوذ (اعوذ باللہ)"],
"namaz|तस्मिया":["तस्मिया (बिस्मिल्लाह)","تسمیہ (بسم اللہ)"],
"namaz|तस्मीअ":["रुकू से उठते वक़्त (तस्मीअ)","رکوع سے اٹھتے وقت"],
"namaz|तहमीद":["रुकू के बाद (तहमीद)","رکوع کے بعد (تحمید)"],
"namaz|तशह्हुद":["नमाज़ का तशह्हुद (अत्तहिय्यात)","نماز کا تشہد (التحیات)"],
"namaz|सलाम":["नमाज़ का सलाम","نماز کا سلام"],
"namaz|निय्यत और तरीक़ा":["नमाज़-ए-जनाज़ा: निय्यत और तरीक़ा","نمازِ جنازہ: نیت اور طریقہ"],
"namaz|दरूद":["नमाज़-ए-जनाज़ा का दरूद","نمازِ جنازہ کا درود"],
"namaz|बालिग़ की दुआ":["जनाज़े की दुआ (बालिग़)","جنازے کی دعا (بالغ)"],
"namaz|नाबालिग़ लड़के की दुआ":["जनाज़े की दुआ (नाबालिग़ लड़का)","جنازے کی دعا (نابالغ لڑکا)"],
"namaz|नाबालिग़ लड़की की दुआ":["जनाज़े की दुआ (नाबालिग़ लड़की)","جنازے کی دعا (نابالغ لڑکی)"],
"namaz|निय्यत":["ईद की नमाज़ की निय्यत","نمازِ عید کی نیت"],
"namaz|किताब: आख़िरी दरूद":["दरूद शरीफ़","درود شریف"],
"dua|सोने की":["सोने की दुआ","سونے کی دعا"],
"dua|जागने की":["सो कर उठने की दुआ","سو کر اٹھنے کی دعا"],
"dua|खाने से पहले":["खाना खाने से पहले की दुआ","کھانے سے پہلے کی دعا"],
"dua|बीच में याद आने पर":["खाने के बीच में याद आने पर दुआ","کھانے کے درمیان یاد آنے پر دعا"],
"dua|खाने के बाद":["खाना खाने के बाद की दुआ","کھانے کے بعد کی دعا"],
"dua|दूध पीने की":["दूध पीने की दुआ","دودھ پینے کی دعا"],
"dua|बैतुलख़ला जाते":["बैतुलख़ला जाते वक़्त की दुआ","بیت الخلا جاتے وقت کی دعا"],
"dua|बैतुलख़ला से निकलते":["बैतुलख़ला से निकलने की दुआ","بیت الخلا سے نکلنے کی دعا"],
"dua|घर से निकलते":["घर से निकलने की दुआ","گھر سے نکلنے کی دعا"],
"dua|घर में दाख़िल होते":["घर में दाख़िल होने की दुआ","گھر میں داخل ہونے کی دعا"],
"dua|मस्जिद में दाख़िल होते":["मस्जिद में दाख़िल होने की दुआ","مسجد میں داخل ہونے کی دعا"],
"dua|मस्जिद से निकलते":["मस्जिद से निकलने की दुआ","مسجد سے نکلنے کی دعا"],
"dua|कपड़ा पहनने की":["कपड़ा पहनने की दुआ","کپڑا پہننے کی دعا"],
"dua|आईना देखने की":["आईना देखने की दुआ","آئینہ دیکھنے کی دعا"],
"dua|सवारी की":["सवारी की दुआ","سواری کی دعا"],
"dua|छींक आने की":["छींक आने की दुआ","چھینک آنے کی دعا"],
"dua|इल्म बढ़ने की":["इल्म बढ़ने की दुआ","علم میں اضافے کی دعا"],
"dua|माँ-बाप के लिए":["माँ-बाप के लिए दुआ","والدین کے لیے دعا"],
"dua|छींक के जवाब की":["छींक के जवाब की दुआ","چھینک کے جواب کی دعا"],
"dua|छींकने वाले की":["छींकने वाले की दुआ","چھینکنے والے کی دعا"],
"dua|पानी पीने से पहले":["पानी पीने से पहले की दुआ","پانی پینے سے پہلے کی دعا"],
"dua|पानी पीने के बाद":["पानी पीने के बाद की दुआ","پانی پینے کے بعد کی دعا"],
"dua|इफ़्तार के बाद":["इफ़्तार के बाद की दुआ","افطار کے بعد کی دعا"],
"dua|खाने के दरमियान":["खाने के दरमियान की दुआ","کھانے کے درمیان کی دعا"],
"dua|दूसरे के यहाँ खाने के बाद":["दूसरे के यहाँ खाने के बाद की दुआ","دوسرے کے یہاں کھانے کے بعد کی دعا"],
"dua|फ़ज्र व मग़रिब के बाद (7 बार)":["फ़ज्र व मग़रिब के बाद की (7 बार) दुआ","فجر و مغرب کے بعد کی (۷ بار) دعا"],
"dua|मुसाफ़ा करते वक़्त":["मुसाफ़ा करते वक़्त की दुआ","مصافحہ کرتے وقت کی دعا"],
"dua|मुसलमान को हँसता देखे":["मुसलमान को हँसता देख कर दुआ","مسلمان کو ہنستا دیکھ کر دعا"],
"dua|चढ़ते और उतरते वक़्त":["चढ़ते और उतरते वक़्त की दुआ","چڑھتے اور اترتے وقت کی دعا"],
"dua|रमज़ान के रोज़े की निय्यत":["रमज़ान के रोज़े की निय्यत","رمضان کے روزے کی نیت"],
"dua|मरीज़ की इयादत":["मरीज़ की इयादत की दुआ","مریض کی عیادت کی دعا"],
"dua|वित्र के बाद (3 बार)":["वित्र के बाद की (3 बार) दुआ","وتر کے بعد کی (۳ بار) دعا"],
"dua|बादल गरजे या बिजली कड़के":["बादल गरजने या बिजली कड़कने पर दुआ","بادل گرجنے یا بجلی کڑکنے پر دعا"],
"dua|नदी या दरिया पार करते":["नदी या दरिया पार करने की दुआ","ندی یا دریا پار کرنے کی دعا"],
"dua|सबक़ याद करते वक़्त":["सबक़ याद करने की दुआ","سبق یاد کرنے کی دعا"],
"dua|जनाज़ा देखे":["जनाज़ा देख कर पढ़ने की दुआ","جنازہ دیکھ کر پڑھنے کی دعا"],
"dua|क़ब्रिस्तान जाए":["क़ब्रिस्तान जाने की दुआ","قبرستان جانے کی دعا"],
"dua|मय्यित को क़ब्र में रखते":["मय्यित को क़ब्र में रखने की दुआ","میت کو قبر میں رکھنے کی دعا"],
"dua|क़ब्र पर मिट्टी डालते":["क़ब्र पर मिट्टी डालने की दुआ","قبر پر مٹی ڈالنے کی دعا"],
"dua|ज़बान पर आसान, तराज़ू में भारी":["ज़बान पर आसान, तराज़ू में भारी कलिमा","زبان پر ہلکا، ترازو میں بھاری کلمہ"],
"dua|वुज़ू शुरू करते":["वुज़ू शुरू करने की दुआ","وضو شروع کرنے کی دعا"],
"dua|कुल्ली करते":["कुल्ली करते वक़्त की दुआ","کلی کرتے وقت کی دعا"],
"dua|नाक में पानी देते":["नाक में पानी देते वक़्त की दुआ","ناک میں پانی دیتے وقت کی دعا"],
"dua|मुँह धोते":["मुँह धोते वक़्त की दुआ","منھ دھوتے وقت کی دعا"],
"dua|दायाँ हाथ धोते":["दायाँ हाथ धोते वक़्त की दुआ","دایاں ہاتھ دھوتے وقت کی دعا"],
"dua|बायाँ हाथ धोते":["बायाँ हाथ धोते वक़्त की दुआ","بایاں ہاتھ دھوتے وقت کی دعا"],
"dua|सर का मसह":["सर के मसह की दुआ","سر کے مسح کی دعا"],
"dua|कानों का मसह":["कानों के मसह की दुआ","کانوں کے مسح کی دعا"],
"dua|गर्दन का मसह":["गर्दन के मसह की दुआ","گردن کے مسح کی دعا"],
"dua|दायाँ पैर धोते":["दायाँ पैर धोते वक़्त की दुआ","دایاں پیر دھوتے وقت کی دعا"],
"dua|बायाँ पैर धोते":["बायाँ पैर धोते वक़्त की दुआ","بایاں پیر دھوتے وقت کی دعا"],
"dua|वुज़ू के बाद (कलमा शहादत के साथ)":["वुज़ू के बाद की दुआ","وضو کے بعد کی دعا"],
"dua|दुआ 7: दावत के बाद":["दावत खाने के बाद की दुआ","دعوت کھانے کے بعد کی دعا"],
"dua|दुआ 16: दस्तरख़्वान बिछाने":["दस्तरख़्वान बिछाने की दुआ","دسترخوان بچھانے کی دعا"],
"dua|दुआ 17: दस्तरख़्वान उठाने":["दस्तरख़्वान उठाने की दुआ","دسترخوان اٹھانے کی دعا"],
"dua|दुआ 18: वुज़ू से पहले":["वुज़ू से पहले की दुआ","وضو سے پہلے کی دعا"],
"dua|दुआ 19: वुज़ू के दरमियान":["वुज़ू के दरमियान की दुआ","وضو کے درمیان کی دعا"],
"dua|दुआ 20: वुज़ू के बाद":["वुज़ू के बाद की दुआ","وضو کے بعد کی دعا"],
"dua|दुआ 21: अज़ान सुनकर":["अज़ान सुन कर पढ़ने की दुआ","اذان سن کر پڑھنے کی دعا"],
"dua|दुआ 22: अज़ान के बाद":["अज़ान के बाद की दुआ","اذان کے بعد کی دعا"],
"dua|दुआ 23: सोने की दूसरी दुआ":["सोने की दुआ","سونے کی دعا"],
"dua|दुआ 24: रात को घबराकर आँख खुले":["रात को घबरा कर आँख खुलने की दुआ","رات کو آنکھ کھلنے کی دعا"],
"dua|दुआ 27: सफ़र के इरादे पर":["सफ़र के इरादे की दुआ","سفر کے ارادے کی دعا"],
"dua|दुआ 29: मंज़िल पर पहुँचकर":["मंज़िल पर पहुँचने की दुआ","منزل پر پہنچنے کی دعا"],
"dua|दुआ 30: सफ़र से वापसी":["सफ़र से वापसी की दुआ","سفر سے واپسی کی دعا"],
"dua|दुआ 31: रुख़्सत करते वक़्त":["किसी को रुख़्सत करने की दुआ","کسی کو رخصت کرنے کی دعا"],
"dua|दुआ 33: नए कपड़े":["नए कपड़े पहनने की दुआ","نئے کپڑے پہننے کی دعا"],
"dua|दुआ 34: कपड़े उतारते":["कपड़े उतारने की दुआ","کپڑے اتارنے کی دعا"],
"dua|दुआ 35: जन्नत माँगने":["जन्नत माँगने की दुआ","جنت مانگنے کی دعا"],
"dua|दुआ 36: जहन्नम से पनाह":["जहन्नम से पनाह माँगने की दुआ","جہنم سے پناہ مانگنے کی دعا"],
"dua|दुआ 37: बारिश होने पर":["बारिश के वक़्त की दुआ","بارش کے وقت کی دعا"],
"dua|दुआ 38: बारिश न होने पर":["बारिश माँगने की दुआ","بارش مانگنے کی دعا"],
"dua|दुआ 39: पानी के बाद (दूसरी)":["पानी पीने के बाद की दुआ","پانی پینے کے بعد کی دعا"],
"dua|दुआ 40: ज़मज़म पीते":["ज़मज़म पीते वक़्त की दुआ","زمزم پیتے وقت کی دعا"],
"dua|दुआ 41: मजलिस से उठते":["मजलिस से उठने की दुआ","مجلس سے اٹھنے کی دعا"],
"dua|दुआ 42: मजलिस की दूसरी दुआ":["मजलिस से उठने की दुआ","مجلس سے اٹھنے کی دعا"],
"dua|दुआ 43: सुबह-शाम":["सुबह व शाम की दुआ","صبح و شام کی دعا"],
"dua|दुआ 44: नया चाँद":["नया चाँद देखने की दुआ","نیا چاند دیکھنے کی دعا"],
"dua|दुआ 45: सुबह होने पर":["सुबह होने पर पढ़ने की दुआ","صبح ہونے پر پڑھنے کی دعا"],
"dua|दुआ 46: शाम होने पर":["शाम होने पर पढ़ने की दुआ","شام ہونے پر پڑھنے کی دعا"],
"dua|दुआ 47: किसी को मुसीबत में देखकर":["किसी को मुसीबत में देख कर पढ़ने की दुआ","کسی کو مصیبت میں دیکھ کر پڑھنے کی دعا"],
"dua|दुआ 48: दावत के बाद (दूसरी)":["दावत खाने के बाद की दुआ","دعوت کھانے کے بعد کی دعا"],
"dua|दुआ 49: दावत के बाद (तीसरी)":["दावत खाने के बाद की दुआ","دعوت کھانے کے بعد کی دعا"],
"dua|दुआ 50: नया फल":["नया फल देखने की दुआ","نیا پھل دیکھنے کی دعا"],
"dua|दुआ 51: रजब व शाबान":["रजब और शाबान की दुआ","رجب و شعبان کی دعا"],
"dua|दुआ 52: निकाह की मुबारकबाद":["निकाह की मुबारकबाद की दुआ","نکاح کی مبارکباد کی دعا"],
"dua|दुआ 53: बीमार की इयादत":["बीमार की इयादत की दुआ","بیمار کی عیادت کی دعا"],
"dua|दुआ 54: क़ब्रिस्तान में दाख़िल होते":["क़ब्रिस्तान में दाख़िल होने की दुआ","قبرستان میں داخل ہونے کی دعا"],
"dua|दुआ 55: दुश्मन के ख़ौफ़ पर":["दुश्मन के ख़ौफ़ के वक़्त की दुआ","دشمن کے خوف کے وقت کی دعا"]};
function cardName(cat,x){
  const u=ur()?1:0;
  if(cat==='hadith')return T('حدیثِ مبارکہ','हदीस-ए-मुबारका');
  if(cat==='kalimat')return T('مسنون کلمہ: ','मसनून कलिमा: ')+x[u].replace(/^[^:]*:\s*/,'');
  const c=CARD[cat+'|'+x[0]];return c?c[u]:x[u].replace(/^(किताब|کتاب):\s*/,'');
}
function show(cat){
  const b=box.querySelector('.kzb');box.dataset.c=cat||'';box.dir=ur()?'rtl':'ltr';
  box.querySelector('h2').textContent=cat?T(...CATS.find(c=>c[0]===cat).slice(1,3)):T('پڑھنے کا خزانہ','पढ़ने का ख़ज़ाना');
  const soon='<p class="kzs">'+T('جلد آ رہا ہے، ان شاء اللہ','जल्द आ रहा है, इन शा अल्लाह')+'</p>';
  if(!cat){b.innerHTML='<div class="kzg">'+CATS.filter(c=>c[0]!=='other'||items('other').length).map(c=>'<button data-c="'+c[0]+'">'+T(c[1],c[2])+badge(c[0])+'</button>').join('')+'</div>';return}
  b.innerHTML=items(cat).map(x=>'<details data-t="'+cardName(cat,x).replace(/"/g,'&quot;')+'"><summary>'+x[ur()?1:0]+'</summary><div class="kzpg">'+(x[2]?'<div class="kza" dir="rtl">'+x[2]+'</div>'+(x[ur()?4:3]?'<div class="kzl"><span>'+(x[5]?T('کب پڑھیں','कब पढ़ें'):T('ترجمہ','तर्जुमा'))+'</span></div><p>'+x[ur()?4:3]+'</p>':''):(x[0]==='किताब: रकअतों का नक़्शा'?naqsha:plain)(x[ur()?4:3]||''))+'</div></details>').join('')||soon;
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
window.kzList=async()=>{await ensure();return CATS.flatMap(c=>items(c[0]).map(x=>({id:c[0],cat:c[1]+' '+c[2],hi:x[0],ur:x[1],extra:/class="bk /.test(x[2]||'')?'':x.slice(2,5).join(' ').replace(/<[^>]+>/g,' ')})))};
window.openKhazana=async function(cat,name){
  if(box)box.remove();
  box=document.createElement('div');box.id='kz';
  box.innerHTML='<style>#kz .asr{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;text-align:center;direction:rtl}#kz .asr b{font-weight:400}#kz{position:fixed;inset:0;z-index:9999;overflow:auto;background:#f9f6ea;color:#14532d;padding:0 12px 24px}#kz header{position:sticky;top:0;background:#f9f6ea;display:flex;gap:12px;align-items:center;padding:10px 0}#kz h2{margin:0;font-size:20px}#kz button{font:inherit;background:#fff;color:#14532d;border:2px solid #c9a24a;border-radius:14px;padding:8px 14px}#kz .kzg{display:grid;grid-template-columns:1fr 1fr;gap:10px}#kz .kzg button{padding:22px 6px;font-weight:700}#kz small{display:block;opacity:.6}#kz details{background:#fff;border:1px solid #c9a24a;border-radius:12px;padding:10px;margin:8px 0}#kz summary{font-weight:700}#kz .kzpg{margin-top:10px;border:3px double #c9a24a;border-radius:10px;padding:14px 12px;background:#fffdf6}#kz .kza{font-family:"Amiri Quran","Amiri",serif;font-size:26px;line-height:2.3;text-align:justify;text-align-last:center;color:#10231a}#kz .kzl{display:flex;align-items:center;gap:10px;margin:14px 0 6px;color:#8a6a14;font-size:14px}#kz .kzl:before,#kz .kzl:after{content:"";flex:1;border-top:1px solid #c9a24a}#kz .kzpg p{margin:0;text-align:justify;text-align-last:center;line-height:2;color:#1f2937}#kz .kzu{margin:0;padding:0;list-style:none;color:#1f2937}#kz .kzu li{padding:8px 4px;line-height:2;border-bottom:1px solid #eadfbe}#kz .kzu li:last-child{border-bottom:0}#kz .kzu li:before{content:"◆";color:#c9a24a;font-size:10px;margin-inline-end:10px}#kz .kzn{display:flex;gap:8px;text-align:start;line-height:2;color:#1f2937;padding:3px 0}#kz .kzn b{flex:0 0 2em;font-weight:400}#kz .kzn span{flex:1}#kz .kzt{width:100%;table-layout:fixed;border-collapse:collapse;text-align:center;color:#1f2937;font-size:14px;margin-bottom:12px}#kz .kzt th,#kz .kzt td{border:1px solid #c9a24a;padding:8px 0;line-height:1.8;text-align:center}#kz .kzt tr>*:first-child{width:44px}#kz .kzt th{font-size:11px;background:#f4ecd2;color:#14532d}#kz .kzt i{font-style:normal;display:inline-block;width:22px;height:22px;line-height:22px;border:1.5px solid #14532d;border-radius:50%;text-align:center}#kz .kzpg:has(.kzt){padding:10px 3px}#kz .kzs{text-align:center;padding:40px 0}#kz .bk{height:auto;min-width:0;transform:none}#kz .kzg em{display:table;margin:6px auto 0;background:#14532d;color:#fff;border-radius:20px;padding:0 12px;font-style:normal;font-size:13px;font-weight:400}#kz .kzact{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;margin-bottom:10px}#kz .kzact button{font-size:13px;padding:3px 12px}#kz .kzact small{width:100%;text-align:center}</style><header><button class="kzx">←</button><h2></h2></header><div class="kzb">…</div>';
  box.onclick=e=>{const t=e.target.closest('button');if(!t)return;if(t.className==='kzx')back();else if(t.dataset.c){show(t.dataset.c);push()}};
  document.body.appendChild(box);push();
  try{
    await ensure();
    if(box){show('');if(cat){show(cat);push();const i=items(cat).findIndex(x=>x[0]===name),d=box.querySelectorAll('details')[i];if(d){d.open=true;d.scrollIntoView({block:'center'})}}}
  }catch(e){if(box)box.querySelector('.kzb').textContent=T('مواد نہیں کھلا، انٹرنیٹ دیکھ کر دوبارہ کھولیں','मवाद नहीं खुला, इंटरनेट देखकर दोबारा खोलें')}
};
})();
