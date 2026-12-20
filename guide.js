/* अल-नूर अकादमी — लाइव गाइड (guide.js)
   ऐप में "? गाइड" बटन दिखता है। दबाते ही ऐप असली स्क्रीनों पर ख़ुद चलती है: बटन पर सुनहरा घेरा + उँगली,
   नीचे हिंदी कैप्शन और फ़ोन की हिंदी आवाज़। कोई वीडियो फ़ाइल नहीं, कोई सर्वर नहीं।
   अपने आप अपडेट: ऐप में नया टैब/बटन/पन्ना जुड़े तो गाइड उसे ख़ुद ढूँढ लेती है।
   अपना वाक्य देना हो: उस बटन पर  data-guide="यहाँ ये होता है"  लगाएँ। छुपाना हो: data-guide-skip
   नया नियम जोड़ना हो: Guide.add(/कोई शब्द/, 'ये वाक्य बोलो')   (या नीचे DICT में एक लाइन)  */
(function () {
'use strict';
var D = document, $ = function (i) { return D.getElementById(i); };
var G = { id: 0, open: false, paused: false, mute: false, cur: null, tg: null, n: 0, T: [], pi: 0 };

/* ---------- वर्णन के नियम: [पहचान, वाक्य, सिर्फ़-नाम-से?] (पहला मिलता-जुलता जीतता है) ---------- */
var DICT = [
 [/cloudsave|cloudload|क्लाउड/, 'क्लाउड में डेटा सेव करें या वहाँ से वापस लाएँ। फ़ोन बदलने या खो जाने पर भी डेटा सुरक्षित रहता है।'],
 [/backup|बैकअप/, 'डेटा का बैकअप लेकर रखें। हफ़्ते में एक बार बैकअप ज़रूर लें।'],
 [/parentpin|पिन/, 'पैरेंट के लिए PIN बनाएँ, ताकि माता-पिता अपने बच्चे की जानकारी ख़ुद देख सकें।'],
 [/idmenu|आईडी|id card|फोटो/, 'बच्चों की फ़ोटो और ID कार्ड यहाँ से बनते हैं।'],
 [/go\('imp'|import|इम्पोर्ट|आयात/, 'पुराना डेटा या दूसरी जगह की सूची यहाँ से ऐप में लाएँ।'],
 [/go\('macc'/, 'अकादमी का अकाउंट, बैकअप और Google Sheet जोड़ने की जगह।'],
 [/go\('aca'|academy|अकादमी/, 'अकादमी की जानकारी यहाँ है: कोर्स, समय, नियम और वीडियो।'],
 [/go\('acc'|अकाउंट|account/, 'अकाउंट और लॉग-इन से जुड़ी जानकारी यहाँ मिलती है।'],
 [/scan\(|स्कैन|\bqr\b/, 'बच्चे के ID कार्ड का QR स्कैन करें, उसकी हाज़िरी तुरंत लग जाती है।'],
 [/opencal|calendar|कैलेंडर/, 'कैलेंडर खोलें: इस्लामी और अंग्रेज़ी दोनों तारीख़ें देखें।'],
 [/openset|सेटिंग|setting|⚙/, 'सेटिंग्स यहाँ खुलती हैं।'],
 [/picklang|🌐|भाषा|language/, 'भाषा बदलें: उर्दू, हिंदी या अंग्रेज़ी।'],
 [/showlogin|लॉगइन|login|लॉग-इन|لاگ/, 'लॉग-इन करें, टीचर या पैरेंट के रूप में। फिर पूरी जानकारी दिखेगी।'],
 [/nav\('bat'|बैच|बेच|batch|بیچ/, 'यहाँ बैच बनते हैं, जैसे सुबह का बैच और शाम का बैच। हर बैच के बच्चे अलग रहते हैं।'],
 [/nav\('stm'|स्टूडेंट|छात्र|student|طلب/, 'यहाँ बच्चों को जोड़ें, खोजें और उनकी पूरी जानकारी देखें।'],
 [/nav\('atp'|हाजिरी|attendance|hazri|حاضری/, 'रोज़ की हाज़िरी यहाँ लगती है। बैच चुनें और हर बच्चे के सामने हाज़िर या ग़ैर-हाज़िर लगाएँ।'],
 [/nav\('pdh'|महफूजात|नमाज|namaz|mahfuz/, 'नमाज़, महफ़ूज़ात, सबक़, इम्तिहान और रिकॉर्ड, बच्चे की पढ़ाई का सारा हिसाब यहाँ दर्ज होता है।'],
 [/nav\('fin'|\bfees?\b|फीस|कमाई|kamai|فیس/, 'फ़ीस जमा करें, रसीद बनाएँ, और देखें कि किस पर कितना बाक़ी है। कमाई का हिसाब भी यहीं है।'],
 [/nav\('kam'|go\('tasks'|काम|kaam|task/, 'रोज़ के काम, पैग़ाम और ज़रूरी बातें यहाँ लिखें। पूरा होने पर निशान लगा दें।'],
 [/pptab\('sum'|सारांश|summary/, 'बच्चे का पूरा सारांश एक नज़र में।'],
 [/pptab\('edu'/, 'बच्चे की पढ़ाई और तरक़्क़ी यहाँ देखें।'],
 [/कोर्स|course/, 'अकादमी के सारे कोर्स और उनकी जानकारी।'],
 [/उसूल|rules/, 'मकतब के नियम और उसूल।'],
 [/दाखिला|औकात|admission/, 'क्लास का समय और दाख़िले की जानकारी।'],
 [/निसाब|nisab/, 'तीन साल का पूरा पाठ्यक्रम, साल-दर-साल।'],
 [/सबक याद|तरीका|sabaq/, 'सबक़ आसानी से याद करने के तरीक़े।'],
 [/किताब|book/, 'पढ़ाई की किताबें।'],
 [/वीडियो|video/, 'पढ़ाई के वीडियो यहाँ देखें।'],
 [/सवाल|faq/, 'अक्सर पूछे जाने वाले सवाल और उनके जवाब।'],
 [/मशवरा|राय|feedback/, 'अपनी राय या सुझाव अकादमी को भेजें।'],
 [/उर्दू सीख|urdu/, 'उर्दू सीखने के पाठ।'],
 [/whatsapp|wa\.me/, 'सीधे WhatsApp पर अकादमी से बात करें।'],
 [/youtube/, 'हमारा YouTube चैनल देखें।'],
 [/facebook/, 'हमारा Facebook पेज देखें।'],
 [/^(☰\s*)?(और|more|مزید)$/, 'यहाँ बाक़ी सारे विकल्प हैं: बैकअप, इम्पोर्ट और अकाउंट वग़ैरह।', 1],
 [/go\('(home|par|pub|stu)'\)|होम|home|dashboard|मुख्य/, 'यह मुख्य पन्ना है। यहीं से हर काम शुरू होता है।']
];

/* गाइड सिर्फ़ आम आगंतुक (guest) और पैरेंट के लिए। टीचर को नहीं दिखती। */
function forWho() { return typeof sess !== 'undefined' && sess && (sess.role === 'guest' || sess.role === 'parent'); }

/* ---------- छोटे औज़ार ---------- */
function norm(s) { return String(s || '').normalize('NFD').replace(/\u093c/g, '').toLowerCase(); }
function labelOf(el) {
  var t = (el.getAttribute && el.getAttribute('aria-label')) || el.innerText || el.value || el.placeholder || el.title || '';
  t = String(t).split('\n').map(function (x) { return x.trim(); }).filter(Boolean)[0] || '';
  return t.replace(/[›‹→←▦]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
}
function desc(el, label) {
  var g = el.closest && el.closest('[data-guide]');
  if (g) return g.getAttribute('data-guide');
  var oc = el.getAttribute('onclick') || '', cl = el.className || '';
  var key = norm(label + ' ' + oc + ' ' + (el.getAttribute('aria-label') || '')), L = norm(label);
  for (var i = 0; i < DICT.length; i++) if (DICT[i][0].test(DICT[i][2] ? L : key)) return DICT[i][1];
  if (/\bfab\b/.test(cl) || label === '+') return 'प्लस (+) दबाकर नया जोड़ें।';
  if (/\bitem\b/.test(cl)) return 'किसी भी पंक्ति पर टैप करने से और विकल्प खुलते हैं, जैसे जानकारी, बदलाव और मैसेज।';
  var tg = (el.tagName || '').toLowerCase();
  if (tg === 'input' || tg === 'textarea') return /खोज|search|नाम/i.test(el.placeholder || '') ? 'यहाँ नाम लिखकर तुरंत खोजें।' : 'यहाँ जानकारी लिखें।';
  if (tg === 'select') return 'यहाँ से विकल्प चुनें।';
  return label ? 'दबाने पर यही खुलता है।' : 'यहाँ दबाएँ।';
}
function spoken(label, d) {
  var sl = label.replace(/[^\u0900-\u097Fa-zA-Z0-9 .]/g, '').trim();
  return (sl && sl.length < 30 ? sl + '। ' : '') + d;
}
function vis(el) {
  try {
    var r = el.getBoundingClientRect(); if (r.width < 20 || r.height < 16) return false;
    var cs = el.ownerDocument.defaultView.getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none';
  } catch (e) { return false; }
}
function rectOf(el) {
  var r = el.getBoundingClientRect(), d = el.ownerDocument;
  if (d !== D) { var f = d.defaultView.frameElement; if (!f) return null; var fr = f.getBoundingClientRect(); return { left: r.left + fr.left, top: r.top + fr.top, width: r.width, height: r.height }; }
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}
function alive(my) { return G.open && G.id === my; }
function addT(t) { G.T.push(t); return t; }
function clearT() { G.T.forEach(clearTimeout); G.T = []; }
function wait(ms, my) { return new Promise(function (r) { setTimeout(r, ms); }).then(function () { return alive(my); }); }
function waitFor(fn, ms) {
  return new Promise(function (res) {
    var t0 = Date.now();
    (function p() { var v; try { v = fn(); } catch (e) { v = 0; } if (v) return res(v); if (Date.now() - t0 > ms) return res(null); setTimeout(p, 150); })();
  });
}

/* ---------- अभी कौन-सा पन्ना खुला है ---------- */
function pageNow() {
  var s = D.querySelector('#main>section.on'); if (!s) return null;
  var f = s.querySelector('iframe');
  if (f) { try { var d = f.contentDocument; if (d && d.body) return { doc: d, root: d.getElementById('app') || d.body, frame: f }; } catch (e) {} }
  return { doc: D, root: s, frame: null };
}
function pageReady() { var P = pageNow(); return P && P.root.children.length > 0 && (!P.frame || P.frame.dataset.ready === '1' || P.doc.readyState === 'complete') ? P : null; }
function isBack(el) { var oc = el.getAttribute('onclick') || ''; return /back\(|phoneBack/.test(oc) || /\bbk\b/.test(el.className || ''); }
function collect(root, max) {
  var out = [], H = (root.ownerDocument.defaultView || window).innerHeight;
  var all = root.querySelectorAll('button,[onclick],a[href],input:not([type=hidden]),select,textarea');
  for (var i = 0; i < all.length && out.length < max; i++) {
    var el = all[i];
    if (!vis(el) || isBack(el) || (el.closest && el.closest('[data-guide-skip]'))) continue;
    if (el.getBoundingClientRect().height > H * 0.6) continue;
    if (out.some(function (o) { return o.contains(el); })) continue;
    out.push(el);
  }
  return out;
}
function canEnter(el) {
  var oc = el.getAttribute('onclick') || '';
  if (el.ownerDocument !== D) return /^\s*nav\(/.test(oc);
  return /^\s*go\('(?!lg|ac|qr|home|par|pub|stu|dash)/.test(oc);
}

/* ---------- आवाज़ ---------- */
function pickVoice() {
  try { var v = speechSynthesis.getVoices() || []; return v.filter(function (x) { return /^hi/i.test(x.lang); })[0] || null; } catch (e) { return null; }
}
var NOVOICE = 'आवाज़ नहीं आ रही? इंटरनेट चालू रखें और मीडिया वॉल्यूम बढ़ाएँ। तब तक कैप्शन पढ़ते चलिए।';
var SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
var AU = null;
function noVoice(on) { var w = $('gd-w'); if (!w) return; if (on) w.textContent = NOVOICE; w.hidden = !on; }
function stopAudio() { try { if (AU) { AU.onended = AU.onerror = AU.onplaying = null; AU.pause(); } } catch (e) {} }
function cancelSpeech() { try { speechSynthesis.cancel(); } catch (e) {} stopAudio(); }
/* बटन दबाते ही एक ऑडियो खोल लो, ताकि फ़ोन बाद में भी आवाज़ चलने दे */
function unlockAudio() { try { if (!AU) AU = new Audio(); AU.src = SILENT; var pr = AU.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {} }
function chunks(t) {
  var parts = String(t).replace(/\s+/g, ' ').split(/(?<=[।.?!])\s*/), out = [], cur = '';
  parts.forEach(function (x) { if (!x) return; if ((cur + ' ' + x).length > 170 && cur) { out.push(cur); cur = x; } else cur = cur ? cur + ' ' + x : x; });
  if (cur) out.push(cur);
  return out.length ? out : [String(t)];
}
/* ऑनलाइन हिंदी आवाज़: फ़ोन की सेटिंग की ज़रूरत नहीं, बस इंटरनेट चाहिए */
function onlineSpeak(txt, ok, bad) {
  var list = chunks(txt), i = 0, dead = false;
  if (!AU) AU = new Audio();
  function fail() { if (dead) return; dead = true; stopAudio(); bad(); }
  function next() {
    if (dead) return;
    if (i >= list.length) { dead = true; ok(); return; }
    var guard = setTimeout(fail, 6000); addT(guard);
    AU.onplaying = function () { clearTimeout(guard); noVoice(false); };
    AU.onended = function () { clearTimeout(guard); next(); };
    AU.onerror = function () { clearTimeout(guard); fail(); };
    AU.src = 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=hi&q=' + encodeURIComponent(list[i++]);
    var pr = AU.play(); if (pr && pr.catch) pr.catch(function () { clearTimeout(guard); fail(); });
  }
  next();
}
function speak(txt, done) {
  var fin = (function () { var f = 0; return function () { if (!f) { f = 1; done(); } }; })();
  var est = Math.max(2600, txt.length * 95 + 1500);
  if (G.mute) { addT(setTimeout(fin, est)); return; }
  cancelSpeech();
  var hasSS = 'speechSynthesis' in window, v = hasSS ? pickVoice() : null;
  function online() { onlineSpeak(txt, fin, function () { noVoice(true); fin(); }); }
  addT(setTimeout(fin, est * 2.2 + 4000));
  if (!hasSS || !v) { addT(setTimeout(online, 150)); return; }   /* फ़ोन में हिंदी आवाज़ नहीं: सीधे ऑनलाइन */
  /* cancel के तुरंत बाद speak कई फ़ोन में चुपचाप गिर जाता है, इसलिए ज़रा रुककर बोलो */
  addT(setTimeout(function () {
    var started = false;
    try {
      var u = new SpeechSynthesisUtterance(txt);
      u.lang = 'hi-IN'; u.voice = v; u.rate = 0.92; u.volume = 1;
      u.onstart = function () { started = true; noVoice(false); };
      u.onend = fin; u.onerror = function () { if (!started) { cancelSpeech(); online(); } else fin(); };
      speechSynthesis.speak(u);
      addT(setTimeout(function () { if (!started) { cancelSpeech(); online(); } }, 2500));
    } catch (e) { online(); }
  }, 150));
}

/* ---------- एक स्टेप: घेरा + कैप्शन + आवाज़, पूरा होने तक रुको ---------- */
function place() {
  var s = $('gd-s'), f = $('gd-f'), c = $('gd-c'); if (!s) return;
  var t = G.tg, r = t && t.el ? rectOf(t.el) : null;
  if (!r || r.width < 1) { s.style.display = f.style.display = 'none'; c.style.top = '30%'; c.style.bottom = 'auto'; return; }
  var p = 6; s.style.display = f.style.display = 'block';
  s.style.left = r.left - p + 'px'; s.style.top = r.top - p + 'px'; s.style.width = r.width + 2 * p + 'px'; s.style.height = r.height + 2 * p + 'px';
  var H = window.innerHeight, below = r.top + r.height + 44 < H;
  f.style.left = Math.max(4, Math.min(window.innerWidth - 36, r.left + r.width / 2 - 14)) + 'px';
  f.style.top = below ? r.top + r.height - 4 + 'px' : r.top - 36 + 'px';
  if (r.top + r.height / 2 > H * 0.5) { c.style.top = 'calc(env(safe-area-inset-top,0px) + 10px)'; c.style.bottom = 'auto'; }
  else { c.style.bottom = 'calc(env(safe-area-inset-bottom,0px) + 10px)'; c.style.top = 'auto'; }
}
function begin() {
  var c = G.cur; if (!c) return; clearT(); c.min = c.sp = false; if (G.paused) return;
  addT(setTimeout(function () { c.min = true; chk(); }, Math.max(2200, c.text.length * 55 + 1200)));
  speak(c.say, function () { c.sp = true; chk(); });
}
function chk() { var c = G.cur; if (c && !G.paused && c.min && c.sp) addT(setTimeout(finish, 500)); }
function finish() { var c = G.cur; if (!c) return; G.cur = null; clearT(); cancelSpeech(); c.res(); }
function step(tg, text, say) {
  return new Promise(function (res) {
    if (tg && tg.el) { try { tg.el.scrollIntoView({ block: 'center' }); } catch (e) {} }
    G.tg = tg; G.n++; G.cur = { res: res, text: text, say: say || text };
    $('gd-n').textContent = 'स्टेप ' + G.n; $('gd-t').textContent = text;
    setTimeout(function () { place(); if (G.cur && G.cur.res === res) begin(); }, 300);
  });
}
function lab(el, extra) {
  var l = labelOf(el), d = desc(el, l);
  return { text: (l ? l + ': ' : '') + (extra || '') + d, say: spoken(l, (extra || '') + d) };
}
async function stepEl(my, el, extra) {
  if (!alive(my) || !el) return; var x = lab(el, extra); await step({ el: el }, x.text, x.say);
}

/* ---------- पन्ना पढ़ना: ऊपर वाले पन्ने पर हर चीज़, और ज़रूरत हो तो एक क़दम अंदर ---------- */
async function readSub(my) {
  if (!(await waitFor(pageReady, 4000)) || !alive(my)) return;
  var P = pageNow(), r = P.root, list = [];
  var bar = r.querySelector('.bar b'), fab = r.querySelector('.fab'), item = r.querySelector('.item');
  if (bar && vis(bar)) { var tl = labelOf(bar); var d = desc(bar, tl); await step({ el: bar }, 'यह «' + tl + '» का पन्ना है। ' + (d.indexOf('दबाने पर') < 0 ? d : ''), spoken(tl, 'का पन्ना। ' + (d.indexOf('दबाने पर') < 0 ? d : ''))); }
  if (fab && vis(fab)) list.push(fab);
  collect(r, 8).filter(function (e) { return e !== fab && e !== item && !(fab && fab.contains(e)) && !(item && item.contains(e)); }).slice(0, 2).forEach(function (e) { list.push(e); });
  if (item && vis(item)) list.push(item);
  for (var i = 0; i < Math.min(list.length, 4) && alive(my); i++) await stepEl(my, list[i]);
}
async function readPage(my, lim) {
  if (!(await waitFor(pageReady, 5000)) || !alive(my)) return;
  for (var i = 0; i < (lim || 8) && alive(my); i++) {
    var P = pageReady(); if (!P) return;
    var items = collect(P.root, 8); if (i >= items.length) return;
    var el = items[i];
    await stepEl(my, el); if (!alive(my)) return;
    if (canEnter(el)) {
      var doc = el.ownerDocument, before = typeof curTab !== 'undefined' ? curTab : null;
      el.click(); await wait(900, my); if (!alive(my)) return;
      await readSub(my); if (!alive(my)) return;
      try {
        if (doc !== D) { var w = doc.defaultView; if (w.root) w.root('home'); }
        else { if (typeof phoneBack === 'function') phoneBack(); if (typeof curTab !== 'undefined' && curTab !== before) go(before, true); }
      } catch (e) {}
      await wait(700, my);
    }
  }
}

/* ---------- पैरेंट की A से Z गाइड: हर टैब की असली चीज़ें, एक-एक करके ----------
   हर लाइन: [CSS-पहचान, वाक्य (या फ़ंक्शन), {post: बाद में क्या करें, w: कितनी देर रुकें}]
   पहचान न मिले (जैसे बच्चे की रसीद ही नहीं) तो वह स्टेप अपने आप छूट जाता है। */
var Q = '#p-par ';
/* हाज़िरी, फ़ीस और पढ़ाई के अंदर के पन्ने (होम के डिब्बों से खुलते हैं) */
var ATT_I = [
  [Q + '.pp-g2', 'ऊपर पूरे समय का हिसाब है: कितने दिन हाज़िर, कितने ग़ैर-हाज़िर, कितनी छुट्टियाँ और कितने अवकाश।'],
  [Q + '.pp-sel select', 'यहाँ से महीना चुनिए। उस महीने की हाज़िरी नीचे बदल जाएगी।'],
  [Q + '.pp-ring', 'यह चुने हुए महीने की हाज़िरी का प्रतिशत है।'],
  [Q + '.chips', 'यहाँ हर तारीख़ का एक डिब्बा है। उस दिन हाज़िर थे या ग़ैर-हाज़िर, यह रंग और निशान से पता चलता है।']
];
var FEE_I = [
  [Q + '.pp-g2', 'यहाँ अब तक की कुल जमा फ़ीस और बाक़ी फ़ीस दिखती है।'],
  [Q + '.pp-body > a.pp-b.pri', 'फ़ीस भरने का बटन यहाँ भी है। दबाते ही UPI ऐप खुल जाती है।'],
  [Q + '.pp-selrow', 'सब रसीदें चुनें दबाने पर सारी रसीदें एक साथ चुन ली जाती हैं।'],
  ['#ppfl', 'यह हर महीने की फ़ीस की सूची है: अवधि, जमा रक़म, छूट और रसीद। बाक़ी हो तो वह भी यहीं लिखा आता है। किसी पंक्ति की रसीद चुनने के लिए उसके शुरू वाले डिब्बे पर टैप करें।'],
  ['#ppfl button[onclick^="showRcp("]', 'हर पंक्ति में रसीद का बटन है। दबाते ही उसी महीने की रसीद खुलती है। अभी हम पहली रसीद खोलकर देखते हैं।', { post: function (el) { el.click(); }, w: 1000 }],
  ['#fzpr', 'यह रसीद है। इसमें अकादमी का नाम, बच्चे का नाम, फ़ीस की अवधि और जमा रक़म लिखी है।'],
  ['#fzpp', 'PDF बनाने के लिए यह बटन दबाइए। कुछ सेकंड में PDF तैयार हो जाती है।'],
  ['#fzht', 'PDF बन जाने के बाद यहाँ दो बटन आते हैं: PDF सेव करें, यानी फ़ोन में रख लें, और देखें। सेव करके उसे WhatsApp पर भेज सकते हैं।'],
  ['#fzcl', 'काम हो जाए तो बंद करें दबाकर वापस आ जाइए।', { post: function (el) { el.click(); } }],
  [Q + 'button[onclick="ppPdf(\'rec\')"]', 'चुनी हुई रसीदें: जो रसीदें ऊपर चुनी हों, उनकी PDF बनती है, हर रसीद अलग पन्ने पर।'],
  [Q + 'button[onclick="ppPdf(\'stm\')"]', 'चुने हुए महीने: चुनी हुई रसीदों का एक ही स्टेटमेंट बनता है, कम पन्नों में।'],
  [Q + 'button[onclick="ppFull()"]', 'पूरा स्टेटमेंट: दाख़िले से आज तक का सारा फ़ीस रिकॉर्ड एक ही PDF में। इसके लिए कुछ चुनना ज़रूरी नहीं।']
];
var EDU_I = [
  [Q + '.pp-g3', 'तीन गिनतियाँ हैं: बच्चा किस सबक़ तक पहुँचा, कितने सबक़ देखे और कितने सवाल हल किए।'],
  [Q + 'button[onclick^="openEdu("]', 'बच्चे की पढ़ाई यहाँ से खुलती है। घर पर बैठकर क़ायदा और सबक़ यहीं से पढ़ा सकते हैं।'],
  [Q + '.pp-rec', 'उस्ताद ने जो रिकॉर्ड लिखा है, वह यहाँ दिखता है।'],
  [Q + '.pp-rec .more summary', 'सारा रिकॉर्ड दबाइए, तो पुराने सारे नोट खुल जाएँगे।']
];
var backSaid = false;
async function closeOv(my) {
  var x = D.querySelectorAll('.rcv .rx');
  if (x.length) { x[x.length - 1].click(); await wait(700, my); }
}
async function backHome(my) {
  var b = D.querySelector(Q + '.pd-back');
  if (b) b.click(); else { try { ppTab('sum'); } catch (e) {} }
  await wait(900, my);
}
/* होम के डिब्बे से अंदर का पन्ना खोलो, उसकी चीज़ें समझाओ, फिर वापस होम पर आओ */
async function tabTour(my, tab, items) {
  try { ppTab(tab); } catch (e) {} await wait(1000, my); if (!alive(my)) return;
  if (!backSaid) { backSaid = true; await runItems(my, [[Q + '.pd-back', 'ऊपर वापस का तीर है। अंदर के किसी भी पन्ने से इसे दबाकर होम पर लौट आते हैं।']]); if (!alive(my)) return; }
  await runItems(my, items); if (!alive(my)) return;
  await backHome(my);
}
async function ovTour(my, open, items) {
  try { open(); } catch (e) {} await wait(1200, my); if (!alive(my)) return;
  await runItems(my, items); if (!alive(my)) return;
  await closeOv(my);
}
async function say(my, sel, text) { await runItems(my, [[sel, text]]); }

async function parentTour(my) {
  backSaid = false;
  if (typeof curTab !== 'undefined' && curTab !== 'par') { try { go('par', true); } catch (e) {} }
  try { if (typeof PV !== 'undefined' && PV.tab !== 'sum') ppTab('sum'); } catch (e) {}
  await wait(900, my); if (!alive(my)) return;

  /* ऊपर: बैनर, नाम, और ऊपर की पट्टी के बटन */
  await runItems(my, [
    [Q + '.pp-bn', 'यह अकादमी का बैनर है।'],
    [Q + '.pp-hd .kname', function (el) { return el.querySelector('select') ? 'यहाँ आपके बच्चे का नाम है। एक से ज़्यादा बच्चे हों तो यहीं से बच्चा बदल सकते हैं। बच्चा बदलते ही नीचे सब कुछ उसी बच्चे का हो जाता है।' : 'यहाँ आपके बच्चे का नाम दिखता है: ' + labelOf(el) + '। नीचे जो भी दिखता है, इसी बच्चे का है।'; }],
    [Q + '.phint', 'यहाँ लिखा है कि किसी भी डिब्बे की पूरी जानकारी देखने के लिए उस पर क्लिक करें। यानी नीचे के सारे डिब्बे बटन की तरह दबते हैं और उनके अंदर पूरी जानकारी खुलती है।'],
    ['#lgb', 'यह भाषा का बटन है। इससे उर्दू, हिंदी, रोमन या अंग्रेज़ी चुन सकते हैं। पूरा ऐप उसी भाषा में बदल जाता है।']
  ]);
  if (!alive(my)) return;
  var hc = $('hcal');
  if (hc && vis(hc)) {
    await step({ el: hc }, 'यह कैलेंडर का बटन है। दबाने पर इस महीने का कैलेंडर खुलता है, जिसमें हर तारीख़ के नीचे हिजरी तारीख़ भी लिखी होती है। आज की तारीख़ हरे रंग में दिखती है।'); if (!alive(my)) return;
    await ovTour(my, function () { openCal(); }, [['.rcv .rbar', 'यह कैलेंडर है। देखकर वापस जाने के लिए ऊपर का तीर दबाइए।']]);
  }
  if (!alive(my)) return;
  await runItems(my, [['#hbell', 'यह घंटी का बटन है। दबाने पर फ़ोन सूचनाओं की इजाज़त माँगता है। इजाज़त देने पर उस्ताद का पैग़ाम और याद दिलाने वाली सूचनाएँ फ़ोन पर आने लगती हैं।']]);
  if (!alive(my)) return;

  /* चार गोल बटन */
  await runItems(my, [['#pic', 'ये चार गोल बटन हैं। सबसे ज़रूरी चार चीज़ें यहाँ से एक ही दबाव में खुलती हैं। एक-एक करके देखते हैं।']]);
  if (!alive(my)) return;
  await say(my, '#pic .pp-ic:nth-child(1)', 'पहला: पूरा रिकॉर्ड। दबाने पर बच्चे की पढ़ाई का सारा रिकॉर्ड खुलता है। अभी इसे खोलकर देखते हैं।');
  if (!alive(my)) return;
  await tabTour(my, 'edu', EDU_I); if (!alive(my)) return;

  await say(my, '#pic .pp-ic:nth-child(2)', 'दूसरा: बच्चे की रिपोर्ट। दबाने पर बच्चे की पूरी तालीमी रिपोर्ट एक पन्ने पर खुलती है। अभी इसे खोलकर देखते हैं।');
  if (!alive(my)) return;
  try { nisPdf(String(PV.sid)); } catch (e) {} await wait(2200, my); if (!alive(my)) return;
  await runItems(my, [
    ['#rcp .np button', 'सबसे ऊपर चुन सकते हैं कि रिपोर्ट फ़ोन की स्क्रीन के हिसाब से दिखे, या A4 काग़ज़ के हिसाब से।'],
    ['#rcp .sheet', 'यह बच्चे की रिपोर्ट है। इसमें बच्चे की तालीमी तरक़्क़ी लिखी है।'],
    ['#rcp button[onclick="window.print()"]', 'PDF बटन दबाने पर रिपोर्ट PDF बनकर फ़ोन में सेव हो सकती है। फिर उसे WhatsApp पर भेज सकते हैं।']
  ]);
  try { var rr = D.getElementById('rcp'); if (rr) rr.remove(); } catch (e) {}
  await wait(600, my); if (!alive(my)) return;

  await say(my, '#pic .pp-ic:nth-child(3)', 'तीसरा: मुफ़ीद बातें। उस्ताद की भेजी काम की बातें यहाँ खुलती हैं।');
  if (!alive(my)) return;
  await ovTour(my, function () { openBulb(); }, [['.rcv .rbar', 'यहाँ उस्ताद की भेजी सारी मुफ़ीद बातें सूची में दिखती हैं। पढ़कर ऊपर के तीर से वापस आइए।']]);
  if (!alive(my)) return;

  await say(my, '#pic .pp-ic:nth-child(4)', 'चौथा: महफ़ूज़ात। बच्चे ने जो याद किया है, वह यहाँ खुलता है।');
  if (!alive(my)) return;
  await ovTour(my, function () { openMahfuzat(); }, [['.rcv .rbar', 'यहाँ बच्चे के याद किए हुए महफ़ूज़ात तारीख़ के साथ दिखते हैं। पूरी सूची और इतिहास यहीं मिलता है।']]);
  if (!alive(my)) return;

  /* नीचे के डिब्बे: हर एक को दबाकर अंदर का पन्ना */
  await say(my, Q + '.pdc[onclick="ppTab(\'att\')"]', 'यह आज की हाज़िरी का डिब्बा है। इसमें आज की हाज़िरी का हाल लिखा है: हाज़िर, ग़ैर-हाज़िर, छुट्टी, या अभी नहीं लगी। इसे दबाने पर हाज़िरी का पूरा पन्ना खुलता है। अभी खोलते हैं।');
  if (!alive(my)) return;
  await tabTour(my, 'att', ATT_I); if (!alive(my)) return;

  await say(my, Q + '.pdc[onclick="ppTab(\'fee\')"]', 'यह फ़ीस का डिब्बा है। सब जमा हो तो हरा निशान और अगली फ़ीस की तारीख़ दिखती है। बाक़ी हो तो रक़म दिखती है। इसे दबाने पर फ़ीस का पूरा पन्ना खुलता है।');
  if (!alive(my)) return;
  await runItems(my, [
    [Q + '#pdp a.pp-b', 'फ़ीस बाक़ी हो तो यहाँ फ़ीस पे करें का बटन आता है। दबाते ही आपकी UPI ऐप खुलेगी और रक़म पहले से भरी आएगी।'],
    [Q + '#pdp summary', 'अगर बटन न चले, तो यहाँ दबाइए। QR और UPI ID खुल जाएगी।', { post: function (el) { el.parentNode.open = true; } }],
    [Q + '#pdp .pp-upi', 'QR स्कैन करके, या UPI ID कॉपी करके, अपनी UPI ऐप से फ़ीस भेजें। भेजने के बाद स्क्रीनशॉट WhatsApp पर भेज दें।', { post: function (el) { el.open = false; } }]
  ]);
  if (!alive(my)) return;
  await tabTour(my, 'fee', FEE_I); if (!alive(my)) return;

  await say(my, Q + '.pdc.t-te', 'यह इस महीने की हाज़िरी का डिब्बा है। पट्टी जितनी भरी हो, उतने प्रतिशत हाज़िरी है। इसे दबाने पर भी हाज़िरी का वही पन्ना खुलता है।');
  if (!alive(my)) return;

  await say(my, Q + '.pdc.t-bl', 'यह नमाज़ की हाज़िरी का डिब्बा है। पाँच गोल निशान बताते हैं कि आज की पाँच में से कितनी नमाज़ें पढ़ीं। इसे दबाने पर पूरा हिसाब खुलता है।');
  if (!alive(my)) return;
  await ovTour(my, function () { parDet('nmz'); }, [
    ['#pn_m', 'यहाँ से महीना चुनिए। उस महीने की नमाज़ों का हिसाब नीचे बदल जाएगा।'],
    ['#pn_s', 'यहाँ उस महीने में पढ़ी हुई नमाज़ें कुल में से लिखी हैं, प्रतिशत के साथ।'],
    ['#pn_l', 'यहाँ हर दिन की पाँचों नमाज़ें हैं। हरा सही का निशान मतलब पढ़ी, और लाल का निशान मतलब नहीं पढ़ी।']
  ]);
  if (!alive(my)) return;

  await say(my, Q + '.pdc[onclick="parDet(\'m\')"]', 'यह उस्ताद के पैग़ाम का डिब्बा है। उस्ताद ने जो ज़रूरी बात लिखी हो, वह यहाँ दिखती है। इसे दबाने पर सारे पैग़ाम खुलते हैं।');
  if (!alive(my)) return;
  await ovTour(my, function () { parDet('m'); }, [['.rcv .rbar', 'यहाँ उस्ताद के भेजे सारे पैग़ाम तारीख़ के साथ दिखते हैं।']]);
  if (!alive(my)) return;

  var rx = D.querySelector(Q + '#pdx .pdt[onclick^="parDet("]');
  if (rx && vis(rx)) {
    await step({ el: rx }, 'ये उस्ताद के लिखे रिकॉर्ड के डिब्बे हैं, जैसे महाना सबक़, इम्तिहान और तालीमी प्लान। उस्ताद जब जो लिखते हैं, वह यहाँ आ जाता है। किसी भी डिब्बे को दबाने पर उसकी पूरी सूची खुलती है।'); if (!alive(my)) return;
    await ovTour(my, function () { rx.click(); }, [['.rcv .rbar', 'यहाँ उस्ताद का लिखा पूरा रिकॉर्ड तारीख़ के साथ है, सबसे नया सबसे ऊपर।']]);
    if (!alive(my)) return;
  }
  await say(my, Q + '#mhc', 'यह महफ़ूज़ात का डिब्बा है। इसमें बच्चे के सबसे ताज़ा याद किए तीन महफ़ूज़ात तारीख़ के साथ दिखते हैं। दबाने पर पूरा पन्ना खुलता है।');
  if (!alive(my)) return;

  await say(my, Q + '.pdc[onclick="ppTab(\'edu\')"]', 'यह तालीमी तरक़्क़ी का डिब्बा है। नूरानी क़ायदा, अम्मा पारा, क़ुरआन, उर्दू और दीनी किताबें और महफ़ूज़ात की अलग-अलग पट्टियाँ हैं। पट्टी जितनी भरी, उतनी पढ़ाई पूरी। दबाने पर पूरा रिकॉर्ड खुलता है।');
  if (!alive(my)) return;

  await runItems(my, [
    [Q + 'a.pd-wa', 'उस्ताद से कुछ पूछना हो तो यह हरा बटन दबाइए। सीधे WhatsApp खुल जाएगा और बच्चे का नाम पहले से लिखा आएगा।'],
    [Q + 'button.pd-pdf', 'यह PDF बटन बच्चे की रिपोर्ट बनाता है। यह वही रिपोर्ट है जो ऊपर के दूसरे गोल बटन से खुली थी।']
  ]);
  if (!alive(my)) return;

  var ab = $('n-aca');
  if (alive(my) && ab && vis(ab)) {
    await step({ el: ab }, 'तालीम: यहाँ अकादमी की जानकारी और मुफ़्त तालीम है। चलिए इसे भी खोलकर देखते हैं।'); if (!alive(my)) return;
    ab.click(); await wait(900, my); await pubTour(my, 'parent'); if (!alive(my)) return;
    var nb = $('n-par'); if (nb) nb.click(); await wait(600, my);
  }
}

/* ---------- स्क्रिप्ट चलाने वाला: हर लाइन [CSS-पहचान, वाक्य, {post, w}]; टैब बदलने का काम tabFn करता है ---------- */
async function runItems(my, items) {
  for (var j = 0; j < items.length && alive(my); j++) {
    var it = items[j], el = D.querySelector(it[0]);
    if (!el || !vis(el)) continue;
    var o = it[2] || {}, tx = typeof it[1] === 'function' ? it[1](el) : it[1];
    await step({ el: el }, tx, tx); if (!alive(my)) return;
    if (o.post) { try { o.post(el); } catch (e) {} await wait(o.w || 600, my); }
  }
}
async function runScript(my, SC, tabFn) {
  for (var s = 0; s < SC.length && alive(my); s++) {
    var sc = SC[s];
    if (sc[0]) { try { tabFn(sc[0]); } catch (e) {} await wait(700, my); }
    await runItems(my, sc[1]);
  }
}

/* ---------- आम आगंतुक, फ़ीस का लिंक खोलकर (बिना लॉग-इन) ----------
   यहाँ सिर्फ़ फ़ीस का टैब खुला है। सारांश, हाज़िरी और पढ़ाई पर ताला है और लॉग-इन से खुलते हैं। */
var F = '#p-fee0 ';
var GSCRIPT = [
 ['fee', [
  [F + '.pp-hd .kname', function (el) { return 'यहाँ उस बच्चे का नाम है जिसका फ़ीस रिकॉर्ड इस लिंक में खुला है: ' + labelOf(el) + '।'; }],
  [F + '.pp-tabs', 'नीचे चार टैब हैं: सारांश, हाज़िरी, फ़ीस और पढ़ाई। लॉग-इन के बिना सिर्फ़ फ़ीस का टैब खुलता है। बाक़ी तीन पर ताले का निशान है।'],
  [F + '.pp-g2', 'ऊपर अब तक की कुल जमा फ़ीस और बाक़ी फ़ीस दिखती है।'],
  [F + '.pp-c.ok', 'अगर कोई फ़ीस बाक़ी न हो, तो यहाँ हरा संदेश आता है।'],
  [F + '.pp-c[style*="font-size:14px"]', 'फ़ीस बाक़ी हो तो यहाँ बाक़ी महीने और हर महीने की रक़म लिखी आती है।'],
  [F + 'a.pp-b.pri[href^="upi:"]', 'फ़ीस पे करें बटन दबाते ही आपकी UPI ऐप खुलेगी और रक़म पहले से भरी आएगी।'],
  [F + '.pp-upi summary', 'अगर बटन न चले, तो यहाँ दबाइए। QR और UPI ID खुल जाएगी।', { post: function (el) { el.parentNode.open = true; } }],
  [F + '.pp-upi', 'QR स्कैन करके, या UPI ID कॉपी करके, अपनी UPI ऐप से फ़ीस भेजें।'],
  ['#fzcp', 'UPI ID कॉपी करने का बटन। भेजने के बाद स्क्रीनशॉट उस्ताद को WhatsApp कर दें।', { post: function (el) { var d = el.closest('details'); if (d) d.open = false; } }],
  [F + '.pp-selrow', 'सब चुनें दबाने पर सारे महीने एक साथ चुन लिए जाते हैं।'],
  ['#fzfl', 'यह हर महीने की फ़ीस की सूची है: अवधि, जमा रक़म, छूट और रसीद। किसी महीने को चुनने के लिए उसके शुरू वाले डिब्बे पर टैप करें।'],
  ['#fzfl button[onclick^="fzRc("]', 'हर पंक्ति में रसीद का बटन है। दबाते ही उसी महीने की रसीद खुलती है। अभी हम पहली रसीद खोलकर देखते हैं।', { post: function (el) { el.click(); }, w: 1000 }],
  ['#fzpr', 'यह रसीद है। इसमें अकादमी का नाम, बच्चे का नाम, फ़ीस की अवधि और जमा रक़म लिखी है।'],
  ['#fzpp', 'PDF बनाने के लिए यह बटन दबाइए। कुछ सेकंड में PDF तैयार हो जाती है।'],
  ['#fzht', 'PDF बन जाने के बाद नीचे PDF सेव करें का लिंक आता है। उसे दबाकर PDF फ़ोन में रख लें, फिर WhatsApp पर भेज सकते हैं।'],
  ['#fzcl', 'काम हो जाए तो बंद करें दबाकर वापस आ जाइए।', { post: function (el) { el.click(); } }],
  [F + 'button[onclick="fzB2()"]', 'चुनी हुई रसीदें: जो महीने ऊपर चुने हों, उनकी रसीदें बनती हैं, हर रसीद अलग पन्ने पर।'],
  [F + 'button[onclick="fzB1()"]', 'चुने हुए महीने: चुने हुए महीनों का एक ही स्टेटमेंट बनता है, कम पन्नों में।'],
  [F + 'button[onclick="fzFull()"]', 'पूरा स्टेटमेंट: दाख़िले से आज तक का सारा फ़ीस रिकॉर्ड एक ही PDF में। इसके लिए कुछ चुनना ज़रूरी नहीं।']
 ]],
 ['sum', [
  [F + '.pp-c.ctr', 'सारांश टैब पर ताला है। लॉग-इन करने पर यहाँ आज की हाज़िरी, फ़ीस की हालत, उस्ताद के पैग़ाम और बच्चे की ताज़ा रिपोर्ट दिखती है।'],
  [F + '#fzm', 'लॉग-इन के लिए यहाँ अपना मोबाइल नंबर लिखिए। वही नंबर, जो अकादमी में बच्चे के दाख़िले के समय दिया था।'],
  [F + '#fzp', 'यहाँ उस्ताद से मिला 6 अंक का PIN लिखिए। PIN न हो तो उस्ताद से माँग लें।'],
  [F + 'button[onclick="fzLogin()"]', 'पूरी रिपोर्ट देखें दबाते ही आप पैरेंट के रूप में लॉग-इन हो जाते हैं। फिर बच्चे की हाज़िरी, पढ़ाई और पूरी रिपोर्ट खुल जाती है।']
 ]],
 ['att', [
  [F + '.pp-c.ctr', 'हाज़िरी टैब पर भी ताला है। लॉग-इन के बाद यहाँ महीने-दर-महीने हाज़िरी, हाज़िर, ग़ैर-हाज़िर और छुट्टी की गिनती, और पूरा कैलेंडर दिखता है।']
 ]],
 ['edu', [
  [F + '.pp-c.ctr', 'पढ़ाई टैब पर भी ताला है। लॉग-इन के बाद यहाँ पढ़ाई की तरक़्क़ी, उस्ताद का लिखा रिकॉर्ड, इम्तिहान और उस्ताद की राय दिखती है।']
 ]]
];
async function feeLinkTour(my) {
  if (typeof curTab !== 'undefined' && curTab !== 'fee0') { try { go('fee0', true); } catch (e) {} }
  await wait(700, my);
  await runScript(my, GSCRIPT, function (x) { fzTab(x); });
  try { FZ.sel = []; fzTab('fee'); } catch (e) {}
  await wait(500, my);
}

/* ---------- खुला पन्ना (तालीम और अकादमी की जानकारी): 12 गोल बटन, हर एक को खोलकर ---------- */
/* ---------- 12 पन्नों के अंदर की असली चीज़ें (तालीम वाले पन्ने से) ---------- */
function T1(x) { return x; }
var HBV = [
 ['v-courses', [
  ['.course', 'हर कोर्स का एक अलग डिब्बा है: नूरानी क़ायदा, नाज़िरा क़ुरआन, हिफ़्ज़े क़ुरआन वग़ैरह। हर डिब्बे में कोर्स का नाम और छोटा परिचय है।'],
  ['.course .cta:not(.alt)', 'मुकम्मल तफ़सील दबाने पर उस कोर्स की पूरी जानकारी खुलती है।'],
  ['.course .cta.alt', 'WhatsApp दबाकर सीधे उस्ताद से उस कोर्स के बारे में बात करें।']
 ]],
 ['v-rules', [['ul.tick', 'यहाँ मकतब के सारे उसूल सूची में लिखे हैं, जैसे लिबास, हाज़िरी, फ़ीस जमा करने का समय, इम्तिहान और सबक़ घर पर पढ़कर आना।']]],
 ['v-time', [
  ['p', 'यहाँ दाख़िले, पढ़ाई के दिनों और फ़ीस की जानकारी है।'],
  ['ul.tick', 'सुबह, दोपहर और शाम के बैच का समय यहाँ लिखा है।'],
  ['.note', 'इनके अलावा किसी और समय का बैच चाहिए हो, तो अकादमी से राबिता करें।'],
  ['button[data-adm]', 'दाख़िला फ़ॉर्म दबाकर नए दाख़िले की जानकारी भेज सकते हैं।']
 ]],
 ['v-fee', [
  ['p', 'फ़ीस कब तक जमा करनी है और कैसे, यह यहाँ लिखा है।'],
  ['#upi', 'यह अकादमी की UPI ID है।'],
  ['#copy', 'UPI ID कॉपी करें दबाकर ID कॉपी कर लें, फिर अपनी UPI ऐप में डालें।'],
  ['.qr', 'या इस QR कोड को अपनी UPI ऐप से स्कैन करके फ़ीस भेजें।'],
  ['.note', 'फ़ीस भेजने के बाद स्क्रीनशॉट WhatsApp पर भेज दें।']
 ]],
 ['v-sabaq', [['ul.tick', 'यहाँ सबक़ याद करने के आठ आसान उसूल सूची में लिखे हैं, जिन्हें बच्चे से घर पर कराना है।']]],
 ['v-nisab', [
  ['table.tbl', 'यह तीन साल का निसाब है। हर जमाअत के सामने किताब और महफ़ूज़ात लिखे हैं।'],
  ['.note', 'हर बच्चे की रफ़्तार अलग होती है, इसलिए समय थोड़ा कम-ज़्यादा हो सकता है।']
 ]],
 ['v-modes', [['.mode', 'पढ़ाई के तीन तरीक़े हैं: मकतब में, घर पर ट्यूशन और ऑनलाइन। हर तरीक़े का अलग डिब्बा है, जिसमें उसकी जानकारी लिखी है।']]],
 ['v-books', [
  ['#bk', 'यहाँ किताबों की सूची आती है। हर किताब के साथ पढ़ें और डाउनलोड के बटन होते हैं। सूची इंटरनेट से आती है, इसलिए कुछ सेकंड लग सकते हैं।'],
  ['a.cta.alt', 'पूरा फ़ोल्डर खोलें दबाकर सारी किताबें Google Drive में देख सकते हैं।']
 ]],
 ['v-videos', [['#vopts', 'यहाँ वीडियो की तीन सूचियाँ हैं। किसी भी सूची को दबाने पर उसके वीडियो खुलते हैं, और YouTube पर पूरी प्लेलिस्ट भी देख सकते हैं।']]],
 ['v-faq', [['details', 'यह सवाल-जवाब का पन्ना है। किसी भी सवाल पर टैप करने से उसका जवाब खुल जाता है। अभी हमने पहला सवाल खोला है।', { post: function (el) { el.open = true; } }]]],
 ['v-fb', [
  ['#ff', 'यहाँ अपना नाम, मोबाइल नंबर और अपना मशवरा लिखिए।'],
  ['#ff button[type=submit]', 'मशवरा भेजें दबाने पर आपका संदेश WhatsApp के रास्ते अकादमी तक पहुँचता है।']
 ]],
 null
];
async function frameSteps(my, v) {
  if (!v) return;
  await waitFor(pageReady, 4000); if (!alive(my)) return;
  await wait(500, my); if (!alive(my)) return;
  for (var j = 0; j < v[1].length && alive(my); j++) {
    var P = pageNow(); if (!P || !P.frame) return;
    var it = v[1][j], el = null;
    try { el = P.doc.querySelector('#' + v[0] + ' ' + it[0]); } catch (e) {}
    if (!el || !vis(el)) continue;
    await step({ el: el }, it[1], it[1]); if (!alive(my)) return;
    if (it[2] && it[2].post) { try { it[2].post(el); } catch (e) {} await wait(600, my); }
  }
}

var HBS = [
 'हमारे कोर्सेज़: अकादमी में कौन-कौन से कोर्स पढ़ाए जाते हैं।',
 'मकतब के उसूल: क्लास के नियम और उसूल।',
 'औक़ात व दाख़िला: क्लास का समय और दाख़िले की जानकारी।',
 'फ़ीस की अदायगी: फ़ीस की जानकारी और भरने का तरीक़ा।',
 'सबक़ याद करने का तरीक़ा: बच्चे को सबक़ आसानी से याद कराने के तरीक़े।',
 'तीन साला निसाब: तीन साल का पूरा पाठ्यक्रम, साल-दर-साल।',
 'होम ट्यूशन व ऑनलाइन: घर पर या ऑनलाइन पढ़ाई की जानकारी।',
 'किताबें: पढ़ाई की किताबें।',
 'वीडियोज़: पढ़ाई के वीडियो।',
 'सवाल व जवाब: अक्सर पूछे जाने वाले सवाल और उनके जवाब।',
 'मशवरा व राय: अपनी राय या सुझाव अकादमी को भेजें।',
 'उर्दू सीखें: उर्दू सीखने के पाठ। यह सबसे आख़िर में खुलता है, इसलिए अभी इसे खोलकर नहीं दिखा रहे।'
];
async function pubTour(my, role) {
  var home = role === 'parent' ? 'aca' : 'pub';
  if (!role) {
    var nb = $('n-pub');
    if (nb && vis(nb)) {
      await step({ el: nb }, 'यह मुख्य पन्ना है। यहाँ बिना लॉग-इन के अकादमी की सारी जानकारी और मुफ़्त तालीम मिलती है।'); if (!alive(my)) return;
      nb.click(); await wait(900, my);
    }
  }
  await runItems(my, [['#p-pub .bn', 'यह अकादमी का बैनर है।']]);
  var n = D.querySelectorAll('#p-pub .g12 button').length;
  for (var i = 0; i < n && alive(my); i++) {
    var b = D.querySelectorAll('#p-pub .g12 button')[i]; if (!b || !vis(b)) continue;
    var tx = HBS[i] || lab(b).text;
    await step({ el: b }, tx, tx); if (!alive(my)) return;
    if (i === HBS.length - 1) continue;
    b.click(); await wait(1500, my); if (!alive(my)) return;
    await frameSteps(my, HBV[i]);
    if (!alive(my)) return;
    try { go(home, true); } catch (e) {} await wait(700, my);
  }
  await runItems(my, [
   ['#p-pub a.btn.wa', 'सीधे WhatsApp पर अकादमी से बात करें। दाख़िले या फ़ीस के सवाल यहीं पूछ सकते हैं।'],
   ['#p-pub #abt', 'यहाँ अकादमी का नाम, क्या पढ़ाया जाता है और पता लिखा है।'],
   ['#p-pub a[aria-label="YouTube"]', 'हमारा YouTube चैनल यहाँ से खुलता है।'],
   ['#p-pub a[aria-label="Facebook"]', 'हमारा Facebook पेज यहाँ से खुलता है।']
  ]);
}

/* ---------- आम आगंतुक का लॉग-इन पन्ना (पैरेंट और टीचर) ---------- */
async function loginTour(my) {
  var lg = $('n-lg');
  if (lg && vis(lg)) {
    await step({ el: lg }, 'हाज़िरी व फ़ीस: माता-पिता यहाँ से लॉग-इन करते हैं। इसे दबाकर देखते हैं।'); if (!alive(my)) return;
    lg.click(); await wait(1000, my);
    await runItems(my, [
     ['#blurb', 'यहाँ लिखा है कि लॉग-इन करके बच्चे की हाज़िरी, फ़ीस, पढ़ाई और पूरी रिपोर्ट देख सकते हैं।'],
     ['#pm', 'यहाँ अपना 10 अंक का मोबाइल नंबर लिखिए। वही नंबर, जो अकादमी में बच्चे के दाख़िले के समय दिया था।'],
     ['#pp', 'यहाँ उस्ताद से मिला PIN लिखिए। PIN न हो तो उस्ताद से माँग लें।'],
     ['#lform .btn', 'लॉग-इन दबाइए। सही नंबर और PIN होने पर बच्चे का पूरा पन्ना खुल जाएगा।'],
     ['#lform .mu', 'PIN के बारे में ज़रूरी बात यहाँ लिखी है।']
    ]);
    try { phoneBack(); } catch (e) {} await wait(800, my);
  }
  var ac = $('n-ac');
  if (alive(my) && ac && vis(ac)) await step({ el: ac }, 'खाता: यह टीचर के लिए है। टीचर अपने PIN से यहाँ से लॉग-इन करते हैं। माता-पिता को इसकी ज़रूरत नहीं।');
}

/* ---------- गाइड चलते समय फ़ोन की स्क्रीन बंद न हो ---------- */
var WL = null;
async function keepOn() {
  try {
    if (!('wakeLock' in navigator) || WL) return;
    WL = await navigator.wakeLock.request('screen');
    WL.addEventListener('release', function () { WL = null; });
  } catch (e) { WL = null; }
}
function letOff() { try { if (WL) WL.release(); } catch (e) {} WL = null; }
D.addEventListener('visibilitychange', function () { if (G.open && D.visibilityState === 'visible') keepOn(); });

/* ---------- पूरा टूर ---------- */
async function tour() {
  if (!forWho()) return;
  unlockAudio();
  try { if ('speechSynthesis' in window) { speechSynthesis.getVoices(); var u0 = new SpeechSynthesisUtterance(' '); u0.volume = 0; speechSynthesis.speak(u0); } } catch (e) {}
  G.id++; var my = G.id; G.open = true; G.paused = false; G.n = 0; keepOn(); ui(); $('gd-o').hidden = false; $('gd-p').textContent = '⏸';
  try { localStorage.setItem('alnoor_guide_seen', '1'); } catch (e) {}
  G.pi = setInterval(place, 250);
  var start = typeof curTab !== 'undefined' ? curTab : null, par = sess.role === 'parent', fz = sess.role === 'guest' && typeof FZ !== 'undefined' && !!FZ.id;
  async function head() {
    var hd = [$('lgb'), $('gear')];
    for (var h = 0; h < hd.length; h++) if (alive(my) && hd[h] && vis(hd[h])) await stepEl(my, hd[h]);
  }
  try {
    await step(null, 'अस्सलामु अलैकुम! यह अल-नूर अकादमी की गाइड है। आइए ऐप के हर हिस्से को एक-एक करके देखते हैं।');
    if (par) { await parentTour(my); await head(); }
    else if (fz) { await head(); await feeLinkTour(my); await pubTour(my); }
    else { await head(); var pl = $('plb'); if (alive(my) && pl && vis(pl)) await step({ el: pl }, 'पैरेंट लॉग-इन: यहाँ से भी माता-पिता लॉग-इन कर सकते हैं।'); await pubTour(my); await loginTour(my); }
    if (alive(my)) await step({ el: $('gd-b') }, 'बस इतना ही! कोई बात दोबारा देखनी हो तो यह गाइड बटन फिर दबा दें।');
  } catch (e) { try { console.warn('guide', e); } catch (x) {} }
  if (G.id === my) stop(start);
}
function stop(home) {
  letOff();
  G.id++; G.open = false; clearT(); clearInterval(G.pi); G.tg = null;
  cancelSpeech();
  if (G.cur) { var c = G.cur; G.cur = null; c.res(); }
  var o = $('gd-o'); if (o) o.hidden = true;
  try { if (typeof FZ !== 'undefined' && FZ.id && typeof sess !== 'undefined' && sess && sess.role === 'guest') { FZ.sel = []; if (typeof fzTab === 'function') fzTab('fee'); } } catch (e) {}
  try { var z = $('fzov'); if (z && z.style.display === 'block') z.style.display = 'none'; } catch (e) {}
  try { if (typeof PV !== 'undefined' && typeof sess !== 'undefined' && sess && sess.role === 'parent') { PV.sel = []; if (typeof ppTab === 'function') ppTab('sum'); } } catch (e) {}
  try {
    var f = D.getElementById('f-mgmt'); if (f && f.contentWindow && f.contentWindow.root && typeof sess !== 'undefined' && sess && sess.role === 'teacher') f.contentWindow.root('home');
    if (typeof sess !== 'undefined' && sess && typeof HOME !== 'undefined') go(HOME[sess.role], true);
  } catch (e) {}
}

/* ---------- बटन और परदा ---------- */
var CSS = '#gd-b{position:fixed;left:10px;z-index:2147482000;height:40px;padding:0 14px;border-radius:20px;border:2px solid #c9a24a;background:#2a651b;color:#fff;font:600 14px system-ui,sans-serif;display:flex;align-items:center;gap:6px}' +
  '#gd-b.new{animation:gdp 1.3s infinite}@keyframes gdp{50%{box-shadow:0 0 0 7px rgba(201,162,74,.35)}}' +
  '#gd-o{position:fixed;inset:0;z-index:2147483000;background:transparent;direction:ltr}#gd-o[hidden]{display:none}' +
  '#gd-s{position:absolute;display:none;border:3px solid #c9a24a;border-radius:12px;box-shadow:0 0 0 9999px rgba(0,0,0,.55);transition:all .3s;pointer-events:none}' +
  '#gd-f{position:absolute;display:none;font-size:28px;line-height:1;pointer-events:none;animation:gdf .9s infinite}@keyframes gdf{50%{transform:translateY(7px)}}' +
  '#gd-c{position:absolute;left:10px;right:10px;background:#fffdf5;color:#14341f;border:2px solid #c9a24a;border-radius:14px;padding:12px 14px;font:16px/1.5 "Noto Sans Devanagari",system-ui,sans-serif;max-width:520px;margin:0 auto}' +
  '#gd-n{font-size:12px;color:#6b6b55;margin-bottom:2px}#gd-t{min-height:48px}#gd-w{font-size:12px;color:#a32d2d;margin-top:4px}' +
  '#gd-k{display:flex;gap:8px;margin-top:10px}#gd-k button{flex:1;height:40px;border-radius:10px;border:1px solid #2a651b;background:#fff;color:#14341f;font:600 14px system-ui,sans-serif}' +
  '#gd-k #gd-z{flex:none;width:44px;background:#2a651b;color:#fff}';
function ui() {
  if ($('gd-o') || !D.body) return;
  var st = D.createElement('style'); st.textContent = CSS; D.head.appendChild(st);
  var o = D.createElement('div'); o.id = 'gd-o'; o.hidden = true;
  o.innerHTML = '<div id="gd-s"></div><div id="gd-f">👆</div><div id="gd-c"><div id="gd-n"></div><div id="gd-t"></div><div id="gd-w" hidden>इस फ़ोन में हिंदी आवाज़ नहीं मिली। फ़ोन की सेटिंग में Text-to-speech से हिंदी डाउनलोड करें।</div><div id="gd-k"><button type="button" id="gd-p">⏸</button><button type="button" id="gd-x">आगे ⏭</button><button type="button" id="gd-m">🔊</button><button type="button" id="gd-z" aria-label="बंद">✕</button></div></div>';
  D.body.appendChild(o);
  var b = D.createElement('button'); b.id = 'gd-b'; b.type = 'button'; b.hidden = true; b.innerHTML = '<span>?</span><span>गाइड</span>';
  try { if (!localStorage.getItem('alnoor_guide_seen')) b.className = 'new'; } catch (e) {}
  b.onclick = function () { G.open ? stop() : tour(); }; D.body.appendChild(b);
  $('gd-p').onclick = function () { G.paused = !G.paused; this.textContent = G.paused ? '▶' : '⏸'; if (G.paused) { clearT(); cancelSpeech(); } else begin(); };
  $('gd-x').onclick = finish;
  $('gd-m').onclick = function () { G.mute = !G.mute; this.textContent = G.mute ? '🔇' : '🔊'; if (G.mute) { cancelSpeech(); } begin(); };
  $('gd-z').onclick = function () { stop(); };
  setInterval(function () {
    var sh = $('shell'), n = $('nav'), on = sh && !sh.hidden && !G.open && forWho();
    b.hidden = !on; if (on && n) b.style.bottom = n.offsetHeight + 12 + 'px';
  }, 700);
  try { if ('speechSynthesis' in window) { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = function () { speechSynthesis.getVoices(); }; } } catch (e) {}
}
function init() { if (D.body) ui(); }
if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();

window.Guide = {
  start: tour, stop: stop,
  add: function (re, text, labelOnly) { DICT.unshift([re, text, labelOnly ? 1 : 0]); },
  _t: { norm: norm, desc: desc, spoken: spoken }
};
})();
