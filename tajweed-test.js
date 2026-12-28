/* तजवीद: टेस्ट (हर बार नए सिरे से चुने हुए सवाल) और 10 पन्ने वाली PDF */
(function(){
var D=window.TJ_DATA,box=document.getElementById('tj');if(!D||!box)return;
var I={ur:0,hi:1,ro:2,en:3};
function T(a,k){return a.split('|')[I[k]]}
/* [सबक़, जवाब, सवाल (ur|hi|ro|en)] — एक ही group के जवाब आपस में विकल्प बनते हैं */
var TERM={
 harakat:'حرکات|हरकात|Harakat|Harakat',madda:'حروفِ مدّہ|हुरूफ़े मद्दा|Huroof-e-Maddah|Letters of madd',leen:'حروفِ لین|हुरूफ़े लीन|Huroof-e-Leen|Leen letters',
 tanween:'تنوین|तनवीन|Tanween|Tanween',izhar:'اظہار|इज़हार|Izhar|Izhar',ikhfa:'اخفاء|इख़्फ़ा|Ikhfa|Ikhfa',sakin:'ساکن|साकिन|Sakin|Sakin',qalqala:'قلقلہ|क़लक़ला|Qalqala|Qalqala',
 mushaddad:'مشدد|मुशद्दद|Mushaddad|Mushaddad',waqf:'وقف|वक़्फ़|Waqf|Waqf',madd:'مد|मद|Madd|Madd',rasm:'رسم الخط|रस्मुल ख़त|Rasmul Khat|Rasm al-Khat',iqlab:'اقلاب|इक़लाब|Iqlab|Iqlab',idgham:'ادغام|इदग़ाम|Idgham|Idgham'};
var DEF=[
[18,'rasm','قرآن پاک کے لکھنے کے طریقے کو کیا کہتے ہیں؟|क़ुरआन पाक के लिखने के तरीक़े को क्या कहते हैं?|Quran Pak ke likhne ke tareeqe ko kya kehte hain?|What is the way the Quran is written called?'],
[1,'harakat','زبر، زیر، پیش کو کیا کہتے ہیں؟|ज़बर, ज़ेर, पेश को क्या कहते हैं?|Zabar, zer, pesh ko kya kehte hain?|What are zabar, zer and pesh called?'],
[2,'madda','الف، واؤ، یا جب ایک الف کھینچ کر پڑھے جائیں تو کیا کہلاتے ہیں؟|अलिफ़, वाव, या जब एक अलिफ़ खींच कर पढ़े जाएँ तो क्या कहलाते हैं?|Alif, waw, ya jab ek alif kheench kar padhe jaayein to kya kehlate hain?|What are alif, waw and ya called when stretched one alif?'],
[3,'leen','زبر کے بعد واؤ ساکن یا یا ساکن کو کیا کہتے ہیں؟|ज़बर के बाद वाव साकिन या या साकिन को क्या कहते हैं?|Zabar ke baad waw sakin ya ya sakin ko kya kehte hain?|What is a waw or ya sakin after zabar called?'],
[4,'tanween','دو زبر، دو زیر، دو پیش کو کیا کہتے ہیں؟|दो ज़बर, दो ज़ेर, दो पेश को क्या कहते हैं?|Do zabar, do zer, do pesh ko kya kehte hain?|What are two zabar, two zer and two pesh called?'],
[5,'izhar','نون ساکن کے بعد حلقی حرف آئے تو کیا ہوگا؟|नून साकिन के बाद हल्क़ी हर्फ़ आए तो क्या होगा?|Noon sakin ke baad halqi harf aaye to kya hoga?|What applies when a throat letter follows noon sakin?'],
[7,'sakin','جزم والے حرف کو کیا کہتے ہیں؟|जज़्म वाले हर्फ़ को क्या कहते हैं?|Jazm wale harf ko kya kehte hain?|What is a letter with jazm called?'],
[9,'mushaddad','تشدید والے حرف کو کیا کہتے ہیں؟|तशदीद वाले हर्फ़ को क्या कहते हैं?|Tashdeed wale harf ko kya kehte hain?|What is a letter with tashdeed called?'],
[13,'waqf','ٹھہرنے کو کیا کہتے ہیں؟|ठहरने को क्या कहते हैं?|Theharne ko kya kehte hain?|What is stopping called?'],
[14,'madd','ایک الف سے زیادہ کھینچنے کو کیا کہتے ہیں؟|एक अलिफ़ से ज़्यादा खींचने को क्या कहते हैं?|Ek alif se zyada kheenchne ko kya kehte hain?|What is stretching longer than one alif called?'],
[16,'iqlab','نون ساکن کو ب سے پہلے میم سے بدلنا کیا کہلاتا ہے؟|[ب] से पहले नून साकिन को मीम से बदलना क्या कहलाता है?|[ب] se pehle noon sakin ko meem se badalna kya kehlata hai?|What is changing noon sakin into meem before [ب] called?']];
/* गिनती और हर्फ़ */
var COUNT=[[1,'3','حرکات کتنی ہیں؟|हरकात कितनी हैं?|Harakat kitni hain?|How many harakat are there?'],
[2,'3','حروفِ مدّہ کتنے ہیں؟|हुरूफ़े मद्दा कितने हैं?|Huroof-e-Maddah kitne hain?|How many letters of madd are there?'],
[3,'2','حروفِ لین کتنے ہیں؟|हुरूफ़े लीन कितने हैं?|Huroof-e-Leen kitne hain?|How many leen letters are there?'],
[5,'6','حروفِ حلقی کتنے ہیں؟|हुरूफ़े हल्क़ी कितने हैं?|Huroof-e-Halqi kitne hain?|How many throat letters are there?'],
[6,'15','حروفِ اخفا کتنے ہیں؟|हुरूफ़े इख़्फ़ा कितने हैं?|Huroof-e-Ikhfa kitne hain?|How many letters of ikhfa are there?'],
[8,'5','حروفِ قلقلہ کتنے ہیں؟|हुरूफ़े क़लक़ला कितने हैं?|Huroof-e-Qalqala kitne hain?|How many qalqala letters are there?'],
[15,'3','میم ساکن کے کتنے قاعدے ہیں؟|मीम साकिन के कितने क़ायदे हैं?|Meem sakin ke kitne qaide hain?|How many rules does meem sakin have?'],
[17,'6','حروفِ ادغام کتنے ہیں؟|हुरूफ़े इदग़ाम कितने हैं?|Huroof-e-Idgham kitne hain?|How many letters of idgham are there?']];
var LET=[[5,['ء','ہ','ع','ح','غ','خ'],['ت','ف','ک','س'],'حرفِ حلقی|हल्क़ी हर्फ़|halqi harf|a throat letter'],
[6,['ت','ث','ج','د','س','ش','ف','ک'],['ء','ع','ب','م','ل'],'حرفِ اخفا|इख़्फ़ा का हर्फ़|Ikhfa ka harf|a letter of ikhfa'],
[8,['ق','ط','ب','ج','د'],['س','م','ل','ف','ن'],'حرفِ قلقلہ|क़लक़ला का हर्फ़|Qalqala ka harf|a qalqala letter'],
[11,['ت','د','ر','س','ش','ن'],['ب','ج','ق','م','ه'],'حرفِ شمسی|शम्सी हर्फ़|Shamsi harf|a sun letter'],
[11,['ب','ج','ق','ك','م'],['ت','د','ر','س','ن'],'حرفِ قمری|क़मरी हर्फ़|Qamari harf|a moon letter'],
[17,['ي','ر','م','ل','و'],['ب','ت','ع','ق'],'حرفِ ادغام|इदग़ाम का हर्फ़|Idgham ka harf|a letter of idgham']];
/* मिसाल पहचानो: हर group के क़ाइदे आपस में अलग हैं, इसलिए सही जवाब एक ही होता है */
var G=[
[[5,'اظہار|इज़हार|Izhar|Izhar',['مِنۡ اَخِيهِ','مِنۡ غَيۡرِهٖ','كُفُوًا اَحَدٌ','عَذَابٌ غَلِيظٌ']],
 [6,'اخفاء|इख़्फ़ा|Ikhfa|Ikhfa',['اَنۡتَ','مِنۡ شَيۡءٍ','يَنۡظُرُونَ','فَتۡحٌ قَرِيبٌ']],
 [16,'اقلاب|इक़लाब|Iqlab|Iqlab',['مِنۡ بَعۡدِ','مَنۡ بَخِلَ','سَمِيعٌ بَصِيرٌ']],
 [17,'ادغام|इदग़ाम|Idgham|Idgham',['مِن رَّبِّكَ','مَن يَّقُولُ','مِن لَّدُنۡهُ','مِن مِّثۡلِهِ']]],
[[15,'اظہارِ شفوی|इज़हारे शफ़वी|Izhar-e-Shafawi|Izhar Shafawi',['هُمۡ فِيهَا']],[15,'اخفائے شفوی|इख़्फ़ाए शफ़वी|Ikhfa-e-Shafawi|Ikhfa Shafawi',['هُمۡ بِمُؤۡمِنِينَ','تَرۡمِيهِمۡ بِحِجَارَةٍ']],[15,'ادغامِ شفوی|इदग़ामे शफ़वी|Idgham-e-Shafawi|Idgham Shafawi',['لَهُم مَّا']]],
[[10,'را پُر|रा पुर|Ra pur|a full (heavy) Ra',['رَبَّنَا','رُبَمَا','اَرۡسَلۡنَا']],[10,'را باریک|रा बारीक|Ra bareek|a thin (light) Ra',['رِجَالٌ','اُمِرۡتُ','غَيۡرِي']]],
[[12,'لفظ اللہ کا لام پُر|लफ़्ज़ अल्लाह का लाम पुर|Lafz Allah ka lam pur|a full lam in the word Allah',['هُوَ اللّٰهُ','رَسُولُ اللّٰهِ','مِنَ اللّٰهِ']],[12,'لفظ اللہ کا لام باریک|लफ़्ज़ अल्लाह का लाम बारीक|Lafz Allah ka lam bareek|a thin lam in the word Allah',['بِسۡمِ اللّٰهِ','اَلۡحَمۡدُ لِلّٰهِ']]]];
var W={b:'📝 ٹیسٹ دیں|📝 टेस्ट दें|📝 Test dein|📝 Take the test',pdf:'⬇ پی ڈی ایف (A4 · 10 صفحے)|⬇ PDF (A4 · 10 पन्ने)|⬇ PDF (A4 · 10 pages)|⬇ PDF (A4 · 10 pages)',
 has:'کس میں {x} ہے؟|किस में {x} है?|Kis mein {x} hai?|Which one has {x}?',which:'ان میں {x} کون سا ہے؟|इनमें {x} कौन सा है?|Inmein {x} kaun sa hai?|Which of these is {x}?',
 ok:'صحیح ✔|सही ✔|Sahi ✔|Correct ✔',no:'غلط ✘|ग़लत ✘|Galat ✘|Wrong ✘',score:'نتیجہ|नतीजा|Nateeja|Score',again:'دوبارہ (نئے سوال)|दोबारा (नए सवाल)|Dobara (naye sawal)|Again (new questions)',back:'← سبق|← सबक़|← Sabaq|← Lessons',next:'اگلا|अगला|Agla|Next'};
function lang(){var l;try{l=JSON.parse(localStorage.getItem('alnoor_lang'))}catch(e){}var h=document.documentElement.lang;return h==='ur'?'ur':h==='hi'?'hi':l==='en'?'en':'ro'}
function mix(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function pick(a,n){return mix(a).slice(0,n)}
function br(s){return s.replace(/\[(.*?)\]/g,'<span class="ar">$1</span>')}
/* एक सबक़ के सारे मुमकिन सवाल */
function bank(n,k){var q=[];function add(text,right,wrong,ar){q.push({q:br(text),o:mix([right].concat(wrong)),a:right,ar:ar})}
  DEF.forEach(function(d){if(d[0]!==n)return;var w=Object.keys(TERM).filter(function(t){return t!==d[1]});add(T(d[2],k),T(TERM[d[1]],k),pick(w,3).map(function(t){return T(TERM[t],k)}))});
  COUNT.forEach(function(c){if(c[0]===n)add(T(c[2],k),c[1],pick(['2','3','4','5','6','7','15','17'].filter(function(x){return x!==c[1]}),3))});
  LET.forEach(function(x){if(x[0]===n)pick(x[1],2).forEach(function(h){add(T(W.which,k).replace('{x}',T(x[3],k)),h,pick(x[2],3),true)})});
  G.forEach(function(g){g.forEach(function(r){if(r[0]!==n)return;var others=[];g.forEach(function(o){if(o!==r)others=others.concat(o[2])});
    pick(r[2],2).forEach(function(w){add(T(W.has,k).replace('{x}',T(r[1],k)),w,pick(others,3),true)})})});
  if(n===1)[0,1,2,3].forEach(function(j){add(T(W.which,k).replace('{x}',D[k].signs[j]),D.signs[j],D.signs.slice(0,4).filter(function(x,m){return m!==j}),true)});
  if(n===13)[['اَحَدٌ','اَحَدۡ',['اَحَدٌ','اَحَدَا','اَحَدِ']],['جَارِيَةٌ','جَارِيَهۡ',['جَارِيَةٌ','جَارِيَتۡ','جَارِيَا']]].forEach(function(x){
    add(T('<span class="ar">{w}</span> پر وقف کیسے ہوگا؟|<span class="ar">{w}</span> पर वक़्फ़ कैसे होगा?|<span class="ar">{w}</span> par waqf kaise hoga?|How do you stop on <span class="ar">{w}</span>?',k).replace('{w}',x[0]),x[1],x[2],true)});
  if(n===19){var s=D[k].waqf.filter(function(w){return ['م','ط','ج','لا','سکتہ'].indexOf(w[0])>-1});
    s.forEach(function(w){add('<span class="ar">'+w[0]+'</span> ?',w[1],pick(s.filter(function(o){return o!==w}),3).map(function(o){return o[1]}))})}
  return q}
/* मौजूदा सबक़ के 4 तक + पिछले सबक़ों से, कुल 12 तक */
function make(n,k){var now=pick(bank(n,k),n===1?12:5),old=[];for(var i=1;i<n;i++)old=old.concat(bank(i,k));return mix(now.concat(pick(old,12-now.length)))}
var css=document.createElement('style');css.textContent="#tjq{position:fixed;inset:0;background:#faf6ea;color:#111;z-index:50;overflow:auto;padding:14px}#tjq>div{max-width:600px;margin:0 auto;line-height:2}#tjq button{display:block;width:100%;margin:8px 0;padding:11px;border-radius:11px;border:1px solid #1b5e3a;background:#fff;color:#111;font:inherit;font-size:19px;line-height:2}#tjq .ar{font-family:TJAr,serif;font-size:1.45em;unicode-bidi:isolate}#tjq .y{background:#cfeccf}#tjq .n{background:#f6caca}#tjq[dir=rtl]{font-family:'Jameel Noori Nastaleeq','Noto Nastaliq Urdu',serif}#tj .tjb{display:block;width:100%;margin-top:10px}";
document.head.appendChild(css);
var ov=null;
function close(){if(ov){ov.remove();ov=null}}
function start(n){close();var k=lang(),qs=make(n,k),i=0,sc=0;ov=document.createElement('div');ov.id='tjq';ov.dir=k==='ur'?'rtl':'ltr';document.body.appendChild(ov);
  function btn(t,f){var b=document.createElement('button');b.innerHTML=t;b.onclick=f;return b}
  function show(){ov.innerHTML='<div></div>';var d=ov.firstChild;d.appendChild(btn(T(W.back,k),close));
    if(i>=qs.length){d.insertAdjacentHTML('beforeend','<h2 style="text-align:center">'+T(W.score,k)+': '+sc+' / '+qs.length+'</h2>');d.appendChild(btn(T(W.again,k),function(){start(n)}));return}
    var q=qs[i],done=false;d.insertAdjacentHTML('beforeend','<p><b>'+(i+1)+' / '+qs.length+'</b></p><p style="font-size:20px">'+q.q+'</p>');
    q.o.forEach(function(o){var b=btn(q.ar?'<span class="ar">'+o+'</span>':o,function(){if(done)return;done=true;var good=o===q.a;if(good)sc++;b.className=good?'y':'n';
      if(!good)d.querySelectorAll('button').forEach(function(x){if(x.dataset.r)x.className='y'});
      d.insertAdjacentHTML('beforeend','<p style="text-align:center">'+T(good?W.ok:W.no,k)+'</p>');d.appendChild(btn(T(W.next,k),function(){i++;show()}))});
      if(o===q.a)b.dataset.r=1;d.appendChild(b)});ov.scrollTop=0}
  show()}
/* हर सबक़ में टेस्ट का बटन, ऊपर 10 पन्ने वाली PDF */
function decorate(){var k=lang();
  box.querySelectorAll('details[data-k^="r"]').forEach(function(e){if(e.querySelector('.tjb'))return;var b=document.createElement('button');b.className='b tjb';b.textContent=T(W.b,k);
    b.onclick=function(){start(+e.getAttribute('data-k').slice(1))};e.querySelector('.in').appendChild(b)});
  var six=box.querySelector('a.dl');if(six&&!box.querySelector('.dl10')){var a=six.cloneNode();a.className='dl dl10';a.href='tajweed-10-'+k+'.pdf';a.textContent=T(W.pdf,k);six.after(a)}}
new MutationObserver(decorate).observe(box,{childList:true});decorate();
var back=window.appBack;window.appBack=function(){if(ov){close();return true}return back?back():false};
})();
