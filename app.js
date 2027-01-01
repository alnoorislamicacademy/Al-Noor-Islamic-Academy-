/* =====================================================================
   SHELL — लॉग-इन, रोल, पैरेंट व्यू, इम्पोर्ट जाँच, "बच्चा+महीना" ढाँचा
   FIREBASE के लिए नक्शा (आगे जोड़ना आसान):
     Auth   -> नीचे `Auth` ऑब्जेक्ट को Firebase Auth वाले उसी इंटरफ़ेस (teacherLogin/parentLogin/...) से बदलें
     Data   -> `DataSrc.get()` को Firestore reads से बदलें; दस्तावेज़ यही बनते हैं:
               students/{sid}            बच्चे की प्रोफ़ाइल
               att_month/{sid}_{YYYY-MM} उस बच्चे की उस महीने की पूरी हाज़िरी (1 doc/महीना, 30 writes नहीं)
               fee_month/{sid}_{YYYY-MM} उस महीने की सभी फ़ीस एंट्रीज़ + जोड़
               parents/{uid}             {mobile, children:[sid,...]}  -> Rules: request.auth.uid == uid
   ===================================================================== */
const $=id=>document.getElementById(id);
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const AK='alnoor_auth',DK='alnoor_v4',EDU_KEY='qaida_v1',mem={};
const S={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):(k in mem?mem[k]:d)}catch(e){return k in mem?mem[k]:d}},set(k,v){mem[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){alert('⚠️ डेटा सेव नहीं हो पाया (ब्राउज़र स्टोरेज बंद/भरा है)।')}}};
const SS={get(){try{return JSON.parse(localStorage.getItem('alnoor_sess'))}catch(e){return mem.sess||null}},set(v){mem.sess=v;try{v?localStorage.setItem('alnoor_sess',JSON.stringify(v)):localStorage.removeItem('alnoor_sess')}catch(e){}}};

/*PURE-START*/
const ST_OK=['Present','Absent','Leave','Holiday'],CODE={Present:'P',Absent:'A',Leave:'L',Holiday:'H'};
const blankDB=()=>({set:{name:'Al Noor Islamic Academy',teacher:'',phone:'9608480708',upi:'',addr:'Near Bashir Uddin Masjid Pahalwan Chowk, Batla House Okhla New Delhi 110025',sheet:'',pin:''},batches:[],students:[],att:{},fees:[],cnt:{b:1,s:1,r:1001},lastBackup:''});
const T=v=>String(v??'').trim(),N=v=>{const n=parseFloat(String(v??'').replace(/,/g,''));return isFinite(n)?n:0};
const DT=v=>v instanceof Date?v.toISOString().slice(0,10):T(v).slice(0,10);
const PH=v=>{const s=T(v).replace(/[^\d+]/g,'');return s.replace(/\D/g,'').length>=10?s:''};
const L10=v=>String(v||'').replace(/\D/g,'').slice(-10);
const fdd=i=>i?i.split('-').reverse().join('-'):'';
function convert(P,old){
 const db=blankDB(),rep={attUsed:0,notSet:0,orphanAtt:0,orphanFee:0,dupFee:0,multiBatch:0,badRows:0};
 if(old&&old.set)db.set={...db.set,...old.set};
 (P.batch_details||[]).forEach(r=>{const id=+r.batch_id;if(!id)return;
  db.batches.push({id,name:T(r.batch_name),loc:T(r.batch_location),time:T(r.batch_time),teacher:T(r.batch_teacher),slots:N(r.batch_max_slots)||25,active:T(r.batch_status).toUpperCase()==='ACTIVE',
   days:[['sun','Sun'],['mon','Mon'],['tue','Tue'],['wed','Wed'],['thus','Thu'],['fri','Fri'],['sat','Sat']].filter(x=>T(r['batch_week_'+x[0]]).toLowerCase()==='true').map(x=>x[1])})});
 const sids=new Set();
 (P.student_profile||[]).forEach(r=>{const id=+r.student_id;if(!id){rep.badRows++;return}sids.add(id);
  db.students.push({id,name:T(r.student_name),guard:T(r.student_guardian_name),ph:PH(r.student_mobile),ph2:PH(r.student_mobile_2),dob:DT(r.student_dob),g:T(r.student_gender),bid:+r.student_batch_id||0,fee:N(r.student_fees),
   start:DT(r.student_start_date)||DT(r.student_added_datetime),sub:T(r.student_class_subject),addr:T(r.student_address),school:T(r.student_school_college),active:T(r.student_status).toUpperCase()==='ACTIVE',adv:false,adm:[]})});
 const sb={};
 (P.attendance_register||[]).forEach(r=>{const s=T(r.status);if(!ST_OK.includes(s)){rep.notSet++;return}
  const d=DT(r.date),sid=+r.student_id,bid=+r.batch_id;if(!d||!sid){rep.badRows++;return}
  const k=d+'|'+bid;(db.att[k]=db.att[k]||{})[sid]=s;rep.attUsed++;if(!sids.has(sid))rep.orphanAtt++;(sb[sid]=sb[sid]||new Set()).add(bid)});
 rep.multiBatch=Object.values(sb).filter(x=>x.size>1).length;
 const fk={},used=new Set();let mx=1000;
 (P.fees_register||[]).forEach(r=>{const sid=+r.student_id,from=DT(r.fees_from_date),to=DT(r.fees_to_date);if(!sid||!from){rep.badRows++;return}
  let id=+r.fees_id;if(!id||used.has(id))id=++mx;used.add(id);mx=Math.max(mx,id);
  const a=N(r.fees_amount),dis=N(r.discount),paid=N(r.amount),ad=T(r.added_datetime),o={id,sid,name:T(r.student_name),bid:+r.batch_id||0,from,to,amount:a,per:a,dis,paid,bal:0,mode:T(r.payment_mode),date:ad.slice(0,10),time:ad.slice(11,19),rem:T(r.remarks),pl:[fdd(from)+' to '+fdd(to)]};
  if(paid+dis<a){o.chg=a;o.bal=a-dis-paid}
  db.fees.push(o);if(!sids.has(sid))rep.orphanFee++;const k=sid+'_'+from.slice(0,7);fk[k]=(fk[k]||0)+1});
 rep.dupFee=Object.values(fk).filter(n=>n>1).length;
 const m=(a,z)=>a.reduce((x,r)=>Math.max(x,+r.id||0),z);
 db.cnt={b:m(db.batches,0)+1,s:m(db.students,0)+1,r:Math.max(1001,m(db.fees,1000)+1)};
 return{db,rep};
}
/* "1 बच्चा + 1 महीना" = 1 दस्तावेज़ */
function agg(db){
 const att={},fee={};
 for(const k in db.att){const p=k.split('|'),d=p[0],bid=+p[1],m=d.slice(0,7),dd=d.slice(8);
  for(const sid in db.att[k]){const id=sid+'_'+m,o=att[id]||(att[id]={sid:+sid,m,bids:[],c:{P:0,A:0,L:0,H:0},d:{}});if(!o.bids.includes(bid))o.bids.push(bid);o.d[dd]=CODE[db.att[k][sid]]||'?'}}
 for(const id in att){const o=att[id];for(const dd in o.d)if(o.c[o.d[dd]]!=null)o.c[o.d[dd]]++}
 (db.fees||[]).forEach(f=>{const m=(f.from||'').slice(0,7),id=f.sid+'_'+m,o=fee[id]||(fee[id]={sid:+f.sid,m,n:0,charged:0,discount:0,paid:0,due:0,items:[]});
  o.n++;o.charged+=+f.amount||0;o.discount+=+f.dis||0;o.paid+=+f.paid||0;o.due+=+f.bal||0;o.items.push({id:f.id,from:f.from,to:f.to,paid:+f.paid||0,dis:+f.dis||0,mode:f.mode,date:f.date})});
 return{att,fee};
}
function childrenOf(db,mobile){const m=L10(mobile);return m?(db.students||[]).filter(s=>L10(s.ph)===m||L10(s.ph2)===m):[]}
/*PURE-END*/

const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const DataSrc={get(){const d=S.get(DK,null);return d&&d.students?d:blankDB()}};
function dlJSON(o,name){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o)],{type:'application/json'}));a.download=name;a.click()}

/* ---------- भाषा (اردو / हिंदी / Roman / English) ---------- */
const LGS=['ur','hi','ro','en'],LGN={ur:'اردو',hi:'हिंदी',ro:'Roman',en:'English'};
let LG=S.get('alnoor_lang','hi');if(!LGS.includes(LG))LG='hi';
let LCHOSEN=S.get('alnoor_lang',null)!==null,SHOWLG=false;
const LI=()=>LGS.indexOf(LG);
const I={
title:['النور اسلامک اکیڈمی','अल-नूर इस्लामिक अकादमी','Al Noor Islamic Academy','Al Noor Islamic Academy'],
sub:['بٹلا ہاؤس، اوکھلا، نئی دہلی','बटला हाउस, ओखला, नई दिल्ली','Batla House, Okhla, New Delhi','Batla House, Okhla, New Delhi'],
stu:['طالب علم / عام','स्टूडेंट / सामान्य','Student / Aam','Student / General'],
stuS:['تعلیمی مواد، نورانی قاعدہ، پریکٹس اور ٹیسٹ — بغیر لاگ اِن','तालीमी मवाद, नूरानी क़ायदा, प्रैक्टिस व टेस्ट — बिना लॉग-इन','Taleemi mawad, Noorani Qaida, practice aur test — bina login','Lessons, Noorani Qaida, practice and tests — no login'],
par:['والدین لاگ اِن','पैरेंट्स लॉग-इन','Parents Login','Parents Login'],
parS:['اپنے بچے کی حاضری، فیس اور پیش رفت','अपने बच्चे की हाज़िरी, फ़ीस और प्रगति','Apne bachche ki hazri, fees aur taraqqi','Your child’s attendance, fees and progress'],
tea:['استاد / ایڈمن لاگ اِن','टीचर / एडमिन लॉग-इन','Teacher / Admin Login','Teacher / Admin Login'],
teaS:['بچے، حاضری، فیس، بیک اپ، امپورٹ','बच्चे, हाज़िरी, फ़ीस, बैकअप, इम्पोर्ट','Bachche, hazri, fees, backup, import','Students, attendance, fees, backup, import'],
mob:['رجسٹرڈ موبائل نمبر','रजिस्टर्ड मोबाइल नंबर','Registered mobile number','Registered mobile number'],
ph10:['10 ہندسے','10 अंक','10 ank','10 digits'],
login:['لاگ اِن','लॉग-इन','Login','Login'],
pinNote:['PIN استاد سے لیں (داخلے میں دیا گیا موبائل نمبر ہی چلے گا)۔','PIN टीचर से लें (एडमिशन में दिया गया मोबाइल नंबर ही चलेगा)।','PIN teacher se lein (admission mein diya gaya mobile number hi chalega).','Get the PIN from the teacher (only the mobile number given at admission works).'],
first:['پہلی بار: استاد PIN بنائیں','पहली बार: टीचर PIN बनाएँ','Pehli baar: Teacher PIN banayein','First time: create the teacher PIN'],
newPin4:['نیا PIN (کم از کم 4 ہندسے)','नया PIN (कम से कम 4 अंक)','Naya PIN (kam se kam 4 ank)','New PIN (at least 4 digits)'],
pinAgain:['PIN دوبارہ','PIN दोबारा','PIN dobara','Repeat PIN'],
mkPin:['PIN بنائیں','PIN बनाएँ','PIN banayein','Create PIN'],
rcT:['ریکوری کوڈ (ابھی لکھ لیں، دوبارہ نہیں دکھے گا)','रिकवरी कोड (अभी लिख लें, दोबारा नहीं दिखेगा)','Recovery code (abhi likh lein, dobara nahi dikhega)','Recovery code (write it down now; it will not be shown again)'],
rcN:['PIN بھولنے پر یہی کوڈ کام آئے گا۔','PIN भूलने पर यही कोड काम आएगा।','PIN bhoolne par yahi code kaam aayega.','Use this code if you forget the PIN.'],
noted:['لکھ لیا، آگے بڑھیں','लिख लिया, आगे बढ़ें','Likh liya, aage badhein','Noted, continue'],
tPin:['استاد / ایڈمن PIN','टीचर / एडमिन PIN','Teacher / Admin PIN','Teacher / Admin PIN'],
forgot:['PIN بھول گئے؟','PIN भूल गए?','PIN bhool gaye?','Forgot PIN?'],
rcl:['ریکوری کوڈ','रिकवरी कोड','Recovery code','Recovery code'],
newPin:['نیا PIN (4+ ہندسے)','नया PIN (4+ अंक)','Naya PIN (4+ ank)','New PIN (4+ digits)'],
chPin:['PIN بدلیں','PIN बदलें','PIN badlein','Change PIN'],
e4:['PIN کم از کم 4 ہندسوں کا رکھیں۔','PIN कम से कम 4 अंक का रखें।','PIN kam se kam 4 ank ka rakhein.','PIN must be at least 4 digits.'],
eSame:['دونوں PIN ایک جیسے نہیں ہیں۔','दोनों PIN एक जैसे नहीं हैं।','Dono PIN ek jaise nahi hain.','The two PINs do not match.'],
ePin:['PIN غلط ہے۔','PIN ग़लत है।','PIN galat hai.','Wrong PIN.'],
ePinOk:['PIN بدل گیا ✅ اب لاگ اِن کریں۔','PIN बदल गया ✅ अब लॉग-इन करें।','PIN badal gaya ✅ ab login karein.','PIN changed ✅ please log in.'],
eRc:['ریکوری کوڈ غلط ہے۔','रिकवरी कोड ग़लत है।','Recovery code galat hai.','Wrong recovery code.'],
eNoReg:['نمبر یا PIN غلط ہے یا رجسٹرڈ نہیں۔ استاد سے PIN بنوائیں۔','नंबर या PIN ग़लत है या रजिस्टर्ड नहीं। टीचर से PIN बनवाएँ।','Number ya PIN galat hai ya registered nahi. Teacher se PIN banwayein.','Number or PIN is wrong or not registered. Ask the teacher to create a PIN.'],
eNoKid:['اس نمبر سے کوئی بچہ جڑا نہیں ملا۔','इस नंबर से कोई बच्चा जुड़ा नहीं मिला।','Is number se koi bachcha juda nahi mila.','No child is linked to this number.'],
lock:['بہت زیادہ غلط کوششیں۔ {n} منٹ بعد دوبارہ کوشش کریں۔','बहुत ज़्यादा ग़लत कोशिशें। {n} मिनट बाद दोबारा कोशिश करें।','Bahut zyada galat koshishein. {n} minute baad dobara koshish karein.','Too many wrong attempts. Try again in {n} minute(s).'],
out:['باہر','बाहर','Bahar','Log out'],
rTea:['استاد/ایڈمن','टीचर/एडमिन','Teacher/Admin','Teacher/Admin'],rPar:['والدین','पैरेंट','Parent','Parent'],rStu:['طالب علم','स्टूडेंट','Student','Student'],
tHome:['ہوم','होम','Home','Home'],tMgmt:['منیجمنٹ','मैनेजमेंट','Management','Management'],tEdu:['تعلیم','तालीम','Taleem','Learning'],tImp:['امپورٹ','इम्पोर्ट','Import','Import'],tAcc:['کھاتے','खाते','Accounts','Accounts'],
dua:['آج کی دعا / حدیث','आज की दुआ / हदीस','Aaj ki dua / hadees','Today’s dua / hadith'],
salam:['السلام علیکم','अस्सलामु अलैकुम','Assalamu Alaikum','Assalamu Alaikum'],
bat:['بیچ','बैच','Batch','Batch'],
todayP:['آج حاضر','आज हाज़िर','Aaj hazir','Present today'],todayA:['آج غیر حاضر','आज ग़ैर-हाज़िर','Aaj ghair-hazir','Absent today'],todayL:['آج رخصت پر','आज छुट्टी (लीव)','Aaj leave par','On leave today'],todayH:['آج تعطیل','आज अवकाश','Aaj holiday','Holiday today'],todayN:['آج کی حاضری ابھی نہیں لگی','आज की हाज़िरी अभी नहीं लगी','Aaj ki hazri abhi nahi lagi','Today’s attendance not marked yet'],
monAtt:['اس مہینے کی حاضری','इस महीने की हाज़िरी','Is mahine ki hazri','This month’s attendance'],
hP:['حاضر','हाज़िर','Hazir','Present'],hA:['غیر حاضر','ग़ैर-हाज़िर','Ghair-hazir','Absent'],hL:['رخصت','छुट्टी','Leave','Leave'],hH:['تعطیل','अवकाश','Holiday','Holiday'],
fee:['فیس','फ़ीस','Fees','Fees'],fPaid:['جمع','जमा','Jama','Paid'],fDue:['باقی','बाक़ी','Baqi','Due'],
feeOk:['فیس جمع ہے ✅','फ़ीस जमा ✅','Fees jama ✅','Fees paid ✅'],
nextFee:['اگلی فیس کی تاریخ','अगली फ़ीस की तारीख़','Agli fees ki tareekh','Next fee date'],
tMsg:['استاد کا پیغام','टीचर का संदेश','Teacher ka sandesh','Message from the teacher'],
waBtn:['ادارے سے رابطہ کریں (واٹس ایپ)','अकादमी को WhatsApp करें','Academy ko WhatsApp karein','WhatsApp the academy'],
pSum:['خلاصہ','सारांश','Khulasa','Summary'],
tRec:['استاد کی ہدایت و تعلیمی ریکارڈ','टीचर का रिकॉर्ड','Teacher ka record','Teacher’s record'],
tRecN:['سبق، امتحان اور ہدایت یہاں دکھیں گے','सबक़, इम्तहान और हिदायत यहाँ दिखेंगे','Sabaq, imtihan aur hidayat yahan dikhenge','Lessons, exams and instructions will show here'],
waHi:['السلام علیکم، میں {n} کا سرپرست ہوں۔','अस्सलामु अलैकुम, मैं {n} का अभिभावक हूँ।','Assalamu Alaikum, main {n} ka guardian hoon.','Assalamu Alaikum, I am the guardian of {n}.'],
tot:['حاضری (کل)','हाज़िरी (कुल)','Hazri (kul)','Attendance (total)'],
byM:['مہینے کے مطابق','महीने के अनुसार','Mahine ke mutabiq','By month'],
noRec:['ابھی کوئی ریکارڈ نہیں۔','अभी कोई रिकॉर्ड नहीं।','Abhi koi record nahi.','No records yet.'],
legend:['P=حاضر A=غیر حاضر L=رخصت H=تعطیل','P=हाज़िर A=ग़ैर-हाज़िर L=छुट्टी H=अवकाश','P=Hazir A=Ghair-hazir L=Leave H=Holiday','P=Present A=Absent L=Leave H=Holiday'],
fTot:['کل جمع','कुल जमा','Kul jama','Total paid'],
per:['مدت','अवधि','Period','Period'],ds:['رعایت','छूट','Discount','Discount'],md:['طریقہ','तरीक़ा','Mode','Mode'],rc:['رسید','रसीद','Receipt','Receipt'],dt:['تاریخ','तारीख़','Date','Date'],nm:['نام','नाम','Naam','Name'],
noFee:['کوئی فیس اندراج نہیں','कोई फ़ीस एंट्री नहीं','Koi fees entry nahi','No fee entries'],
mf:['ماہانہ فیس','मासिक फ़ीस','Mahana fees','Monthly fee'],adm:['داخلہ','दाख़िला','Dakhila','Admitted'],inact:['(غیر فعال)','(निष्क्रिय)','(inactive)','(inactive)'],
prog:['تعلیمی پیش رفت','तालीमी प्रगति','Taleemi taraqqi','Learning progress'],lastL:['آخری سبق','आख़िरी सबक़','Aakhri sabaq','Last lesson'],seen:['دیکھے گئے سبق','देखे गए पाठ','Dekhe gaye sabaq','Lessons viewed'],solved:['حل کیے سوال','हल किए सवाल','Hal kiye sawal','Questions solved'],
progN:['یہ پیش رفت اسی ڈیوائس کی پریکٹس کی ہے؛ کلاؤڈ جڑنے پر ہر بچے کی الگ دکھے گی۔','यह प्रगति इसी डिवाइस पर रखी गई प्रैक्टिस की है; क्लाउड जुड़ने पर हर बच्चे की अलग दिखेगी।','Yeh taraqqi isi device ki practice ki hai; cloud judne par har bachche ki alag dikhegi.','This progress is from practice on this device; once the cloud is connected it will show per child.'],
openP:['پریکٹس کھولیں','प्रैक्टिस खोलें','Practice kholein','Open practice'],
noKid:['کوئی بچہ نہیں ملا۔','कोई बच्चा नहीं मिला।','Koi bachcha nahi mila.','No child found.'],
recT:['رسید','रसीद','Receipt','Receipt'],print:['پرنٹ','प्रिंट','Print','Print'],share:['شیئر','शेयर','Share','Share'],close:['بند کریں','बंद करें','Band karein','Close'],thanks:['جزاک اللہ خیراً','जज़ाकल्लाहु ख़ैरन','Jazakallahu khairan','Jazakallahu khairan'],
pendAtt:['آج کی حاضری باقی','आज की हाज़िरी बाक़ी','Aaj ki hazri baqi','Attendance pending today'],allDone:['آج کے سب بیچ کی حاضری لگ چکی ✅','आज के सभी बैच की हाज़िरी लग चुकी ✅','Aaj ke sab batch ki hazri lag chuki ✅','All of today’s batches are marked ✅'],
feeList:['فیس باقی (اندازاً)','फ़ीस बाक़ी (अनुमानित)','Fees baqi (andaza)','Fees due (estimate)'],feeNote:['پکی فہرست منیجمنٹ ٹیب میں ہے۔','पक्की सूची मैनेजमेंट टैब में है।','Pakki list Management tab mein hai.','The exact list is in the Management tab.'],
remind:['یاد دہانی','याद-दिहानी','Yaad-dihani','Remind'],absS:['کئی دن سے غیر حاضر','कई दिन से ग़ैर-हाज़िर','Kai din se ghair-hazir','Absent for several days'],days:['دن','दिन','din','days'],none:['کوئی نہیں ✅','कोई नहीं ✅','Koi nahi ✅','None ✅'],
bkT:['بیک اپ کی حالت','बैकअप की हालत','Backup ki halat','Backup status'],bkNever:['ابھی تک بیک اپ نہیں لیا!','अभी तक बैकअप नहीं लिया!','Abhi tak backup nahi liya!','No backup taken yet!'],bkDays:['{n} دن پہلے بیک اپ لیا','{n} दिन पहले बैकअप लिया','{n} din pehle backup liya','Last backup {n} day(s) ago'],bkToday:['آج بیک اپ لیا ✅','आज बैकअप लिया ✅','Aaj backup liya ✅','Backed up today ✅'],bkNow:['ابھی بیک اپ لیں','अभी बैकअप लें','Abhi backup lein','Back up now'],
open:['کھولیں','खोलें','Kholein','Open'],
remMsg:['السلام علیکم، {n} کی فیس {a} باقی ہے۔ براہ کرم جمع کرا دیں۔ — النور اسلامک اکیڈمی','अस्सलामु अलैकुम, {n} की फ़ीस {a} बाक़ी है। कृपया जमा करा दें। — अल-नूर इस्लामिक अकादमी','Assalamu Alaikum, {n} ki fees {a} baqi hai. Meharbani karke jama kara dein. — Al Noor Islamic Academy','Assalamu Alaikum, {n}’s fees of {a} are due. Please pay at your earliest. — Al Noor Islamic Academy'],
absMsg:['السلام علیکم، {n} پچھلے {d} دن سے غیر حاضر ہے۔ خیریت؟ — النور اسلامک اکیڈمی','अस्सलामु अलैकुम, {n} पिछले {d} दिन से ग़ैर-हाज़िर है। ख़ैरियत? — अल-नूर इस्लामिक अकादमी','Assalamu Alaikum, {n} pichhle {d} din se ghair-hazir hai. Khairiyat? — Al Noor Islamic Academy','Assalamu Alaikum, {n} has been absent for {d} days. Is everything okay? — Al Noor Islamic Academy'],
cont:['جہاں چھوڑا تھا وہیں سے پڑھیں','जहाँ छोड़ा था वहाँ से पढ़ें','Jahan chhoda tha wahin se parhein','Continue where you left off'],
qaida:['نورانی قاعدہ','नूरानी क़ायदा','Noorani Qaida','Noorani Qaida'],prac:['پریکٹس اور ٹیسٹ','प्रैक्टिस और टेस्ट','Practice aur test','Practice & tests'],admi:['داخلہ اور فیس','दाख़िला और फ़ीस','Dakhila aur fees','Admission & fees'],tim:['اوقات','औक़ात (वक़्त)','Auqaat (waqt)','Timings'],courses:['کورسز','कोर्स','Courses','Courses'],
inst:['📲 ہوم اسکرین پر شامل کریں','📲 होम स्क्रीन पर जोड़ें','📲 Home screen par jodein','📲 Add to home screen'],
late:['فیس کی اگلی مدت شروع ہو چکی','फ़ीस की अगली अवधि शुरू हो चुकी','Fees ki agli muddat shuru ho chuki','The next fee period has started'],
backExit:['باہر نکلنے کے لیے دوبارہ Back دبائیں','बाहर निकलने के लिए फिर से Back दबाएँ','Bahar nikalne ke liye phir se Back dabayein','Press Back again to exit'],
allOk:['سب ٹھیک ✅','सब ठीक ✅','Sab theek ✅','All good ✅'],
empty:['شروع کرنے کے لیے "بچے" دبا کر بچے جوڑیں، یا "مزید" میں جا کر امپورٹ کریں۔','शुरू करने के लिए "बच्चे" दबाकर बच्चे जोड़ें, या "और" में जाकर इम्पोर्ट करें।','Shuru karne ke liye "Bachche" dabakar bachche jodein, ya "Aur" mein jakar import karein.','To start, tap "Students" to add children, or go to "More" and import.'],
hintT:['یہاں سے حاضری لگائیں','यहाँ से हाज़िरी लगाइए','Yahan se hazri lagaiye','Mark attendance from here'],
hintP:['یہاں آج کی حاضری اور فیس دیکھیں','यहाँ आज की हाज़िरी और फ़ीस देखें','Yahan aaj ki hazri aur fees dekhein','See today’s attendance and fees here'],
hintS:['یہاں سے پڑھنا شروع کریں','यहाँ से पढ़ना शुरू करें','Yahan se parhna shuru karein','Start learning from here'],
bAtt:['حاضری لگائیں','हाज़िरी लगाओ','Hazri lagao','Mark attendance'],
bFee:['فیس لیں','फ़ीस लो','Fees lo','Collect fees'],
bKids:['بچے','बच्चे','Bachche','Students'],
nAtt:['حاضری','हाज़िरी','Hazri','Attendance'],
more:['مزید','और','Aur','More'],
bkp:['بیک اپ','बैकअप','Backup','Backup'],
acad:['ادارے کی سیٹنگ','अकादमी की सेटिंग','Academy ki setting','Academy settings'],
seeMore:['مزید دیکھیں','और देखें','Aur dekhein','See more'],
gear:['سیٹنگ','सेटिंग','Setting','Settings'],
lang:['زبان','भाषा','Bhasha','Language'],
sRead:['پڑھو','पढ़ो','Parho','Read'],
sPrac:['پریکٹس','प्रैक्टिस','Practice','Practice'],
sInfo:['معلومات','जानकारी','Jaankari','Info'],
msgB:['پیغام','संदेश','Sandesh','Message']
};
const t=k=>{const a=I[k];return a?(a[LI()]||a[1]):k};
const MN={ur:['جنوری','فروری','مارچ','اپریل','مئی','جون','جولائی','اگست','ستمبر','اکتوبر','نومبر','دسمبر'],hi:['जनवरी','फ़रवरी','मार्च','अप्रैल','मई','जून','जुलाई','अगस्त','सितंबर','अक्टूबर','नवंबर','दिसंबर'],ro:['Janwari','Farwari','March','April','May','June','July','August','Sitambar','Aktubar','Navambar','Disambar'],en:['January','February','March','April','May','June','July','August','September','October','November','December']};
const mname=m=>{const p=String(m).split('-');return (MN[LG][+p[1]-1]||p[1])+' '+p[0]};
const DUAS=[
['رَبِّ زِدْنِي عِلْمًا','q','20:114',['اے میرے رب! میرے علم میں اضافہ فرما۔','ऐ मेरे रब! मेरे इल्म में इज़ाफ़ा फ़रमा।','Aye mere Rab! Mere ilm mein izafa farma.','My Lord, increase me in knowledge.']],
['خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ','h','Bukhari',['تم میں بہترین وہ ہے جو قرآن سیکھے اور سکھائے۔','तुम में बेहतरीन वह है जो क़ुरआन सीखे और सिखाए।','Tum mein behtareen woh hai jo Quran seekhe aur sikhaye.','The best of you is the one who learns the Qur’an and teaches it.']],
['رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي','q','20:25-26',['اے میرے رب! میرا سینہ کھول دے اور میرا کام آسان کر دے۔','ऐ मेरे रब! मेरा सीना खोल दे और मेरा काम आसान कर दे।','Aye mere Rab! Mera seena khol de aur mera kaam aasan kar de.','My Lord, expand my chest and ease my task for me.']],
['طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَى كُلِّ مُسْلِمٍ','h','Ibn Majah',['علم حاصل کرنا ہر مسلمان پر فرض ہے۔','इल्म हासिल करना हर मुसलमान पर फ़र्ज़ है।','Ilm hasil karna har Musalman par farz hai.','Seeking knowledge is an obligation upon every Muslim.']],
['إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ','h','Bukhari · Muslim',['اعمال کا دارومدار نیتوں پر ہے۔','आमाल का दारोमदार नीयतों पर है।','Aamaal ka daromadar niyyaton par hai.','Actions are judged by intentions.']],
['رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ','q','2:201',['اے ہمارے رب! ہمیں دنیا میں بھلائی دے، آخرت میں بھی بھلائی دے اور آگ کے عذاب سے بچا۔','ऐ हमारे रब! हमें दुनिया में भलाई दे, आख़िरत में भी भलाई दे और आग के अज़ाब से बचा।','Aye hamare Rab! Hamein duniya mein bhalai de, aakhirat mein bhi bhalai de aur aag ke azab se bacha.','Our Lord, give us good in this world and good in the Hereafter, and protect us from the Fire.']],
['مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ طَرِيقًا إِلَى الْجَنَّةِ','h','Muslim',['جو علم کی راہ چلے، اللہ اس کے لیے جنت کا راستہ آسان کر دیتا ہے۔','जो इल्म की राह चले, अल्लाह उसके लिए जन्नत का रास्ता आसान कर देता है।','Jo ilm ki raah chale, Allah uske liye jannat ka rasta aasan kar deta hai.','Whoever takes a path to seek knowledge, Allah eases for him a path to Paradise.']],
['رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ','q','25:74',['اے ہمارے رب! ہمیں ہماری بیویوں اور اولاد کی طرف سے آنکھوں کی ٹھنڈک عطا فرما۔','ऐ हमारे रब! हमें हमारी बीवियों और औलाद की तरफ़ से आँखों की ठंडक अता फ़रमा।','Aye hamare Rab! Hamein hamari biwiyon aur aulad ki taraf se aankhon ki thandak ata farma.','Our Lord, grant us from our spouses and offspring comfort to our eyes.']]];
function duaCard(m){const d0=new Date(),n=Math.floor(Date.UTC(d0.getFullYear(),d0.getMonth(),d0.getDate())/864e5),d=DUAS[n%DUAS.length],kind={q:['قرآن','क़ुरआन','Quran','Qur’an'],h:['حدیث','हदीस','Hadees','Hadith']}[d[1]][LI()];
 return `<div class="dua${m?' mini':''}"><small class="mu">${t('dua')}</small><div class="ar" lang="ar" dir="rtl">${d[0]}</div><p>${E(d[3][LI()])}</p><small class="mu">${kind} · ${d[2]}</small></div>`}
const HM={ur:['محرم','صفر','ربیع الاول','ربیع الثانی','جمادی الاول','جمادی الثانی','رجب','شعبان','رمضان','شوال','ذوالقعدہ','ذوالحجہ'],hi:['मुहर्रम','सफ़र','रबीउल अव्वल','रबीउस्सानी','जमादिउल अव्वल','जमादिउस्सानी','रजब','शाबान','रमज़ान','शव्वाल','ज़ीक़ादा','ज़ुल-हिज्जा'],ro:['Muharram','Safar','Rabi-ul-Awwal','Rabi-us-Sani','Jumada-ul-Awwal','Jumada-us-Sani','Rajab','Shaban','Ramzan','Shawwal','Zil-Qada','Zil-Hijja'],en:['Muharram','Safar','Rabi al-Awwal','Rabi al-Thani','Jumada al-Awwal','Jumada al-Thani','Rajab','Sha’ban','Ramadan','Shawwal','Dhu al-Qadah','Dhu al-Hijjah']};
function dates(){const d=new Date(),adj=+S.get('alnoor_hadj',0)||0,L={ur:'ur-IN-u-nu-latn',hi:'hi-IN',ro:'en-IN',en:'en-IN'}[LG];let h='',g='';
 try{const p=Object.fromEntries(new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'numeric',year:'numeric'}).formatToParts(new Date(d.getTime()+adj*864e5)).map(x=>[x.type,x.value]));
  h=p.day+' '+HM[LG][+p.month-1]+' '+p.year+' '+({ur:'ہجری',hi:'हि.',ro:'Hijri',en:'AH'}[LG])}catch(e){}
 try{g=new Intl.DateTimeFormat(L,{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(d)}catch(e){g=today()}
 return `<div>${h?'🌙 '+E(h):''}</div><small>${E(g)}</small>`}
const banner=()=>`<img class="pbn" alt="Al Noor Islamic Academy" src="https://raw.githubusercontent.com/armankhagariawi-sudo/Al-Noor-Islamic-Academy-/refs/heads/main/file_00000000574c82118fa4ba52c8b072c6_1.png" onerror="this.onerror=null;this.src=BAN">`;window.banner=banner;
const hero=(sub)=>`<div class="hsm"><b>${t('salam')}</b>${dates()}${sub?'<div>'+sub+'</div>':''}</div>`;
let DEF=null;const IOS=/iphone|ipad|ipod/i.test(navigator.userAgent)&&!navigator.standalone;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();DEF=e;document.querySelectorAll('.inst').forEach(b=>b.hidden=false)});
const instBtn=()=>`<button class="btn alt inst" ${DEF?'':'hidden'} onclick="doInst()">${t('inst')}</button>${IOS?'<p class="mu" style="text-align:center">iPhone: Share ⬆ → Add to Home Screen</p>':''}`;
async function doInst(){if(!DEF)return;DEF.prompt();try{await DEF.userChoice}catch(e){}DEF=null;document.querySelectorAll('.inst').forEach(b=>b.hidden=true)}
const waLink=(ph,txt)=>{const m=L10(ph),n=(m.length===10?'91':'')+m,q=encodeURIComponent(txt),w=S.get('alnoor_wam','def');
 if(w==='app')return 'whatsapp://send?phone='+n+'&text='+q;
 if(w==='biz')return 'intent://send?phone='+n+'&text='+q+'#Intent;scheme=whatsapp;package=com.whatsapp.w4b;end';
 if(w==='web')return 'https://web.whatsapp.com/send?phone='+n+'&text='+q;
 return 'https://wa.me/'+n+'?text='+q};
function setWam(v){S.set('alnoor_wam',v)}
const WAL={ur:'یاد دہانی لنک کہاں کھلے',hi:'रिमाइंडर लिंक कहाँ खुले',ro:'Reminder link kahan khule',en:'Open reminder links in'};
const WAO=[['def','Auto (wa.me)'],['app','WhatsApp'],['biz','WhatsApp Business'],['web','Browser (web.whatsapp)']];
const addDay=d=>new Date(new Date(d).getTime()+864e5).toISOString().slice(0,10);
let TOAST;function toast(x){let e=$('toast');if(!e){e=document.createElement('div');e.id='toast';document.body.appendChild(e)}e.textContent=x;e.hidden=false;clearTimeout(TOAST);TOAST=setTimeout(()=>e.hidden=true,2000)}

/* ---------- PIN पर रोक (5 ग़लत कोशिशों के बाद इंतज़ार; UI-स्तर, Firebase Auth पर असली रोक) ---------- */
const LK={g(){return S.get('alnoor_lk',{})},left(k){const r=this.g()[k];return r&&r.u>Date.now()?Math.ceil((r.u-Date.now())/6e4):0},bad(k){const a=this.g(),r=a[k]||{n:0};r.n++;if(r.n%5===0)r.u=Date.now()+Math.min(60,5*2**(r.n/5-1))*6e4;a[k]=r;S.set('alnoor_lk',a)},ok(k){const a=this.g();if(a[k]){delete a[k];S.set('alnoor_lk',a)}}};
const lockMsg=k=>{const n=LK.left(k);return n?t('lock').replace('{n}',n):''};

/* ---------- Auth (अभी लोकल; Firebase में इसी इंटरफ़ेस से बदलें) ---------- */
async function H(s){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('alnoor:'+s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){let h=5381;for(const c of 'alnoor:'+s)h=(h*33^c.charCodeAt(0))>>>0;return 'x'+h}}
const Auth={
 rec(){return S.get(AK,{t:null,p:{}})},
 hasTeacher(){return !!this.rec().t},
 async teacherSetup(pin){const r=this.rec(),rc=Math.random().toString(36).slice(2,10).toUpperCase();r.t={h:await H(pin),rc:await H(rc)};S.set(AK,r);return rc},
 async teacherLogin(pin){const r=this.rec();return !!r.t&&r.t.h===await H(pin)},
 async teacherReset(code,pin){const r=this.rec();if(!r.t||r.t.rc!==await H(code.trim().toUpperCase()))return false;r.t.h=await H(pin);S.set(AK,r);return true},
 async parentLogin(mobile,pin){const m=L10(mobile),r=this.rec();return !!r.p[m]&&r.p[m].h===await H(pin)},
 async setParentPin(mobile,pin){const r=this.rec();r.p[L10(mobile)]={h:await H(pin)};S.set(AK,r)},
 hasParent(m){return !!this.rec().p[L10(m)]}
};

/* ---------- लॉग-इन स्क्रीन ---------- */
function renderLogin(){
 $('t-title').textContent=t('title');$('t-sub').textContent=t('sub');
 $('lgrow').innerHTML=LGS.map(l=>`<button class="${l===LG?'on':''}" onclick="setL('${l}')">${LGN[l]}</button>`).join('');
 $('lgrow').hidden=LCHOSEN&&!SHOWLG;
 $('lbtns').innerHTML=`<button class="big" onclick="showForm('parent')"><i>👨‍👩‍👧</i><span>${t('par')}<small>${t('parS')}</small></span></button>${teaOn()?`<button class="big" onclick="showForm('teacher')"><i>🧑‍🏫</i><span>${t('tea')}<small>${t('teaS')}</small></span></button>`:''}${LCHOSEN&&!SHOWLG?`<button class="lnk" onclick="SHOWLG=true;renderLogin()">🌐 ${t('lang')}: ${LGN[LG]}</button>`:''}`;
 $('lform').innerHTML='';$('dua0').innerHTML=duaCard()+instBtn()}
function showForm(k){
 const f=$('lform');
 if(k==='teacher'&&fbOn())return emailForm();
 if(k==='parent')f.innerHTML=`<div class="fm"><label>${t('mob')}</label><input id="pm" inputmode="numeric" placeholder="${t('ph10')}" dir="ltr"><label>PIN</label><input id="pp" type="password" inputmode="numeric" dir="ltr"><div class="msg" id="lm"></div><button class="btn" onclick="doParent()">${t('login')}</button><p class="mu">${t('pinNote')}</p></div>`;
 else if(!Auth.hasTeacher())f.innerHTML=`<div class="fm"><b>${t('first')}</b><br><label>${t('newPin4')}</label><input id="tp" type="password" inputmode="numeric" dir="ltr"><label>${t('pinAgain')}</label><input id="tp2" type="password" inputmode="numeric" dir="ltr"><div class="msg" id="lm"></div><button class="btn" onclick="doSetup()">${t('mkPin')}</button></div>`;
 else f.innerHTML=`<div class="fm"><label>${t('tPin')}</label><input id="tp" type="password" inputmode="numeric" dir="ltr"><div class="msg" id="lm"></div><button class="btn" onclick="doTeacher()">${t('login')}</button><button class="btn alt" onclick="forgotForm()">${t('forgot')}</button></div>`;
 f.scrollIntoView({behavior:'smooth'})}
const lm=x=>{$('lm').textContent=x};
async function doSetup(){const a=$('tp').value.trim(),b=$('tp2').value.trim();if(a.length<4)return lm(t('e4'));if(a!==b)return lm(t('eSame'));
 const rc=await Auth.teacherSetup(a);$('lform').innerHTML=`<div class="fm"><b>${t('rcT')}</b><h2 dir="ltr" style="letter-spacing:3px;color:var(--p);margin:8px 0">${rc}</h2><p class="mu">${t('rcN')}</p><button class="btn" onclick="enter('teacher')">${t('noted')}</button></div>`}
async function doTeacher(){const l=lockMsg('t');if(l)return lm(l);if(await Auth.teacherLogin($('tp').value.trim())){LK.ok('t');enter('teacher')}else{LK.bad('t');lm(lockMsg('t')||t('ePin'))}}
function forgotForm(){$('lform').innerHTML=`<div class="fm"><label>${t('rcl')}</label><input id="rc" dir="ltr"><label>${t('newPin')}</label><input id="rp" type="password" inputmode="numeric" dir="ltr"><div class="msg" id="lm"></div><button class="btn" onclick="doForgot()">${t('chPin')}</button></div>`}
async function doForgot(){const l=lockMsg('r');if(l)return lm(l);const p=$('rp').value.trim();if(p.length<4)return lm(t('e4'));if(await Auth.teacherReset($('rc').value,p)){LK.ok('r');LK.ok('t');showForm('teacher');lm(t('ePinOk'))}else{LK.bad('r');lm(lockMsg('r')||t('eRc'))}}
async function doParent(){if(fbOn())return cloudParent();const m=$('pm').value.trim(),k='p'+L10(m),l=lockMsg(k);if(l)return lm(l);
 const ok=m.replace(/\D/g,'').length>=10&&await Auth.parentLogin(m,$('pp').value.trim());
 if(!ok){LK.bad(k);return lm(lockMsg(k)||t('eNoReg'))}LK.ok(k);
 if(!childrenOf(DataSrc.get(),m).length)return lm(t('eNoKid'));enter('parent',L10(m))}
function enterStudent(){enter('student')}

/* ---------- भाषा बदलना ---------- */
const EL={ur:'u',hi:'h',ro:'r',en:'r'};
function pushLang(){const l=EL[LG];try{localStorage.setItem('lang',l)}catch(e){}const f=$('f-edu');try{if(f.srcdoc&&f.dataset.l!==l){const w=f.contentWindow;if(w&&w.setLang){w.setLang(l);f.dataset.l=l}}}catch(e){}}
/* तालीम का पन्ना एक ही बार, पहले से (पीछे) तैयार रखो; ज़ुबान वही हो तो दोबारा न बनाओ */
function eduLoad(){const f=$('f-edu');if(!f||!sess||f.srcdoc)return;pushLang();f.srcdoc=['guest','parent'].includes(sess.role)?unpack('src-edu').replace('</head>','<style>#v-home{display:none!important}</style></head>'):unpack('src-edu');f.dataset.l=EL[LG]}
let EDUQ=null;
function eduReady(w){const f=$('f-edu');if(!f||f.contentWindow!==w||f.dataset.ready==='1')return;f.dataset.ready='1';const q=EDUQ;EDUQ=null;if(q)q()}
function applyL(){document.documentElement.lang={ur:'ur',hi:'hi',ro:'en',en:'en'}[LG];document.documentElement.dir=LG==='ur'?'rtl':'ltr';document.body.classList.toggle('ur',LG==='ur');$('hb').textContent=t('title');$('gt').textContent=t('gear');renderLogin()}
function setL(l){LG=l;LCHOSEN=true;SHOWLG=false;S.set('alnoor_lang',l);applyL();if(sess){buildNav();go(curTab,true);pushLang();mgLangReload();if(!$('set').hidden)renderSet()}}

/* ---------- शेल / टैब ---------- */
const TABS={guest:[['pub','🏠','tHome'],['lg','📋','nLg'],['ac','👤','nAc']],teacher:[['home','🏠','tHome'],['more','☰','more']],parent:[['par','🏠','tHome'],['aca','🕌','nAca']],student:[['stu','🏠','tHome']]};
const HOME={guest:'pub',teacher:'home',parent:'par',student:'stu'};
const OKS={guest:['pub','edu'],teacher:['tasks','home','dash','att','fee','stm','bat','macc','more','imp','acc','edu'],parent:['par','aca','edu'],student:['stu','edu']};
const MG={att:'atp',fee:'fem',stm:'stm',bat:'bat',macc:'acc',home:'home'};          /* मैनेजमेंट पन्ने के अंदर के रास्ते */
const HL={tasks:'home',home:'home',dash:'home',stm:'home',att:'home',fee:'home',bat:'home'};                  /* नीचे की पट्टी में कौन-सा टैब जले; बाक़ी सब "और" */
const BACK={imp:'more',acc:'more',bat:'more',macc:'more',edu:'more'};   /* टीचर के लिए Back कहाँ जाए */
const SKIN={"src-mgmt": "body,#app{background:#faf6ea!important}.bar{background:#14532d!important;border-bottom:2px solid #c9a24a}\n.card,.item{background:#fff!important;border:1.5px solid #c9a24a!important;border-radius:16px!important;box-shadow:0 6px 12px rgba(20,83,45,.16)!important}.big,.tiles button,.grid4 i,button{background:linear-gradient(180deg,#fff,#f6efd8)!important;border:1.5px solid #c9a24a!important;border-bottom:4px solid #b88a2e!important;box-shadow:0 6px 12px rgba(20,83,45,.22)!important;color:#14532d!important;border-radius:16px!important}.fab,.mb.f,button.wide,.btn{background:linear-gradient(180deg,#1d7a43,#14532d)!important;color:#fff!important;border:1.5px solid #c9a24a!important;border-bottom:4px solid #0b3a1e!important;box-shadow:0 6px 12px rgba(20,83,45,.35)!important}[onclick^=\"wa\"],a.mb.f{background:linear-gradient(180deg,#2bc46a,#17924a)!important;color:#fff!important;border:0!important;border-bottom:3px solid #0f6b35!important;box-shadow:0 6px 12px rgba(23,146,74,.4)!important}.bar button{background:linear-gradient(180deg,#1d7a43,#14532d)!important;color:#fff!important;border:1.5px solid #c9a24a!important;border-bottom:4px solid #0b3a1e!important;box-shadow:0 6px 12px rgba(20,83,45,.35)!important}\ninput,select,textarea{border:1.5px solid #c9a24a!important;border-radius:10px!important}th{background:#efe2b5!important}table,td,th{border-color:#e4d9b0!important}\n.tiles{direction:rtl;display:grid!important;grid-template-columns:1fr 1fr!important;gap:9px!important}.tiles button{height:84px!important;min-height:0!important;padding:4px!important;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:700}.tiles svg{width:38px;height:38px;fill:none;stroke:#14532d;stroke-width:1.7}\n.tr{height:16px;border-radius:9px;background:#efe2b5;overflow:hidden}.tr div{height:100%;background:linear-gradient(180deg,#2bc46a,#14532d)}", "src-edu": "html .top{display:none!important}:root{--bg:#faf6ea;--card:#fff;--primary:#14532d;--primary2:#1d7a43;--gold:#b88a2e;--line:#e4d9b0}\n.sec,details{border:1.5px solid #c9a24a!important;border-radius:16px!important;box-shadow:0 6px 12px rgba(20,83,45,.16)}.cta,.wa{border-radius:14px!important;border-bottom:3px solid #0b3a1e!important;box-shadow:0 5px 10px rgba(20,83,45,.3)}\n#v-home .grid{height:calc(100vh - 28px);min-height:520px;grid-template-rows:repeat(4,1fr);gap:10px}#v-home .gb{display:flex;flex-direction:column;align-items:center;justify-content:center;background:linear-gradient(180deg,#fff,#f4eacb)!important;border:1.5px solid #c9a24a!important;border-bottom:5px solid #b88a2e!important;border-radius:18px!important;box-shadow:0 8px 14px rgba(20,83,45,.24)!important;color:#14532d!important}\n#v-home .gb i{width:52px;height:52px;border-radius:50%;display:flex!important;align-items:center;justify-content:center;background:linear-gradient(180deg,#1d7a43,#14532d);border:2px solid #c9a24a;color:#f3d67a!important}\n@media(prefers-color-scheme:dark){:root{--bg:#121812;--card:#1a241d;--primary:#4cc58a;--line:#35463a}#v-home .gb{background:linear-gradient(180deg,#243328,#1a241d)!important;color:#ece8da!important}}"};
const ADD={"src-mgmt": "<style>.seg button.on,button.on,button.act,button.sel,button.pk.n{background:linear-gradient(180deg,#1d7a43,#14532d)!important;color:#fff!important;border:2px solid #c9a24a!important;border-bottom:4px solid #0b3a1e!important}.seg button.on[data-v=\"Present\"]{background:#1b7a3a!important;color:#fff!important}.seg button.on[data-v=\"Absent\"]{background:#c62828!important;color:#fff!important}.seg button.on[data-v=\"Leave\"]{background:#b45309!important;color:#fff!important}.seg button.on[data-v=\"Holiday\"]{background:#546e7a!important;color:#fff!important}.seg button.on[data-v=\"N\"]{background:#263238!important;color:#fff!important}.seg button:active{transform:scale(.94);filter:brightness(.85)}.seg{border:0!important;background:none!important;overflow:visible!important;gap:3px}.seg button{border-right:1.5px solid #c9a24a!important}.pbn{display:block;width:calc(100% - 12px);margin:6px;border-radius:16px;border:2px solid #d4af37}<\/style><script>function money(got,tot){dlg(`<div class=\"st\">${[[\"Is mahine jama\",\"₹\"+got],[\"Kul bakaya\",\"₹\"+tot]].map(x=>`<div class=\"card\"><div class=\"sm gr\">${x[0]}<\/div><b>${x[1]}<\/b><\/div>`).join(\"\")}<\/div><div class=\"card\"><div class=\"row\"><b>Is mahine ki wasooli<\/b><b>${got+tot?Math.round(got*100/(got+tot)):0}%<\/b><\/div><div class=\"tr\"><div style=\"width:${got+tot?got*100/(got+tot):0}%\"><\/div><\/div><div class=\"row sm\"><span>Jama ₹${got}<\/span><span>Baqi ₹${tot}<\/span><\/div><\/div><div class=\"dbt\"><button onclick=\"cd()\">CLOSE<\/button><\/div>`)}\n(()=>{let P=null;const f=V.sf,sv=saveStu;\nV.sf=(id,re)=>{P=null;let o=\"\";try{o=parent.KPH()[id]||\"\"}catch(e){}return f(id,re).replace(\"<label>Student Name\",`<div style=\"text-align:center\"><img id=\"pv\" src=\"${o}\" style=\"width:84px;height:84px;border-radius:50%;border:2px solid #c9a24a;object-fit:cover;${o?\"\":\"display:none\"}\"><br><button type=\"button\" class=\"mb\" onclick=\"document.getElementById('pf').click()\">📷 Photo<\/button><input id=\"pf\" type=\"file\" accept=\"image/*\" hidden onchange=\"pickP(this)\"><\/div><label>Student Name`)};\nwindow.pickP=el=>{const i=new Image();i.onload=()=>{const k=Math.min(1,320/Math.max(i.width,i.height)),c=document.createElement(\"canvas\");c.width=i.width*k;c.height=i.height*k;c.getContext(\"2d\").drawImage(i,0,0,c.width,c.height);P=c.toDataURL(\"image/jpeg\",.7);const v=document.getElementById(\"pv\");v.src=P;v.style.display=\"\"};i.src=URL.createObjectURL(el.files[0])};\nwindow.saveStu=(id,re)=>{const n=id||db.cnt.s,was=JSON.stringify(db.students.find(x=>x.id==n)||0),u=P;sv(id,re);if(u&&JSON.stringify(db.students.find(x=>x.id==n)||0)!==was||u&&id&&!document.getElementById(\"sn\"))setTimeout(()=>parent.savePhoto(n,u),500)}})();\n(()=>{for(const k of [\"sl\",\"fs\",\"fr\"]){const f=V[k];V[k]=(...a)=>f(...a).replace('<div class=\"item\"','<div class=\"card\"><input type=\"search\" placeholder=\"🔍 Search naam / ID / mobile\" oninput=\"flt(this.value)\"><\/div><div class=\"item\"')}\nwindow.flt=v=>{v=v.trim().toLowerCase();document.querySelectorAll(\"#app .item\").forEach(e=>{const n=(e.getAttribute(\"onclick\")||\"\").match(/(\\d+)\\)/),s=n&&db.students.find(x=>x.id==n[1])||{};e.style.display=(e.textContent+\" \"+(s.ph||\"\")+\" \"+(s.ph2||\"\")).toLowerCase().includes(v)?\"\":\"none\"})}})();<\/script><script>(function(){function P(){try{return parent.KPH()}catch(e){return{}}}function fix(){var ph=P();document.querySelectorAll('.av:not([data-ph])').forEach(function(a){var it=a.closest('.item'),m=it&&(it.getAttribute('onclick')||'').match(/nav\\('(?:sp|fp)',(\\d+)\\)/);if(!m)return;var u=ph[m[1]];if(!u)return;a.dataset.ph=1;a.textContent='';a.style.backgroundImage='url('+u+')';a.style.backgroundSize='cover';a.style.backgroundPosition='center';a.style.fontSize='0'})}try{new MutationObserver(fix).observe(document.body,{childList:true,subtree:true});fix()}catch(e){}})();<\/script>", "src-edu": "<style>.seg button.on,button.on,button.act,button.sel,button.pk.n{background:linear-gradient(180deg,#1d7a43,#14532d)!important;color:#fff!important;border:2px solid #c9a24a!important;border-bottom:4px solid #0b3a1e!important}.seg button.on[data-v=\"Present\"]{background:#1b7a3a!important;color:#fff!important}.seg button.on[data-v=\"Absent\"]{background:#c62828!important;color:#fff!important}.seg button.on[data-v=\"Leave\"]{background:#b45309!important;color:#fff!important}.seg button.on[data-v=\"Holiday\"]{background:#546e7a!important;color:#fff!important}.seg button.on[data-v=\"N\"]{background:#263238!important;color:#fff!important}.seg button:active{transform:scale(.94);filter:brightness(.85)}.seg{border:0!important;background:none!important;overflow:visible!important;gap:3px}.seg button{border-right:1.5px solid #c9a24a!important}.pbn{display:block;width:calc(100% - 12px);margin:6px;border-radius:16px;border:2px solid #d4af37}<\/style><script>try{parent.eduReady&&parent.eduReady(window)}catch(e){}<\/script>"};
const unpack=id=>(window.__SRC&&window.__SRC[id]||$(id).textContent).replace(/<@@\/script/g,'</script').replace(/<@@!--/g,'<!--').replace('</head>',()=>'<style>'+SKIN[id]+'</style></head>').replace(/<\/body>(?![\s\S]*<\/body>)/,()=>ADD[id]+'</body>');
let sess=null,curTab=null;
async function savePhoto(id,u){const p=KPH();p[id]=u;S.set('alnoor_ph',p);try{await fsPut(await fsHead(),'photos/'+id,mob(DataSrc.get().students.find(x=>String(x.id)===String(id))||{}),u)}catch(e){alert('फ़ोन में सेव, Cloud में नहीं: '+e.message)}}
function buildNav(){$('nav').innerHTML=TABS[sess.role].map(x=>`<button id="n-${x[0]}" onclick="go('${x[0]}')"><i>${x[1]}</i>${PT[LG]&&PT.k.includes(x[2])||PT.k.includes(x[2])?P(x[2]):t(x[2])}</button>`).join('')}
/* टीचर को हमेशा नीचे की पट्टी; पैरेंट/स्टूडेंट को सिर्फ़ तब जब वे होम से बाहर हों */
function navVis(){$('nav').hidden=false;const mb=$('n-more');if(mb)mb.style.display=sess.role==='teacher'?'none':'';$('gear').hidden=sess.role==='guest';$('bk').hidden=curTab===HOME[sess.role]}
function enter(role,mobile){if(role!=='guest'){if(!LCHOSEN){S.set('alnoor_lang',LG);LCHOSEN=true}SS.set({role,mobile})}sess={role,mobile};NAVS=[];curTab=null;MGR=null;['f-mgmt','f-edu'].forEach(fresh);$('login').hidden=true;$('shell').hidden=false;buildNav();go(HOME[role]);setTimeout(eduLoad,1200)}
function logout(){SS.set(null);enter('guest')}
function go(tab,force){
 if(tab==='dash')tab='home';
 if(tab==='lg'||tab==='ac')return showLogin(tab==='lg'?'parent':'');
 if(!sess||!(OKS[sess.role]||[]).includes(tab))return;
 if(!force&&curTab&&curTab!==tab)NAVS.push(curTab);if(tab===HOME[sess.role])NAVS=[];curTab=tab;
 const sec=MG[tab]?'mgmt':tab==='aca'?'pub':tab,hl=sess.role==='teacher'?(HL[tab]||'more'):tab;
 document.querySelectorAll('#main>section').forEach(s=>s.classList.toggle('on',s.id==='p-'+sec));
 document.querySelectorAll('#nav button').forEach(b=>{const on=b.id==='n-'+hl;b.classList.toggle('on',on);b.setAttribute('aria-current',on?'page':'false')});
 navVis();mgSync(tab);
 if(MG[tab]&&!force)mgmtGo(MG[tab]);
 if(tab==='edu'){eduLoad();pushLang()}
 if(sec==='pub')renderPub();if(tab!==HOME[sess.role])guard();if(tab==='dash')renderDash();if(tab==='stu')renderStu();if(tab==='imp')renderImp();if(tab==='acc')renderAcc();if(tab==='par')renderPar();if(tab==='more')renderMore();if(tab==='tasks'&&window.Tasks){Tasks.mount($('p-tasks'));taskSync()}
}
function openEdu(v){go('edu');const f=$('f-edu'),run=()=>{try{f.contentWindow.HS.length=0;f.contentWindow.show(v)}catch(e){}};
 try{if(f.dataset.ready==='1'&&f.contentWindow.show)return run()}catch(e){}
 EDUQ=run;f.addEventListener('load',()=>{if(EDUQ===run){f.dataset.ready='1';EDUQ=null;run()}},{once:true})}
/* मैनेजमेंट (अंदरूनी पन्ना जैसा था वैसा): नीचे की उसकी अपनी पट्टी छिपाकर, सिर्फ़ ऐप की एक पट्टी रखी है */
const MGX='#nv{display:none!important}#app{padding-bottom:100px!important}.wide{bottom:14px!important}.paybar,.tot{bottom:0!important}.fab{bottom:24px!important}.fab[onclick*="fcFilter"]{bottom:120px!important;z-index:6!important}label,.sm{font-size:15px}';
const MGD={"Student Options":["طلبہ کے اختیارات","स्टूडेंट विकल्प","Student Ke Options",""],"Fees Options":["فیس کے اختیارات","फीस विकल्प","Fees Ke Options",""],"New Admission":["نیا داخلہ","नया दाखिला","Naya Dakhila",""],"Active Students List":["فعال طلبہ کی فہرست","एक्टिव स्टूडेंट्स की लिस्ट","Active Students Ki List",""],"Inactive Students List":["غیر فعال طلبہ کی فہرست","इनएक्टिव स्टूडेंट्स की लिस्ट","Inactive Students Ki List",""],"Active Students":["فعال طلبہ","एक्टिव स्टूडेंट्स","Active Students",""],"Inactive Students":["غیر فعال طلبہ","इनएक्टिव स्टूडेंट्स","Inactive Students",""],"Family Grouping":["فیملی گروپنگ","फैमिली ग्रुपिंग","Family Grouping",""],"Student's ID Card":["طالب علم کا شناختی کارڈ","स्टूडेंट का आईडी कार्ड","Student Ka ID Card",""],"Student ID Card":["طالب علم کا شناختی کارڈ","स्टूडेंट का आईडी कार्ड","Student Ka ID Card",""],"Add Fees":["فیس جمع کریں","फीस जमा करें","Fees Jama Karein",""],"ADD FEES":["فیس جمع کریں","फीस जमा करें","Fees Jama Karein",""],"Add Fees and Reminder":["فیس جمع اور یاددہانی","फ़ीस जमा और रिमाइंडर","Fees Jama aur Reminder",""],"Fees Reminder":["فیس یاددہانی","फीस रिमाइंडर","Fees Yaad-dihani",""],"Fee Collection Report":["فیس وصولی رپورٹ","फीस कलेक्शन रिपोर्ट","Fee Wusooli Report",""],"Fee Collection":["فیس وصولی","फीस कलेक्शन","Fee Wusooli",""],"Batches List":["بیچ کی فہرست","बैच लिस्ट","Batches Ki List",""],"Batches":["بیچز","बैच","Batches",""],"Batch":["بیچ","बैच","Batch",""],"Select Batch":["بیچ منتخب کریں","बैच चुनें","Batch Chunein",""],"Select Batch Name":["بیچ کا نام منتخب کریں","बैच का नाम चुनें","Batch Ka Naam Chunein",""],"Select an option":["کوئی اختیار منتخب کریں","विकल्प चुनें","Option Chunein",""],"Take Attendance":["حاضری لگائیں","हाज़िरी लगाएँ","Hazri Lagayein",""],"Send Attendance":["حاضری بھیجیں","हाज़िरी भेजें","Hazri Bhejein",""],"Attendance":["حاضری","हाज़िरी","Hazri",""],"Attendance SMS":["حاضری ایس ایم ایس","हाज़िरी एसएमएस","Hazri SMS",""],"Broadcast SMS":["براڈکاسٹ ایس ایم ایس","ब्रॉडकास्ट एसएमएस","Broadcast SMS",""],"Broadcast Message":["براڈکاسٹ پیغام","ब्रॉडकास्ट मैसेज","Broadcast Message",""],"Send Reminder":["یاددہانی بھیجیں","रिमाइंडर भेजें","Reminder Bhejein",""],"Fees History":["فیس کی تاریخ","फीस हिस्ट्री","Fees History",""],"New Student":["نیا طالب علم","नया स्टूडेंट","Naya Student",""],"Students List":["طلبہ کی فہرست","स्टूडेंट्स लिस्ट","Students Ki List",""],"Students":["طلبہ","स्टूडेंट्स","Students",""],"Student":["طالب علم","स्टूडेंट","Student",""],"Profile":["پروفائل","प्रोफ़ाइल","Profile",""],"Update Account":["اکاؤنٹ اپڈیٹ کریں","अकाउंट अपडेट करें","Account Update Karein",""],"My Account":["میرا اکاؤنٹ","मेरा अकाउंट","Mera Account",""],"Dashboard":["ڈیش بورڈ","डैशबोर्ड","Dashboard",""],"Taleemi Record":["تعلیمی ریکارڈ","तालीमी रिकॉर्ड","Taleemi Record",""],"Earning Report":["آمدنی رپورٹ","कमाई रिपोर्ट","Kamai Report",""],"Registration Form":["رجسٹریشن فارم","रजिस्ट्रेशन फ़ॉर्म","Registration Form",""],"Registration Forms":["رجسٹریشن فارم","रजिस्ट्रेशन फ़ॉर्म","Registration Forms",""],"Tuition Fees":["ٹیوشن فیس","ट्यूशन फीस","Tuition Fees",""],"Add Batch":["بیچ شامل کریں","बैच जोड़ें","Batch Add Karein",""],"Edit Batch":["بیچ میں ترمیم","बैच एडिट करें","Batch Edit Karein",""],"Delete Batch":["بیچ ہٹائیں","बैच हटाएँ","Batch Hatayein",""],"Update Batch":["بیچ اپڈیٹ کریں","बैच अपडेट करें","Batch Update Karein",""],"SAVE BATCH":["بیچ محفوظ کریں","बैच सेव करें","Batch Save Karein",""],"UPDATE BATCH":["بیچ اپڈیٹ کریں","बैच अपडेट करें","Batch Update Karein",""],"Edit Student":["طالب علم میں ترمیم","स्टूडेंट एडिट करें","Student Edit Karein",""],"Delete Fees":["فیس ہٹائیں","फीस हटाएँ","Fees Hatayein",""],"🗑️ Delete Fees":["🗑️ فیس ہٹائیں","🗑️ फीस हटाएँ","🗑️ Fees Hatayein",""],"Name":["نام","नाम","Naam",""],"Mobile":["موبائل","मोबाइल","Mobile",""],"Mobile Number":["موبائل نمبر","मोबाइल नंबर","Mobile Number",""],"Gender":["جنس","लिंग","Jins",""],"Male":["مرد","पुरुष","Mard",""],"Female":["عورت","महिला","Aurat",""],"Address":["پتہ","पता","Pata",""],"DOB":["تاریخ پیدائش","जन्म तिथि","Tareekh-e-Paidaish",""],"Date of birth":["تاریخ پیدائش","जन्म तिथि","Tareekh-e-Paidaish",""],"Guardian":["سرپرست","अभिभावक","Sarparast",""],"Parent's Name":["والدین کا نام","माता-पिता का नाम","Walidain Ka Naam",""],"Parents'/Guardian Name":["والدین/سرپرست کا نام","माता-पिता/अभिभावक का नाम","Walidain/Sarparast Ka Naam",""],"School/College":["اسکول/کالج","स्कूल/कॉलेज","School/College",""],"School":["اسکول","स्कूल","School",""],"Class":["کلاس","क्लास","Class",""],"Class/Subject":["کلاس/مضمون","क्लास/विषय","Class/Mazmoon",""],"Subjects":["مضامین","विषय","Mazameen",""],"Batch Name":["بیچ کا نام","बैच का नाम","Batch Ka Naam",""],"Batch Time":["بیچ کا وقت","बैच का समय","Batch Ka Waqt",""],"Batch Days":["بیچ کے دن","बैच के दिन","Batch Ke Din",""],"Batch Teacher":["بیچ کے استاد","बैच के उस्ताद","Batch Ke Ustad",""],"Batch Location":["بیچ کی جگہ","बैच की जगह","Batch Ki Jagah",""],"Batch Maximum Slots":["بیچ میں زیادہ سے زیادہ سلاٹس","बैच में अधिकतम स्लॉट","Batch Maximum Slots",""],"Batch ID":["بیچ آئی ڈی","बैच आईडी","Batch ID",""],"Slots":["سلاٹس","स्लॉट","Slots",""],"Start Date":["شروع کی تاریخ","शुरू की तारीख़","Shuru Ki Tareekh",""],"Start":["شروع","शुरू","Shuru",""],"From":["سے","से","Se",""],"To":["تک","तक","Tak",""],"Date From":["تاریخ سے","तारीख़ से","Tareekh Se",""],"Date To":["تاریخ تک","तारीख़ तक","Tareekh Tak",""],"From Date":["تاریخ سے","तारीख़ से","Tareekh Se",""],"To Date":["تاریخ تک","तारीख़ तक","Tareekh Tak",""],"Date":["تاریخ","तारीख़","Tareekh",""],"Time":["وقت","समय","Waqt",""],"Fees Date":["فیس کی تاریخ","फीस की तारीख़","Fees Ki Tareekh",""],"Fees Amount":["فیس کی رقم","फीस की रकम","Fees Ki Raqam",""],"Fees":["فیس","फीस","Fees",""],"Fees kab dete hain":["فیس کب دیتے ہیں","फीस कब देते हैं","","When do you pay fees"],"Mode":["طریقہ","मोड","Mode",""],"Remarks":["ریمارکس","रेमार्क्स","Remarks",""],"Amount":["رقم","रकम","Raqam",""],"Discount":["رعایت","छूट","Raayat",""],"Total":["کل","कुल","Kul",""],"Total Amount":["کل رقم","कुल रकम","Kul Raqam",""],"Total Students":["کل طلبہ","कुल स्टूडेंट्स","Kul Students",""],"Status":["حالت","स्थिति","Haalat",""],"Active":["فعال","एक्टिव","Active",""],"ACTIVE":["فعال","एक्टिव","ACTIVE",""],"Inactive":["غیر فعال","इनएक्टिव","Inactive",""],"INACTIVE":["غیر فعال","इनएक्टिव","INACTIVE",""],"Present":["حاضر","हाज़िर","Hazir",""],"Absent":["غیر حاضر","गैर-हाज़िर","Ghair Hazir",""],"Leave":["چھٹی","छुट्टी (लीव)","Leave",""],"Holiday":["تعطیل","अवकाश","Holiday",""],"CASH":["نقد","नकद","CASH",""],"CHEQUE":["چیک","चेक","CHEQUE",""],"DIGITAL":["ڈیجیٹل","डिजिटल","DIGITAL",""],"PAY":["ادا کریں","जमा करें","PAY",""],"PAID":["ادا شدہ","जमा","PAID",""],"Paid":["ادا شدہ","जमा","Paid",""],"CANCEL":["منسوخ","रद्द करें","CANCEL",""],"Cancel":["منسوخ","रद्द करें","Cancel",""],"OK":["ٹھیک ہے","ठीक है","OK",""],"CLOSE":["بند کریں","बंद करें","CLOSE",""],"SAVE":["محفوظ کریں","सेव करें","SAVE",""],"SEND":["بھیجیں","भेजें","SEND",""],"Send":["بھیجیں","भेजें","Send",""],"DELETE":["ہٹائیں","हटाएँ","DELETE",""],"UPDATE":["اپڈیٹ","अपडेट","UPDATE",""],"APPLY":["لاگو کریں","लागू करें","APPLY",""],"GENERATE":["تیار کریں","तैयार करें","GENERATE",""],"Other":["دیگر","अन्य","Other",""],"Yes":["ہاں","हाँ","Yes",""],"All":["سب","सभी","Sab",""],"All Batch":["تمام بیچ","सभी बैच","Sab Batch",""],"All Batches":["تمام بیچز","सभी बैच","Sab Batches",""],"Current Month":["موجودہ مہینہ","मौजूदा महीना","Maujooda Mahina",""],"As Per Date":["تاریخ کے مطابق","तारीख़ के अनुसार","Tareekh Ke Mutabiq",""],"Filtered Data":["فلٹر شدہ ڈیٹا","फ़िल्टर किया डाटा","Filtered Data",""],"Click to set all":["سب کے لیے سیٹ کریں","सब के लिए सेट करें","Sab Ke Liye Set Karein",""],"Period":["مدت","अवधि","Muddat",""],"Periods":["مدتیں","अवधियाँ","Muddatein",""],"Months":["مہینے","महीने","Mahine",""],"Pending Since":["بقایا از","बकाया कब से","Baqaya Kab Se",""],"Student ID":["طالب علم آئی ڈی","स्टूडेंट आईडी","Student ID",""],"ID":["آئی ڈی","आईडी","ID",""],"Class:":["کلاس:","क्लास:","",""],"Joining":["شمولیت","जॉइनिंग","Joining",""],"Parent":["والدین","माता-पिता","Walidain",""],"Declaration":["اقرار نامہ","घोषणा","Iqrar Nama",""],"Receipt":["رسید","रसीद","Raseed",""],"Fee Receipt":["فیس کی رسید","फीस की रसीद","Fees Ki Raseed",""],"Fees Receipt":["فیس کی رسید","फीस की रसीद","Fees Ki Raseed",""],"Received By Signature":["وصول کنندہ کے دستخط","प्राप्तकर्ता के हस्ताक्षर","Wusool Karne Wale Ke Dastkhat",""],"Received with thanks from":["شکریے کے ساتھ وصول ہوا از","धन्यवाद सहित प्राप्त, से","Shukriye Ke Sath Wusool Hua",""],"Academy Name":["اکیڈمی کا نام","अकादमी का नाम","Academy Ka Naam",""],"Google Sheet link (Apps Script URL)":["گوگل شیٹ لنک (ایپس اسکرپٹ URL)","गूगल शीट लिंक (Apps Script URL)","Google Sheet Link (Apps Script URL)",""],"Sheet PIN":["شیٹ پن","शीट पिन","Sheet PIN",""],"UPI Number (fee reminder)":["UPI نمبر (فیس یاددہانی)","UPI नंबर (फीस रिमाइंडर)","UPI Number (Fees Yaad-dihani)",""],"Restore (.json)":["بحال کریں (.json)","रीस्टोर (.json)","Restore (.json)",""],"☁️ Sync Now":["☁️ ابھی سنک کریں","☁️ अभी सिंक करें","☁️ Abhi Sync Karein",""],"⬇️ Download Backup":["⬇️ بیک اپ ڈاؤن لوڈ کریں","⬇️ बैकअप डाउनलोड करें","⬇️ Backup Download Karein",""],"💾 Backup / Restore":["💾 بیک اپ / ریسٹور","💾 बैकअप / रीस्टोर","💾 Backup / Restore",""],"📋 Code Copy":["📋 کوڈ کاپی کریں","📋 कोड कॉपी करें","📋 Code Copy Karein",""],"☁️ Google Sheet kaise jodein":["☁️ گوگل شیٹ کیسے جوڑیں","☁️ गूगल शीट कैसे जोड़ें","","☁️ How to connect Google Sheet"],"🔁 DOBARA ADMISSION":["🔁 دوبارہ داخلہ","🔁 दोबारा दाखिला","","🔁 RE-ADMISSION"],"📄 PDF / PRINT":["📄 پی ڈی ایف / پرنٹ","📄 पीडीएफ़ / प्रिंट","📄 PDF / PRINT",""],"📄 PDF SAVE / PRINT":["📄 پی ڈی ایف محفوظ / پرنٹ","📄 पीडीएफ़ सेव / प्रिंट","📄 PDF SAVE / PRINT",""],"Save as PDF":["پی ڈی ایف محفوظ کریں","पीडीएफ़ सेव करें","Save as PDF",""],"WhatsApp":["واٹس ایپ","व्हाट्सऐप","WhatsApp",""],"WHATSAPP":["واٹس ایپ","व्हाट्सऐप","WHATSAPP",""],"SMS":["ایس ایم ایس","एसएमएस","SMS",""],"Message":["پیغام","मैसेज","Message",""],"Message Box":["پیغام باکس","मैसेज बॉक्स","Message Box",""],"Please Tab on Add Button to Add New Batches":["نیا بیچ شامل کرنے کے لیے + بٹن دبائیں","नया बैच जोड़ने के लिए + बटन दबाएँ","Naya Batch Jodne Ke Liye + Button Dabayein",""],"Please select few students to get better result":["بہتر نتیجے کے لیے کچھ طلبہ منتخب کریں","बेहतर नतीजे के लिए कुछ स्टूडेंट्स चुनें","Behtar Nateeje Ke Liye Kuch Students Chunein",""],"Use Filter For Desire Data and click on entry to get option":["مطلوبہ ڈیٹا کے لیے فلٹر استعمال کریں اور آپشن کے لیے اندراج پر ٹیپ کریں","मनचाहा डाटा पाने के लिए फ़िल्टर लगाएँ और विकल्प के लिए एंट्री पर टैप करें","Matlooba Data Ke Liye Filter Lagayein, Option Ke Liye Entry Par Tap Karein",""],"I/we clarify that the above information provided by me/us is correct.":["میں/ہم اقرار کرتے ہیں کہ اوپر دی گئی معلومات درست ہیں۔","मैं/हम घोषणा करते हैं कि ऊपर दी गई जानकारी सही है।","Main/hum iqrar karte hain ke upar di gayi maloomat durust hain.",""],"🔍 Naam / ID / mobile":["🔍 نام / آئی ڈی / موبائل","🔍 नाम / आईडी / मोबाइल","","🔍 Name / ID / mobile"],"←":["→","","",""],"Student chunein.":["طالب علم منتخب کریں۔","स्टूडेंट चुनें।","","Please select a student."],"Batch Name likhein.":["بیچ کا نام لکھیں۔","बैच का नाम लिखें।","","Please enter the batch name."],"Student ka naam likhein.":["طالب علم کا نام لکھیں۔","स्टूडेंट का नाम लिखें।","","Please enter the student's name."],"Kuch likhein.":["کچھ لکھیں۔","कुछ लिखें।","","Please write something."],"Slots sahi likhein.":["سلاٹس درست لکھیں۔","स्लॉट सही लिखें।","","Please enter valid slots."],"Fees amount sahi likhein.":["فیس کی رقم درست لکھیں۔","फीस की रकम सही लिखें।","","Please enter a valid fees amount."],"Is naam ka batch pehle se hai.":["اس نام کا بیچ پہلے سے موجود ہے۔","इस नाम का बैच पहले से है।","","A batch with this name already exists."],"Koi student nahi.":["کوئی طالب علم نہیں۔","कोई स्टूडेंट नहीं।","","No students."],"Koi active student nahi.":["کوئی فعال طالب علم نہیں۔","कोई एक्टिव स्टूडेंट नहीं।","","No active students."],"Is batch mein koi active student nahi.":["اس بیچ میں کوئی فعال طالب علم نہیں۔","इस बैच में कोई एक्टिव स्टूडेंट नहीं।","","No active students in this batch."],"Pehle batch banayein.":["پہلے بیچ بنائیں۔","पहले बैच बनाएँ।","","Create a batch first."],"Student nahi mila.":["طالب علم نہیں ملا۔","स्टूडेंट नहीं मिला।","","Student not found."],"Abhi hazri nahi lagi":["ابھی حاضری نہیں لگی","अभी हाज़िरी नहीं लगी","","Attendance not marked yet"],"Hazri lagayein":["حاضری لگائیں","हाज़िरी लगाएँ","","Take Attendance"],"Dekhein":["دیکھیں","देखें","","View"],"Active bachche":["فعال بچے","एक्टिव बच्चे","","Active children"],"Chhod chuke":["چھوڑ چکے","छोड़ चुके","","Left"],"💰 Kamai aur bakaya ›":["💰 کمائی اور بقایا ›","💰 कमाई और बकाया ›","","💰 Earnings & dues ›"],"📒 Taleemi Record ›":["📒 تعلیمی ریکارڈ ›","📒 तालीमी रिकॉर्ड ›","","📒 Education record ›"],"WhatsApp bhejein":["واٹس ایپ پر بھیجیں","व्हाट्सऐप भेजें","","Send on WhatsApp"],"Number nahi hai":["نمبر نہیں ہے","नंबर नहीं है","","No number"],"No number":["نمبر نہیں","नंबर नहीं","Number nahi hai",""],"Hatayein":["ہٹائیں","हटाएँ","","Remove"],"Haalat":["حالت","हालत","","Status"],"Qism":["قسم","क़िस्म","","Type"],"Ustad ki baat":["استاد کی بات","उस्ताद की बात","","Teacher's note"],"Poore batch ko":["پورے بیچ کو","पूरे बैच को","","To the whole batch"],"Abhi jama (khali = poori fees)":["ابھی جمع (خالی = پوری فیس)","अभी जमा (खाली = पूरी फीस)","","Pay now (blank = full fees)"],"Is mahine ka pichla baki":["اس مہینے کا پچھلا بقایا","इस महीने का पिछला बाकी","","Previous balance of this month"],"Mahina poora hone ke baad":["مہینہ پورا ہونے کے بعد","महीना पूरा होने के बाद","","After the month ends"],"Advance (mahina shuru hote hi)":["ایڈوانس (مہینہ شروع ہوتے ہی)","एडवांस (महीना शुरू होते ही)","","Advance (at start of month)"],"Abhi tak koi fee jama nahi.":["ابھی تک کوئی فیس جمع نہیں۔","अभी तक कोई फीस जमा नहीं।","","No fees paid yet."],"Koi period nahi hai. ADD FEES dabayein.":["کوئی مدت نہیں۔ ADD FEES دبائیں۔","कोई अवधि नहीं। ADD FEES दबाएँ।","","No period yet. Tap ADD FEES."],"Ye record hatayein?":["یہ ریکارڈ ہٹائیں؟","यह रिकॉर्ड हटाएँ?","","Delete this record?"],"Delete nahi ho sakta":["ہٹایا نہیں جا سکتا","हटाया नहीं जा सकता","","Cannot delete"],"Copy ho gaya":["کاپی ہو گیا","कॉपी हो गया","","Copied"],"Save ho gaya":["محفوظ ہو گیا","सेव हो गया","","Saved"],"Restore ho gaya ✅":["بحال ہو گیا ✅","रीस्टोर हो गया ✅","","Restored ✅"],"Google Sheet se sync ho gaya ✅":["گوگل شیٹ سے سنک ہو گیا ✅","गूगल शीट से सिंक हो गया ✅","","Synced with Google Sheet ✅"],"Sheet ka data aa gaya ✅":["شیٹ کا ڈیٹا آ گیا ✅","शीट का डाटा आ गया ✅","","Sheet data received ✅"],"Ye valid backup file nahi hai.":["یہ درست بیک اپ فائل نہیں ہے۔","यह सही बैकअप फ़ाइल नहीं है।","","This is not a valid backup file."],"Message likhein aur student chunein.":["پیغام لکھیں اور طالب علم منتخب کریں۔","मैसेज लिखें और स्टूडेंट चुनें।","","Write a message and select students."],"Mobile number kam se kam 10 digit ka ho.":["موبائل نمبر کم از کم 10 ہندسوں کا ہو۔","मोबाइल नंबर कम से कम 10 अंकों का हो।","","Mobile number must be at least 10 digits."],"Backup / Sheet jodein →":["بیک اپ / شیٹ جوڑیں →","बैकअप / शीट जोड़ें →","","Link backup / sheet →"],"Pehle My Account mein Google Sheet ka link aur PIN daalein.":["پہلے My Account میں گوگل شیٹ کا لنک اور پن ڈالیں۔","पहले My Account में गूगल शीट का लिंक और पिन डालें।","","First enter the Google Sheet link and PIN in My Account."]};
/* ===== मैनेजमेंट के अंदर: ज़ुबान + एक पट्टी (iframe के अंदर चलने वाला हिस्सा) ===== */
function MGL(D,LG){
 var IX={ur:0,hi:1,ro:2,en:3}[LG],doc=document,W=window,SK={SCRIPT:1,STYLE:1,TEXTAREA:1,INPUT:1};
 if(IX===undefined)IX=2;
  /* हर बदले हुए टेक्स्ट की अंग्रेज़ी याद रखो, ताकि ज़ुबान बदलने पर पन्ना दोबारा लोड न करना पड़े */
  function conv(o,k,v){var m=o.__tr||(o.__tr={}),e=m[k],src=e&&e[1]===v?e[0]:v,r=tr(src),out=r===null?src:r;if(out!==src)m[k]=[src,out];else delete m[k];return out}
 function tr(s){var t=s.trim();if(!t)return null;var v=D[t];
  if(v){v=v[IX];return v?s.replace(t,function(){return v}):null}
  var m=/^(.{2,40}?)(\s*[:：]\s*)([\s\S]*)$/.exec(t);
  if(m&&D[m[1]]){v=D[m[1]][IX];if(v)return s.replace(t,function(){return v+m[2]+m[3]})}
  return null}
 function tx(s){return typeof s==='string'?(tr(s)||s):s}
 function fix(n){
  if(n.nodeType===3){var p=n.parentNode;if(!p||SK[p.nodeName]||p.isContentEditable)return;
   var r=conv(n,'t',n.nodeValue);if(r!==n.nodeValue)n.nodeValue=r;if(n.__tr.t)return;
   /* उर्दू (दाएँ-से-बाएँ) में अंग्रेज़ी डाटा, जैसे "2 PM", उल्टा न दिखे: उसे अलग दिशा में रखो */
   if(LG==='ur'&&p.nodeName!=='BDI'&&p.nodeName!=='OPTION'&&p.nodeName!=='TITLE'&&/[A-Za-z]/.test(n.nodeValue)&&/[0-9]/.test(n.nodeValue)){var w=doc.createElement('bdi');p.replaceChild(w,n);w.appendChild(n)}
   return}
  if(n.nodeType!==1||n.nodeName==='SCRIPT'||n.nodeName==='STYLE')return;
  ['placeholder','title','aria-label'].forEach(function(a){var v=n.getAttribute&&n.getAttribute(a);if(v){var r=conv(n,a,v);if(r!==v)n.setAttribute(a,r)}});
  if(n.nodeName==='INPUT'&&/^(button|submit)$/.test(n.type)){var q=conv(n,'v',n.value);if(q!==n.value)n.value=q}
  for(var c=n.firstChild;c;c=c.nextSibling)fix(c)}
 /* एक पट्टी: हर पन्ने की हरी पट्टी में 🌐 और ⚙️ जोड़ो, ऊपर वाली ऐप की पट्टी छिपाओ */
 function aug(){
  doc.querySelectorAll('.bar').forEach(function(b){if(b.querySelector('.gb'))return;
   var g=doc.createElement('span');g.className='gb';g.textContent='🌐';g.onclick=function(){parent.pickLang()};
   var s=doc.createElement('span');s.className='gb';s.textContent='⚙️';s.onclick=function(){parent.openSet()};
   b.appendChild(g);b.appendChild(s)});
  try{parent.mgBar(!!doc.querySelector('#app .bar'),W)}catch(e){}}
 var busy=false;
 function run(){if(busy)return;busy=true;try{fix(doc.body);aug()}finally{busy=false}}
  var urSt=doc.createElement('style');doc.head.appendChild(urSt);
  function dirs(){doc.documentElement.dir=LG==='ur'?'rtl':'ltr';doc.documentElement.lang=LG==='ur'?'ur':LG==='hi'?'hi':'en';
   urSt.textContent=LG==='ur'?'.bar b{line-height:2.1!important;padding-inline-end:10px;overflow:visible!important}':''}
  dirs();
 var A=W.alert,C=W.confirm;
 W.alert=function(m){return A.call(W,tx(m))};
 W.confirm=function(m){return C.call(W,tx(m))};
 new MutationObserver(function(){run()}).observe(doc.body,{childList:true,subtree:true});
  run();
  /* वही पन्ना दोबारा बने (जैसे हर मिनट का सिंक) तो ऊपर न उछले */
  try{if(typeof render==='function'){var draw=render,last='';render=function(){var k=JSON.stringify(st[st.length-1]),y=W.scrollY;draw.apply(this,arguments);if(k===last)W.scrollTo(0,y);last=k};last=JSON.stringify(st[st.length-1])}}catch(e){}
  /* ज़ुबान वहीं की वहीं बदलो: भरा हुआ फ़ॉर्म और खुला पन्ना वैसा ही रहे */
  W.mgSetLang=function(l){if(l===LG)return;LG=l;IX={ur:0,hi:1,ro:2,en:3}[l];if(IX===undefined)IX=2;dirs();
   try{if(/^(home|ngs?|pdh|fin|kam)$/.test(st[st.length-1][0])){
    var q='#app input,#app select,#app textarea',old=[].map.call(doc.querySelectorAll(q),function(e){return e.type==='checkbox'?e.checked:e.value});
    render();
    [].forEach.call(doc.querySelectorAll(q),function(e,i){if(i>=old.length)return;if(e.type==='checkbox')e.checked=old[i];else if(e.type!=='file'){e.value=old[i];if(e.type==='search')e.dispatchEvent(new W.Event('input'))}})}}catch(e){}
   run()};
  try{parent.mgReady&&parent.mgReady(W)}catch(e){}
}

let MGR=null;
const MGX2='.bar .gb{flex:none;width:36px;height:36px;padding:0!important;display:flex;align-items:center;justify-content:center;font-size:17px!important;border:1.5px solid #c9a24a;border-radius:10px;background:#1d7a43;margin-inline-start:4px}';
function mgmtSrc(){return unpack('src-mgmt').replace('</style></head>',MGX+MGX2+'</style></head>').replace(/<\/body>(?![\s\S]*<\/body>)/,()=>'<script>('+MGL.toString()+')('+JSON.stringify(MGD)+','+JSON.stringify(LG)+')<\/script></body>')}
function mgSync(tab){let h=false;if(MG[tab]){const f=$('f-mgmt');try{h=f.dataset.ready==='1'?!!f.contentDocument.querySelector('#app .bar'):MG[tab]!=='home'}catch(e){}}document.body.classList.toggle('mgm',h)}
function mgBar(h,w){if(w){try{if(w!==$('f-mgmt').contentWindow)return}catch(e){return}}if(typeof curTab!=='undefined'&&curTab&&MG[curTab])document.body.classList.toggle('mgm',!!h)}
function mgReady(w){const f=$('f-mgmt');if(!f||f.contentWindow!==w||f.dataset.ready==='1')return;f.dataset.ready='1';mgLangReload();runMg()}
/* ज़ुबान बदलने पर मैनेजमेंट का पन्ना दोबारा लोड नहीं होता, वहीं अनुवाद होता है */
function mgLangReload(){try{const w=$('f-mgmt').contentWindow;if(w&&w.mgSetLang)w.mgSetLang(LG)}catch(e){}}
function mgmtLoad(){const f=fresh('f-mgmt');f.dataset.ready='';f.addEventListener('load',()=>{if(f.dataset.ready==='1')return;f.dataset.ready='1';mgLangReload();runMg()},{once:true});f.srcdoc=mgmtSrc()}
function runMgIn(f){const r=MGR;if(!r)return;MGR=null;try{f.contentWindow.eval("root('home');"+(r==='home'?'':"nav('"+r+"')"))}catch(e){}}
function runMg(){runMgIn($('f-mgmt'))}
function mgmtGo(r){MGR=r;const f=$('f-mgmt');if(!f.srcdoc)mgmtLoad();else if(f.dataset.ready==='1')runMg()}
function reloadMgmt(){if($('f-mgmt').srcdoc)mgmtLoad()}
/* ---------- Back: फ़ोन का बटन और ← दोनों ---------- */
let NAVS=[];
function guard(){}
const depth=()=>history.state&&history.state.n||0;
function arm(){for(let i=depth()+1;i<=15;i++)history.pushState({n:i},'')} /* हर टैप पर Back की गुंजाइश भरें */
addEventListener('click',arm,true);
function hook(f){f.addEventListener('load',()=>{try{f.contentDocument.addEventListener('click',arm,true)}catch(e){}})}
function fresh(id){const f=$(id),n=f.cloneNode();n.removeAttribute('srcdoc');delete n.dataset.ready;delete n.dataset.l;hook(n);f.replaceWith(n);return n}
function goBack(){
 if(curTab==='tasks'&&$('login').hidden&&$('set').hidden&&window.Tasks&&Tasks.back())return true;
 if(curTab==='par'&&$('login').hidden&&$('set').hidden&&!$('rcp')&&PV.tab&&PV.tab!=='sum'){PV.tab='sum';renderPar();return true}
 if($('rcp')){$('rcp').remove();return true}
 if(!$('set').hidden){closeSet();return true}
 if(!$('login').hidden){$('login').hidden=true;$('shell').hidden=false;return true}
 const f=curTab==='edu'?$('f-edu'):MG[curTab]?$('f-mgmt'):null;
 try{if(f&&f.contentWindow.appBack())return true}catch(e){}
 /* होम के खानों से खुला पहला पन्ना (बैच, हाज़िरी, फ़ीस वग़ैरह): Back पर पहले होम आए, "बाहर निकलें" नहीं */
 if(f&&curTab==='home')try{if(f.contentWindow.eval("st.length>1&&(back(),true)"))return true}catch(e){}
 if(sess&&curTab!==HOME[sess.role]){go(NAVS.pop()||HOME[sess.role],true);if(MG[curTab])mgmtGo(MG[curTab]);return true}
 return false}
const deeper=()=>!$('login').hidden||!$('set').hidden||curTab!==HOME[sess.role];
function phoneBack(){goBack()}
let skip=false;
addEventListener('popstate',()=>{if(skip){skip=false;return}if(!sess||goBack())return;
 toast(t('backExit'));const d=depth();if(d){skip=true;history.go(-d)}});
function showLogin(k){TAPS=0;$('shell').hidden=true;$('login').hidden=false;renderLogin();if(k)showForm(k);guard()}

/* ---------- H: बिना लॉग-इन वाला खुला पन्ना ---------- */
const PT={k:['nEdu','nLg','nAc','nAca'],
ur:{nEdu:'تعلیم',nLg:'حاضری و فیس',nAc:'کھاتہ',nAca:'تعلیم',pl:'پیرنٹ لاگ اِن',tk:'والدین! بچے کی تعلیم اور حاضری رپورٹ کے لیے لاگ اِن کریں',fr:'مفت آن لائن تعلیم',frs:'پڑھو · مشق · ٹیسٹ، بغیر لاگ اِن',g1:'سبق یاد کرنے کا طریقہ',g2:'ہمارے کورسز',g3:'کتابیں',g4:'ویڈیوز و دعائیں'},
hi:{nEdu:'तालीम',nLg:'हाज़िरी व फ़ीस',nAc:'खाता',nAca:'तालीम',pl:'पैरेंट लॉग-इन',tk:'वालिदैन! बच्चे की तालीम और हाज़िरी रिपोर्ट के लिए लॉग-इन करें',fr:'मुफ़्त ऑनलाइन तालीम',frs:'पढ़ो · प्रैक्टिस · टेस्ट, बिना लॉग-इन',g1:'सबक़ याद करने का तरीक़ा',g2:'हमारे कोर्सेज़',g3:'किताबें',g4:'वीडियो व दुआएँ'},
ro:{nEdu:'Taleem',nLg:'Haziri v Fees',nAc:'Khata',nAca:'Taleem',pl:'Parent Login',tk:'Walidain! Bachche ki taleem aur haziri report ke liye login karein',fr:'Muft Online Taleem',frs:'Padho · Practice · Test, bina login',g1:'Sabaq yaad karne ka tareeqa',g2:'Hamare Courses',g3:'Kitaabein',g4:'Videos v Duaayein'}};
const P=k=>(PT[LG]||PT.ro)[k];
const AG=[['v-courses','🎓','ہمارے کورسز','हमारे कोर्सेज़','Hamare Courses'],['v-time','🕒','اوقات و داخلہ','औक़ात व दाख़िला','Auqaat o Dakhila'],['v-fee','🧾','فیس کی ادائیگی','फ़ीस की अदायगी','Fees Ki Adaigi'],['v-sabaq','🧠','سبق یاد کرنے کا طریقہ','सबक़ याद करने का तरीक़ा','Sabaq Yaad Karne Ka Tareeqa'],['v-nisab','🗂️','تین سالہ نصاب','तीन साला निसाब','Teen Sala Nisab'],['v-modes','🏠','ٹیوشن و اصول','ट्यूशन व उसूल','Tuition o Usool'],['v-free','📖','مفت آن لائن تعلیم','मुफ़्त ऑनलाइन तालीम','Muft Online Taleem'],['v-books','📚','کتابیں','किताबें','Kitabein'],['v-videos','▶️','ویڈیوز','वीडियो','Videos'],['v-faq','❓','سوال و جواب','सवाल-जवाब','Sawal Jawab'],['v-fb','💡','مشورہ و رائے','मशवरा व राय','Mashwara o Raay']];
const acaGrid=()=>`<div class="pgrid">${AG.map(x=>`<button onclick="openEdu('${x[0]}')"><i>${x[1]}</i>${x[{ur:2,hi:3}[LG]||4]}</button>`).join('')}</div>`;
const REP=()=>({ur:'بچے کی پوری رپورٹ',hi:'बच्चे की पूरी रिपोर्ट'}[LG]||'Bachche Ki Poori Report');
/* receipt ka purana baki tabhi dikhe jab us mahine ka baki abhi bhi ho */
function liveBal(f){if(!f.bal)return 0;const l=DataSrc.get().fees.filter(x=>x.sid==f.sid&&x.from==f.from&&x.to==f.to&&(x.chg!=null||!x.amount)),c=l.filter(x=>x.chg!=null);
 return c.length?Math.min(f.bal,Math.max(0,Math.max(...c.map(x=>x.chg))-l.reduce((a,x)=>a+x.paid+x.dis,0))):f.bal}
/* ---------- रसीद ---------- */
function showRcp(fid){const db=DataSrc.get(),f=db.fees.find(x=>x.id===fid);if(!f)return;const s=db.students.find(x=>x.id===f.sid)||{},bn=(db.batches.find(b=>b.id==f.bid)||{}).name||'';
 const rows=[[t('nm'),s.name||f.name],[t('bat'),bn],[t('per'),fdd(f.from)+' – '+fdd(f.to)],[t('fPaid'),inr(f.paid)],[t('ds'),inr(f.dis)],[t('fDue'),inr(liveBal(f))],[t('md'),f.mode||'—'],[t('dt'),fdd(f.date)]];
 const txt=db.set.name+'\n'+t('recT')+' #'+f.id+'\n'+rows.map(r=>r[0]+': '+r[1]).join('\n');
 const d=document.createElement('div');d.id='rcp';
 d.innerHTML=`<div class="sheet"><img class="logo lg-img" style="width:76px;height:76px" alt=""><h3 style="text-align:center;color:var(--p)">${E(db.set.name)}</h3><p class="mu" style="text-align:center">${E(db.set.addr)}</p><h3 style="margin:8px 0">${t('recT')} #${f.id}</h3>${rows.map(r=>`<div class="row2"><span class="mu">${r[0]}</span><b>${E(r[1])}</b></div>`).join('')}<p class="mu" style="margin-top:10px;text-align:center">${t('thanks')}</p><div class="np"><button class="btn" onclick="window.print()">🖨️ ${t('print')}</button><button class="btn alt" id="rshare">↗️ ${t('share')}</button><button class="btn alt" onclick="document.getElementById('rcp').remove()">${t('close')}</button></div></div>`;
 document.body.appendChild(d);guard();d.querySelector('.lg-img').src=LOGO;
 $('rshare').onclick=()=>{navigator.share?navigator.share({title:t('recT'),text:txt}).catch(()=>{}):window.open('https://wa.me/?text='+encodeURIComponent(txt))}}

/* ---------- पैरेंट डैशबोर्ड ---------- */
let PV={sid:null,m:null,open:false,tab:'sum'};
const UPI_ID='armankhagariawi@ybl';
function payBox(d){return `<div class="cd" style="text-align:center"><a class="btn" style="display:block;text-decoration:none" href="upi://pay?pa=armankhagariawi@ybl&pn=Al%20Noor%20Islamic%20Academy&cu=INR${d>0?'&am='+d:''}">💳 ${W('فیس ادا کریں','फ़ीस पे करें','Fees Pay Karein')}</a><img src="${UPI_QR}" alt="UPI QR" style="width:160px;height:160px"><p dir="ltr" style="user-select:all;font-weight:700">${UPI_ID}</p><button class="btn alt" onclick="copyUpi(this)">📋 ${W('UPI ID کاپی کریں','UPI ID कॉपी करें','UPI ID Copy Karein')}</button><p class="mu">${W('بٹن نہ چلے تو ID کاپی کرکے اپنی UPI ایپ سے بھیجیں، پھر اسکرین شاٹ واٹس ایپ کریں۔','बटन न चले तो ID कॉपी करके अपने UPI ऐप से भेजें, फिर स्क्रीनशॉट WhatsApp करें।','Button na chale to ID copy karke apne UPI app se bhejein, phir screenshot WhatsApp karein.')}</p></div>`}
function copyUpi(b){(navigator.clipboard?navigator.clipboard.writeText(UPI_ID):Promise.reject()).then(()=>b.textContent='✅ '+UPI_ID,()=>b.textContent=UPI_ID)}
function ppSel(id){const e=$('ppfl');PV.fs=e?e.scrollTop:0;const a=PV.sel||(PV.sel=[]),i=a.indexOf(id);i<0?a.push(id):a.splice(i,1);renderPar()}
function ppSelAll(ids){const e=$('ppfl');PV.fs=e?e.scrollTop:0;const a=PV.sel||[];PV.sel=ids.every(x=>a.includes(x))?[]:ids.slice();renderPar()}
function ppPdf(){const db=DataSrc.get(),ids=(PV.sel||[]).filter(id=>db.fees.some(f=>f.id===id));if(!ids.length)return alert(W('پہلے رسیدیں چنیں۔','पहले रसीदें चुनें।','Pehle raseedein chunein.'));showRcps(ids)}
function showRcps(ids){const db=DataSrc.get(),fs=ids.map(id=>db.fees.find(x=>x.id===id)).filter(Boolean).sort((a,b)=>a.from.localeCompare(b.from));if(!fs.length)return;
 const sheet=f=>{const s=db.students.find(x=>x.id===f.sid)||{},bn=(db.batches.find(b=>b.id==f.bid)||{}).name||'';
  const rows=[[t('nm'),s.name||f.name],[t('bat'),bn],[t('per'),fdd(f.from)+' – '+fdd(f.to)],[t('fPaid'),inr(f.paid)],[t('ds'),inr(f.dis)],[t('fDue'),inr(liveBal(f))],[t('md'),f.mode||'—'],[t('dt'),fdd(f.date)]];
  return `<div class="sheet"><img class="logo lg-img" style="width:76px;height:76px" alt=""><h3 style="text-align:center;color:var(--p)">${E(db.set.name)}</h3><p class="mu" style="text-align:center">${E(db.set.addr)}</p><h3 style="margin:8px 0">${t('recT')} #${f.id}</h3>${rows.map(r=>`<div class="row2"><span class="mu">${r[0]}</span><b>${E(r[1])}</b></div>`).join('')}<p class="mu" style="margin-top:10px;text-align:center">${t('thanks')}</p></div>`};
 const d=document.createElement('div');d.id='rcp';
 d.innerHTML=fs.map(sheet).join('')+`<div class="np" style="max-width:420px;margin:12px auto"><button class="btn" onclick="window.print()">🖨️ ${t('print')}</button><button class="btn alt" onclick="document.getElementById('rcp').remove()">${t('close')}</button></div>`;
 document.body.appendChild(d);guard();d.querySelectorAll('.lg-img').forEach(i=>i.src=LOGO)}
function ppTab(x){PV.tab=x;PV.fs=0;renderPar();const e=$('p-par');if(e)e.scrollTop=0}
function renderPar(){
 const db=DataSrc.get(),kids=childrenOf(db,sess.mobile),A=agg(db);
 if(!kids.length){$('p-par').innerHTML=`<div class="pg"><div class="hsm"><b>${t('salam')}</b></div><div class="cd">${t('noKid')}</div></div>`;return}
 if(!kids.some(k=>k.id===PV.sid))PV={sid:kids[0].id,m:null,open:false,tab:'sum'};
 const k=kids.find(x=>x.id===PV.sid),bn=(db.batches.find(b=>b.id==k.bid)||{}).name||'',td=today();
 const months=[...new Set([...Object.keys(A.att),...Object.keys(A.fee)].filter(x=>x.startsWith(k.id+'_')).map(x=>x.split('_')[1]))].sort().reverse();
 const m=PV.m&&months.includes(PV.m)?PV.m:months[0],ad=A.att[k.id+'_'+m],cm=A.att[k.id+'_'+td.slice(0,7)];
 const all=Object.keys(A.att).filter(x=>x.startsWith(k.id+'_')).map(x=>A.att[x]),tot={P:0,A:0,L:0,H:0};all.forEach(o=>{for(const c in tot)tot[c]+=o.c[c]});
 const fees=db.fees.filter(f=>f.sid===k.id).sort((a,b)=>b.from.localeCompare(a.from)),paid=fees.reduce((a,f)=>a+f.paid,0),dl=dueList(db).find(x=>x.s.id===k.id),due=dl?dl.amt:0; /* टीचर की सूची वाला ही हिसाब */
 const lt=fees.reduce((x,f)=>f.to>x?f.to:x,''),nxt=lt?addDay(lt):'',late=false,fb=due>0||late;
 const ts=(db.att[td+'|'+k.bid]||{})[k.id],TS={Present:['ok','✅','todayP'],Absent:['no','❌','todayA'],Leave:['mid','📝','todayL'],Holiday:['mid','🌴','todayH']}[ts]||['nu','⏳','todayN'];
 const pct=o=>o?((o.c.P+o.c.A+o.c.L)?Math.round(o.c.P*100/(o.c.P+o.c.A+o.c.L)):0):null,mon=pct(cm),mm=pct(ad);
 let pr={};try{pr=JSON.parse(localStorage.getItem(EDU_KEY))||{}}catch(e){}
 const msg=S.get('alnoor_msg',''),wa=waLink(db.set.phone,t('waHi').replace('{n}',k.name));
 const hint=S.get('alnoor_hint_p',false)?'':hintOnce('alnoor_hint_p','hintP');
 const tab=['sum','att','fee'].includes(PV.tab)?PV.tab:'sum';
 const card=(n,l,c)=>`<div class="pp-c ctr"><b class="pp-n ${c||''}">${n}</b><div class="pp-l">${l}</div></div>`;
 const pcCls=v=>v==null?'':v>=75?'ok':'bad',pctCard=v=>card(v==null?'—':v+'%',t('monAtt'),pcCls(v));
 /* फ़ीस भरने का हरा बटन + नीचे QR / UPI ID (बटन न चले तो) */
 const payBtn=`<a class="pp-b pri" href="upi://pay?pa=${UPI_ID}&pn=Al%20Noor%20Islamic%20Academy&cu=INR${due>0?'&am='+due:''}">${W('فیس ادا کریں','फ़ीस पे करें','Fees Pay Karein')}</a>`,
  payDet=`<details class="pp-c pp-upi"><summary>${W('QR / UPI ID','QR / UPI ID','QR / UPI ID')}</summary><div class="ctr" style="text-align:center"><img src="${UPI_QR}" alt="UPI QR" style="width:150px;height:150px"><p dir="ltr" style="user-select:all;font-weight:700;margin:0">${UPI_ID}</p><button class="pp-b" style="margin-top:6px" onclick="copyUpi(this)">${W('UPI ID کاپی کریں','UPI ID कॉपी करें','UPI ID Copy Karein')}</button><p class="pp-l" style="margin:6px 0 0">${W('بٹن نہ چلے تو ID کاپی کرکے اپنی UPI ایپ سے بھیجیں، پھر اسکرین شاٹ واٹس ایپ کریں۔','बटन न चले तो ID कॉपी करके अपने UPI ऐप से भेजें, फिर स्क्रीनशॉट WhatsApp करें।','Button na chale to ID copy karke apne UPI app se bhejein, phir screenshot WhatsApp karein.')}</p></div></details>`,payBlk=payBtn+payDet;
 const ring=(v,a,b)=>`<div class="pp-ring"><div class="rg" style="width:${a}px;height:${a}px;background:conic-gradient(#14532d ${(v||0)*3.6}deg,#e5dfc9 0)"><div class="rg2" style="width:${b}px;height:${b}px">${v==null?'—':v+'%'}</div></div><span style="font-size:13px">${t('monAtt')}</span></div>`;
 let body='';
 if(tab==='sum'){
  body=`${hint}<div class="pp-c ctr pp-st ${TS[0]}">${t(TS[2])}</div>
  <div class="pp-c ctr pp-due ${fb?'no':'ok'}"><b>${due>0?t('fDue')+' '+inr(due):late?t('late'):t('feeOk')}</b>${nxt?`<div class="pp-l">${t('nextFee')}: ${fdd(nxt)}</div>`:''}${fb?payBtn+payDet:''}</div>
  <div class="pp-c pp-mon">${ring(mon,62,48)}</div>
  <a class="pp-b wa" href="${wa}" target="_blank" rel="noopener">${t('waBtn')}</a>`;
 }else if(tab==='att'){
  body=`<div class="pp-g pp-g2">${card(tot.P,t('hP'))}${card(tot.A,t('hA'),'rd2')}${card(tot.L,t('hL'))}${card(tot.H,t('hH'),'gy')}</div>
  <div class="pp-c" style="padding:8px 6px">${months.length?`<div class="pp-sel"><select onchange="PV.m=this.value;renderPar()">${months.map(x=>`<option value="${x}" ${x===m?'selected':''}>${mname(x)}</option>`).join('')}</select></div>`:`<div class="ctr pp-l" style="text-align:center">${t('noRec')}</div>`}${ad?ring(mm,60,44):''}</div>
  ${ad?`<div class="pp-c" style="padding:6px"><div class="chips" dir="ltr">${Object.keys(ad.d).sort().map(d=>`<span class="${ad.d[d]}">${+d}<br>${ad.d[d]}</span>`).join('')}</div><div class="pp-l" style="text-align:center">${t('hP')} ${ad.c.P} · ${t('hA')} ${ad.c.A} · ${t('hL')} ${ad.c.L}</div></div>`:''}`;
 }else if(tab==='fee'){
  const yrs=new Set(fees.flatMap(f=>[f.from.slice(0,4),f.to.slice(0,4)])),oneY=yrs.size===1,sp=d=>oneY?fdd(d).slice(0,5):fdd(d);
  const sel=PV.sel||[],ids=fees.map(f=>f.id),allOn=ids.length>0&&ids.every(x=>sel.includes(x)),nsel=ids.filter(x=>sel.includes(x)).length;
  body=`<div class="pp-g pp-g2"><div class="pp-c ctr gr"><b class="pp-n">${inr(paid)}</b><div class="pp-l">${t('fTot')}</div></div><div class="pp-c ctr rd"><b class="pp-n">${inr(due)}</b><div class="pp-l">${t('fDue')}</div></div></div>
  ${payBlk}
  <div class="pp-l" style="text-align:center">${t('bat')} ${E(bn)} · ${t('adm')} ${fdd(k.start)} · ${t('mf')} ${inr(k.fee)}</div>
  <div class="pp-c" style="padding:6px 8px"><div class="pp-selrow" onclick="ppSelAll([${ids.join(',')}])"><span class="pp-ck ${allOn?'on':''}"></span> <span>${W('سب رسیدیں چنیں','सब रसीदें चुनें','Sab raseedein chunein')}</span><span style="color:#888">${nsel} ${W('چنی ہوئی','चुनी हुई','chuni hui')}</span></div>
  <div id="ppfl" style="max-height:150px;overflow:auto"><table class="pp-t"><tr><th></th><th>${t('per')}${oneY?' ('+[...yrs][0]+')':''}</th><th>${t('fPaid')}</th><th>${t('ds')}</th><th>${t('rc')}</th></tr>${fees.map(f=>`<tr><td onclick="ppSel(${f.id})"><span class="pp-ck ${sel.includes(f.id)?'on':''}"></span></td><td dir="ltr" style="font-size:11px">${sp(f.from)} – ${sp(f.to)}</td><td>${inr(f.paid)}${liveBal(f)>0?`<div class="pp-l bad">${t('fDue')} ${inr(liveBal(f))}</div>`:''}</td><td>${inr(f.dis)}</td><td><button onclick="showRcp(${f.id})">${t('rc')} ⬇</button></td></tr>`).join('')||`<tr><td colspan="5">${t('noFee')}</td></tr>`}</table></div></div>
  <button class="pp-b pri" onclick="ppPdf('rec')">${W('چنی ہوئی رسیدیں (ہر رسید الگ صفحہ)','चुनी हुई रसीदें (हर रसीद अलग पेज)','Chuni hui raseedein (har raseed alag page)')}</button><button class="pp-b" onclick="ppPdf('stm')">${W('📄 چنے ہوئے مہینے — ایک اسٹیٹمنٹ (کم صفحات)','📄 चुने हुए महीने — एक स्टेटमेंट (कम पेज)','📄 Chune hue mahine — ek statement (kam page)')}</button><button class="pp-b pri" onclick="ppFull()">${W('📚 مکمل اسٹیٹمنٹ (شروع سے آخر تک)','📚 पूरा स्टेटमेंट (A से Z सारा रिकॉर्ड)','📚 Poora statement (A se Z sara record)')}</button>`;
 }
 const TB=[['sum',t('pSum')],['att',t('nAtt')],['fee',t('fee')]];
 $('p-par').innerHTML=`<div class="pp"><div class="pp-hd${kids.length>1||!k.active?'':' one'}"><div class="kname">${kids.length>1?`<select onchange="PV={sid:+this.value,m:null,open:false,tab:PV.tab};renderPar()">${kids.map(x=>`<option value="${x.id}" ${x.id===k.id?'selected':''}>${E(x.name)}</option>`).join('')}</select>`:E(k.name)+(k.active?'':' <span class="bad">'+t('inact')+'</span>')}</div></div>
 <div class="pp-body"><div class="pp-tabs">${TB.map(x=>`<button class="${x[0]===tab?'on':''}" onclick="ppTab('${x[0]}')">${x[1]}</button>`).join('')}</div>${body}</div></div>`;
 {const fl=$('ppfl');if(fl&&PV.fs)fl.scrollTop=PV.fs}}

/* ---------- टीचर डैशबोर्ड ---------- */
const WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
/* फ़ीस का एक ही हिसाब: फ़ीस वाले पन्ने (pers) की हूबहू नक़ल */
function dueList(db){
const P2=n=>String(n).padStart(2,"0");
const iso=d=>d.getFullYear()+"-"+P2(d.getMonth()+1)+"-"+P2(d.getDate())
function addM(i,k,d){let[y,m]=i.split("-").map(Number),m0=m-1+k;y+=Math.floor(m0/12);m=m0%12+1;return y+"-"+P2(m)+"-"+P2(Math.min(d,new Date(y,m,0).getDate()))}
function addD(i,k){const[y,m,d]=i.split("-").map(Number);return iso(new Date(y,m-1,d+k))}
function mk(f,s){const sd=+s.start.slice(8),y=+f.slice(0,4),m=+f.slice(5,7),fdy=+f.slice(8),d=fdy==Math.min(sd,new Date(y,m,0).getDate())?sd:fdy;return{f,t:addD(addM(f,1,d),-1)}}
function bal(sid,f,t){const l=db.fees.filter(x=>x.sid==sid&&x.from==f&&x.to==t&&(x.chg!=null||!x.amount));return l.some(x=>x.chg!=null)?Math.max(0,Math.max(...l.map(x=>x.chg||0))-l.reduce((a,x)=>a+x.paid+x.dis,0)):0}
function pers(s,asOf,n){const R=db.fees.filter(f=>f.sid==s.id&&f.to>=s.start),N=R.filter(f=>f.chg!=null).sort((a,b)=>a.from.localeCompare(b.from));
 let c=s.start;R.forEach(f=>{if(f.chg==null&&f.to>=c)c=addD(f.to,1)});
 const o=[],seen={};N.forEach(f=>{const k=f.from+f.to;if(seen[k]||f.from<s.start)return;seen[k]=1;const a=bal(s.id,f.from,f.to);if(a>0&&(n||f.from<=asOf))o.push({f:f.from,t:f.to,a,chg:f.chg,part:1})});
 const last=N.reduce((m,f)=>f.to>m?f.to:m,"");let made=0,g=0;
 while(g++<600){if(n?made>=n&&c>last:c>asOf)break;
  const hit=N.find(f=>f.from<=c&&f.to>=c);if(hit){c=addD(hit.to,1);continue}
  const r=mk(c,s),nx=N.find(f=>f.from>c&&f.from<=r.t);if(nx){r.t=addD(nx.from,-1);if(addD(c,14)>r.t){c=nx.from;continue}}
  if(n||s.adv!==false||r.t<asOf){o.push({...r,a:s.fee});made++}c=addD(r.t,1)}
 o.sort((a,b)=>a.f.localeCompare(b.f));return n?o.slice(0,n):o}
 const td=today();return db.students.filter(s=>s.active).map(s=>{const p=pers(s,td);return{s,amt:p.reduce((a,r)=>a+r.a,0),from:p.length?p[0].f:''}}).filter(x=>x.amt>0).sort((a,b)=>b.amt-a.amt)}
function streaks(db){const o=[];db.students.filter(s=>s.active).forEach(s=>{const ds=Object.keys(db.att).filter(k=>+k.split('|')[1]===s.bid&&db.att[k][s.id]).map(k=>k.split('|')[0]).sort().reverse();let n=0;
 for(const d of ds){const v=db.att[d+'|'+s.bid][s.id];if(v==='Absent')n++;else if(v==='Holiday')continue;else break}if(n>=3)o.push({s,n})});return o.sort((a,b)=>b.n-a.n)}
function pend(db){const td=today(),wd=WD[new Date().getDay()];return db.batches.filter(b=>b.active&&(b.days||[]).includes(wd)&&db.students.some(s=>s.active&&s.bid===b.id)&&!db.att[td+'|'+b.id])}
function backupNow(){const db=S.get(DK,null);if(!db)return;db.lastBackup=new Date().toISOString();S.set(DK,db);dlJSON(db,'AlNoor_Backup_'+today()+'.json');reloadMgmt();renderDash();if(curTab==='more')renderMore();toast(t('bkToday'))}
const bkDays=db=>db.lastBackup?Math.floor((Date.now()-new Date(db.lastBackup))/864e5):999;
/* टीचर होम: तीन बड़े बटन + सिर्फ़ वही जिसमें कुछ करना है; बाक़ी सब एक लाइन "सब ठीक ✅" */
function renderDash(){
 const db=DataSrc.get(),has=db.students.length||db.fees.length,pe=pend(db),du=dueList(db),st=streaks(db),bn=id=>(db.batches.find(b=>b.id==id)||{}).name||'',d=bkDays(db),items=[];
 if(pe.length)items.push(`<div class="cd"><h3>📋 ${t('pendAtt')}</h3>${pe.map(b=>`<div class="row2"><span>${E(b.name)} <span class="mu">${E(b.time)}</span></span></div>`).join('')}</div>`);
 if(du.length)items.push(`<div class="cd"><h3>💰 ${t('feeList')}</h3>${du.slice(0,5).map(x=>`<div class="row2"><span>${E(x.s.name)}<br><b class="bad">${inr(x.amt)}</b></span>${x.s.ph?`<a class="btn sm wa" style="text-decoration:none" target="_blank" rel="noopener" href="${waLink(x.s.ph,t('remMsg').replace('{n}',x.s.name).replace('{a}',inr(x.amt)))}">💬 ${t('remind')}</a>`:''}</div>`).join('')}${du.length>5?`<p class="mu">+${du.length-5}</p>`:''}</div>`);
 if(st.length)items.push(`<div class="cd"><h3>🚫 ${t('absS')}</h3>${st.slice(0,5).map(x=>`<div class="row2"><span>${E(x.s.name)} <span class="mu">${E(bn(x.s.bid))}</span><br><b class="bad">${x.n} ${t('days')}</b></span>${x.s.ph?`<a class="btn sm wa" style="text-decoration:none" target="_blank" rel="noopener" href="${waLink(x.s.ph,t('absMsg').replace('{n}',x.s.name).replace('{d}',x.n))}">💬 ${t('msgB')}</a>`:''}</div>`).join('')}</div>`);
 if(has&&d>=7)items.push(`<div class="cd"><h3>💾 ${t('bkT')}</h3><div class="fs no" style="font-size:17px">${d>900?t('bkNever'):t('bkDays').replace('{n}',d)}</div><button class="btn alt" onclick="backupNow()">⬇️ ${t('bkNow')}</button></div>`);
 const body=!has?`<div class="okline">${t('empty')}</div>`:items.length?items.join(''):`<div class="okline">${t('allOk')}</div>`;
 const hint=S.get('alnoor_hint_t',false)?'':hintOnce('alnoor_hint_t','hintT');
 $('p-dash').innerHTML=`<div class="pg">${hero()}${hint}
 <button class="b3" onclick="go('att')"><i>📋</i><span>${t('bAtt')}${pe.length?`<small>${t('pendAtt')}: ${pe.length}</small>`:''}</span></button>
 <button class="b3" onclick="go('fee')"><i>💰</i><span>${t('bFee')}${du.length?`<small>${t('fee')} ${t('fDue')}: ${du.length}</small>`:''}</span></button>
 <button class="b3" onclick="go('stm')"><i>🎓</i><span>${t('bKids')}</span></button>
 ${body}${duaCard(true)}</div>`}

/* ---------- स्टूडेंट होम ---------- */
/* स्टूडेंट होम: बस तीन बड़े टाइल */
function renderStu(){
 let pr={};try{pr=JSON.parse(localStorage.getItem(EDU_KEY))||{}}catch(e){}
 const B=(v,ic,k,sub)=>`<button class="b3" onclick="openEdu('${v}')"><i>${ic}</i><span>${t(k)}${sub?`<small>${sub}</small>`:''}</span></button>`;
 const hint=S.get('alnoor_hint_s',false)?'':hintOnce('alnoor_hint_s','hintS');
 $('p-stu').innerHTML=`<div class="pg">${hero()}${hint}${B('v-qaida','📖','sRead',pr.i?t('lastL')+': '+(pr.i+1):'')}${B('v-free','✍️','sPrac')}${B('v-home','ℹ️','sInfo')}</div>`}

/* ---------- पहली बार वाली मदद: एक बार दिखे, फिर कभी नहीं ---------- */
function hintOnce(key,k){S.set(key,true);setTimeout(()=>{const h=$('hint');if(h)h.remove()},9000);return `<div class="hint" id="hint" onclick="this.remove()">👇 ${t(k)}</div>`}

/* ---------- ⚙️ सेटिंग: भाषा, होम-स्क्रीन पर जोड़ना, बाहर ---------- */
function openSet(){renderSet();$('set').hidden=false;guard()}
function closeSet(){$('set').hidden=true}
function syncCard(){
 return `<div class="cd"><h3>☁️ Cloud और Google Sheet</h3><p style="margin:6px 0"><span class="ok">मुख्य डेटा Cloud (Firebase) में है।</span><br>Google Sheet अब ऐप से नहीं जुड़ती। वह रोज़ रात ख़ुद Cloud से कॉपी लेती है, सिर्फ़ देखने और बचाव के लिए।</p></div>`}
function shareApp(){const u=location.origin+location.pathname;if(navigator.share)navigator.share({title:'Al Noor Islamic Academy',url:u}).catch(()=>{});else window.open('https://wa.me/?text='+encodeURIComponent('Al Noor Islamic Academy\n'+u))}
function setRow(on,ic,tx,sub){return `<button class="sr" onclick="${on}"><span>${ic} ${tx}</span><small>${sub||''} ›</small></button>`}
/* पुराने पन्नों पर सिर्फ़ चुना हुआ हिस्सा दिखे */
let ONLY=null;
function goOnly(tab,key){closeSet();ONLY={tab,key};go(tab)}
function teacherSet(){
 const db=DataSrc.get(),d=bkDays(db),bk=d>900?t('bkNever'):d<1?t('bkToday'):t('bkDays').replace('{n}',d);
 if(S.get('alnoor_wam','def')!=='def')S.set('alnoor_wam','def');
 $('setc').innerHTML=`<style>.sr{display:flex;width:100%;justify-content:space-between;align-items:center;gap:8px;min-height:48px;padding:10px 4px;border:0;border-bottom:1px solid var(--ln);background:none;font:inherit;font-weight:700;text-align:start;color:inherit;cursor:pointer;box-sizing:border-box}.sr small{font-weight:400;opacity:.7}details>summary.sr{list-style:none}</style>
 <h3>⚙️ ${t('gear')}</h3>
 ${setRow("goOnly('acc','log')",'👥',t('tAcc'),'PIN')}
 ${setRow("goOnly('acc','fee')",'🔗','फ़ीस लिंक')}
 ${setRow("goOnly('acc','ban')",'🖼️','बैनर बदलें')}
 ${setRow("goOnly('acc','hij')",'🌙','हिजरी तारीख़')}
 <div id="remslot"></div>
 ${setRow("goOnly('macc','info')",'🏫','Academy की जानकारी')}
 <details><summary class="sr"><span>💾 डेटा और Backup</span><small>${bk} ›</small></summary><div style="padding-inline-start:14px">
 ${fbOn()?'<p class="mu">मुख्य डेटा Cloud (Firebase) में है।</p>'+setRow('closeSet();cloudSave()','⬆️','Cloud में सेव करें')+setRow('closeSet();cloudLoad()','⬇️','Cloud से डेटा लाएँ'):''}
 ${setRow('closeSet();backupNow()','💾',t('bkp'))}
 ${setRow("goOnly('macc','rs')",'♻️','Backup से Restore')}
 ${setRow("closeSet();go('imp')",'📥',t('tImp'))}</div></details>
 ${setRow("goOnly('acc','month')",'🗓️','महीने का डेटा डाउनलोड')}
 ${instBtn()}
 ${setRow('shareApp()','↗️','Share app')}
 ${setRow('showAbout()','ℹ️',aboutName())}
 <button class="btn red" onclick="closeSet();logout()">🚪 ${t('out')}</button>
 <button class="btn alt" onclick="closeSet()">${t('close')}</button>`}
function renderSet(){
 if(sess.role==='teacher')return teacherSet();
 const r={teacher:'rTea',parent:'rPar',student:'rStu'}[sess.role];
 $('setc').innerHTML=`<h3>⚙️ ${t('gear')}</h3><p class="mu">${t(r)}</p>
 <label>🌐 ${t('lang')}</label><div class="lg" dir="ltr">${LGS.map(l=>`<button class="${l===LG?'on':''}" onclick="setL('${l}')">${LGN[l]}</button>`).join('')}</div>
 ${instBtn()}
 <button class="btn alt" onclick="showAbout()">ℹ️ ${aboutName()}</button>
 ${sess.role==='teacher'?`<label>💬 ${WAL[LG]}</label><select onchange="setWam(this.value)">${WAO.map(x=>`<option value="${x[0]}" ${S.get('alnoor_wam','def')===x[0]?'selected':''}>${x[1]}</option>`).join('')}</select>`:''}
 <button class="btn alt" onclick="shareApp()">↗️ ${{ur:'ایپ شیئر کریں',hi:'ऐप शेयर करें',ro:'App share karein',en:'Share app'}[LG]}</button>
 ${sess.role==='teacher'?syncCard():''}
 <button class="btn red" onclick="closeSet();logout()">🚪 ${t('out')}</button>
 <button class="btn alt" onclick="closeSet()">${t('close')}</button>`}

/* ---------- "और": रोज़ के काम नहीं, इसलिए यहाँ ---------- */
/* ===== Cloud (Firestore): हर बच्चे का एक रिकॉर्ड, सिर्फ़ बदला हुआ ऊपर जाता है ===== */
const FS='https://firestore.googleapis.com/v1/projects/al-noor-islamic-academy-f9820/databases/(default)/documents/';
async function fsHead(){const rt=S.get('alnoor_rt','');if(!rt)throw Error('पहले लॉग-आउट करके ईमेल से दोबारा लॉग-इन करें');
 const r=await fetch('https://securetoken.googleapis.com/v1/token?key='+FB.apiKey,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(rt)});
 if(!r.ok)throw Error('दोबारा लॉग-इन करें');return {Authorization:'Bearer '+(await r.json()).id_token,'Content-Type':'application/json'}}
/* मिटाए गए बच्चे का रिकॉर्ड Cloud से मिटाते नहीं: सिर्फ़ मोबाइल ख़ाली करते हैं, ताकि पैरेंट को न दिखे पर डेटा बचा रहे */
async function fsHide(h,path){const r=await fetch(FS+path+'?updateMask.fieldPaths=mobile&currentDocument.exists=true',{method:'PATCH',headers:h,body:JSON.stringify({fields:{mobile:{stringValue:''}}})});if(!r.ok&&r.status!==404&&r.status!==400)throw Error('Cloud error '+r.status)}
async function fsPut(h,path,mobile,obj){const r=await fetch(FS+path,{method:'PATCH',headers:h,body:JSON.stringify({fields:{mobile:{stringValue:mobile},j:{stringValue:JSON.stringify(obj)}}})});if(!r.ok)throw Error('Cloud error '+r.status)}
const HSC=new Map();
const hsh=x=>{if(x.length>4000){let v=HSC.get(x);if(v===undefined){let h=0;for(let i=0;i<x.length;i++)h=(h*31+x.charCodeAt(i))|0;v=x.length+':'+h;if(HSC.size>300)HSC.clear();HSC.set(x,v)}return v}
 let h=0;for(const c of x)h=(h*31+c.charCodeAt(0))|0;return x.length+':'+h};   /* बड़ी फ़ोटो का hash बार-बार नहीं निकलता */
async function cloudSave(auto){const db=DataSrc.get();if(!db.students.length)return auto||alert('इस फ़ोन में डेटा नहीं है, कुछ नहीं भेजा।');
 const sent=S.get('alnoor_sent',{});let n=0;
 try{const h=await fsHead(),{students,att,fees,...core}=db,ids=new Set(students.map(x=>x.id));
  const put=async(path,m,o)=>{const k=hsh(m+JSON.stringify(o));if(auto&&sent[path]===k)return; /* बटन दबाने पर सब दोबारा भेजो */await fsPut(h,path,m,o);sent[path]=k;n++};
  const two={};
  for(const st of students){const a={};for(const k in att)if(att[k][st.id]!==undefined)a[k]=att[k][st.id];
   const m1=L10(st.ph),m2=L10(st.ph2),rec={b:db.batches.find(b=>b.id==st.bid)||null,s:st,a,f:fees.filter(f=>f.sid===st.id),h:+S.get('alnoor_hadj',0)||0,g:(S.get('alnoor_sign','')||'').length<300000?S.get('alnoor_sign',''):''};
   await put('students/'+st.id,m1,rec);
   /* दूसरे नंबर के लिए उसी रिकॉर्ड की दूसरी कॉपी */
   if(m2.length===10&&m2!==m1){two[st.id]=m2;await put('students/'+st.id+'_2',m2,rec)}}
  const ph=KPH();for(const st of students)if(ph[st.id]){await put('photos/'+st.id,mob(st),ph[st.id]);if(two[st.id])await put('photos/'+st.id+'_2',two[st.id],ph[st.id])}
  const sg=S.get('alnoor_sign','');if(sg)await put('private/sign','',sg);
  await put('private/core','',{...core,ids:[...ids],other:fees.filter(f=>!ids.has(f.sid))});
  for(const p of Object.keys(sent)){const q=/^(students|photos)\/(\d+)$/.exec(p);if(q&&!ids.has(+q[2])){await fsHide(h,p);delete sent[p];n++}}
  for(const p of Object.keys(sent)){const q=/^(students|photos)\/(\d+)_2$/.exec(p);if(q&&!two[q[2]]){await fsHide(h,p);delete sent[p]}}
  await gSync(h,students,sent);
  cloudWarn('');auto||alert('✅ सब सेव हो गया ('+n+' रिकॉर्ड)')}
 catch(e){cloudWarn(e.message);auto||alert('❌ पूरा सेव नहीं हुआ: '+e.message)}finally{S.set('alnoor_sent',sent)}}
function cloudWarn(m){let d=$('cwarn');if(!m||!navigator.onLine)return d&&d.remove();if(!d){d=document.createElement('div');d.id='cwarn';d.style.cssText='position:fixed;top:0;left:0;right:0;z-index:999;background:#b00020;color:#fff;padding:6px;text-align:center;font-size:13px';document.body.appendChild(d)}d.textContent='⚠️ Cloud में सेव नहीं हो रहा: '+m}
async function cloudLoad(){if(!confirm('⚠️ ध्यान: Cloud का डेटा इस फ़ोन के पूरे डेटा की जगह ले लेगा। फ़ोन में जो नया काम Cloud तक नहीं पहुँचा, वह हट जाएगा (उसकी बैकअप फ़ाइल पहले उतरेगी)। क्या सच में जारी रखें?'))return;
 try{const h=await fsHead(),get=async p=>{const r=await fetch(FS+p,{headers:h});if(!r.ok)throw Error('Cloud error '+r.status);return r.json()};
  const {ids,other,...core}=JSON.parse((await get('private/core')).fields.j.stringValue),db={...core,students:[],att:{},fees:[...other]},got={};let tk='';
  do{const p=await get('students?pageSize=300'+(tk?'&pageToken='+tk:''));for(const d of p.documents||[])got[d.name.split('/').pop()]=JSON.parse(d.fields.j.stringValue);tk=p.nextPageToken}while(tk);
  for(const id of ids){const x=got[id];if(!x)throw Error('रिकॉर्ड अधूरा है');db.students.push(x.s);db.fees.push(...x.f);for(const k in x.a)(db.att[k]=db.att[k]||{})[id]=x.a[k]}
  /* फ़ोटो: Cloud वाली लें; जो अपलोड न हो पाई थी (वही बच्चा), वह फ़ोन वाली रहे */
  const old=DataSrc.get(),was=KPH(),ph={};let miss='';
  for(const s of db.students)if(was[s.id]&&old.students.some(o=>o.id===s.id&&(o.name===s.name||(mob(o)&&mob(o)===mob(s)))))ph[s.id]=was[s.id];
  try{let pt='';do{const p=await get('photos?pageSize=100'+(pt?'&pageToken='+pt:''));for(const d of p.documents||[]){const id=d.name.split('/').pop();if(ids.includes(+id))ph[id]=JSON.parse(d.fields.j.stringValue)}pt=p.nextPageToken}while(pt)}
  catch(e){miss='\n⚠️ Cloud से फ़ोटो नहीं आईं, दोबारा कोशिश करें'}
  try{S.set('alnoor_sign',JSON.parse((await get('private/sign')).fields.j.stringValue))}catch(e){}
  S.set('alnoor_sent',{'private/core':'x'});
  if(old.students.length)dlJSON(old,'alnoor_before_restore.json');
  S.set(DK,db);S.set('alnoor_ph',ph);alert('✅ '+db.students.length+' बच्चे, '+Object.keys(ph).length+' फ़ोटो आ गए'+miss);location.reload()}
 catch(e){alert('❌ '+e.message)}}
/* पैरेंट: अपने फ़ोन से मोबाइल + 6 अंक का PIN */
let PERR=0;
const pMail=m=>'m'+m+'@alnoor.parent';
async function cloudParent(){const m=$('pm').value.replace(/\D/g,'').slice(-10),pin=$('pp').value.trim();
 if(m.length<10||pin.length<6)return lm(t('eNoReg'));
 try{let v=0;try{const q=await fetch(FS+'pv/'+m,{cache:'no-store'});if(q.ok)v=+((await q.json()).fields.v||{}).integerValue||0}catch(e){}
  const r=await fbPost('signInWithPassword',{email:pMailV(m,v),password:pin,returnSecureToken:true});if(!r.ok){const c=((await r.json()).error||{}).message||r.status;return lm(t('eNoReg')+' ('+c+')')}
  if(S.get('alnoor_rt','')){if(!childrenOf(DataSrc.get(),m).length)return lm(t('eNoKid'));return enter('parent',m)}
  const j=await r.json();
  if(await pBlocked(j.localId,j.idToken))return lm(pBlockMsg());
  S.set('alnoor_prt',j.refreshToken);PERR=0;if(!await pFetch(m,j.idToken))return lm(t('eNoKid')+(PERR?' (Cloud '+PERR+')':''));plog(m,j.idToken,'lg');enter('parent',m)}catch(e){lm('❌ Internet?')}}
async function pFetch(m,tok){const r=await fetch(FS.slice(0,-1)+':runQuery',{method:'POST',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({structuredQuery:{from:[{collectionId:'students'}],where:{fieldFilter:{field:{fieldPath:'mobile'},op:'EQUAL',value:{stringValue:m}}}}})});
 if(!r.ok){PERR=r.status;return false}const db=blankDB(),RR={};let HJ=null,SG='';
 for(const x of await r.json()){if(!x.document)continue;const d=JSON.parse(x.document.fields.j.stringValue);if(typeof d.g==='string'&&d.g)SG=d.g;db.students.push(d.s);RR[d.s.id]=d.r||{};if(typeof d.h==='number')HJ=d.h;db.fees.push(...d.f);if(d.b&&!db.batches.some(b=>b.id==d.b.id))db.batches.push(d.b);for(const k in d.a)(db.att[k]=db.att[k]||{})[d.s.id]=d.a[k]}
 if(!db.students.length)return false;if(SG)S.set('alnoor_psign',SG);S.set(DK,db);if(HJ!==null)S.set('alnoor_hadj',HJ);try{window.onParentRecs&&onParentRecs(RR)}catch(e){}return true}
let PBL=0;   /* "खाता बंद तो नहीं" की जाँच 5 मिनट में एक बार (रीड बचाने को) */
async function pRefresh(){const rt=S.get('alnoor_prt','');if(!rt||!sess||sess.role!=='parent'||S.get('alnoor_rt',''))return;
 try{const r=await fetch('https://securetoken.googleapis.com/v1/token?key='+FB.apiKey,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(rt)});
  if(r.ok){const T=await r.json();if(Date.now()-PBL>3e5){PBL=Date.now();if(await pBlocked(T.user_id,T.id_token))return pKick()}
   const b0=JSON.stringify(S.get(DK,null)),a0=S.get('alnoor_hadj',0);if(await pFetch(sess.mobile,T.id_token)){plog(sess.mobile,T.id_token,'op');if(S.get('alnoor_hadj',0)!==a0)go(curTab,true);else if(JSON.stringify(S.get(DK,null))!==b0)renderPar()}}}catch(e){}}
/* पैरेंट का खाता Cloud में बनाता है; लौटाता है दिखाने वाला संदेश */
async function makeParent(m,pin){
 if(!/^\d{10}$/.test(m))return '⚠️ मोबाइल 10 अंक का होना चाहिए';
 if(!/^\d{6}$/.test(pin))return '⚠️ PIN ठीक 6 अंक का होना चाहिए';
 try{const h=await fsHead(),b={email:pMail(m),password:pin,returnSecureToken:true};
  let r=await fbPost('signUp',b),j=await r.json();
  if(!r.ok){const c=(j.error&&j.error.message)||r.status;
   if(c!=='EMAIL_EXISTS')return '❌ खाता नहीं बना ('+c+')';
   r=await fbPost('signInWithPassword',b);j=await r.json();
   if(!r.ok)return '⚠️ नंबर '+m+' का खाता पहले से किसी और PIN पर है। Firebase > Authentication में '+pMail(m)+' हटाकर दोबारा बनाएँ।'}
  await fsPut(h,'parents/'+j.localId,m,{});await Auth.setParentPin(m,pin);
  return '✅ नंबर '+m+' का PIN बन गया: '+pin+' (अब एक बार "Cloud में सेव करें" दबाएँ)'}
 catch(e){return '❌ '+e.message}}
async function parentPin(){const m=(prompt('पैरेंट का 10 अंक वाला मोबाइल')||'').replace(/\D/g,'').slice(-10);if(!m)return;
 alert(await makeParent(m,(prompt('6 अंक का PIN')||'').trim()))}
/* टीचर: हर मिनट सिर्फ़ बदला हुआ रिकॉर्ड अपने-आप (एक बार हाथ से सेव करने के बाद) */
let BUSY=false;
async function autoSync(){if(!navigator.onLine||BUSY||!sess||sess.role!=='teacher'||!S.get('alnoor_rt','')||!S.get('alnoor_sent',{})['private/core'])return;BUSY=true;try{await cloudSave(true)}finally{BUSY=false}}
setInterval(autoSync,60000);
/* इंटरनेट आते ही, या ऐप खोलते ही, बचा हुआ काम अपने आप भेजो */
/* "काम" का Cloud सिंक: पहले Cloud वाला लाकर जोड़ो, फिर भेजो (नया बदलाव जीतता है) */
let TKBUSY=false,TKAGAIN=false,TKT=null;
const tkKey=a=>JSON.stringify([...a].sort((x,y)=>x.id<y.id?-1:1));
async function taskSync(){
 if(!window.Tasks||!sess||sess.role!=='teacher')return;
 if(!S.get('alnoor_rt',''))return Tasks.setCloud('cOff');
 if(!navigator.onLine)return Tasks.setCloud('cNo');
 if(TKBUSY){TKAGAIN=true;return}TKBUSY=true;
 try{const h=await fsHead(),r=await fetch(FS+'private/tasks',{headers:h,cache:'no-store'});
  if(!r.ok&&r.status!==404)throw Error('Cloud error '+r.status);
  const far=r.ok?JSON.parse((await r.json()).fields.j.stringValue):[],before=tkKey(Tasks.exportData());
  Tasks.importData(far);const now=Tasks.exportData();
  if(tkKey(now)!==tkKey(far))await fsPut(h,'private/tasks','',now);
  Tasks.setCloud('cOk');
  if(tkKey(now)!==before&&curTab==='tasks'&&!$('p-tasks').contains(document.activeElement))Tasks.refresh();
 }catch(e){Tasks.setCloud('cNo')}
 finally{TKBUSY=false;if(TKAGAIN){TKAGAIN=false;taskSoon()}}}
function taskSoon(){clearTimeout(TKT);TKT=setTimeout(taskSync,1500)}
if(window.Tasks)Tasks.onChange(taskSoon);
setInterval(taskSync,600000);setTimeout(taskSync,5000);
addEventListener('online',taskSync);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')taskSync()});
function netBack(){autoSync();pRefresh();try{$('f-mgmt').contentWindow.sync(false)}catch(e){}}
addEventListener('online',netBack);addEventListener('offline',()=>cloudWarn(''));
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')autoSync()});
setTimeout(autoSync,4000);
setTimeout(pRefresh,500);
/* ===== फ़ोटो, ID card, QR हाज़िरी ===== */
const KPH=(()=>{let raw=null,val=null;return()=>{let r=null;try{r=localStorage.getItem('alnoor_ph')}catch(e){}
 if(!r)return S.get('alnoor_ph',{});   /* बड़ी JSON हर बार दोबारा न खोलो: वही string हो तो पुराना नतीजा */
 if(r!==raw||val===null){raw=r;try{val=JSON.parse(r)||{}}catch(e){val={}}}return val}})(),mob=x=>String(x.ph||'').replace(/\D/g,'').slice(-10);window.KPH=KPH;
const img=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
function pickImg(max,done){const f=document.createElement('input');f.type='file';f.accept='image/*';f.onchange=async()=>{const i=await img(URL.createObjectURL(f.files[0])),k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);done(c.toDataURL('image/jpeg',.8))};f.click()}
function sheet(h){let d=$('sht');if(!d){d=document.createElement('div');d.id='sht';d.style.cssText='position:fixed;inset:0;z-index:998;background:#fff;overflow:auto;padding:14px';document.body.appendChild(d)}d.innerHTML='<button class="btn alt" onclick="closeSheet()">✖ बंद करें</button>'+h}
function closeSheet(){if(window.CAM){CAM.getTracks().forEach(x=>x.stop());CAM=null}$('sht')?.remove()}
/* ---------- दस्तख़त: background साफ़ / उँगली से, और सर्टिफ़िकेट ---------- */
function cutSign(c){const x=c.getContext('2d'),W=c.width,H=c.height,d=x.getImageData(0,0,W,H),p=d.data;let sum=0;
 for(let i=0;i<p.length;i+=4)sum+=p[i]*.3+p[i+1]*.6+p[i+2]*.1;
 const cut=sum/(W*H)*.8;let a=W,b=H,r=-1,t=-1;
 for(let i=0;i<p.length;i+=4){const ink=p[i+3]>20&&p[i]*.3+p[i+1]*.6+p[i+2]*.1<cut;if(!ink){p[i+3]=0;continue}const X=i/4%W,Y=i/4/W|0;a=Math.min(a,X);r=Math.max(r,X);b=Math.min(b,Y);t=Math.max(t,Y)}
 if(r<0)return '';x.putImageData(d,0,0);const o=document.createElement('canvas');o.width=r-a+1;o.height=t-b+1;o.getContext('2d').drawImage(c,a,b,o.width,o.height,0,0,o.width,o.height);return o.toDataURL('image/png')}
function saveSign(u){if(!u)return alert('दस्तख़त साफ़ नहीं मिला, दोबारा कोशिश करें');S.set('alnoor_sign',u);alert('✅');closeSheet();idMenu()}
function signPhoto(){pickImg(400,async u=>{const i=await img(u),c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);saveSign(cutSign(c))})}
function signPad(){sheet('<h3>✍️ यहाँ उँगली से दस्तख़त करें</h3><canvas id="sp" width="600" height="300" style="width:100%;border:2px dashed #999;touch-action:none;background:#fff"></canvas><button class="btn" id="spok">सेव करें</button><button class="btn alt" onclick="signPad()">मिटाएँ</button>');
 const c=$('sp'),x=c.getContext('2d');let on=false;x.lineWidth=5;x.lineCap=x.lineJoin='round';x.strokeStyle='#0b1f66';
 const at=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*600/r.width,(e.clientY-r.top)*300/r.height]};
 c.onpointerdown=e=>{on=true;c.setPointerCapture(e.pointerId);x.beginPath();x.moveTo(...at(e))};c.onpointermove=e=>{if(on){x.lineTo(...at(e));x.stroke()}};c.onpointerup=c.onpointercancel=()=>on=false;
 $('spok').onclick=()=>saveSign(cutSign(c))}
async function drawCert(name,book,date){
 const c=document.createElement('canvas');c.width=1200;c.height=850;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1200,850);x.strokeStyle='#c9a24a';x.lineWidth=14;x.strokeRect(25,25,1150,800);x.textAlign='center';
 const tx=(v,y,z,col='#111')=>{x.fillStyle=col;x.font='700 '+z+'px sans-serif';x.fillText(v,600,y,1050)};
 x.save();x.beginPath();x.arc(600,135,75,0,7);x.clip();x.drawImage(await img(LOGO),525,60,150,150);x.restore();
 tx('Al Noor Islamic Academy',270,50,'#0b5d3b');tx('Certificate of Completion',350,44,'#8a6a12');tx('This is to certify that',430,28);tx(name,500,54,'#0b5d3b');tx('has successfully completed',560,28);tx(book,625,44);tx(date,690,26);
 const sg=S.get('alnoor_sign','');if(sg){const i=await img(sg),m=Math.min(220/i.width,80/i.height);x.globalCompositeOperation='multiply';x.drawImage(i,600-i.width*m/2,700,i.width*m,i.height*m);x.globalCompositeOperation='source-over'}tx('Authorised Sign.',805,24);
 return c.toDataURL('image/png')}
async function certPdf(u){
 const i=await img(u),c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0);
 const d=c.toDataURL('image/jpeg',.92),b=atob(d.slice(d.indexOf(',')+1)),j=new Uint8Array(b.length);for(let k=0;k<b.length;k++)j[k]=b.charCodeAt(k);
 const W=841.89,H=595.28,enc=new TextEncoder(),parts=[],off=[];let len=0;const put=v=>{const q=typeof v==='string'?enc.encode(v):v;parts.push(q);len+=q.length};
 put(new Uint8Array([37,80,68,70,45,49,46,52,10,37,226,227,207,211,10]));
 const ob=(id,t)=>{off[id]=len;put(id+' 0 obj\n'+t+'\nendobj\n')};
 ob(1,'<</Type/Catalog/Pages 2 0 R>>');ob(2,'<</Type/Pages/Count 1/Kids[5 0 R]>>');
 off[3]=len;put('3 0 obj\n<</Type/XObject/Subtype/Image/Width '+c.width+'/Height '+c.height+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+j.length+'>>\nstream\n');put(j);put('\nendstream\nendobj\n');
 const cs='q '+W+' 0 0 '+H+' 0 0 cm /Im0 Do Q';
 ob(4,'<</Length '+cs.length+'>>\nstream\n'+cs+'\nendstream');
 ob(5,'<</Type/Page/Parent 2 0 R/MediaBox[0 0 '+W+' '+H+']/Contents 4 0 R/Resources<</XObject<</Im0 3 0 R>>>>>>');
 const xr=len;let t='xref\n0 6\n0000000000 65535 f \n';for(let k=1;k<=5;k++)t+=String(off[k]).padStart(10,'0')+' 00000 n \n';
 put(t+'trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n'+xr+'\n%%EOF');return URL.createObjectURL(new Blob(parts,{type:'application/pdf'}))}
async function makeCert(){const k=DataSrc.get().students.find(y=>y.id===+$('ids').value),book=$('cbook').value.trim();if(!k||!book)return alert('बच्चा चुनें और किताब का नाम लिखें');
 const date=new Date().toLocaleDateString('en-GB'),u=await drawCert(k.name,book,date);if(window.recCert)window.recCert(String(k.id),book,date);
 const pu=await certPdf(u);$('idout').innerHTML=`<img src="${u}" style="width:100%"><a class="btn" download="certificate_${k.id}.pdf" href="${pu}">⬇️ सर्टिफ़िकेट PDF सेव करें</a><a class="btn alt" target="_blank" rel="noopener" href="${pu}">👁️ PDF खोलकर देखें</a><a class="btn alt" download="certificate_${k.id}.png" href="${u}">🖼️ फ़ोटो (PNG)</a>`}
let IDSEL=new Set();
function idMenu(){const db=DataSrc.get(),act=db.students.filter(x=>x.active);IDSEL=new Set(act.map(x=>x.id));
 sheet(`<div class="cd"><h3>🪪 एक बच्चे का कार्ड / फ़ोटो</h3><select id="ids">${act.map(x=>`<option value="${x.id}">${E(x.name)} (${x.id})</option>`).join('')}</select><button class="btn alt" onclick="S.set('alnoor_idlang',S.get('alnoor_idlang','')==='ur'?'':'ur');this.textContent=S.get('alnoor_idlang','')==='ur'?'🔤 कार्ड की ज़ुबान: اردو':'🔤 कार्ड की ज़ुबान: English'">🔤 कार्ड की ज़ुबान: ${S.get('alnoor_idlang','')==='ur'?'اردو':'English'}</button><button class="btn alt" onclick="signPhoto()">📷 दस्तख़त की फ़ोटो चुनें</button><button class="btn alt" onclick="signPad()">✍️ उँगली से दस्तख़त करें</button><input id="cbook" placeholder="किताब का नाम (सर्टिफ़िकेट के लिए)" style="width:100%;padding:12px;font-size:16px;margin:6px 0"><button class="btn alt" onclick="makeCert()">🏅 सर्टिफ़िकेट बनाएँ</button>${[1,2,3,4,5].map(n=>`<button class="btn alt" onclick="makeCard(${n})">🪪 Design ${n}</button>`).join('')}<div id="idout"></div></div>
 <div class="cd"><h3>📄 सारे बच्चों के कार्ड — एक PDF में</h3><p class="mu">A4 पेज पर 8 कार्ड, ATM जितने साइज़ (85.6 × 54 मिमी) के</p><select id="idd">${[1,2,3,4,5].map(n=>`<option value="${n}">Design ${n}</option>`).join('')}</select><select id="idb" onchange="idList()"><option value="0">सब बैच</option>${db.batches.map(b=>`<option value="${b.id}">${E(b.name)}</option>`).join('')}</select><div class="row2"><b id="idc"></b><span><button class="btn sm alt" onclick="idAll(1)">सब चुनें</button><button class="btn sm alt" onclick="idAll(0)">सब हटाएँ</button></span></div><div class="tw" id="idl" style="max-height:320px;overflow:auto;padding:4px 8px"></div><button class="btn" id="idpdf" onclick="idPdf()">📄 PDF बनाएँ</button><div id="idst" class="mu" style="text-align:center"></div><div id="idpout"></div></div>`);idList()}
function idShown(){const db=DataSrc.get(),b=+(($('idb')||{}).value)||0;return db.students.filter(x=>x.active&&(!b||x.bid===b)).sort((p,q)=>String(p.name).localeCompare(String(q.name)))}
function idList(){const l=idShown();$('idl').innerHTML=l.map(x=>`<label style="display:flex;gap:10px;align-items:center;padding:6px 0;border-bottom:1px solid var(--ln);font-weight:600"><input type="checkbox" style="width:22px;height:22px;margin:0;flex:none" ${IDSEL.has(x.id)?'checked':''} onchange="idTog(${x.id},this.checked)"><span>${E(x.name)} <small class="mu">(${x.id})</small></span></label>`).join('')||'<p class="mu">कोई बच्चा नहीं</p>';idCnt()}
function idTog(i,on){on?IDSEL.add(i):IDSEL.delete(i);idCnt()}
function idAll(on){idShown().forEach(x=>on?IDSEL.add(x.id):IDSEL.delete(x.id));idList()}
function idCnt(){const ph=KPH(),sel=DataSrc.get().students.filter(x=>x.active&&IDSEL.has(x.id)),np=sel.filter(x=>!ph[x.id]).length;$('idc').textContent=sel.length+' बच्चे चुने'+(np?' · '+np+' की फ़ोटो नहीं':'')}
async function idPdf(){
 const db=DataSrc.get(),n=+$('idd').value,ks=db.students.filter(x=>x.active&&IDSEL.has(x.id)).sort((p,q)=>String(p.name).localeCompare(String(q.name)));
 if(!ks.length)return alert('कम से कम एक बच्चा चुनें');
 const bt=$('idpdf');bt.disabled=true;$('idpout').innerHTML='';
 try{await qrLib()}catch(e){bt.disabled=false;return alert('QR बनाने के लिए एक बार इंटरनेट चाहिए')}
 const jp=[];
 try{for(let i=0;i<ks.length;i++){if(!$('idst'))return;$('idst').textContent='⏳ कार्ड बन रहे हैं… '+(i+1)+' / '+ks.length;await new Promise(r=>setTimeout(r,15));
  const c=await drawCard(ks[i],n,true),d=c.toDataURL('image/jpeg',.92),b=atob(d.slice(d.indexOf(',')+1)),a=new Uint8Array(b.length);for(let j=0;j<b.length;j++)a[j]=b.charCodeAt(j);jp.push(a)}}
 catch(e){bt.disabled=false;if($('idst'))$('idst').textContent='⚠️ गड़बड़ हुई: '+((e&&e.message)||'QR/इंटरनेट जाँचें');return}
 if(!$('idst'))return;
 const u=URL.createObjectURL(cardsPdf(jp));
 $('idst').textContent='✅ '+jp.length+' कार्ड, '+Math.ceil(jp.length/8)+' पेज तैयार';
 $('idpout').innerHTML=`<a class="btn" download="AlNoor_ID_Cards.pdf" href="${u}">⬇️ PDF सेव करें</a><a class="btn alt" target="_blank" rel="noopener" href="${u}">👁️ PDF खोलकर देखें</a>`;bt.disabled=false}
/* A4 पर 2×4 = 8 कार्ड, हर कार्ड 85.6×54 मिमी (ATM साइज़); बिना किसी लाइब्रेरी के सीधे PDF बनती है */
function cardsPdf(jp){
 const M=72/25.4,W=595.28,H=841.89,cw=85.6*M,ch=54*M,gx=6*M,gy=6*M,x0=(W-2*cw-gx)/2,y0=(H-4*ch-3*gy)/2,enc=new TextEncoder(),parts=[],off=[];let len=0;
 const put=d=>{const b=typeof d==='string'?enc.encode(d):d;parts.push(b);len+=b.length},f=v=>v.toFixed(2),ni=jp.length,np=Math.ceil(ni/8),tot=2+ni+2*np;
 put(new Uint8Array([37,80,68,70,45,49,46,52,10,37,226,227,207,211,10]));
 const ob=(id,t)=>{off[id]=len;put(id+' 0 obj\n'+t+'\nendobj\n')};
 ob(1,'<</Type/Catalog/Pages 2 0 R>>');
 ob(2,'<</Type/Pages/Count '+np+'/Kids['+Array.from({length:np},(_,p)=>(4+ni+2*p)+' 0 R').join(' ')+']>>');
 jp.forEach((b,i)=>{off[3+i]=len;put((3+i)+' 0 obj\n<</Type/XObject/Subtype/Image/Width 1010/Height 640/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+b.length+'>>\nstream\n');put(b);put('\nendstream\nendobj\n')});
 for(let p=0;p<np;p++){let c='',xo='';
  jp.slice(p*8,p*8+8).forEach((_,j)=>{const g=p*8+j,x=x0+(j%2)*(cw+gx),y=H-y0-ch-Math.floor(j/2)*(ch+gy);
   c+='q '+f(cw)+' 0 0 '+f(ch)+' '+f(x)+' '+f(y)+' cm /Im'+g+' Do Q q 0.6 G 0.4 w '+f(x)+' '+f(y)+' '+f(cw)+' '+f(ch)+' re S Q\n';xo+='/Im'+g+' '+(3+g)+' 0 R '});
  ob(3+ni+2*p,'<</Length '+c.length+'>>\nstream\n'+c+'endstream');
  ob(4+ni+2*p,'<</Type/Page/Parent 2 0 R/MediaBox[0 0 '+W+' '+H+']/Contents '+(3+ni+2*p)+' 0 R/Resources<</XObject<<'+xo+'>>>>>>')}
 const xr=len;let t='xref\n0 '+(tot+1)+'\n0000000000 65535 f \n';
 for(let i=1;i<=tot;i++)t+=String(off[i]).padStart(10,'0')+' 00000 n \n';
 put(t+'trailer\n<</Size '+(tot+1)+'/Root 1 0 R>>\nstartxref\n'+xr+'\n%%EOF');
 return new Blob(parts,{type:'application/pdf'})}
function addPhoto(){const id=+$('ids').value;pickImg(320,async u=>{const p=KPH();p[id]=u;S.set('alnoor_ph',p);try{await fsPut(await fsHead(),'photos/'+id,mob(DataSrc.get().students.find(x=>x.id===id)),u);alert('✅ फ़ोटो सेव')}catch(e){alert('फ़ोन में सेव, Cloud में नहीं: '+e.message)}})}
const qrLib=()=>window.QRCode?Promise.resolve():new Promise((ok,no)=>{const e=document.createElement('script');e.src='https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';e.onload=ok;e.onerror=no;document.head.appendChild(e)});
async function drawCard(k,n,quiet){const db=DataSrc.get(),c=document.createElement('canvas');c.width=1010;c.height=640;const x=c.getContext('2d');
 const [main,acc]=[['#14513a','#c9a227'],['#1d5c47','#8fd0b5'],['#0f4d3a','#3f8f6e'],['#24603a','#d8c37a'],['#12503f','#a8d8c4']][n-1];
 const box=(col,...p)=>{x.fillStyle=col;x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.fill()},ur=S.get('alnoor_idlang','')==='ur',UR={'Al Noor Islamic Academy':'النور اسلامک اکیڈمی','Near Bashir Uddin Masjid Pahalwan Chowk,':'نزد بشیر الدین مسجد، پہلوان چوک،','Batla House Okhla New Delhi 110025':'بٹلہ ہاؤس، اوکھلا، نئی دہلی 110025','STUDENT ID CARD':'طالب علم شناختی کارڈ','Authorised Sign.':'مجاز دستخط','Name:':'نام:','Parent:':'سرپرست:','Batch:':'بیچ:','Mobile:':'موبائل:','Joining:':'داخلہ:'},tx=(v,a,b,z,col='#111',w=700)=>{if(ur){v=UR[v]||v;if(/:$/.test(v)&&a===300){x.textAlign='right';a=760}else if(a===440){x.textAlign='right';a=620;w=320}else x.textAlign='left';x.direction='rtl'}x.fillStyle=col;x.font=`700 ${z}px sans-serif`;x.fillText(v,a,b,w)};
 box('#fff',[0,0],[1010,0],[1010,640],[0,640]);box(main,[0,0],[1010,0],[1010,170],[0,170]);box(main,[0,585],[1010,585],[1010,640],[0,640]);
 if(n===1){box(acc,[0,170],[130,170],[0,330]);box(acc,[1010,585],[820,585],[1010,420])}
 if(n===2){box(acc,[0,170],[260,170],[0,420]);box(main,[1010,430],[1010,585],[860,585])}
 if(n===3){x.strokeStyle=acc;x.lineWidth=14;x.strokeRect(7,7,996,626)}
 if(n===4){box(acc,[0,170],[1010,170],[1010,185],[0,215])}
 if(n===5){box(acc,[860,0],[1010,0],[1010,170]);box(acc,[0,470],[120,585],[0,585])}
 x.save();x.beginPath();x.arc(85,85,60,0,7);x.fillStyle='#fff';x.fill();x.clip();x.drawImage(await img(LOGO),25,25,120,120);x.restore();tx('Al Noor Islamic Academy',170,70,46,'#fff',800);tx('Near Bashir Uddin Masjid Pahalwan Chowk,',170,112,25,'#fff');tx('Batla House Okhla New Delhi 110025',170,145,25,'#fff');tx('STUDENT ID CARD',380,230,32,main);
 const p=KPH()[k.id];if(p){const i=await img(p),m=Math.min(i.width/220,i.height/270);x.drawImage(i,(i.width-220*m)/2,(i.height-270*m)/2,220*m,270*m,45,230,220,270)}else{x.strokeStyle=main;x.lineWidth=3;x.strokeRect(45,230,220,270)}
 tx('ID No.: '+k.id,80,545,32,main);
 [['Name',k.name],['Parent',k.guard],['Batch',(db.batches.find(b=>b.id==k.bid)||{}).name],['Mobile',mob(k)],['Joining',k.start?fdd(k.start):'']].forEach(([a,v],i)=>{tx(a+':',300,290+i*55,28);tx(v||'-',440,290+i*55,28,'#111',360)});
 try{await qrLib();const d=document.createElement('div');new QRCode(d,{text:'ALN:'+k.id,width:170,height:170});x.drawImage(d.querySelector('canvas'),805,240)}catch(e){if(quiet)throw e;alert('QR के लिए इंटरनेट चाहिए')}
 const sg=S.get('alnoor_sign','');if(sg){x.globalCompositeOperation='multiply';x.drawImage(await img(sg),800,435,180,100);x.globalCompositeOperation='source-over'}tx('Authorised Sign.',800,565,24);
 return c}
async function makeCard(n){const k=DataSrc.get().students.find(x=>x.id===+$('ids').value);if(!k)return alert('बच्चा चुनें');const c=await drawCard(k,n),u=c.toDataURL('image/png');$('idout').innerHTML=`<img src="${u}" style="width:100%"><a class="btn" download="id_${k.id}.png" href="${u}">⬇️ Card सेव करें</a>`}
let CAM=null;
async function scan(){if(!('BarcodeDetector' in window))return alert('इस ब्राउज़र में स्कैन नहीं चलता। https लिंक को Chrome में खोलें।');
 sheet('<video id="vd" autoplay playsinline muted style="width:100%"></video><h3 id="sm">कार्ड का QR दिखाएँ</h3><button class="btn" onclick="restAbsent()">बाक़ी सब Absent</button>');
 try{CAM=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}})}catch(e){return alert('कैमरे की इजाज़त दें')}
 $('vd').srcObject=CAM;const D=new BarcodeDetector({formats:['qr_code']});
 (async function loop(){if(!CAM)return;try{for(const r of await D.detect($('vd')))mark(r.rawValue)}catch(e){}setTimeout(loop,500)})()}
const SEEN=new Set();
/* दो बैच वाले बच्चे: जिस बैच का समय अभी के सबसे क़रीब हो, उसी में हाज़िरी */
function scanBatch(db,k){const c=[k.bid];if(k.b2&&k.b2!==k.bid&&db.batches.some(b=>b.id===k.b2&&b.active!==false))c.push(k.b2);if(c.length<2)return k.bid;const n=new Date(),m=n.getHours()*60+n.getMinutes(),d=id=>{const b=db.batches.find(x=>x.id===id),t=b&&/^(\d{1,2}):(\d{2})/.exec(b.time||'');return t?Math.abs(m-(+t[1]*60+ +t[2])):1e9};return c.reduce((a,b)=>d(b)<d(a)?b:a)}
function mark(v){const m=/^ALN:(\d+)$/.exec(v);if(!m)return;const db=DataSrc.get(),k=db.students.find(x=>x.id===+m[1]&&x.active);if(!k)return;const bid=scanBatch(db,k),key=today()+'|'+bid;(db.att[key]=db.att[key]||{})[k.id]='Present';S.set(DK,db);SEEN.add(bid);if($('sm'))$('sm').textContent='✅ '+k.name;fresh('f-mgmt')}
function restAbsent(){if(!SEEN.size)return alert('पहले कम से कम एक कार्ड स्कैन करें');if(!confirm('स्कैन वाले बैच के बाक़ी बच्चे Absent करें?'))return;const db=DataSrc.get();for(const b of SEEN){const a=db.att[today()+'|'+b];for(const k of db.students)if(k.active&&(k.bid===b||k.b2===b)&&(!k.start||k.start<=today())&&!a[k.id]&&scanBatch(db,k)===b)a[k.id]='Absent'}S.set(DK,db);fresh('f-mgmt');alert('✅')}
async function pPhoto(tr){tr=tr||0;if(!sess||sess.role!=='parent')return;const n=document.querySelector('#p-par .kname');if(!n||!PV.sid)return;let u=KPH()[PV.sid];const rt=S.get('alnoor_prt','');
 if(!u&&rt)try{const t=await(await fetch('https://securetoken.googleapis.com/v1/token?key='+FB.apiKey,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(rt)})).json(),H={headers:{Authorization:'Bearer '+t.id_token}};let r=await fetch(FS+'photos/'+PV.sid,H);if(!r.ok)r=await fetch(FS+'photos/'+PV.sid+'_2',H);if(r.ok){u=JSON.parse((await r.json()).fields.j.stringValue);const p=KPH();p[PV.sid]=u;S.set('alnoor_ph',p)}}catch(e){}
 if(u&&!n.querySelector('img'))n.insertAdjacentHTML('afterbegin',`<img src="${u}" decoding="async" style="width:90px;height:110px;object-fit:cover;border-radius:10px;display:block;margin:auto">`);
 if(!u&&tr<3)setTimeout(()=>{const n2=document.querySelector('#p-par .kname');if(n2&&!n2.querySelector('img'))pPhoto(tr+1)},4000*(tr+1))}
new MutationObserver(()=>{const kn=document.querySelector('#p-par .kname:not([data-p])');if(kn&&PV.sid){kn.dataset.p=1;pPhoto(0)}}).observe(document.body,{childList:true,subtree:true});
window.topHtml=()=>'<div style="text-align:center;margin:6px 0 10px">'+dates()+'</div>';
/* टीचर होम के तीन गोल बटन एक लाइन में: कमाई, तालीमी रिकॉर्ड, काम (चारों ज़ुबान) */
const RND={ur:['کمائی','کام'],hi:['कमाई','काम'],ro:['Kamai','Kaam'],en:['Earnings','Tasks']};
const taskBtn=()=>{if(!window.Tasks)return'';const n=Tasks.late(),w=RND[LG]||RND.hi,
 old=a=>`document.querySelector('[onclick^=&quot;${a}&quot;]').click()`,
 b=(on,ic,tx,bd)=>`<button class="rnd" onclick="${on}"><i>${ic}${bd?`<em>${bd}</em>`:''}</i><span>${tx}</span></button>`;
 return `<style>button[onclick^="money("]{display:none!important}
.rnds{display:flex;justify-content:space-around;gap:6px;margin:10px 6px}
.rnds button.rnd{flex:1;min-width:0;background:none!important;border:0!important;box-shadow:none!important;padding:0;color:#14532d;font:inherit}
.rnd i{position:relative;display:flex;align-items:center;justify-content:center;width:64px;height:64px;margin:0 auto 6px;border-radius:50%;font-style:normal;font-size:28px;background:linear-gradient(180deg,#fff,#f6efd8);border:1.5px solid #c9a24a;border-bottom:4px solid #b88a2e;box-shadow:0 6px 12px rgba(20,83,45,.16)}
.rnd em{position:absolute;top:-2px;right:-4px;min-width:22px;border-radius:11px;background:#c62828;color:#fff;font:700 13px/22px sans-serif}
.rnd span{display:block;font-size:13px;font-weight:700}.rnd:active i{transform:translateY(2px)}</style>
<div class="rnds">${b(old('money('),'💰',w[0])}${b("parent.go('tasks')",'📝',w[1],n)}</div>`};
window.absHtml=()=>taskBtn()+oldAbs();
const oldAbs=()=>{const a=streaks(DataSrc.get());return a.length?'<div class="card"><b class="nm">🚫 '+t('absS')+'</b>'+a.slice(0,5).map(x=>'<div class="row" style="border-top:1px solid #eee;padding:8px 0"><div><b>'+E(x.s.name)+'</b><div class="sm rd">'+x.n+' '+t('days')+'</div></div>'+(x.s.ph?'<a class="mb f" target="_blank" href="'+waLink(x.s.ph,t('absMsg').replace('{n}',x.s.name).replace('{d}',x.n))+'">WhatsApp</a>':'')+'</div>').join('')+'</div>':''};
const svgI=d=>`<svg viewBox="0 0 24 24">${d}</svg>`,
ICN={home:'<path d="M4 11l8-7 8 7v9H4z"/>',edu:'<path d="M3 5h7a2 2 0 012 2v13a2 2 0 00-2-2H3zM21 5h-7a2 2 0 00-2 2v13a2 2 0 012-2h7z"/>',qr:'<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 9h8v6H8z"/>',more:'<path d="M4 7h16M4 12h16M4 17h16"/>',up:'<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',down:'<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',key:'<circle cx="8" cy="12" r="4"/><path d="M12 12h9v4"/>',card:'<path d="M3 5h18v14H3zM7 10h3M7 15h3M13 10h5M13 14h4"/>',users:'<circle cx="9" cy="8" r="3"/><path d="M3 20c0-8 12-8 12 0M16 6a3 3 0 010 6M18 15c2 1 3 3 3 5"/>',disk:'<path d="M4 4h13l3 3v13H4zM8 4v6h8M8 20v-6h8v6"/>'};
function renderMore(){
 const db=DataSrc.get(),has=db.students.length||db.fees.length,d=bkDays(db),bk=d>900?t('bkNever'):d<1?t('bkToday'):t('bkDays').replace('{n}',d);
 const L=(on,ic,tx,sub,cl)=>`<button class="ml ${cl||''}" onclick="${on}"><i>${svgI(ICN[ic])}</i><span>${tx}${sub?`<small style="display:block">${sub}</small>`:''}</span></button>`;
 $('p-more').innerHTML='<div class="pg">'+(fbOn()?L('cloudSave()','up','Cloud में सेव करें','','pr')+L('cloudLoad()','down','Cloud से डेटा लाएँ')+L('parentPin()','key','पैरेंट का PIN बनाएँ')+L('idMenu()','card','फ़ोटो और ID card'):'')+L("go('imp')",'down',t('tImp'))+L("go('acc')",'users',t('tAcc'))+L('backupNow()','disk',t('bkp'),bk,has&&d>=7?'bad':'')+L("go('macc')",'home',t('acad'))+'</div>'}
/* होम के 12 बॉक्स */
const HB=[['courses','ہمارے کورسز','हमारे कोर्सेज़','Hamare Courses','edu'],['@kz','پڑھنے کا خزانہ','पढ़ने का ख़ज़ाना','Padhne Ka Khazana','edu'],['free','مفت آن لائن تعلیم','मुफ़्त ऑनलाइन तालीम','Muft Online Taleem','edu'],['@hz','حفظ منصوبہ','हिफ़्ज़ प्लान','Hifz Plan','edu'],['nisab','تین سالہ نصاب','तीन साला निसाब','Teen Sala Nisab','disk'],['sabaq','سبق یاد کرنے کا طریقہ','सबक़ याद करने का तरीक़ा','Sabaq Ka Tareeqa','edu'],['books','کتابیں','किताबें','Kitabein','edu'],['videos','ویڈیوز','वीडियोज़','Videos','qr'],['time','اوقات و داخلہ','औक़ात व दाख़िला','Auqaat o Dakhila','home'],['modes','ٹیوشن و اصول','ट्यूशन व उसूल','Tuition o Usool','home'],['faq','سوال و جواب','सवाल व जवाब','Sawal o Jawab','users'],['fb','مشورہ و رائے','मशवरा व राय','Mashwara o Raay','more']];
/* अकादमी का पूरा तआरुफ़: बिना लॉग-इन वाले होम पर और सेटिंग के "हमारे बारे में" में */
function aboutHTML(){const i=Math.min(LI(),2),T=[
['النور اسلامک اکیڈمی','अल-नूर इस्लामिक अकादमी','Al-Noor Islamic Academy'],
['بچوں کے لیے قرآن، اردو اور بنیادی دینی تعلیم','बच्चों के लिए क़ुरआन, उर्दू और बुनियादी दीनी तालीम','Bachchon ke liye Quran, Urdu aur buniyadi deeni taleem'],
['🕌 مکتب • 🏠 گھر پر • 💻 آن لائن','🕌 मकतब • 🏠 घर पर • 💻 ऑनलाइन','🕌 Maktab • 🏠 Ghar Par • 💻 Online'],
['النور اسلامک اکیڈمی بٹلہ ہاؤس، اوکھلا میں بچوں کو تجوید کے ساتھ قرآن، سنت اور اخلاقی تربیت کے ساتھ اسلامی ماحول میں تعلیم دیتی ہے۔ تین سالہ نصاب، روزانہ سبق کی نگرانی اور وضو، نماز اور آداب کی عملی مشق ہمارا طریقہ ہے۔','अन-नूर इस्लामिक अकादमी बटला हाउस, ओखला में बच्चों को तजवीद के साथ क़ुरआन, सुन्नत और अख़लाक़ी तरबियत के साथ इस्लामी माहौल में तालीम देती है। तीन साला निसाब, रोज़ाना सबक़ की निगरानी और वुज़ू, नमाज़ और आदाब की अमली मश्क़ हमारा तरीक़ा है।','Al-Noor Islamic Academy Batla House, Okhla mein bachchon ko tajweed ke saath Quran, Sunnat aur akhlaqi tarbiyat ke saath Islami mahaul mein taleem deti hai. Teen sala nisab, rozana sabaq ki nigrani aur wuzu, namaz aur aadaab ki amli mashq hamara tareeqa hai.'],
['گلی نمبر 2، نزد بشیر الدین مسجد، پہلوان چوک، بٹلہ ہاؤس، اوکھلا، نئی دہلی 110025','गली नंबर 2, नज़दीक बशीरुद्दीन मस्जिद, पहलवान चौक, बटला हाउस, ओखला, नई दिल्ली 110025','Gali No. 2, nazdeek Basheeruddin Masjid, Pehalwan Chowk, Batla House, Okhla, New Delhi 110025']].map(x=>x[i]);
 return `<h3>${T[0]}</h3><p>${T[1]}</p><p>${T[2]}</p><p>${T[3]}</p><p>${T[4]}</p><p dir="ltr" style="overflow-wrap:anywhere">alnoorislamicacademy0@gmail.com</p><a class="btn" style="display:block;text-align:center;text-decoration:none" href="tel:9608480708">📞 9608480708</a><a class="btn wa" style="display:block;text-align:center;text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/919608480708">WhatsApp</a>`}
const aboutName=()=>['ہمارے بارے میں','हमारे बारे में','Hamare bare mein'][Math.min(LI(),2)];
function showAbout(){$('setc').innerHTML=`<div style="text-align:center;line-height:2">${aboutHTML()}</div><button class="btn alt" onclick="renderSet()">←</button><button class="btn alt" onclick="closeSet()">${t('close')}</button>`}
function renderPub(){const i=Math.min(LI(),2)+1;
 const H=`<div class="pub"><div class="g12">${HB.map(x=>`<button onclick="${x[0]==='@kz'?'openKhazana()':x[0]==='@hz'?'openHifz()':x[0]?`openEdu('v-${x[0]}')`:`$('abt').scrollIntoView({behavior:'smooth'})`}">${svgI(ICN[x[4]])}<span>${x[i]}</span></button>`).join('')}</div><a class="btn wa" style="margin:0;padding:8px;text-align:center;text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/919608480708">WhatsApp 9608480708</a></div><div class="cd" id="abt" style="margin:12px;text-align:center;line-height:2">${aboutHTML()}</div><div style="display:flex;justify-content:center;gap:12px;margin:8px 0 14px"><a href="https://youtube.com/@armankhagariawi?si=unZEYZXI8grG7o_p" target="_blank" rel="noopener noreferrer" aria-label="YouTube" style="width:28px;height:28px;border-radius:50%;background:#14532d;border:1px solid #c9a24a;display:flex;align-items:center;justify-content:center"><svg width="15" height="15" viewBox="0 0 24 24" fill="#fff"><path d="M8 5v14l11-7z"/></svg></a><a href="https://www.facebook.com/armankhagariawi?mibextid=ZbWKwL" target="_blank" rel="noopener noreferrer" aria-label="Facebook" style="width:28px;height:28px;border-radius:50%;background:#14532d;border:1px solid #c9a24a;display:flex;align-items:center;justify-content:center"><svg width="15" height="15" viewBox="0 0 24 24" fill="#fff"><path d="M14 8h3V4h-3c-3 0-4 2-4 4v2H7v4h3v8h4v-8h3l1-4h-4V8z"/></svg></a></div>`;const el=$('p-pub');if(el._h!==H){el._h=H;el.innerHTML=H}}
/* ---------- इम्पोर्ट + जाँच ---------- */
let PARSED={},PEND=null,FILES=[];
function detect(rows){const h=Object.keys(rows[0]||{}).join(',');return h.includes('fees_id')?'fees_register':h.includes('attendance_id')&&h.includes('batch_id')&&h.includes('status')&&!h.includes('staff_id')?'attendance_register':h.includes('student_guardian_name')?'student_profile':h.includes('batch_max_slots')?'batch_details':null}
function csvParse(x){const rows=[];let r=[],c='',q=false;for(let i=0;i<x.length;i++){const ch=x[i];if(q){if(ch==='"'){if(x[i+1]==='"'){c+='"';i++}else q=false}else c+=ch}else if(ch==='"')q=true;else if(ch===','){r.push(c);c=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&x[i+1]==='\n')i++;r.push(c);c='';rows.push(r);r=[]}else c+=ch}
 if(c||r.length){r.push(c);rows.push(r)}const h=(rows.shift()||[]).map(v=>v.trim());return rows.filter(a=>a.some(v=>v!=='')).map(a=>Object.fromEntries(h.map((k,i)=>[k,a[i]??''])))}
function loadXLSX(){return new Promise((ok,no)=>{if(window.XLSX)return ok();const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=ok;s.onerror=()=>no(new Error('Excel लाइब्रेरी लोड नहीं हुई (इंटरनेट जाँचें) — या CSV/JSON चुनें'));document.head.appendChild(s)})}
function fromDrive(x){const V=d=>JSON.parse(d.fields.j.stringValue),id=d=>d.name.split('/').pop(),by=a=>Object.fromEntries((a||[]).map(d=>[id(d),d])),P=by(x.private),St=by(x.students);
 if(!P.core)throw Error('Drive बैकअप अधूरा है');const{ids,other,...core}=V(P.core),db={...core,students:[],att:{},fees:[...other],rec:{},_drive:1};
 for(const i of ids){if(!St[i])throw Error('Drive बैकअप में बच्चा '+i+' नहीं मिला');const r=V(St[i]);db.students.push(r.s);db.fees.push(...r.f);if(r.r)db.rec[i]=r.r;for(const k in r.a)(db.att[k]=db.att[k]||{})[i]=r.a[k]}
 if((x.photos||[]).length){db._ph={};for(const d of x.photos)if(ids.includes(+id(d)))db._ph[id(d)]=V(d)}if(P.sign)db._sign=V(P.sign);return db}
async function pick(ev){
 const msg=$('imsg');msg.textContent='पढ़ रहा हूँ…';
 try{for(const f of ev.target.files){const n=f.name.toLowerCase();
  if(n.endsWith('.json')){let j=JSON.parse(await f.text());if(j.private)j=fromDrive(j);if(!Array.isArray(j.students)||!Array.isArray(j.fees)||!Array.isArray(j.batches))throw new Error(f.name+': यह AlNoor बैकअप JSON नहीं है');PARSED={_backup:j};FILES=[f.name];continue}
  if(n.endsWith('.csv')){const rows=csvParse(await f.text()),t=detect(rows);if(!t)throw new Error(f.name+': CSV के कॉलम पहचाने नहीं गए');delete PARSED._backup;PARSED[t]=rows;FILES.push(f.name+' → '+t);continue}
  await loadXLSX();const wb=XLSX.read(await f.arrayBuffer(),{type:'array',cellDates:true});delete PARSED._backup;
  wb.SheetNames.forEach(s=>{const rows=XLSX.utils.sheet_to_json(wb.Sheets[s],{defval:''}).filter(r=>Object.values(r).some(v=>v!==''));const t=['batch_details','student_profile','attendance_register','fees_register'].includes(s)?s:detect(rows);if(t&&rows.length)PARSED[t]=rows});FILES.push(f.name)}
  if(PARSED._backup){const o=PARSED._backup;PEND={db:{...blankDB(),...o,set:{...blankDB().set,...o.set},cnt:{...blankDB().cnt,...o.cnt}},rep:{attUsed:Object.values(o.att||{}).reduce((a,x)=>a+Object.keys(x).length,0),notSet:0,orphanAtt:0,orphanFee:0,dupFee:0,multiBatch:0,badRows:0}}}
  else PEND=convert(PARSED,DataSrc.get());
  msg.textContent='';renderImp()}catch(e){msg.textContent='⚠️ '+e.message}
 ev.target.value=''}
function clearImp(){PARSED={};PEND=null;FILES=[];renderImp()}
function renderImp(){
 let h=`<div class="pg"><div class="cd"><h3>📥 डेटा इम्पोर्ट (पहले जाँच, फिर लोड)</h3><p class="mu">Excel (.xlsx) / CSV (बच्चे, हाज़िरी, फ़ीस, बैच) या AlNoor बैकअप (.json) चुनें। जाँच-स्क्रीन देखे बिना कुछ नहीं बदलता।</p>
 <input type="file" multiple accept=".xlsx,.xls,.csv,.json" onchange="pick(event)"><div class="msg" id="imsg"></div></div>`;
 if(PEND){const{db,rep}=PEND,A=agg(db),M={};
  Object.values(A.att).forEach(o=>{const x=M[o.m]=M[o.m]||{a:0,f:0,p:0};x.a+=Object.keys(o.d).length});
  Object.values(A.fee).forEach(o=>{const x=M[o.m]=M[o.m]||{a:0,f:0,p:0};x.f+=o.n;x.p+=o.paid});
  const act=db.students.filter(s=>s.active).length,P=db.fees.reduce((a,f)=>a+f.paid,0),D=db.fees.reduce((a,f)=>a+f.dis,0),mons=Object.keys(M).sort(),docs=Object.keys(A.att).length+Object.keys(A.fee).length,raw=rep.attUsed+db.fees.length;
  h+=`<div class="cd"><h3>जाँच नतीजा</h3><p class="mu">${E(FILES.join(' · '))}</p><div class="kv"><div><b>${db.batches.length}</b>बैच</div><div><b>${db.students.length}</b>बच्चे</div><div><b>${act}/${db.students.length-act}</b>सक्रिय/निष्क्रिय</div></div>
  <div class="kv" style="margin-top:8px"><div><b>${rep.attUsed}</b>हाज़िरी एंट्री</div><div><b>${mons.length}</b>महीने</div><div><b>${db.fees.length}</b>फ़ीस एंट्री</div></div>
  <div class="kv" style="margin-top:8px"><div><b>${inr(P)}</b>कुल जमा</div><div><b>${inr(D)}</b>कुल छूट</div><div><b>${docs}</b>क्लाउड docs<br>(${raw} writes की जगह)</div></div></div>
  <div class="cd"><h3>सावधानियाँ</h3>${[rep.notSet&&`${rep.notSet} हाज़िरी "Not Set" है — ऐप में ऐसी स्थिति नहीं, इसलिए छोड़ी जाएँगी`,rep.dupFee&&`${rep.dupFee} बच्चा-महीना में एक से ज़्यादा फ़ीस एंट्री है (सब रखी जाएँगी, महीने का जोड़ बनेगा)`,rep.multiBatch&&`${rep.multiBatch} बच्चों की हाज़िरी एक से ज़्यादा बैच में है (बैच बदला)`,rep.orphanAtt&&`${rep.orphanAtt} हाज़िरी ऐसे बच्चे की जो सूची में नहीं`,rep.orphanFee&&`${rep.orphanFee} फ़ीस ऐसे बच्चे की जो सूची में नहीं`,rep.badRows&&`${rep.badRows} अधूरी पंक्तियाँ छोड़ी गईं`].filter(Boolean).map(x=>`<div class="warn">⚠️ ${x}</div>`).join('')||'<span class="ok">कोई समस्या नहीं मिली ✅</span>'}</div>
  <div class="cd"><h3>महीनेवार जोड़</h3><div class="tw" style="max-height:260px;overflow:auto"><table><tr><th>महीना</th><th>हाज़िरी</th><th>फ़ीस एंट्री</th><th>जमा</th></tr>${mons.map(m=>`<tr><td>${m}</td><td>${M[m].a}</td><td>${M[m].f}</td><td>${inr(M[m].p)}</td></tr>`).join('')}</table></div></div>
  <button class="btn" onclick="applyImp()">✅ यह डेटा ऐप में लोड करें</button><button class="btn alt" onclick="clearImp()">रद्द / साफ़ करें</button>`}
 $('p-imp').innerHTML=h+'</div>'}
let IC=false;
function applyImp(){if(!PEND)return;const old=S.get(DK,null),has=old&&((old.students||[]).length||(old.fees||[]).length);
 if(has&&!IC){IC=true;$('imsg').innerHTML='⚠️ मौजूदा डेटा की जगह यह डेटा आएगा ('+PEND.db.students.length+' बच्चे); पुराने का बैकअप अपने-आप उतरेगा। पक्का हो तो "लोड करें" फिर दबाएँ।';return}
 IC=false;if(has)dlJSON(old,'AlNoor_BeforeImport_'+today()+'.json');
 const{_ph,_sign,_drive,...nd}=PEND.db;PEND.db=nd;if(_sign)S.set('alnoor_sign',_sign);if(_ph)S.set('alnoor_ph',_ph);if(_drive)S.set('alnoor_sent',{'private/core':'x'});
 PEND.db.lastBackup=new Date().toISOString();S.set(DK,PEND.db);dlJSON(PEND.db,'AlNoor_AfterImport_'+today()+'.json');reloadMgmt();clearImp();$('imsg').innerHTML='<span class="ok">✅ इम्पोर्ट हो गया और नए डेटा का बैकअप भी उतर गया — मैनेजमेंट टैब में देखें।</span>'}

/* ---------- खाते (पैरेंट PIN) + क्लाउड-तैयार एक्सपोर्ट ---------- */
let AQ='';
function renderAcc(){
 const db=DataSrc.get(),by={};db.students.forEach(s=>[s.ph,s.ph2].forEach(p=>{const m=L10(p);if(m)(by[m]=by[m]||[]).push(s)}));
 const list=Object.keys(by).filter(m=>!AQ||m.includes(AQ)||by[m].some(s=>s.name.toLowerCase().includes(AQ.toLowerCase())));
 $('p-acc').innerHTML=`<div class="pg"><div class="cd"><h3>👥 पैरेंट्स के लॉग-इन</h3><p class="mu">बच्चे के मोबाइल नंबर से अपने-आप जुड़ता है। हर नंबर के लिए PIN बनाकर पैरेंट को दें।</p>${AMSG?`<div class="warn">${E(AMSG)}</div>`:''}<input placeholder="नाम या नंबर खोजें" value="${E(AQ)}" onchange="AQ=this.value;renderAcc()">
 <div class="tw" style="max-height:340px;overflow:auto"><table><tr><th>मोबाइल</th><th>बच्चे</th><th>PIN</th></tr>${list.slice(0,150).map(m=>`<tr><td>${m}</td><td style="white-space:normal">${E(by[m].map(s=>s.name).join(', '))}</td><td>${Auth.hasParent(m)?'<span class="ok">✔ बना है</span><br>':''}<input id="pin-${m}" inputmode="numeric" placeholder="नया PIN" style="width:90px;margin:2px 0;padding:4px 6px"> <button class="btn sm" onclick="setPin('${m}')">${Auth.hasParent(m)?'बदलें':'बनाएँ'}</button></td></tr>`).join('')}</table></div><p class="mu">${list.length} नंबर${list.length>150?' (पहले 150 दिख रहे, खोज से घटाएँ)':''}</p></div>
 ${msgCard()}<div class="cd"><h3>☁️ क्लाउड-तैयार डेटा</h3><p class="mu">"1 बच्चा + 1 महीना" ढाँचा: Firestore में हाज़िरी की हर एंट्री अलग लिखने की जगह एक महीने का एक दस्तावेज़ बनता है।</p><button class="btn alt" onclick="expCloud()">⬇️ महीनेवार JSON डाउनलोड</button></div>
 ${fbOn()?'':`<div class="cd"><h3>🔐 टीचर PIN</h3><input id="op" type="password" inputmode="numeric" placeholder="मौजूदा PIN"><input id="np" type="password" inputmode="numeric" placeholder="नया PIN (4+ अंक)"><button class="btn alt" onclick="chgT()">टीचर PIN बदलें</button></div>`}</div>`}
let AMSG='';
function msgCard(){const adj=+S.get('alnoor_hadj',0)||0;return `<div class="cd"><h3>🌙 हिजरी तारीख़ में फ़र्क</h3><select onchange="S.set('alnoor_hadj',+this.value);AMSG='✅ सेव';renderAcc();autoSync()">${[-2,-1,0,1,2].map(n=>`<option value="${n}" ${adj===n?'selected':''}>${n>0?'+':''}${n} दिन</option>`).join('')}</select><p class="mu">भारत में चाँद दिखने के हिसाब से तारीख़ सऊदी (उम्म-उल-क़ुरा) कैलेंडर से 1 दिन आगे-पीछे हो सकती है।</p></div>`}
function saveMsg(){S.set('alnoor_msg',$('pmsg').value.trim());AMSG='✅ संदेश सेव हो गया और सब पैरेंट्स को जा रहा है';try{window.pubMsg&&pubMsg()}catch(e){}renderAcc()}
async function setPin(m){const p=(($('pin-'+m)||{}).value||'').trim();
 if(fbOn())AMSG=await makeParent(m,p);
 else if(p.length<4)AMSG='⚠️ PIN कम से कम 4 अंक का लिखें';
 else{await Auth.setParentPin(m,p);AMSG='✅ PIN सेव: '+p}
 renderAcc()}
async function chgT(){const o=$('op').value.trim(),n=$('np').value.trim();if(!await Auth.teacherLogin(o)){AMSG='⚠️ मौजूदा PIN ग़लत है';return renderAcc()}if(n.length<4){AMSG='⚠️ नया PIN 4+ अंक का हो';return renderAcc()}const r=Auth.rec();r.t.h=await H(n);S.set(AK,r);AMSG='✅ टीचर PIN बदल गया';renderAcc()}
function expCloud(){const db=DataSrc.get(),A=agg(db),st={};db.students.forEach(s=>st[s.id]=s);dlJSON({students:st,batches:db.batches,att_month:A.att,fee_month:A.fee},'AlNoor_CloudDocs_'+today()+'.json')}


/* ===== Firebase: ये दो ख़ाने भरें। ख़ाली रहें तो पुराना PIN लॉग-इन चलेगा ===== */
const FB={apiKey:'AIzaSyDEd8zmwv7xTFR7aCThj9oYNu9KitieZIU',teacherEmail:'alnoorislamicacademy0@gmail.com'};
function fbOn(){return !!(FB.apiKey&&FB.teacherEmail)}
let TAPS=0,TAP0=0;
function teaOn(){return location.hash==='#teacher'||TAPS>=5}
/* नाम पर 3 सेकंड में 5 टैप = टीचर लॉग-इन */
$('t-title').addEventListener('click',()=>{if(Date.now()-TAP0>3000){TAP0=Date.now();if(TAPS<5)TAPS=0}if(++TAPS===5){renderLogin();showForm('teacher')}});
const W=(u,h,e)=>({ur:u,hi:h}[LG]||e);
function emailForm(){$('lform').innerHTML=`<div class="fm"><label>${W('ای میل','ईमेल','Email')}</label><input id="em" type="email" dir="ltr" autocomplete="username"><label>${W('پاس ورڈ','पासवर्ड','Password')}</label><input id="ep" type="password" dir="ltr" autocomplete="current-password"><div class="msg" id="lm"></div><button class="btn" onclick="doEmail()">${t('login')}</button><button class="btn alt" onclick="resetEmail()">${W('پاس ورڈ بھول گئے؟','पासवर्ड भूल गए?','Forgot password?')}</button></div>`;$('lform').scrollIntoView({behavior:'smooth'})}
const fbPost=(m,b)=>fetch('https://identitytoolkit.googleapis.com/v1/accounts:'+m+'?key='+FB.apiKey,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
const mine=e=>e.toLowerCase()===FB.teacherEmail.trim().toLowerCase();
async function doEmail(){const e=$('em').value.trim(),p=$('ep').value,bad=W('ای میل یا پاس ورڈ غلط ہے۔','ईमेल या पासवर्ड ग़लत है।','Wrong email or password.');
 if(!mine(e)||!p)return lm(bad);
 try{const r=await fbPost('signInWithPassword',{email:e,password:p,returnSecureToken:true});if(!r.ok)return lm(bad);S.set('alnoor_rt',(await r.json()).refreshToken);S.set('alnoor_tea',true);enter('teacher')}catch(x){lm(W('انٹرنیٹ چیک کریں۔','इंटरनेट जाँचें।','Check your internet.'))}}
async function resetEmail(){const e=$('em').value.trim();if(!mine(e))return lm(W('اپنی ای میل لکھیں۔','अपना ईमेल लिखें।','Enter your email.'));
 try{const r=await fbPost('sendOobCode',{requestType:'PASSWORD_RESET',email:e});lm(r.ok?W('ای میل بھیج دی گئی۔','ईमेल भेज दिया गया।','Reset email sent.'):W('ای میل نہیں بھیجی جا سکی۔','ईमेल नहीं भेजा जा सका।','Could not send.'))}catch(x){lm(W('انٹرنیٹ چیک کریں۔','इंटरनेट जाँचें।','Check your internet.'))}}
/* ज़ुबान: पहली बार पूछो, बाद में 🌐 से */
function pickLang(){const d=document.createElement('div');d.id='lgp';d.style.cssText='position:fixed;inset:0;z-index:999;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:20px';
 d.innerHTML=`<div style="background:#fff;border-radius:18px;padding:18px;width:100%;max-width:340px" dir="ltr"><h3 style="text-align:center;margin-bottom:10px">🌐</h3>${LGS.map(l=>`<button class="btn ${l===LG?'':'alt'}" style="line-height:2.2" onclick="document.getElementById('lgp').remove();setL('${l}')">${LGN[l]}</button>`).join('')}</div>`;
 d.onclick=e=>{if(e.target===d&&LCHOSEN)d.remove()};document.body.appendChild(d)}
/* खाने सिर्फ़ पहले पन्ने पर: तालीम के अंदर से "होम" दबे तो पहले पन्ने पर लौटें */
window.eduHome=()=>{if(!sess||curTab!=='edu'||$('f-edu').dataset.ready!=='1'||!['guest','parent'].includes(sess.role))return false;go(sess.role==='guest'?'pub':'aca');return true};
if(!LCHOSEN)pickLang();
/* ---------- नया डिज़ाइन: टैब, हेडर, लॉगिन ---------- */
TABS.guest=[['pub','home','ہوم'],['lg','users','حاضری و فیس · اسٹوڈنٹ لاگ اِن']];
TABS.teacher=[['home','home','ہوم'],['qr','qr','QR حاضری'],['edu','edu','تعلیم'],['more','more','مزید']];
HL.edu='edu';BACK.edu='home';
const oldNav=buildNav;
buildNav=()=>{if(!['guest','teacher'].includes(sess.role))return oldNav();$('nav').innerHTML=TABS[sess.role].map(x=>`<button id="n-${x[0]}" onclick="${x[0]==='qr'?'scan()':`go('${x[0]}')`}"><i>${svgI(ICN[x[1]])}</i>${x[2]}</button>`).join('')};
const oldGo=go;
go=(tab,f)=>{oldGo(tab,f);if(!sess)return;
 document.body.classList.toggle('prl',sess.role==='parent');
 if(sess.role==='parent'){}
};
const oldLogin=renderLogin;
renderLogin=()=>{oldLogin();$('t-sub').textContent='بٹلا ہاؤس، اوکھلا، نئی دہلی';let b=$('blurb');if(!b){b=document.createElement('div');b.id='blurb';b.className='blurb';$('lbtns').after(b)}b.textContent='لاگ اِن کر کے اپنے بچے کی حاضری، فیس کی ادائیگی، پڑھائی کی کارکردگی اور ماہانہ پیش رفت وغیرہ گھر بیٹھے دیکھیں۔';showForm('parent')};
/* ---------- फ़ीस लिंक से पूरा ऐप: होम = फ़ीस रिकॉर्ड, तालीम = मुफ़्त तालीम ----------
   लिंक: index.html#fee=<20 अक्षर का कोड>  (पुराना fee.html#कोड अपने आप यहीं भेज देता है) */
const FZ={id:(/^#fee=([a-z0-9]{20})$/.exec(location.hash)||[])[1]||'',X:null,R:[],st:'idle',code:0};
if(FZ.id){TABS.guest=[['fee0','home','ہوم'],['pub','edu','تعلیم']];HOME.guest='fee0';OKS.guest=['fee0','pub','edu']}
const FZT={
 salam:['السلام علیکم','अस्सलामु अलैकुम','Assalamu Alaikum','Assalamu Alaikum'],
 rec:['کا فیس ریکارڈ','का फ़ीस रिकॉर्ड','ka Fees Record',"'s fee record"],
 paid:['اب تک کل جمع','अब तक कुल जमा','Ab tak kul jama','Total paid so far'],
 due:['باقی فیس','बाक़ी फ़ीस','Baqi Fees','Fees due'],
 none:['✅ کوئی فیس باقی نہیں، جزاک اللہ','✅ कोई फ़ीस बाक़ी नहीं है, जज़ाकल्लाह','✅ Koi fees baqi nahi, jazakallah','✅ No fees due, jazakallah'],
 dm:['باقی مہینے','बाक़ी महीने','Baqi mahine','Pending months'],
 pay:['فیس ادا کریں','फ़ीस पे करें','Fees pay karein','Pay fees'],
 cpy:['📋 UPI ID کاپی کریں','📋 UPI ID कॉपी करें','📋 UPI ID copy karein','📋 Copy UPI ID'],
 cpd:['✅ کاپی ہو گیا','✅ कॉपी हो गया','✅ Copy ho gaya','✅ Copied'],
 shot:['ادا کرنے کے بعد اسکرین شاٹ استاد کو WhatsApp کریں۔','पे करने के बाद स्क्रीनशॉट उस्ताद को WhatsApp करें।','Pay karne ke baad screenshot Ustad ko WhatsApp karein.','After paying, WhatsApp the screenshot to the Ustad.'],
 hist:['📑 فیس کی پوری ہسٹری','📑 फ़ीस की पूरी हिस्ट्री','📑 Fees ki poori history','📑 Full fee history'],
 all:['سب چنیں','सब चुनें','Sab chunein','Select all'],
 none2:['سب ہٹائیں','सब हटाएँ','Sab hatayein','Clear all'],
 sel:['چنے ہوئے','चुनी हुई','chuni hui','selected'],
 jama:['جمع','जमा','jama','paid'],
 rcp:['رسید','रसीद','Raseed','Receipt'],
 b1:['📄 چنے ہوئے مہینے — ایک اسٹیٹمنٹ (کم صفحات)','📄 चुने हुए महीने — एक स्टेटमेंट (कम पेज)','📄 Chune hue mahine — ek statement (kam page)','📄 Selected months — one statement (fewer pages)'],
 b2:['🧾 چنی ہوئی رسیدیں (ہر رسید الگ صفحہ)','🧾 चुनी हुई रसीदें (हर रसीद अलग पेज)','🧾 Chuni hui raseedein (har raseed alag page)','🧾 Selected receipts (one per page)'],
 pick:['پہلے اوپر سے مہینے ٹک کریں۔','पहले ऊपर से महीने टिक करें।','Pehle upar se mahine tick karein.','First tick the months above.'],
 lg:['محترم والدین! بچے کی پڑھائی، حاضری، تعلیم، امتحان اور پوری رپورٹ دیکھنے کے لیے اپنا موبائل نمبر لکھیں۔ PIN اپنے استاد سے حاصل کر کے یہاں ڈالیں۔','मोहतरम वालिदैन! बच्चे की पढ़ाई, हाज़िरी, तालीम, इम्तिहान और पूरी रिपोर्ट देखने के लिए अपना मोबाइल नंबर लिखें। PIN अपने उस्ताद (टीचर) से हासिल कर लें और यहाँ डालें।','Mohtaram walidain! Bachche ki padhai, haziri, taleem, imtihan aur poori report dekhne ke liye apna mobile number likhein. PIN apne Ustad se lekar yahan daalein.','Dear parents! To see your child’s studies, attendance, taleem, exams and full report, enter your mobile number. Get the PIN from the Ustad and enter it here.'],
 mob:['موبائل نمبر (10 ہندسے)','मोबाइल नंबर (10 अंक)','Mobile number (10 digit)','Mobile number (10 digits)'],
 pin:['6 ہندسوں کا PIN','6 अंक का PIN','6 digit ka PIN','6-digit PIN'],
 bad:['10 ہندسوں کا نمبر اور 6 ہندسوں کا PIN لکھیں۔','10 अंक का नंबर और 6 अंक का PIN लिखें।','10 digit ka number aur 6 digit ka PIN likhein.','Enter a 10-digit number and a 6-digit PIN.'],
 go:['پوری رپورٹ دیکھیں','पूरी रिपोर्ट देखें','Poori report dekhein','View full report'],
 ld:['ریکارڈ کھل رہا ہے…','रिकॉर्ड खुल रहा है…','Record khul raha hai…','Opening record…'],
 off:['یہ لنک ابھی بند ہے۔ اپنے استاد سے رابطہ کریں۔','यह लिंक अभी बंद है। अपने उस्ताद से राबता करें।','Yeh link abhi band hai. Apne Ustad se rabta karein.','This link is turned off right now. Please contact the Ustad.'],
 err:['ریکارڈ نہیں کھلا۔ انٹرنیٹ دیکھ کر دوبارہ لنک دبائیں۔','रिकॉर्ड नहीं खुला। इंटरनेट देखकर दोबारा लिंक दबाएँ, या उस्ताद से नया मैसेज मँगवाएँ।','Record nahi khula. Internet dekhkar link dobara dabayein.','Could not open the record. Check your internet and open the link again.'],
 pdf:['⬇️ PDF ڈاؤن لوڈ','⬇️ PDF डाउनलोड','⬇️ PDF Download','⬇️ Download PDF'],
 cls:['✖ بند کریں','✖ बंद करें','✖ Band karein','✖ Close'],
 hint:['PDF ڈاؤن لوڈ بٹن دبائیں۔ نیچے "PDF سیو کریں" نظر آئے تو اسے دبائیں۔','"PDF डाउनलोड" बटन दबाएँ। नीचे "PDF सेव करें" दिखे तो उसे दबाएँ।','"PDF Download" dabayein. Neeche "PDF save karein" dikhe to use dabayein.','Tap "Download PDF". If a "Save PDF" link appears below, tap it.']
};
const fz=k=>(FZT[k]||[])[LI()]||(FZT[k]||[])[2]||'';
const fzd=d=>d&&d.length==6?d.slice(4)+'-'+d.slice(2,4)+'-20'+d.slice(0,2):'';
function fzSec(){let s=$('p-fee0');if(!s){s=document.createElement('section');s.id='p-fee0';$('main').appendChild(s)}return s}
(function(){const st=document.createElement('style');st.textContent=`
#p-fee0 .fz{background:#fff;color:#1d2b24;border-radius:14px;padding:14px;margin:10px 12px;box-shadow:0 1px 4px #0002;text-align:center}
#p-fee0 .fz h3{margin:6px 0;color:#14532d}#p-fee0 .fz .big{font-size:26px;font-weight:800;color:#b3261e}#p-fee0 .fz .ok{color:#14532d}
#p-fee0 .fzb{display:block;width:100%;border:0;border-radius:10px;padding:13px;margin:7px 0;font-size:16px;font-weight:700;background:linear-gradient(180deg,#1d7a43,#14532d);color:#fff;border-bottom:4px solid #0b3a1e;text-align:center;text-decoration:none;font-family:inherit}
#p-fee0 .fzb.l{background:#e4efe8;color:#14532d;border-bottom:4px solid #c9a24a}#p-fee0 .fzb.s{width:auto;display:inline-block;padding:8px 12px;margin:0;font-size:14px}
#p-fee0 .fz input[type=text],#p-fee0 .fz input[type=password]{width:100%;padding:13px;border:1.5px solid #999;border-radius:10px;font-size:16px;margin:6px 0;font-family:inherit}
#p-fee0 .fzr{display:flex;align-items:center;gap:10px;padding:10px 4px;border-bottom:1px solid #e3e8e5;text-align:start}#p-fee0 .fzr:last-child{border:0}
#p-fee0 .fzr input{width:22px;height:22px;margin:0;flex:none}#p-fee0 .fzr .t{flex:1;font-size:14px;line-height:1.5}
#fzov{display:none;position:fixed;inset:0;background:#fff;color:#000;overflow:auto;z-index:1000;padding:10px}
#fzov .bar{display:flex;gap:8px;max-width:640px;margin:0 auto 10px}#fzov .bar button{flex:1;border:0;border-radius:10px;padding:12px;font-size:15px;font-weight:700;background:#14532d;color:#fff;font-family:inherit}#fzov .bar button.l{background:#e4efe8;color:#14532d}
#fzpr{max-width:640px;margin:auto;font-size:13px;direction:ltr;text-align:left}
#fzov .P{border:2px solid #14532d;padding:14px;position:relative}#fzov .ph{text-align:center;border-bottom:3px double #c9a227;padding-bottom:8px}#fzov .ph img{width:70px;height:70px;border-radius:50%;object-fit:contain}
#fzov .ph b{display:block;font-size:19px;color:#14532d}#fzov h4{margin:10px 0;text-align:center;background:#14532d;color:#fff;padding:6px;letter-spacing:1px}
#fzov table{width:100%;border-collapse:collapse}#fzov td,#fzov th{border:1px solid #777;padding:4px 3px;text-align:center;font-size:12px}#fzov th{background:#e4efe8}
#fzov .sg{margin-top:26px;text-align:right}#fzov .sg img{height:52px;max-width:170px;mix-blend-mode:multiply}#fzov .ft{text-align:center;font-size:11px;color:#555;margin-top:10px}
#fzov .wm{position:absolute;inset:0;margin:auto;width:230px;height:230px;opacity:.06;object-fit:contain;pointer-events:none}
#fzov .pg{break-after:page}#fzov .pg:last-child{break-after:auto}#fzpr .pg+.pg{margin-top:14px}
@media print{@page{size:A4;margin:10mm}body>*:not(#fzov){display:none!important}#fzov{display:block!important;position:static;padding:0;overflow:visible}#fzov .bar,#fzov .hint{display:none}#fzpr{max-width:none}#fzpr .pg+.pg{margin-top:0}tr{break-inside:avoid}thead{display:table-header-group}}
@media(prefers-color-scheme:dark){#p-fee0 .fz{background:#1f2a24;color:#e8efe9}#p-fee0 .fz h3,#p-fee0 .fz .ok{color:#8fd3a8}#p-fee0 .fzb.l{background:#2b3a31;color:#cfeadb}#p-fee0 .fzr{border-color:#34443a}#p-fee0 .fz input[type=text],#p-fee0 .fz input[type=password]{background:#26332b;color:#fff;border-color:#55665b}}`;
document.head.appendChild(st);
const ov=document.createElement('div');ov.id='fzov';ov.innerHTML='<div class="bar"><button id="fzpp"></button><button class="l" id="fzcl"></button></div><div id="fzpr"></div><p class="hint" id="fzht" style="text-align:center;font-size:13px;max-width:640px;margin:8px auto"></p>';document.body.appendChild(ov);
$('fzpp').onclick=()=>fzDl();$('fzcl').onclick=()=>{ov.style.display='none'}})();
const fzHead=(X=FZ.X)=>{return `<div class="ph">${LOGO?'<img src="'+E(LOGO)+'">':''}<b>${E(X.a)}</b><small>${E(X.ad||'')}${X.ph?'<br>Contact: '+E(X.ph):''}</small></div>`};
const fzSign=(X=FZ.X)=>`<div class="sg">${X.sg?'<img src="'+E(X.sg)+'"><br>':'<br><br>'}<b>Authorised Signature</b></div>`;
const fzWm=()=>LOGO?'<img class="wm" src="'+E(LOGO)+'">':'';
const fzFt='<div class="ft">यह कंप्यूटर से बनी रसीद/स्टेटमेंट है।</div>';
function fzStmt(l,X=FZ.X){const t=l.reduce((s,r)=>s+Number(r.paid),0);
 return `<div class="pg"><div class="P">${fzWm()}${fzHead(X)}<h4>FEE STATEMENT / फ़ीस स्टेटमेंट</h4><p>नाम: <b>${E(X.n)}</b>${X.sid?' &nbsp; ID: <b>'+E(X.sid)+'</b>':''}<br>स्टेटमेंट जारी: ${fzd(X.t)}</p>
<table><thead><tr><th>रसीद</th><th>महीना (से – तक)</th><th>जमा ₹</th><th>छूट</th><th>तारीख़</th><th>बाक़ी ₹</th></tr></thead><tbody>${l.map(r=>`<tr><td>${E(r.no)}</td><td>${fzd(r.from)} – ${fzd(r.to)}</td><td>${E(r.paid)}</td><td>${E(r.dis||'-')}</td><td>${fzd(r.date)}</td><td>${E(r.bal)}</td></tr>`).join('')}</tbody>
<tfoot><tr><th colspan="2">कुल जमा</th><th>₹${t}</th><th colspan="3">मौजूदा बकाया: ₹${E(X.d)}</th></tr></tfoot></table>${fzSign(X)}${fzFt}</div></div>`}
const fzRec=(r,X=FZ.X)=>{return `<div class="pg"><div class="P">${fzWm()}${fzHead(X)}<h4>FEE RECEIPT / फ़ीस रसीद</h4>
<p><b>रसीद नं.: ${E(r.no)}</b> &nbsp;&nbsp; तारीख़: <b>${fzd(r.date)}</b></p>
<p>प्राप्त हुए <b>${E(X.n)}</b>${X.sid?' (ID: '+E(X.sid)+')':''} से <b>₹${E(r.paid)}</b>${r.mode?' ('+E(r.mode)+' द्वारा)':''}<br>महीना: ${fzd(r.from)} से ${fzd(r.to)}${Number(r.dis)?'<br>छूट: ₹'+E(r.dis):''}${r.rem?'<br>टिप्पणी: '+E(r.rem):''}</p>
<p><b>कुल जमा: ₹${E(r.paid)}/-</b>${Number(r.bal)?'<br><b>बाक़ी: ₹'+E(r.bal)+'</b>':''}</p>${fzSign(X)}${fzFt}</div></div>`};
function fzOpen(h,job){FZ.job=job||null;$('fzpr').innerHTML=h;$('fzpp').textContent=fz('pdf');$('fzcl').textContent=fz('cls');$('fzht').textContent=fz('hint');$('fzov').style.display='block';scrollTo(0,0)}
const fzSel=()=>FZ.sel.map(i=>FZ.R[i]).filter(Boolean).sort((a,b)=>a.from.localeCompare(b.from));
const fzNeed=()=>{const l=fzSel();if(!l.length)alert(fz('pick'));return l};
window.fzB1=()=>{const l=fzNeed();if(l.length)fzOpen(fzStmt(l),{kind:'stm',list:l,X:FZ.X})};
window.fzB2=()=>{const l=fzNeed();if(l.length)fzOpen(l.map(r=>fzRec(r)).join(''),{kind:'rec',list:l,X:FZ.X})};
window.fzFull=()=>{const l=FZ.R.slice().sort((a,b)=>a.from.localeCompare(b.from));if(!l.length)return alert(W('کوئی ریکارڈ نہیں','कोई रिकॉर्ड नहीं','Koi record nahi'));fzOpen(fzStmt(l),{kind:'stm',list:l,X:FZ.X})};
window.fzRc=i=>{const r=FZ.R[i];if(r)fzOpen(fzRec(r),{kind:'rec',list:[r],X:FZ.X})};
window.fzCp=()=>{const u=FZ.X.u||'armankhagariawi@ybl';navigator.clipboard.writeText(u).then(()=>{$('fzcp').textContent=fz('cpd')})};
window.fzLogin=()=>{const m=$('fzm').value.replace(/\D/g,'').slice(-10),p=$('fzp').value.trim();
 if(m.length<10||!/^\d{6,}$/.test(p)){$('fze').textContent=fz('bad');return}
 showLogin('parent');$('pm').value=m;$('pp').value=p;doParent()};
async function fzLoad(){
 FZ.st='load';
 try{const r=await fetch('https://firestore.googleapis.com/v1/projects/al-noor-islamic-academy-f9820/databases/(default)/documents/feeLinks/'+FZ.id,{cache:'no-store'});
  if(!r.ok)throw r.status;const X=JSON.parse((await r.json()).fields.j.stringValue);if(!Array.isArray(X.r))throw 0;
  FZ.X=X;FZ.R=X.r.map(r=>({from:r[0],to:r[1],paid:r[2],date:r[3],no:r[4],bal:r[5],dis:r[6],mode:r[7],rem:r[8]}));FZ.st='ok'}
 catch(e){FZ.st='fail';FZ.code=typeof e==='number'?e:0}
 if(sess&&sess.role==='guest'&&curTab==='fee0')fzRender()}
function fzLogBox(){return `<div class="fz" style="text-align:start"><p>${E(fz('lg'))}</p>
<input type="text" id="fzm" inputmode="numeric" placeholder="${E(fz('mob'))}"><input type="password" id="fzp" inputmode="numeric" placeholder="${E(fz('pin'))}">
<div id="fze" style="color:#b00"></div><button class="fzb" onclick="fzLogin()">${E(fz('go'))}</button></div>`}
Object.assign(FZT,{
 title0:['فیس ریکارڈ','फ़ीस रिकॉर्ड','Fees Record','Fees Record'],
 lockT:['یہ دیکھنے کے لیے لاگ اِن کریں','इसे देखने के लिए लॉग-इन करें','Isse dekhne ke liye login karein','Log in to see this'],
 lockS:['اپنا موبائل نمبر اور استاد سے ملا ہوا PIN ڈالیں۔ فیس کا حصہ بغیر لاگ اِن کے کھلا ہے۔','अपना मोबाइल नंबर और उस्ताद से मिला PIN डालें। फ़ीस का हिस्सा बिना लॉग-इन के खुला है।','Apna mobile number aur Ustad se mila PIN daalein. Fees wala hissa bina login ke khula hai.','Enter your mobile number and the PIN from the Ustad. The fee section is open without login.'],
 gof:['فیس دیکھیں','फ़ीस देखें','Fees dekhein','See fees'],
 lk_sum:['یہاں: آج کی حاضری، فیس کی صورتحال، استاد کے پیغامات اور بچے کی تازہ رپورٹ۔','यहाँ दिखेगा: आज की हाज़िरी, फ़ीस की हालत, उस्ताद के पैग़ाम और बच्चे की ताज़ा रिपोर्ट।','Yahan dikhega: aaj ki haziri, fees ki halat, Ustad ke paighaam aur bachche ki taza report.','Here you will see: today’s attendance, fee status, the Ustad’s messages and the child’s latest report.'],
 lk_att:['یہاں: ماہ بہ ماہ حاضری، حاضر/غائب/چھٹی کی گنتی اور پورا کیلنڈر۔','यहाँ दिखेगा: महीने-दर-महीने हाज़िरी, हाज़िर/ग़ैरहाज़िर/छुट्टी की गिनती और पूरा कैलेंडर।','Yahan dikhega: mahine-ba-mahine haziri, haazir/ghair-haazir/chhutti ki ginti aur poora calendar.','Here you will see: month-by-month attendance, present/absent/leave counts and the full calendar.'],
 lk_edu:['یہاں: پڑھائی کی پیش رفت، محفوظات کا ریکارڈ، امتحان اور استاد کی رائے۔','यहाँ दिखेगा: पढ़ाई की प्रगति, महफ़ूज़ात का रिकॉर्ड, इम्तिहान और उस्ताद की राय।','Yahan dikhega: padhai ki progress, mahfuzaat ka record, imtihan aur Ustad ki raaye.','Here you will see: study progress, the mahfuzaat record, exams and the Ustad’s remarks.']
});
FZ.sel=[];FZ.tab='fee';
const fzT=k=>{try{return t(k)}catch(e){return k}};
const fzI=v=>{try{return inr(v)}catch(e){return '₹'+v}};
window.fzTab=x=>{FZ.tab=x;fzRender();scrollTo(0,0)};
window.fzSelT=i=>{const a=FZ.sel,k=a.indexOf(i);k<0?a.push(i):a.splice(k,1);fzRender()};
window.fzSelAll=()=>{const n=FZ.R.map((_,i)=>i);FZ.sel=n.every(x=>FZ.sel.includes(x))?[]:n;fzRender()};
function fzShell(inner){
 const X=FZ.X,TB=[['sum',fzT('pSum')],['att',fzT('nAtt')],['fee',fzT('fee')],['edu',fzT('tEdu')]];
 return `<div class="pp"><div class="pp-hd one"><div class="kname">${E(X?X.n:fz('title0'))}</div></div><div class="pp-body"><div class="pp-tabs">${TB.map(x=>`<button class="${x[0]===FZ.tab?'on':''}" onclick="fzTab('${x[0]}')">${x[1]}${x[0]==='fee'?'':' 🔒'}</button>`).join('')}</div>${inner}</div></div>`}
const fzLock=k=>`<div class="pp-c ctr" style="text-align:center"><div style="font-size:42px">🔒</div><b>${E(fz('lockT'))}</b><div class="pp-l" style="margin:8px 0">${E(fz('lk_'+k))}</div><div class="pp-l">${E(fz('lockS'))}</div><button class="pp-b pri" onclick="fzTab('fee')">${E(fz('gof'))}</button></div>`+fzLogBox();
function fzFee(){
 if(FZ.st!=='ok')return `<div class="pp-c ctr" style="text-align:center">${FZ.st==='fail'?E(FZ.code===404?fz('off'):fz('err')+(FZ.code?' ('+FZ.code+')':'')):E(fz('ld'))}</div>`+fzLogBox();
 const X=FZ.X,R=FZ.R,sum=R.reduce((t,r)=>t+Number(r.paid||0),0),due=Number(X.d)||0,upi=X.u||(typeof UPI_ID!=='undefined'?UPI_ID:'armankhagariawi@ybl'),sel=FZ.sel,allOn=R.length>0&&R.every((_,i)=>sel.includes(i));
 let h=`<div class="pp-g pp-g2"><div class="pp-c ctr gr"><b class="pp-n">${fzI(sum)}</b><div class="pp-l">${E(fzT('fTot'))}</div></div><div class="pp-c ctr ${due>0?'rd':'gr'}"><b class="pp-n">${fzI(due)}</b><div class="pp-l">${E(fzT('fDue'))}</div></div></div>`;
 if(due<=0)h+=`<div class="pp-c ctr ok" style="text-align:center"><b>${E(fz('none'))}</b></div>`;
 if(due>0&&Array.isArray(X.p)&&X.p.length)h+=`<div class="pp-c" style="font-size:14px"><b>${E(fz('dm'))}</b>`+X.p.map(p=>'<br>• '+fzd(p[0])+' – '+fzd(p[1])+': <b>'+fzI(p[2])+'</b>').join('')+'</div>';
 if(due>0)h+=`<a class="pp-b pri" href="upi://pay?pa=${encodeURIComponent(upi)}&pn=${encodeURIComponent(X.a)}&am=${due}&cu=INR">${E(fz('pay'))}</a><details class="pp-c pp-upi"><summary>QR / UPI ID</summary><div class="ctr" style="text-align:center">${typeof UPI_QR!=='undefined'&&typeof UPI_ID!=='undefined'&&upi===UPI_ID?`<img src="${E(UPI_QR)}" alt="UPI QR" style="width:150px;height:150px">`:''}<p dir="ltr" style="user-select:all;font-weight:700;margin:0">${E(upi)}</p><button class="pp-b" id="fzcp" style="margin-top:6px" onclick="fzCp()">${E(fz('cpy'))}</button><p class="pp-l" style="margin:6px 0 0">${E(fz('shot'))}</p></div></details>`;
 if(R.length)h+=`<div class="pp-c" style="padding:6px 8px"><div class="pp-selrow" onclick="fzSelAll()"><span class="pp-ck ${allOn?'on':''}"></span> <span>${E(fz('all'))}</span><span style="color:#888">${sel.length} ${E(fz('sel'))}</span></div><div id="fzfl" style="max-height:150px;overflow:auto"><table class="pp-t"><tr><th></th><th>${E(fzT('per'))}</th><th>${E(fzT('fPaid'))}</th><th>${E(fzT('ds'))}</th><th>${E(fzT('rc'))}</th></tr>`+
  R.map((r,i)=>`<tr><td onclick="fzSelT(${i})"><span class="pp-ck ${sel.includes(i)?'on':''}"></span></td><td dir="ltr" style="font-size:11px">${fzd(r.from)} – ${fzd(r.to)}</td><td>${fzI(r.paid)}${Number(r.bal)>0?`<div class="pp-l bad">${E(fzT('fDue'))} ${fzI(r.bal)}</div>`:''}</td><td>${fzI(r.dis||0)}</td><td><button onclick="fzRc(${i})">${E(fzT('rc'))} ⬇</button></td></tr>`).join('')+
  `</table></div></div><button class="pp-b pri" onclick="fzB2()">${E(fz('b2'))}</button><button class="pp-b" onclick="fzB1()">${E(fz('b1'))}</button><button class="pp-b pri" onclick="fzFull()">${W('📚 مکمل اسٹیٹمنٹ (شروع سے آخر تک)','📚 पूरा स्टेटमेंट (A से Z सारा रिकॉर्ड)','📚 Poora statement (A se Z sara record)')}</button>`;
 else h+=`<div class="pp-c ctr" style="text-align:center">${E(fzT('noFee'))}</div>`;
 return h+fzLogBox()}
function fzRender(){
 const s=fzSec();if(FZ.st==='idle')fzLoad();
 const fl=$('fzfl'),st=fl?fl.scrollTop:0;
 s.innerHTML=fzShell(FZ.tab==='fee'?fzFee():fzLock(FZ.tab));
 const f2=$('fzfl');if(f2)f2.scrollTop=st;
 if(FZ.X)document.title=FZ.X.n+' - '+FZ.X.a}
if(FZ.id){const fzGo=go;go=(tab,f)=>{fzGo(tab,f);
 if(sess&&sess.role==='guest'&&tab==='fee0'){document.body.classList.add('prl');
  try{}catch(e){}
  fzRender();document.querySelectorAll('#main>section').forEach(s=>s.classList.toggle('on',s.id==='p-fee0'))}}}
if(FZ.id&&FZ.st==='idle')fzLoad();

/* ---------- पैरेंट लॉग-इन की निगरानी: कौन, कितनी बार, कितने फ़ोन; बंद करना; नया PIN ----------
   पैरेंट के फ़ोन से हर लॉग-इन/ऐप खुलने पर logins/<मोबाइल> में गिनती लिखी जाती है।
   बंद करना = parents/<uid> में blocked:true (Rules इसे पढ़कर डेटा रोक देते हैं)।
   नया PIN = नया Firebase खाता (m<नंबर>v<N>@alnoor.parent) + pv/<नंबर> में N + पुराने खाते blocked। */
const pMailV=(m,v)=>v?'m'+m+'v'+v+'@alnoor.parent':pMail(m);
const pDev=()=>{let d=S.get('alnoor_dev','');if(!d){d=Math.random().toString(36).slice(2,10);S.set('alnoor_dev',d)}return d};
function pDevName(){const u=navigator.userAgent||'';
 const o=/iPhone|iPad/.test(u)?'iPhone':/Android/.test(u)?((/Android[^;]*;\s*([^;)]+)/.exec(u)||[])[1]||'Android').trim():/Windows/.test(u)?'Windows':/Mac/.test(u)?'Mac':'Phone';
 const b=/SamsungBrowser/.test(u)?'Samsung':/Edg/.test(u)?'Edge':/Firefox/.test(u)?'Firefox':/CriOS|Chrome/.test(u)?'Chrome':/Safari/.test(u)?'Safari':'';
 const app=((typeof matchMedia==='function'&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone)?' (ऐप)':'';
 return (o+(b?' · '+b:'')+app).slice(0,40)}
const pBlockMsg=()=>W('آپ کا لاگ اِن بند کر دیا گیا ہے۔ استاد سے رابطہ کریں۔','आपका लॉग-इन बंद कर दिया गया है। उस्ताद से राबता करें।','Aapka login band kar diya gaya hai. Ustad se rabta karein.');
async function pBlocked(uid,tok){try{const r=await fetch(FS+'parents/'+uid,{headers:{Authorization:'Bearer '+tok},cache:'no-store'});if(!r.ok)return false;const f=(await r.json()).fields||{};return !!(f.blocked&&f.blocked.booleanValue)}catch(e){return false}}
function pKick(){['alnoor_prt','alnoor_ph',DK].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}delete mem[k]});SS.set(null);alert(pBlockMsg());location.reload()}
/* kind: 'lg' = PIN डालकर आया, 'op' = ऐप खोला (3 घंटे में एक बार गिना जाता है) */
async function plog(m,tok,kind){
 try{if(S.get('alnoor_rt',''))return;
  const now=Date.now();if(kind==='op'&&now-(+S.get('alnoor_lgl',0)||0)<3*36e5)return;
  const h={Authorization:'Bearer '+tok,'Content-Type':'application/json'},url=FS+'logins/'+m;
  let J={n:0,p:0,first:now,devs:{}};
  const g=await fetch(url,{headers:h,cache:'no-store'});
  if(g.ok){try{J=JSON.parse((await g.json()).fields.j.stringValue)}catch(e){}}else if(g.status!==404)return;
  J.devs=J.devs||{};const d=pDev(),x=J.devs[d]||{n:0,f:now};
  x.n++;x.l=now;x.u=pDevName();J.devs[d]=x;J.n=(J.n||0)+1;if(kind==='lg')J.p=(J.p||0)+1;J.last=now;
  const ks=Object.keys(J.devs);if(ks.length>30)ks.sort((a,b)=>J.devs[a].l-J.devs[b].l).slice(0,ks.length-30).forEach(k=>delete J.devs[k]);
  const w=await fetch(url,{method:'PATCH',headers:h,body:JSON.stringify({fields:{mobile:{stringValue:m},j:{stringValue:JSON.stringify(J)}}})});
  if(w.ok)S.set('alnoor_lgl',now)}catch(e){}}
addEventListener('load',()=>setTimeout(pRefresh,2500));

/* ----- टीचर: खाते वाले पन्ने पर जानकारी ----- */
const ACL={logs:{},par:{},at:0,busy:false,open:{},wa:null,err:''};
const aclAct=m=>((ACL.par[m]||[]).slice().sort((x,y)=>y.v-x.v))[0];
const aclFmt=t=>{const d=new Date(t),p=n=>String(n).padStart(2,'0');return p(d.getDate())+'-'+p(d.getMonth()+1)+' '+p(d.getHours())+':'+p(d.getMinutes())};
async function aclLoad(force){
 if(ACL.busy||!fbOn()||!S.get('alnoor_rt',''))return;
 if(!force&&Date.now()-ACL.at<60000)return;
 ACL.busy=true;
 try{const h=await fsHead();
  const lst=async p=>{const out=[];let tk='';do{const r=await fetch(FS+p+'?pageSize=300'+(tk?'&pageToken='+encodeURIComponent(tk):''),{headers:h,cache:'no-store'});if(!r.ok)throw Error(p+' '+r.status);const j=await r.json();out.push(...(j.documents||[]));tk=j.nextPageToken||''}while(tk);return out};
  const [L,P]=await Promise.all([lst('logins'),lst('parents')]),logs={},par={};
  L.forEach(d=>{try{logs[d.name.split('/').pop()]=JSON.parse(d.fields.j.stringValue)}catch(e){}});
  P.forEach(d=>{const f=d.fields||{},m=(f.mobile||{}).stringValue;if(!m)return;(par[m]=par[m]||[]).push({uid:d.name.split('/').pop(),v:+((f.v||{}).integerValue||0),bl:!!(f.blocked&&f.blocked.booleanValue)})});
  ACL.logs=logs;ACL.par=par;ACL.err=''}
 catch(e){ACL.err=e.message||String(e)}
 ACL.at=Date.now();ACL.busy=false;if(curTab==='acc')renderAcc()}
function aclInject(){if(ONLY&&ONLY.key!=='log')return;
 if(!fbOn()||!S.get('alnoor_rt',''))return;
 const card=document.querySelector('#p-acc .cd');if(!card)return;
 const ms=Object.keys(ACL.par),done=ms.filter(m=>ACL.logs[m]).length,bl=ms.filter(m=>aclAct(m)&&aclAct(m).bl).length,many=ms.filter(m=>ACL.logs[m]&&Object.keys(ACL.logs[m].devs||{}).length>=3).length;
 const sum=ACL.busy&&!ACL.at?'जानकारी आ रही है…':ACL.err?'⚠️ लॉग-इन की जानकारी नहीं आई ('+E(ACL.err)+')। क्या Firebase में नए Rules डाल दिए?':`📊 खाते ${ms.length} · लॉग-इन कर चुके ${done} · कभी नहीं किया ${ms.length-done} · 🚫 बंद ${bl} · ⚠️ 3+ फ़ोन ${many}`;
 const first=card.querySelector('p.mu');
 if(first)first.insertAdjacentHTML('afterend',`<div class="mu" style="font-size:13px;margin:6px 0">${sum} <button class="btn sm alt" onclick="ACL.at=0;aclLoad(true)">🔄</button></div>`);
 [...card.querySelectorAll('table tr')].slice(1).forEach(tr=>{
  const td=tr.cells[0],m=(td.textContent||'').trim();if(!/^\d{10}$/.test(m))return;
  const A=aclAct(m),L=ACL.logs[m],dv=L?Object.keys(L.devs||{}):[];let h='';
  if(!A)h='खाता अभी नहीं बना';
  else{
   h=(A.bl?'<b style="color:#b3261e">🚫 लॉग-इन बंद</b><br>':'')+(L?`👁 ${L.n||0} बार · 📱 ${dv.length} फ़ोन${dv.length>=3?' ⚠️':''}<br>आख़िरी: ${aclFmt(L.last)}`:'अभी तक एक बार भी लॉग-इन नहीं');
   h+=`<br><button class="btn sm alt" onclick="aclTog('${m}')">📱 फ़ोन</button> <button class="btn sm alt" onclick="aclBlock('${m}',${A.bl?0:1})">${A.bl?'✅ खोलें':'🚫 बंद करें'}</button>`;
   if(ACL.open[m]&&L)h+='<div style="margin-top:4px">'+dv.map(k=>L.devs[k]).sort((a,b)=>b.l-a.l).map(x=>`• ${E(x.u||'फ़ोन')} — ${x.n} बार, आख़िरी ${aclFmt(x.l)}`).join('<br>')+'</div>';
  }
  if(ACL.wa&&ACL.wa.m===m)h+='<br><button class="btn sm" onclick="aclWA()">📲 WhatsApp पर PIN भेजें</button>';
  td.insertAdjacentHTML('beforeend','<div class="mu" style="white-space:normal;font-size:12px;margin-top:4px;line-height:1.5">'+h+'</div>')})}
const aclOldRender=renderAcc;
renderAcc=()=>{aclOldRender();aclInject();aclLoad()};
window.aclTog=m=>{ACL.open[m]=!ACL.open[m];renderAcc()};
window.aclWA=()=>{const w=ACL.wa;if(!w)return;const tx='अस्सलामु अलैकुम 🌙\nअल-नूर इस्लामिक अकादमी ऐप में लॉग-इन के लिए:\nमोबाइल: '+w.m+'\nPIN: '+w.pin+'\nलिंक: '+location.href.split('#')[0];open('https://wa.me/91'+w.m+'?text='+encodeURIComponent(tx),'_blank')};
window.aclBlock=async(m,on)=>{
 if(on&&!confirm(m+' का लॉग-इन बंद करें?'))return;
 try{const h=await fsHead(),A=aclAct(m);if(!A)throw Error('खाता नहीं मिला');
  const ids=on?ACL.par[m].map(x=>x.uid):[A.uid];
  for(const u of ids){const r=await fetch(FS+'parents/'+u+'?updateMask.fieldPaths=blocked',{method:'PATCH',headers:h,body:JSON.stringify({fields:{blocked:{booleanValue:!!on}}})});if(!r.ok)throw Error('Cloud '+r.status)}
  AMSG=on?'🚫 '+m+' का लॉग-इन बंद। उनके फ़ोन पर अगली बार ऐप खुलते ही डेटा हट जाएगा।':'✅ '+m+' का लॉग-इन फिर चालू'}
 catch(e){AMSG='❌ '+e.message}
 ACL.wa=null;await aclLoad(true);renderAcc()};
/* मौजूदा खाते का नया PIN: नया खाता बनाकर पुराना बंद (पुराने PIN से कोई घुस नहीं सकता, पुराने फ़ोन से डेटा हट जाता है) */
async function resetParent(m,pin){
 if(!/^\d{6}$/.test(pin))return '⚠️ PIN ठीक 6 अंक का होना चाहिए';
 try{const h=await fsHead(),old=ACL.par[m]||[];let nv=Math.max(0,...old.map(x=>x.v))+1,j=null;
  for(let i=0;i<6;i++,nv++){const r=await fbPost('signUp',{email:pMailV(m,nv),password:pin,returnSecureToken:true});j=await r.json();if(r.ok)break;const c=(j.error&&j.error.message)||r.status;if(c!=='EMAIL_EXISTS')return '❌ नया PIN नहीं बना ('+c+')';j=null}
  if(!j)return '❌ नया खाता नहीं बन पाया, दोबारा कोशिश करें';
  const w=(p,f,mask)=>fetch(FS+p+(mask?'?'+mask:''),{method:'PATCH',headers:h,body:JSON.stringify({fields:f})}).then(r=>{if(!r.ok)throw Error('Cloud '+r.status)});
  await w('parents/'+j.localId,{mobile:{stringValue:m},j:{stringValue:'{}'},v:{integerValue:String(nv)}});
  await w('pv/'+m,{v:{integerValue:String(nv)}});
  for(const o of old){const g=await fetch(FS+'parents/'+o.uid,{headers:h,cache:'no-store'});if(!g.ok)throw Error('Cloud '+g.status);
    if((((await g.json()).fields||{}).j||{}).stringValue==='{"g":1}')continue; /* Google वाला लॉग-इन चालू रहे */
    await w('parents/'+o.uid,{blocked:{booleanValue:true}},'updateMask.fieldPaths=blocked')}
  await Auth.setParentPin(m,pin);
  return '✅ नंबर '+m+' का नया PIN: '+pin+' (पुराना PIN और पुराने फ़ोन बंद)'}
 catch(e){return '❌ '+e.message}}
const aclOldSetPin=setPin;
setPin=async function(m){
 if(!fbOn())return aclOldSetPin(m);
 let p=((($('pin-'+m))||{}).value||'').trim();if(!p)p=String(Math.floor(100000+Math.random()*900000));
 await aclLoad(true);
 AMSG=(ACL.par[m]&&ACL.par[m].length)?await resetParent(m,p):await makeParent(m,p);
 ACL.wa=AMSG.startsWith('✅')?{m,pin:p}:null;
 ACL.at=0;await aclLoad(true);renderAcc()};

/* ---------- शुरुआत ---------- */
(function(){document.querySelectorAll('.lg-img').forEach(i=>i.src=LOGO);applyL();pushLang();
  const s=SS.get();if(s&&(s.role==='parent'||s.role==='teacher'&&(fbOn()||Auth.hasTeacher())))enter(s.role,s.mobile);else enter('guest');
 if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{})})();

/* fee.html के नंबर + PIN बॉक्स से सीधा पैरेंट लॉग-इन */
;(function(){
function pinLogin(){
 const x=/^#pl=(\d{10})\.(\d{6,})$/.exec(location.hash);if(!x)return;
 try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
 setTimeout(()=>{showLogin('parent');$('pm').value=x[1];$('pp').value=x[2];doParent()},800);
}
addEventListener('hashchange',pinLogin);
if(document.readyState==='complete')pinLogin();else addEventListener('load',pinLogin);
})();

/* फ़ीस का छोटा लिंक: रिकॉर्ड feeLinks/<गुप्त कोड> में, लिंक में सिर्फ़ कोड */
const FLSENT=new Map();
function feeShort(sid,data){
 if(!S.get('alnoor_rt','')){toast('❌ Fee link के लिए टीचर ईमेल से लॉग-इन करें');return ''}
 const map=S.get('alnoor_flk',{});
 let id=map[sid];
 if(id===''||(id&&id[0]==='-'))return '';
 if(!id){id=flkNew();map[sid]=id;S.set('alnoor_flk',map);clearTimeout(FLT);FLT=setTimeout(pullFlk,1500)}
 const j=JSON.stringify(data);
 if(FLSENT.get(id)!==j){FLSENT.set(id,j);
  fsHead().then(h=>fsPut(h,'feeLinks/'+id,'',data)).catch(e=>{FLSENT.delete(id);toast('❌ Fee link cloud में नहीं गया: '+e.message)})}
 return new URL('fee.html',location.href).href.split('#')[0]+'#'+id;
}

/* ⚙️ सेटिंग: फ़ीस रिमाइंडर का मैसेज टीचर ख़ुद लिखे */
const REMDEF='*Fee ki yaad dihani*\n{नाम} ki Rs:{रकम} fee pending hai. Barah e karam fee Waqt par jama kar dein.\n(Fee Online UPI Is Number par Kar Sakte hain: {UPI})';
function remCustom(){return S.get('alnoor_remt','')}
/* ⚙️ सेटिंग: ग़ैरहाज़िरी का पैग़ाम (फ़ीस रिमाइंडर वाली cloud फ़ाइल में ही) */
const ABSM=["{naam} aaj ghair haazir hai. Aap ki tawajjoh se taleem behtar hogi.", "{naam} aaj ghair haazir hai. Wajah zarur batayen.", "{naam} aaj ghair haazir hai. Kal waqt par bhejen. JazakAllah.", "{naam} aaj ghair haazir hai. Sab khairiyat hai na? Khabar den.", "{naam} ka aaj ka sabaq reh gaya. Ghar par dohra den.", "{naam} aaj ghair haazir hai. Rozana haazri se sabaq pakka hota hai.", "{naam} aaj ghair haazir hai. Chhutti ho to pehle bata diya karen.", "Aaj {naam} ki kami mehsoos hui. Kal zarur bhejen.", "{naam} aaj ghair haazir hai. Deen ki taleem me nagha na hone den.", "{naam} aaj ghair haazir hai. Tabiyat kharab ho to Allah shifa de.", "{naam} aaj ghair haazir hai. Meherbani karke wajah batayen.", "{naam} aaj class me haazir nahi hai. Kal zarur bhejen."].map(m=>'Assalamu alaikum. '+m+' - Al Noor Islamic Academy');
function saveAbs(v){v=v.trim();
 if(!v.includes('{naam}'))return toast('⚠️ पैग़ाम में {naam} ज़रूर लिखें');
 if(/[^\x20-\x7e]/.test(v))return toast('⚠️ सिर्फ़ रोमन सादे अक्षर, एक ही लाइन में');
 if(v.length+14>160)return toast('⚠️ पैग़ाम लंबा है, थोड़ा छोटा करें');
 S.set('alnoor_absm',v===ABSM[0]?'':v);S.set('alnoor_remd',true);pushRem()}
/* मैसेज cloud में private/reminder में, ताकि हर फ़ोन पर एक जैसा रहे */
async function pushRem(){
 if(!S.get('alnoor_rt',''))return toast('⚠️ मैसेज सिर्फ़ इसी फ़ोन में है। टीचर ईमेल से लॉग-इन करें');
 const v=remCustom();
 try{await fsPut(await fsHead(),'private/reminder','',{t:v,a:S.get('alnoor_absm','')});if(remCustom()===v)S.set('alnoor_remd',false);toast('✅ मैसेज सब फ़ोन के लिए सेव हो गया')}
 catch(e){toast('⚠️ अभी cloud में नहीं गया, इंटरनेट आने पर दोबारा भेजेंगे')}
}
function saveRem(v){S.set('alnoor_remt',v.trim()===REMDEF?'':v.trim());S.set('alnoor_remd',true);pushRem()}
async function pullRem(){
 if(!S.get('alnoor_rt','')||!navigator.onLine)return;
 if(S.get('alnoor_remd',false))return pushRem();
 try{const r=await fetch(FS+'private/reminder',{headers:await fsHead(),cache:'no-store'});if(!r.ok)return;
  const j=JSON.parse((await r.json()).fields.j.stringValue);if(!S.get('alnoor_remd',false)){S.set('alnoor_remt',j.t||'');if('a' in j)S.set('alnoor_absm',j.a||'')}}catch(e){}
}
setTimeout(pullRem,3000);
addEventListener('visibilitychange',()=>{if(!document.hidden)pullRem()});
addEventListener('online',pullRem);
const oldRenderSet=renderSet;
renderSet=()=>{oldRenderSet();if(!sess||sess.role!=='teacher')return;
 const d=document.createElement('div');
 d.innerHTML=`<details><summary class="sr"><span>📝 फ़ीस रिमाइंडर का मैसेज</span><small>›</small></summary><textarea id="remt" rows="6" style="width:100%;box-sizing:border-box;padding:10px;font:inherit">${E(remCustom()||REMDEF)}</textarea><p class="mu">{नाम} = बच्चे का नाम, {रकम} = बाकी फ़ीस, {UPI} = UPI ID. ये शब्द ऐसे ही रहने दें। फ़ीस का लिंक आख़िर में अपने-आप जुड़ेगा।</p><button class="btn" onclick="saveRem($('remt').value)">मैसेज सेव करें</button><button class="btn alt" onclick="saveRem('');renderSet()">पहले वाला मैसेज वापस लाएँ</button></details>`;
 $('remslot').appendChild(d);
 const a=document.createElement('div');
 a.innerHTML=`<details><summary class="sr"><span>✉️ ग़ैरहाज़िरी का पैग़ाम</span><small>›</small></summary><select id="abss" onchange="if(this.value!=='')$('abst').value=ABSM[this.value]" style="width:100%;box-sizing:border-box;padding:10px;font:inherit"><option value="">नमूना चुनें</option>${ABSM.map((m,i)=>`<option value="${i}">${E(m.slice(18,-26))}</option>`).join('')}</select><textarea id="abst" rows="5" style="width:100%;box-sizing:border-box;padding:10px;font:inherit">${E(S.get('alnoor_absm','')||ABSM[0])}</textarea><p class="mu">{naam} = बच्चे का नाम। सिर्फ़ रोमन अक्षर।</p><button class="btn" onclick="saveAbs($('abst').value)">पैग़ाम सेव करें</button></details>`;
 $('remslot').appendChild(a);
};

/* हर बच्चे का लिंक-कोड सब फ़ोन में एक ही रहे: private/feecodes */
let FLT=null,FLQ=Promise.resolve();
function pullFlk(){return FLQ=FLQ.then(async()=>{
 if(!S.get('alnoor_rt','')||!navigator.onLine)return;
 const h=await fsHead(),r=await fetch(FS+'private/feecodes',{headers:h,cache:'no-store'});
 if(!r.ok&&r.status!==404)return;
 const cl=r.ok?JSON.parse((await r.json()).fields.j.stringValue):{};
 const all={...S.get('alnoor_flk',{}),...cl};S.set('alnoor_flk',all);
 const was=!!all._off;if(was){for(const k in all)if(k[0]!=='_'&&all[k]&&all[k][0]!=='-')all[k]='-'+all[k]}delete all._off;if(was)S.set('alnoor_flk',all);
 if(was||Object.keys(all).some(k=>!(k in cl)))await fsPut(h,'private/feecodes','',all);
}).catch(()=>{})}
setTimeout(pullFlk,3000);
addEventListener('visibilitychange',()=>{if(!document.hidden)pullFlk()});
addEventListener('online',pullFlk);

/* 🔗 फ़ीस लिंक पर टीचर का कंट्रोल: बच्चे का लिंक बदलो / बंद करो, या वही लिंक फिर चालू करो */
const flkNew=()=>[...crypto.getRandomValues(new Uint8Array(20))].map(x=>'abcdefghjkmnpqrstuvwxyz23456789'[x%31]).join('');
const fsDel=async(h,url)=>{const r=await fetch(url,{method:'DELETE',headers:h});if(!r.ok&&r.status!==404)throw Error('Cloud '+r.status)};
const flkPut=async(map,h)=>{await fsPut(h,'private/feecodes','',map);S.set('alnoor_flk',map)};
const flkUrl=id=>new URL('fee.html',location.href).href.split('#')[0]+'#'+id;
function flkNeed(){if(!S.get('alnoor_rt',''))throw Error('टीचर ईमेल से लॉग-इन करें');if(!navigator.onLine)throw Error('इंटरनेट चालू करें')}
async function feeRotate(sid,data){
 flkNeed();const h=await fsHead(),map={...S.get('alnoor_flk',{})};
 const old=map[sid],id=flkNew();
 await fsPut(h,'feeLinks/'+id,'',data);
 map[sid]=id;await flkPut(map,h);FLSENT.set(id,JSON.stringify(data));
 if(old){await fsDel(h,FS+'feeLinks/'+old);FLSENT.delete(old)}
 return flkUrl(id)}
const feeSaved=async(h,sid)=>{const r=await fetch(FS+'private/feeoff_'+sid,{headers:h,cache:'no-store'});if(r.status===404)return null;if(!r.ok)throw Error('Cloud '+r.status);return JSON.parse((await r.json()).fields.j.stringValue)};
async function feeOff(sid){ /* लिंक बंद, पर कोड और रिकॉर्ड याद रहें */
 flkNeed();const h=await fsHead(),map={...S.get('alnoor_flk',{})},old=map[sid]||'';
 if(!old||old[0]==='-'){map[sid]=old;return flkPut(map,h)}
 const r=await fetch(FS+'feeLinks/'+old,{headers:h,cache:'no-store'});if(!r.ok&&r.status!==404)throw Error('Cloud '+r.status);
 if(r.ok)await fsPut(h,'private/feeoff_'+sid,'',JSON.parse((await r.json()).fields.j.stringValue));
 await fsDel(h,FS+'feeLinks/'+old);FLSENT.delete(old);map[sid]='-'+old;await flkPut(map,h)}

/* 🔗 "खाते" (Accounts) पन्ने में: हर बच्चे के फ़ीस लिंक पर टीचर का कंट्रोल (नया लिंक / बंद / चालू) */
let FQ='';
const flkHeads=()=>{const d=DataSrc.get(),by={};d.students.forEach(s=>by[s.id]=s);
 return d.students.filter(s=>s.active&&!(s.par&&by[s.par])).map(s=>({s,kids:d.students.filter(k=>k.active&&k.par==s.id).map(k=>k.name)}))};
async function feeRotateKeep(sid){ /* पुराना रिकॉर्ड नए कोड पर कॉपी, फिर पुराना लिंक मिटाना */
 flkNeed();const h=await fsHead(),map={...S.get('alnoor_flk',{})};
 const old=map[sid],id=flkNew();let data=null;
 if(old&&old[0]==='-')data=await feeSaved(h,sid);else if(old){const r=await fetch(FS+'feeLinks/'+old,{headers:h,cache:'no-store'});if(r.ok)try{data=JSON.parse((await r.json()).fields.j.stringValue)}catch(e){}}
 if(data)await fsPut(h,'feeLinks/'+id,'',data);
 map[sid]=id;await flkPut(map,h);
 if(data)FLSENT.set(id,JSON.stringify(data));
 if(old){await fsDel(h,FS+'feeLinks/'+old);FLSENT.delete(old)}
 return{u:flkUrl(id),ok:!!data}}
async function feeOnAgain(sid){ /* वही पुराना लिंक फिर चालू */
 flkNeed();const h=await fsHead(),map={...S.get('alnoor_flk',{})},old=map[sid]||'',id=old[0]==='-'?old.slice(1):flkNew(),data=await feeSaved(h,sid);
 if(data){await fsPut(h,'feeLinks/'+id,'',data);FLSENT.set(id,JSON.stringify(data))}
 map[sid]=id;await flkPut(map,h)}
function flkShow(nm,u,ph,ok){const d=document.createElement('div');d.id='flkd';
 d.style.cssText='position:fixed;inset:0;z-index:999;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:20px';
 d.innerHTML=`<div style="background:#fff;border-radius:18px;padding:18px;width:100%;max-width:380px"><h3 style="margin:0 0 6px">✅ नया लिंक तैयार</h3><b>${E(nm)}</b><p style="word-break:break-all;user-select:all;direction:ltr;text-align:left;background:#f3f6f0;border-radius:10px;padding:10px">${E(u)}</p>${ok?'':'<p class="mu">रिकॉर्ड कुछ देर में भरेगा। अगर लिंक "बंद" दिखे तो Management खोलकर या अगला reminder भेजकर देखें।</p>'}<p class="mu">पुराना लिंक अब नहीं खुलेगा।</p><button class="btn" id="flkc">📋 कॉपी करें</button>${ph?`<a class="btn alt" style="display:block;text-align:center;text-decoration:none" target="_blank" href="${E(waLink(ph,'Fee record: '+u))}">WhatsApp पर भेजें</a>`:''}<button class="btn alt" onclick="document.getElementById('flkd').remove()">बंद करें</button></div>`;
 document.body.appendChild(d);
 $('flkc').onclick=()=>navigator.clipboard.writeText(u).then(()=>toast('✅ कॉपी हो गया'),()=>toast('कॉपी नहीं हुआ, लिंक दबाकर रखें'))}
async function flkAct(k,sid){
 const it=flkHeads().find(x=>String(x.s.id)===String(sid)),nm=it?it.s.name:'',ph=it?it.s.ph:'';
 try{
  if(k==='new'){if(!confirm(nm+' का नया लिंक बनाएँ? पुराना लिंक तुरंत बंद हो जाएगा।'))return;toast('⏳ लिंक बन रहा है…');
   const r=await feeRotateKeep(String(sid));renderAcc();flkShow(nm,r.u,ph,r.ok);return}
  if(k==='off'){if(!confirm(nm+' का फ़ीस लिंक बंद करें? बाद में वही लिंक फिर चालू कर सकते हैं।'))return;
   await feeOff(String(sid));toast('✅ बंद हो गया');return renderAcc()}
  if(k==='on'){if(!confirm(nm+' का वही लिंक फिर चालू करें?'))return;
   await feeOnAgain(String(sid));try{$('f-mgmt').contentWindow.feeSyncAll()}catch(e){}toast('✅ वही लिंक फिर चालू हो गया');return renderAcc()}
 }catch(e){alert('❌ '+e.message)}}
function flkCard(){
 const m=S.get('alnoor_flk',{}),q=FQ.trim().toLowerCase(),
 all=flkHeads().filter(x=>!q||x.s.name.toLowerCase().includes(q)||x.kids.some(n=>n.toLowerCase().includes(q))||String(x.s.id)===q),
 bt=c=>`border:0;border-radius:10px;padding:8px 10px;margin:3px 2px;font-size:14px;font-weight:700;color:#fff;background:${c}`,
 shut=s=>m[s.id]===''||(m[s.id]||'')[0]==='-',
 stt=s=>shut(s)?'🔴 बंद':m[s.id]?'🟢 चालू':'⚪ अभी बना नहीं (reminder भेजने पर बनेगा)';
 if(!S.get('alnoor_rt',''))return `<div class="cd"><h3>🔗 फ़ीस लिंक कंट्रोल</h3><p class="mu">लिंक बदलने/बंद करने के लिए टीचर ईमेल से लॉग-इन करें।</p></div>`;
 return `<div class="cd"><h3>🔗 फ़ीस लिंक कंट्रोल</h3><p class="mu">फ़ीस reminder के साथ जो लिंक जाता है उसका कंट्रोल। "नया लिंक" दबाते ही उस बच्चे का पुराना लिंक बंद हो जाता है और नया लिंक उसी रिकॉर्ड के साथ चालू।</p>
 <input placeholder="बच्चे का नाम खोजें" value="${E(FQ)}" onchange="FQ=this.value;renderAcc()">
 <div style="max-height:420px;overflow:auto">${all.slice(0,80).map(({s,kids})=>`<div style="border-top:1px solid #ddd;padding:8px 0"><b>${E(s.name)}</b>${kids.length?` <small>+ ${E(kids.join(', '))}</small>`:''}<br><small>${stt(s)}</small><div>${shut(s)?`<button style="${bt('#14532d')}" onclick="flkAct('on',${s.id})">✅ चालू करें</button><button style="${bt('#1d7a43')}" onclick="flkAct('new',${s.id})">🔄 नया लिंक</button>`:`<button style="${bt('#1d7a43')}" onclick="flkAct('new',${s.id})">🔄 नया लिंक</button><button style="${bt('#c62828')}" onclick="flkAct('off',${s.id})">⛔ बंद</button>`}</div></div>`).join('')||'<p class="mu">कोई बच्चा नहीं मिला।</p>'}</div>
 <p class="mu">${all.length} बच्चे${all.length>80?' (पहले 80 दिख रहे, खोज से घटाएँ)':''}। भाई-बहन का एक ही लिंक होता है।</p></div>`}
{const oldRenderAcc=renderAcc;renderAcc=()=>{oldRenderAcc();const pg=$('p-acc').firstElementChild,c=pg&&pg.querySelector('.cd');if(c)c.insertAdjacentHTML('afterend',flkCard())}}

/* ===================== असली PDF डाउनलोड (रसीद + स्टेटमेंट), लॉग-इन और बिना-लॉग-इन दोनों में एक जैसा डिज़ाइन =====================
   window.print() इंस्टॉल किए ऐप में फ़ाइल नहीं बनाता, इसलिए canvas पर वही डिज़ाइन बनाकर PDF फ़ाइल खुद बनाते हैं (बिना लाइब्रेरी) */
const PGW=1240,PGH=1754,PGR='#14532d',PGL='#c9a227',PFF='"Noto Sans Devanagari","Noto Sans","Noto Nastaliq Urdu",system-ui,sans-serif';
const pgWrap=(x,t,w)=>{const o=[];let l='';for(const wd of String(t).split(/\s+/)){const n=l?l+' '+wd:wd;if(x.measureText(n).width>w&&l){o.push(l);l=wd}else l=n}if(l)o.push(l);return o};
const pgBytes=c=>{const b=atob(c.toDataURL('image/jpeg',.92).split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
function pdfFromJpegs(jp){
 const W=595.28,H=841.89,enc=new TextEncoder(),parts=[],off=[];let len=0;
 const put=d=>{const b=typeof d==='string'?enc.encode(d):d;parts.push(b);len+=b.length},n=jp.length,tot=2+3*n;
 put(new Uint8Array([37,80,68,70,45,49,46,52,10]));
 const ob=(id,t)=>{off[id]=len;put(id+' 0 obj\n'+t+'\nendobj\n')};
 ob(1,'<</Type/Catalog/Pages 2 0 R>>');
 ob(2,'<</Type/Pages/Count '+n+'/Kids['+jp.map((_,p)=>(5+3*p)+' 0 R').join(' ')+']>>');
 jp.forEach((b,p)=>{off[3+3*p]=len;put((3+3*p)+' 0 obj\n<</Type/XObject/Subtype/Image/Width '+PGW+'/Height '+PGH+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+b.length+'>>\nstream\n');put(b);put('\nendstream\nendobj\n');
  const c='q '+W+' 0 0 '+H+' 0 0 cm /Im Do Q';
  ob(4+3*p,'<</Length '+c.length+'>>\nstream\n'+c+'\nendstream');
  ob(5+3*p,'<</Type/Page/Parent 2 0 R/MediaBox[0 0 '+W+' '+H+']/Contents '+(4+3*p)+' 0 R/Resources<</XObject<</Im '+(3+3*p)+' 0 R>>>>>>')});
 const xr=len;let t='xref\n0 '+(tot+1)+'\n0000000000 65535 f \n';
 for(let i=1;i<=tot;i++)t+=String(off[i]).padStart(10,'0')+' 00000 n \n';
 put(t+'trailer\n<</Size '+(tot+1)+'/Root 1 0 R>>\nstartxref\n'+xr+'\n%%EOF');
 return new Blob(parts,{type:'application/pdf'})}
function pgFrame(X,logo,h){
 const c=document.createElement('canvas');c.width=PGW;c.height=PGH;const x=c.getContext('2d');
 x.fillStyle='#fff';x.fillRect(0,0,PGW,PGH);x.strokeStyle=PGR;x.lineWidth=5;x.strokeRect(50,50,PGW-100,h-100);
 if(logo){x.save();x.globalAlpha=.06;x.drawImage(logo,PGW/2-250,50+(h-100)/2-250,500,500);x.restore();
  x.save();x.beginPath();x.arc(PGW/2,175,80,0,7);x.clip();x.drawImage(logo,PGW/2-80,95,160,160);x.restore()}
 x.textAlign='center';x.fillStyle=PGR;x.font='700 50px '+PFF;x.fillText(X.a||'',PGW/2,325);
 let y=370;x.fillStyle='#555';x.font='400 25px '+PFF;
 pgWrap(x,X.ad||'',980).slice(0,2).forEach(l=>{x.fillText(l,PGW/2,y);y+=34});
 if(X.ph){x.fillText('Contact: '+X.ph,PGW/2,y);y+=34}
 y+=10;x.strokeStyle=PGL;x.lineWidth=3;x.beginPath();x.moveTo(90,y);x.lineTo(PGW-90,y);x.moveTo(90,y+8);x.lineTo(PGW-90,y+8);x.stroke();
 return {c,x,y:y+40}}
function pgBar(x,y,t){x.fillStyle=PGR;x.fillRect(90,y,PGW-180,64);x.fillStyle='#fff';x.font='700 34px '+PFF;x.textAlign='center';x.fillText(t,PGW/2,y+44);return y+64}
function pgSign(x,X,sg,y,h){x.textAlign='right';
 if(sg){const hh=90,ww=Math.min(260,sg.width*hh/sg.height);x.save();x.globalCompositeOperation='multiply';x.drawImage(sg,PGW-110-ww,y,ww,hh);x.restore()}
 x.fillStyle='#111';x.font='700 26px '+PFF;x.fillText('Authorised Signature',PGW-110,y+130);
 x.textAlign='center';x.fillStyle='#555';x.font='400 22px '+PFF;x.fillText('यह कंप्यूटर से बनी रसीद/स्टेटमेंट है।',PGW/2,h-85)}
function pgStm(X,list,logo,sg){
 const per=11,ch=[];for(let i=0;i<list.length;i+=per)ch.push(list.slice(i,i+per));if(!ch.length)ch.push([]);
 const total=list.reduce((a,r)=>a+Number(r.paid||0),0),cw=[150,330,150,130,150,130],hd=['रसीद','महीना (से – तक)','जमा ₹','छूट','तारीख़','बाक़ी ₹'];
 return ch.map((rows,pi)=>()=>{const F=pgFrame(X,logo,PGH),x=F.x;let y=pgBar(x,F.y,'FEE STATEMENT / फ़ीस स्टेटमेंट')+50;
  x.textAlign='left';x.fillStyle='#111';x.font='700 32px '+PFF;x.fillText('नाम: '+(X.n||''),100,y);
  if(X.sid){x.textAlign='right';x.fillText('ID: '+X.sid,PGW-100,y)}
  x.textAlign='left';x.fillStyle='#444';x.font='400 26px '+PFF;x.fillText('स्टेटमेंट जारी: '+fzd(X.t),100,y+42);y+=80;
  const cell=(cx,cy,w,h,t,o)=>{o=o||{};if(o.bg){x.fillStyle=o.bg;x.fillRect(cx,cy,w,h)}x.strokeStyle='#777';x.lineWidth=2;x.strokeRect(cx,cy,w,h);x.fillStyle=o.c||'#111';x.font=(o.b?'700 ':'400 ')+(o.s||24)+'px '+PFF;x.textAlign='center';x.fillText(String(t),cx+w/2,cy+h/2+9)};
  let cx=100;hd.forEach((t,i)=>{cell(cx,y,cw[i],56,t,{b:1,bg:'#e4efe8',s:23});cx+=cw[i]});y+=56;
  rows.forEach(r=>{const v=[r.no,fzd(r.from)+' – '+fzd(r.to),r.paid,r.dis||'-',fzd(r.date),r.bal];cx=100;v.forEach((t,i)=>{cell(cx,y,cw[i],52,t,{s:i===1?22:24});cx+=cw[i]});y+=52});
  if(pi===ch.length-1){cell(100,y,480,56,'कुल जमा',{b:1,bg:'#e4efe8'});cell(580,y,150,56,'₹'+total,{b:1,bg:'#e4efe8'});cell(730,y,410,56,'मौजूदा बकाया: ₹'+(X.d||0),{b:1,bg:'#e4efe8'});y+=56;pgSign(x,X,sg,y+50,PGH)}
  else{x.textAlign='center';x.fillStyle='#555';x.font='400 22px '+PFF;x.fillText('यह कंप्यूटर से बनी रसीद/स्टेटमेंट है।',PGW/2,PGH-85)}
  if(ch.length>1){x.textAlign='left';x.fillStyle='#555';x.font='400 22px '+PFF;x.fillText('Page '+(pi+1)+'/'+ch.length,100,PGH-85)}
  return F.c})}
function pgRec(X,r,logo,sg){
 const H=1300,F=pgFrame(X,logo,H),x=F.x;let y=pgBar(x,F.y,'FEE RECEIPT / फ़ीस रसीद')+70;
 x.textAlign='left';x.fillStyle='#111';x.font='700 32px '+PFF;x.fillText('रसीद नं.: '+r.no,100,y);x.textAlign='right';x.fillText('तारीख़: '+fzd(r.date),PGW-100,y);y+=30;
 x.textAlign='left';
 const para=(t,b,col)=>{x.font=(b?'700 ':'400 ')+'32px '+PFF;x.fillStyle=col||'#111';pgWrap(x,t,PGW-200).forEach(l=>{y+=50;x.fillText(l,100,y)})};
 para('प्राप्त हुए '+(X.n||'')+(X.sid?' (ID: '+X.sid+')':'')+' से ₹'+r.paid+(r.mode?' ('+r.mode+' द्वारा)':''));
 para('महीना: '+fzd(r.from)+' से '+fzd(r.to));
 if(Number(r.dis))para('छूट: ₹'+r.dis);
 if(r.rem)para('टिप्पणी: '+r.rem);
 y+=20;para('कुल जमा: ₹'+r.paid+'/-',1);
 if(Number(r.bal)>0)para('बाक़ी: ₹'+r.bal,1,'#b3261e');
 pgSign(x,X,sg,y+60,H);return F.c}
async function fzPdf(j){const X=j.X;let logo=null,sg=null;
 try{logo=await img(LOGO)}catch(e){}if(X.sg)try{sg=await img(X.sg)}catch(e){}
 const mk=j.kind==='stm'?pgStm(X,j.list,logo,sg):j.list.map(r=>()=>pgRec(X,r,logo,sg)),jp=[],b=$('fzpp');
 for(const f of mk){const c=f();jp.push(pgBytes(c));c.width=c.height=0;if(b&&mk.length>1)b.textContent='⏳ '+jp.length+'/'+mk.length;await new Promise(r=>setTimeout(r,0))}
 return pdfFromJpegs(jp)}
async function fzDl(){const j=FZ.job;if(!j)return;const b=$('fzpp'),old=b.textContent;b.disabled=true;b.textContent='⏳ PDF बन रही है…';
 try{const blob=await fzPdf(j),u=URL.createObjectURL(blob),nm=(j.kind==='stm'?'fee_statement_':'fee_receipt_')+String(j.X.sid||'record')+'.pdf',ht=$('fzht');
  const st='display:block;margin:8px auto;max-width:300px;padding:12px;border-radius:10px;font-weight:700;text-decoration:none;font-size:15px;';
  ht.innerHTML='<a id="fzdl" download="'+nm+'" href="'+u+'" style="'+st+'background:#14532d;color:#fff">⬇️ PDF सेव करें</a><a target="_blank" rel="noopener" href="'+u+'" style="'+st+'background:#e4efe8;color:#14532d">👁️ PDF खोलकर देखें</a>';
  try{$('fzdl').click()}catch(e){}}
 catch(e){alert('❌ PDF नहीं बनी: '+(e&&e.message||e))}
 finally{b.disabled=false;b.textContent=old}}

/* लॉग-इन वाला पैरेंट: वही रसीद/स्टेटमेंट डिज़ाइन */
const pgQ=d=>String(d||'').replace(/-/g,'').slice(2);
function ppX(db,k){const dl=dueList(db).find(x=>x.s.id===k.id);return {a:db.set.name,ad:db.set.addr||'',ph:db.set.phone||'',n:k.name,sid:k.id,sg:S.get('alnoor_sign','')||S.get('alnoor_psign','')||'',t:pgQ(today()),d:dl?dl.amt:0}}
const ppR=f=>({from:pgQ(f.from),to:pgQ(f.to),paid:f.paid,date:pgQ(f.date),no:f.id,bal:liveBal(f),dis:f.dis||0,mode:f.mode||'',rem:f.rem||''});
function ppOpen(db,fs,kind){fs=fs.slice().sort((a,b)=>a.from.localeCompare(b.from));if(!fs.length)return;
 const s=db.students.find(x=>x.id===fs[0].sid)||{id:fs[0].sid,name:fs[0].name},X=ppX(db,s),l=fs.map(ppR);
 fzOpen(kind==='stm'?fzStmt(l,X):l.map(r=>fzRec(r,X)).join(''),{kind,list:l,X})}
function ppFull(){const db=DataSrc.get(),kid=childrenOf(db,sess.mobile).find(x=>x.id===PV.sid);if(!kid)return;const fs=db.fees.filter(f=>f.sid===kid.id);if(!fs.length)return alert(W('کوئی ریکارڈ نہیں','कोई रिकॉर्ड नहीं','Koi record nahi'));ppOpen(db,fs,'stm')}
showRcp=function(fid){const db=DataSrc.get(),f=db.fees.find(x=>x.id===fid);if(f)ppOpen(db,[f],'rec')};
showRcps=function(ids,kind){const db=DataSrc.get();ppOpen(db,ids.map(id=>db.fees.find(x=>x.id===id)).filter(Boolean),kind||'rec')};
ppPdf=function(kind){const db=DataSrc.get(),ids=(PV.sel||[]).filter(id=>db.fees.some(f=>f.id===id));if(!ids.length)return alert(W('پہلے رسیدیں چنیں۔','पहले रसीदें चुनें।','Pehle raseedein chunein.'));showRcps(ids,kind)};

/* ---------- Google से लॉग-इन (उस्ताद और पैरेंट) ---------- */
async function gSync(h,students,sent){const want={};
 for(const s of students){const e=String(s.em||'').trim().toLowerCase(),m=L10(s.ph);
  if(m&&/^[^\s\/?#@]+@[^\s\/?#@]+\.[^\s\/?#@]+$/.test(e)&&!mine(e)&&!e.endsWith('@alnoor-backup.app'))want[e]=m}
 for(const e in want){const p='emails/'+e;if(sent[p]!==want[e]){await fsPut(h,p,want[e],{});sent[p]=want[e]}}
 for(const p of Object.keys(sent))if(p.startsWith('emails/')&&!want[p.slice(7)]){const r=await fetch(FS+p,{method:'DELETE',headers:h});if(!r.ok)throw Error('Cloud '+r.status);delete sent[p]}}
let GA=null;
const gLoad=()=>GA||(GA=(async()=>{const V='https://www.gstatic.com/firebasejs/10.12.2/',A=await import(V+'firebase-app.js'),B=await import(V+'firebase-auth.js');
 const auth=B.getAuth(A.initializeApp({apiKey:FB.apiKey,authDomain:'al-noor-islamic-academy-f9820.firebaseapp.com',projectId:'al-noor-islamic-academy-f9820'},'g'));
 return{B,auth}})().catch(e=>{GA=null;throw e}));
const gBtn=()=>`<button class="btn" onclick="gLogin()">🔵 ${W('گوگل سے لاگ اِن','Google से लॉग-इन','Login with Google')}</button>`;
async function gLogin(){try{const{B,auth}=await gLoad(),pr=new B.GoogleAuthProvider();pr.setCustomParameters({prompt:'select_account'});
  const u=(await B.signInWithPopup(auth,pr)).user,tok=await u.getIdToken(),e=u.email.toLowerCase(),rt=u.refreshToken;
  if(mine(e)){S.set('alnoor_rt',rt);S.set('alnoor_tea',true);return enter('teacher')}
  const no=W('یہ ای میل داخلہ میں درج نہیں۔','यह ईमेल दाख़िले में दर्ज नहीं है।','This email is not registered.'),h={Authorization:'Bearer '+tok,'Content-Type':'application/json'};
  const q=await fetch(FS+'emails/'+e,{headers:h,cache:'no-store'});if(!q.ok)return lm(no);
  const m=(await q.json()).fields.mobile.stringValue,url=FS+'parents/'+u.uid,g=await fetch(url,{headers:h,cache:'no-store'});
  if(g.status===404){const w=await fetch(url,{method:'PATCH',headers:h,body:JSON.stringify({fields:{mobile:{stringValue:m},j:{stringValue:'{"g":1}'}}})});if(!w.ok)return lm(no+' ('+w.status+')')}
  if(await pBlocked(u.uid,tok))return lm(pBlockMsg());
  S.set('alnoor_prt',rt);if(!await pFetch(m,tok))return lm(t('eNoKid'));plog(m,tok,'lg');enter('parent',m)
 }catch(x){lm('❌ '+(x.code||x.message))}}
emailForm=()=>{gLoad().catch(()=>{});$('lform').innerHTML=`<div class="fm">${gBtn()}<div class="msg" id="lm"></div></div>`};
const gOldForm=showForm;
showForm=k=>{gOldForm(k);if(k==='parent'&&fbOn()){gLoad().catch(()=>{});$('lform').querySelector('.fm').insertAdjacentHTML('beforeend',gBtn()+`<p class="mu">${W('گوگل سے لاگ اِن کے لیے پہلے اپنا Gmail استاد کو بھیج کر داخلہ فارم میں درج کروا لیں۔ ای میل نہ ہو تو موبائل نمبر اور PIN سے لاگ اِن کریں۔','Google से लॉग-इन के लिए पहले अपना Gmail उस्ताज़ को भेजकर दाख़िला फ़ॉर्म में दर्ज करवा लें। ईमेल न हो तो मोबाइल नंबर और PIN से लॉग-इन करें।','Google se login ke liye pehle apna Gmail Ustaz ko bhej kar daakhila form mein darj karwa lein. Email na ho to mobile number aur PIN se login karein.')}</p>`)}};

/* टीचर होम: हेडर का रंग बैनर से अपने आप मिले */
window.tcHd=im=>{try{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.drawImage(im,0,0,64,64);const d=x.getImageData(0,0,64,3).data,m=[0,1,2].map(k=>{const a=[];for(let i=k;i<d.length;i+=4)a.push(d[i]);return a.sort((p,q)=>p-q)[a.length>>1]});document.body.style.setProperty('--thd','rgb('+m+')');document.body.classList.toggle('tlt',.21*m[0]+.72*m[1]+.07*m[2]>140)}catch(e){}};
{const prev=go;go=(tab,f)=>{prev(tab,f);document.body.classList.toggle('thome',!!sess&&sess.role==='teacher'&&curTab==='home')};
if(typeof sess!=='undefined'&&sess)document.body.classList.toggle('thome',sess.role==='teacher'&&curTab==='home')}

/* होम से सीधे टास्क सेव (Tasks का अपना रास्ता, फिर Cloud सिंक) */
window.tcAdd=v=>{try{const ok=Tasks.importData([{id:'t'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),title:v}]);taskSoon();return ok}catch(e){return false}};
/* टीचर होम का बैनर: सेटिंग से बदलें */
window.tcBanner=()=>{try{return localStorage.getItem('alnoor_tbanner')||''}catch(e){return''}};
const tcShow=()=>{(window.UBN||$('ubn')).src=tcBanner()||'banner.jpg'};
function tcPick(inp){const f=inp.files[0];if(!f)return;const u=URL.createObjectURL(f),im=new Image();
 im.onload=()=>{const w=Math.min(1600,im.width),c=document.createElement('canvas');c.width=w;c.height=Math.round(im.height*w/im.width);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
  try{localStorage.setItem('alnoor_tbanner',c.toDataURL('image/jpeg',.82));tcShow();renderAcc();toast('✅')}catch(e){toast('❌ फ़ोटो सेव नहीं हुई')}};
 im.onerror=()=>toast('❌ यह फ़ोटो नहीं खुली');im.src=u}
function tcReset(){try{localStorage.removeItem('alnoor_tbanner')}catch(e){}tcShow();renderAcc()}
{const prev=renderAcc;renderAcc=(...a)=>{const r=prev(...a);if(!sess||sess.role!=='teacher')return r;const w={ur:['بینر بدلیں','اصل بینر'],hi:['बैनर बदलें','असली बैनर'],ro:['Banner badlein','Asli banner'],en:['Change banner','Original banner']}[LG];
 const pg=$('p-acc').querySelector('.pg');if(pg)pg.insertAdjacentHTML('afterbegin',`<div class="cd" id="tcb"><label class="btn alt" style="display:block;text-align:center">🖼️ ${w[0]} (1600×400)<input type="file" accept="image/*" hidden onchange="tcPick(this)"></label>${tcBanner()?`<button class="btn alt" onclick="tcReset()">↩️ ${w[1]}</button>`:''}</div>`);return r}}

/* टीचर: हेडर, तारीख़ और निचली पट्टी हर ज़ुबान में */
{const NM={ur:'النور اسلامک اکیڈمی',hi:'अल नूर इस्लामिक अकादमी',ro:'Al Noor Islamic Academy',en:'Al Noor Islamic Academy'},
NV={ur:['ہوم','تعلیم','حاضری QR','مزید'],hi:['होम','तालीम','हाज़िरी QR','और'],ro:['Home','Taleem','Hazri QR','Aur'],en:['Home','Learning','QR Scan','More']};
const paint=()=>{if(typeof sess==='undefined'||!sess||sess.role!=='teacher')return;
 ['home','edu','qr','more'].forEach((k,i)=>{const b=$('n-'+k);if(b&&b.lastChild.nodeType===3)b.lastChild.textContent=NV[LG][i]});
 let h='',g='';const tmp=document.createElement('div');tmp.innerHTML=dates();
 h=((tmp.firstElementChild||tmp).textContent.match(/\d+\s[^\d]+?\s\d{4}/)||[''])[0];
 g=new Intl.DateTimeFormat({ur:'ur-IN-u-nu-latn',hi:'hi-IN',ro:'en-GB',en:'en-GB'}[LG],{weekday:'short',day:'numeric',month:'short',year:'numeric'}).format(new Date());
 };
const prev=go;go=(tab,f)=>{prev(tab,f);paint()};paint()}

/* ===== महीना/क्लास/बच्चे की रिपोर्ट (#rcp) का असली PDF डाउनलोड: window.print() की जगह ===== */
const rpRGB=s=>{const m=String(s).match(/[\d.]+/g);return m?{l:(.299*m[0]+.587*m[1]+.114*m[2])/255,a:m[3]===undefined?1:+m[3]}:{l:0,a:0}};
async function rpSheet(el){
  const doc=el.ownerDocument,W=600,S2=PGW/(W+40),box=doc.createElement('div'),cl=el.cloneNode(true);
  box.id='rcp';box.dir=el.closest('[dir]')?.dir||doc.documentElement.dir||'ltr';
  box.style.cssText='position:absolute;left:-10000px;top:0;right:auto;bottom:auto;width:'+W+'px;height:auto;overflow:visible;background:#fff;padding:0;z-index:-1';
  cl.style.cssText+=';width:'+W+'px;max-width:'+W+'px;margin:0;box-shadow:none';
  cl.querySelectorAll('.np,button').forEach(n=>n.remove());cl.querySelectorAll('details').forEach(d=>d.open=true);
  box.appendChild(cl);doc.body.appendChild(box);
  const sh=el.classList.contains('sheet');
  if(sh){cl.style.border='0';cl.querySelectorAll('td').forEach(t=>t.style.whiteSpace='normal')}
  try{
    await Promise.all([...box.querySelectorAll('img')].map(i=>i.decode().catch(()=>{})));
    if(doc.fonts)await doc.fonts.ready;
    const o=box.getBoundingClientRect(),H=Math.ceil(o.height)+10,c=document.createElement('canvas');
    c.width=Math.round(W*S2);c.height=Math.round(H*S2);const x=c.getContext('2d'),keep=[];
    x.scale(S2,S2);x.fillStyle='#fff';x.fillRect(0,0,W,H);
    const walk=n=>{
      if(n.nodeType===3){
        const p=n.parentElement,cs=getComputedStyle(p);if(cs.visibility==='hidden')return;
        const col=rpRGB(cs.color);let dark=false;for(let a=p;a&&a!==box;a=a.parentElement){const b=rpRGB(getComputedStyle(a).backgroundColor);if(b.a>.5){dark=b.l<.5&&(sh?a!==cl:a.offsetWidth<W*.6);break}}
        x.font=cs.fontStyle+' '+cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;x.fillStyle=col.l>.6&&!dark?'#111':cs.color;x.textBaseline='middle';x.textAlign='left';
        const re=/\S+/g;let m;while((m=re.exec(n.data))){const r=doc.createRange();r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);const q=r.getClientRects()[0];if(!q||!q.width)continue;
          x.direction=/[\u05D0-\u05EA\u0620-\u064A\u0671-\u06D3\uFB50-\uFDFF\uFE70-\uFEFC]/.test(m[0])?'rtl':'ltr';x.textAlign='center';
          x.fillText(m[0],q.left-o.left+q.width/2,q.top-o.top+q.height/2,q.width+2);keep.push([q.top-o.top,q.bottom-o.top])}
        return}
      if(n.nodeType!==1||n.tagName==='STYLE'||n.tagName==='SCRIPT')return;
      const cs=getComputedStyle(n),q=n.getBoundingClientRect(),X=q.left-o.left,Y=q.top-o.top;
      if(cs.display==='none')return;
      const bg=rpRGB(cs.backgroundColor);if(bg.a&&!(bg.l<.3&&(sh?n===cl:q.width>W*.6))){x.fillStyle=cs.backgroundColor;x.fillRect(X,Y,q.width,q.height)}
      [['Top',X,Y,q.width,0],['Bottom',X,Y+q.height,q.width,0],['Left',X,Y,0,q.height],['Right',X+q.width,Y,0,q.height]].forEach(([k,a,b,w,h])=>{const t=parseFloat(cs['border'+k+'Width']);if(t&&cs['border'+k+'Style']!=='none'){x.fillStyle=cs['border'+k+'Color'];x.fillRect(a,b,w||t,h||t)}});
      if(n.tagName==='IMG'){if(n.naturalWidth){x.drawImage(n,X,Y,q.width,q.height);keep.push([Y,Y+q.height])}return}
      if(n.tagName==='INPUT'||n.tagName==='TEXTAREA'||n.tagName==='SELECT'){x.font=cs.fontSize+' '+cs.fontFamily;x.fillStyle='#111';x.textAlign='left';x.textBaseline='middle';x.fillText(n.type==='checkbox'?(n.checked?'✓':''):n.value,X+4,Y+q.height/2);return}
      n.childNodes.forEach(walk)};
    walk(cl);
    if(sh){cl.querySelectorAll('tr,.rl,.rrow').forEach(n=>{const r=n.getBoundingClientRect();keep.push([r.top-o.top,r.bottom-o.top-3])});
      cl.querySelectorAll('h3,[style*="break-after:avoid"]').forEach(n=>{const r=n.getBoundingClientRect();keep.push([r.top-o.top,r.bottom-o.top+45])})}
    return {c,keep:keep.map(a=>[a[0]*S2,a[1]*S2])};
  }finally{box.remove()}
}
/* लंबी शीट को A4 पन्नों में बाँटो, कोई लाइन बीच से न कटे */
function rpPages({c,keep}){
  const out=[],m=50,room=PGH-2*m;let y=0;
  while(y<c.height){
    let end=Math.min(y+room,c.height);
    if(end<c.height){let e=end,hit;while((hit=keep.find(k=>k[0]<e&&k[1]>e))&&hit[0]>y+room/2)e=hit[0]-2;end=e}
    const p=document.createElement('canvas');p.width=PGW;p.height=PGH;const x=p.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,PGW,PGH);
    x.drawImage(c,0,y,c.width,end-y,0,m,c.width,end-y);out.push(pgBytes(p));p.width=p.height=0;y=end;
    if(c.height-y<20)break}
  return out}
async function rpDl(btn){
  const doc=btn.ownerDocument,root=doc.getElementById('rcp')||doc.getElementById('dc');if(!root||btn.disabled)return;const old=btn.textContent;btn.disabled=true;btn.textContent='⏳';
  try{const jp=[];for(const s of root.id==='dc'?[root]:root.querySelectorAll('.sheet')){jp.push(...rpPages(await rpSheet(s)));await new Promise(r=>setTimeout(r,0))}
    if(!jp.length)throw new Error('empty');
    const blob=pdfFromJpegs(jp),u=URL.createObjectURL(blob),np=btn.parentNode,file=new File([blob],'AlNoor_report.pdf',{type:'application/pdf'});
    np.querySelectorAll('.rpx').forEach(n=>n.remove());np.style.display='flex';np.style.gap='6px';
    const add=(tag,text,cls)=>{const e=doc.createElement(tag);e.className=cls+' rpx';e.textContent=text;np.insertBefore(e,btn);return e};
    const save=add('a','⬇️ सेव','btn');save.download=file.name;save.href=u;
    if(navigator.canShare&&navigator.canShare({files:[file]})){const sh=add('button','📤 भेजें','btn');sh.type='button';sh.onclick=()=>navigator.share({files:[file]}).catch(()=>{})}
    else{const op=add('a','👁️ खोलें','btn alt');op.href=u;op.target='_blank';op.rel='noopener'}
    btn.style.display='none';save.click()}
  catch(e){alert('❌ PDF नहीं बनी: '+(e&&e.message||e))}
  finally{btn.disabled=false;btn.textContent=old}}
document.head.insertAdjacentHTML('beforeend','<style>#rcp .np{display:flex;gap:6px;max-width:420px;margin:8px auto}#rcp .np>*{flex:1;width:auto!important;margin:0!important;min-height:44px;padding:8px;font-size:14px;display:flex;align-items:center;justify-content:center;text-decoration:none}#rcp .np>button.alt{flex:0 0 56px}</style>');
const rpHook=doc=>doc.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#rcp button[onclick="window.print()"],#dlg button[onclick="window.print()"]');if(!b)return;e.preventDefault();e.stopPropagation();rpDl(b)},true);
rpHook(document);
/* टीचर का मैनेजमेंट हिस्सा iframe में खुलता है, वहाँ भी यही */
document.addEventListener('load',e=>{if(e.target.id==='f-mgmt')try{rpHook(e.target.contentDocument)}catch(_){}},true);

/* ⚙️ से खुला हर पन्ना अलग: सिर्फ़ अपना हिस्सा बनता है (सबसे आख़िर में रहे) */
{const full=renderAcc;renderAcc=(...a)=>{if(ONLY&&curTab!==ONLY.tab)ONLY=null;const r=full(...a);
 const pg=$('p-acc').querySelector('.pg');if(!ONLY||ONLY.tab!=='acc'||!pg)return r;
 pg.querySelectorAll(':scope>.cd').forEach(c=>{const h=(c.querySelector('h3')||{}).textContent||'';
  const k=c.id==='tcb'?'ban':h.includes('लिंक')?'fee':h.includes('हिजरी')?'hij':h.includes('क्लाउड-तैयार')?'month':'log';if(k!==ONLY.key)c.remove()});
 const title={log:'👥 Accounts',fee:'🔗 फ़ीस लिंक',ban:'🖼️ बैनर',hij:'🌙 हिजरी तारीख़',month:'🗓️ महीने का डेटा'}[ONLY.key];
 pg.insertAdjacentHTML('afterbegin','<h2 style="margin:4px 2px 10px">'+title+'</h2>');return r}}

/* सब अलग पन्नों का एक जैसा रूप: पतले बटन, एक तरह का शीर्षक */
document.head.insertAdjacentHTML('beforeend','<style>#p-acc h2{font-size:19px;padding-bottom:8px;border-bottom:2px solid var(--ln)}#p-acc .cd{padding:12px}#p-acc .cd .btn:not(.sm){min-height:40px;padding:8px 12px;font-size:15px;margin-top:6px}</style>');

/* ===== नया अपडेट आने पर पट्टी ===== */
(function(){
  if(!('serviceWorker' in navigator))return;
  const sw=navigator.serviceWorker;
  let had=!!sw.controller;
  function bar(){
    if(document.getElementById('upd-bar'))return;
    const T={ur:['نیا اپڈیٹ آیا ہے','اپڈیٹ کریں'],hi:['नया अपडेट आया है','अपडेट करें'],
      ro:['Naya update aaya hai','Update karein'],en:['New update available','Update']};
    const x=T[typeof LG==='string'&&T[LG]?LG:'hi'];
    const nav=document.getElementById('nav');
    const h=nav&&nav.getClientRects().length?nav.getBoundingClientRect().height:0;
    const d=document.createElement('div');d.id='upd-bar';d.dir=x===T.ur?'rtl':'ltr';
    d.style.cssText='position:fixed;left:10px;right:10px;bottom:calc('+(h+78)+'px + env(safe-area-inset-bottom,0px));z-index:99999;background:#14532d;color:#fff;border:2px solid #c9a24a;border-radius:14px;padding:10px 12px;display:flex;gap:8px;align-items:center;font:600 16px sans-serif;box-shadow:0 4px 14px #0006';
    const s=document.createElement('span');s.textContent=x[0];s.style.flex='1';
    const u=document.createElement('button');u.type='button';u.textContent=x[1];
    u.style.cssText='background:#f4c542;color:#111;border:0;border-radius:10px;padding:9px 14px;font-weight:700';
    u.onclick=()=>location.reload();
    const c=document.createElement('button');c.type='button';c.textContent='✕';c.setAttribute('aria-label','close');
    c.style.cssText='background:none;color:#fff;border:0;font-size:20px;padding:6px 8px';
    c.onclick=()=>d.remove();
    d.append(s,u,c);document.body.appendChild(d);
  }
  sw.addEventListener('controllerchange',()=>{if(had)bar();had=true;});
  const check=()=>{if(document.visibilityState==='visible'&&navigator.onLine)sw.getRegistration().then(r=>r&&r.update()).catch(()=>{});};
  document.addEventListener('visibilitychange',check);
  window.addEventListener('online',check);
  setInterval(check,30*60*1000);
})();

/* ===== ऊपर की पट्टी का ☰ मेनू ===== */
function openMenu(){
 const old=$('mnu');if(old){old.remove();return}
 const T=(u,h,r,e)=>({ur:u,hi:h,ro:r,en:e})[LG],role=sess&&sess.role,g=$('gd-b'),bell=$('rbell'),n=bell?+bell.dataset.n||0:0;
 const it=[];
 if(role==='guest')it.push(['🔑',T('لاگ اِن','लॉग-इन','Login','Login'),()=>showLogin('parent')]);
 if(role==='parent'&&bell)it.push(['🔔',T('اطلاعات','सूचनाएँ','Ittila','Notifications')+(n?' ('+n+')':''),()=>{if(window.Notification&&Notification.permission==='default'&&window.askNote)askNote();else bell.click()}]);
 it.push(['🌐','भाषा · زبان · Language',()=>pickLang()],['📅',T('کیلنڈر','कैलेंडर','Calendar','Calendar'),()=>openCal()]);
 if(g&&!g.hidden)it.push(['▶️',T('ایپ چلانا سیکھیں','ऐप चलाना सीखें','App chalana seekhein','How to use the app'),()=>g.click()]);
 const d=document.createElement('div');d.id='mnu';d.onclick=e=>{if(e.target===d)d.remove()};
 const box=document.createElement('div');box.dir=LG==='ur'?'rtl':'ltr';box.setAttribute('role','dialog');
 it.forEach(([i,l,f])=>{const b=document.createElement('button');b.type='button';b.innerHTML='<i>'+i+'</i><span>'+l+'</span>';b.onclick=()=>{d.remove();f()};box.appendChild(b)});
 box.style.top=$('hd').getBoundingClientRect().bottom+'px';d.appendChild(box);document.body.appendChild(d);
}
