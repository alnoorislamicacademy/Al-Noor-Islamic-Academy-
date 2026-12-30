/* नमाज़ के वक़्त + क़िबला-नुमा। टीचर की Settings में। ऐप का डेटा नहीं बदलता।
   बाद में तालीम पन्ने पर ले जाना हो तो window.openNamaz() को वहाँ के बटन से चलाएँ। */
(function () {
  var LIB = 'https://cdn.jsdelivr.net/npm/adhan@4.4.3/lib/bundles/adhan.umd.min.js';
  var KEY = 'alnoorNamaz';
  var I = { ur: 0, hi: 1, ro: 2, en: 3 };
  function lang() { try { return LG in I ? LG : 'ur'; } catch (e) { return 'ur'; } }
  function T(a) { return a[I[lang()]]; }
  var NAMES = {
    fajr: ['فجر', 'फ़ज्र', 'Fajr', 'Fajr'], sunrise: ['طلوع آفتاب', 'सूरज निकलना', 'Sooraj nikalna', 'Sunrise'],
    dhuhr: ['ظہر', 'ज़ुहर', 'Zuhr', 'Dhuhr'], asr: ['عصر', 'अस्र', 'Asr', 'Asr'],
    maghrib: ['مغرب', 'मग़रिब', 'Maghrib', 'Maghrib'], isha: ['عشاء', 'इशा', 'Isha', 'Isha'] };
  var s = { lat: null, lng: null, hanafi: true, adj: {} };
  try { Object.assign(s, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var day = null, locFail = false, head = null;

  var css = document.createElement('style');
  css.textContent =
    '#nzBox{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:14px}' +
    '#nzCard{background:#fff;color:#14261d;width:100%;max-width:370px;max-height:100%;overflow:auto;border-radius:14px;padding:14px}' +
    '#nzCard h3{margin:0 0 8px;color:#0b5d3b}#nzCard p{margin:6px 0}' +
    '.nzRow{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #dde5e0}.nzRow b{flex:1}' +
    '#nzCard button{border:1px solid #0b5d3b;background:#fff;color:#0b5d3b;border-radius:8px;padding:6px 10px}' +
    '.nzAct{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}' +
    '#nzDial{width:150px;height:150px;margin:8px auto;border:2px solid #0b5d3b;border-radius:50%;position:relative}' +
    '#nzArr{position:absolute;inset:0;text-align:center;font-size:34px;line-height:44px}';
  document.head.appendChild(css);

  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  /* क़िबला: उत्तर से घड़ी की दिशा में डिग्री */
  function qibla() {
    var R = Math.PI / 180, a = s.lat * R, k = 21.4225 * R, d = (39.8262 - s.lng) * R;
    var q = Math.atan2(Math.sin(d), Math.cos(a) * Math.tan(k) - Math.sin(a) * Math.cos(d)) / R;
    return (q + 360) % 360;
  }
  function turn() {
    var a = document.getElementById('nzArr');
    if (a) a.style.transform = 'rotate(' + (qibla() - (head || 0)) + 'deg)';
  }
  function onTurn(e) {
    if (e.webkitCompassHeading != null) head = e.webkitCompassHeading;
    else if (e.absolute && e.alpha != null) head = 360 - e.alpha;
    else return;
    turn();
  }
  function compass() {
    var go = function () {
      addEventListener('deviceorientationabsolute', onTurn);
      addEventListener('deviceorientation', onTurn);
    };
    var D = window.DeviceOrientationEvent;
    if (D && D.requestPermission) D.requestPermission().then(function (r) { if (r === 'granted') go(); });
    else go();
  }

  function dates(d) {
    var loc = { ur: 'ur-IN', hi: 'hi-IN', ro: 'en-IN', en: 'en-IN' }[lang()], g = '', h = '';
    try { g = new Intl.DateTimeFormat(loc, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d); } catch (e) {}
    try {
      var adj = +S.get('alnoor_hadj', 0) || 0, p = {};
      new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' })
        .formatToParts(new Date(d.getTime() + adj * 864e5)).forEach(function (x) { p[x.type] = x.value; });
      h = p.day + ' ' + HM[lang()][p.month - 1] + ' ' + p.year;
    } catch (e) {}
    return '<p>🌙 ' + h + '<br><small>' + g + '</small></p>';
  }

  function locate() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(function (p) {
      var la = p.coords.latitude, ln = p.coords.longitude, moved = s.lat === null || Math.abs(la - s.lat) + Math.abs(ln - s.lng) > 0.02;
      var was = locFail; locFail = false;
      if (moved) { s.lat = la; s.lng = ln; save(); }
      if ((moved || was) && document.getElementById('nzBox')) show();
    }, function () { locFail = true; if (document.getElementById('nzBox')) show(); }, { timeout: 15000 });
  }

  function close() {
    var b = document.getElementById('nzBox'); if (b) b.remove();
    removeEventListener('deviceorientationabsolute', onTurn);
    removeEventListener('deviceorientation', onTurn);
  }

  function show() {
    var old = document.getElementById('nzBox'); if (old) old.remove();
    var box = document.createElement('div'); box.id = 'nzBox';
    var h = '<div id="nzCard" dir="' + (lang() === 'ur' ? 'rtl' : 'ltr') + '"><h3>🕌 ' + T(['نماز کے اوقات', 'नमाज़ के वक़्त', 'Namaz ke waqt', 'Prayer times']) + '</h3>';
    var now = new Date(), today = iso(now), sel = day || today, x = sel.split('-'), date = new Date(+x[0], x[1] - 1, +x[2], 12);
    h += '<input type="date" id="nzDate" value="' + sel + '">' + dates(date);
    if (locFail) h += '<p style="color:#b00020">' + T(['لوکیشن نہیں ملی، GPS آن کریں', 'लोकेशन नहीं मिली, GPS चालू करें', 'Location nahi mili, GPS on karein', 'Location not found, turn on GPS']) + '</p>';
    if (s.lat !== null) {
      var p = adhan.CalculationMethod.Karachi();
      p.madhab = s.hanafi ? adhan.Madhab.Hanafi : adhan.Madhab.Shafi;
      Object.keys(s.adj).forEach(function (k) { p.adjustments[k] = s.adj[k]; });
      var t = new adhan.PrayerTimes(new adhan.Coordinates(s.lat, s.lng), date, p);
      var tm = function (d) { return '<span dir="ltr">' + d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) + '</span>'; };
      var next = sel === today ? Object.keys(NAMES).filter(function (k) { return k !== 'sunrise' && t[k] > now; })[0] : null;
      h += '<p><b>' + T(['سحری ختم', 'सेहरी ख़त्म', 'Sehri khatm', 'Sehri ends']) + ': ' + tm(t.fajr) + '<br>' + T(['افطار', 'इफ़्तार', 'Iftar', 'Iftar']) + ': ' + tm(t.maghrib) + '</b></p>';
      Object.keys(NAMES).forEach(function (k) {
        h += '<div class="nzRow"' + (k === next ? ' style="background:#fff3c4"' : '') + '><b>' + T(NAMES[k]) + '</b>' + tm(t[k]) +
          '<button data-k="' + k + '" data-d="-1">−</button><button data-k="' + k + '" data-d="1">+</button></div>';
      });
      h += '<h3 style="margin-top:12px">🕋 ' + T(['قبلہ', 'क़िबला', 'Qibla', 'Qibla']) + ' <span dir="ltr">' + Math.round(qibla()) + '°</span></h3>' +
        '<div id="nzDial" dir="ltr"><div id="nzArr">🕋</div></div><p><small>' +
        T(['فون سیدھا لٹا کر رکھیں۔ کمپاس نہ چلے تو اوپر کا رخ شمال مانیں۔', 'फ़ोन सीधा लिटाकर रखें। कंपास न चले तो ऊपर की तरफ़ उत्तर मानें।', 'Phone seedha litakar rakhein. Compass na chale to upar ko North maanein.', 'Hold the phone flat. If the compass does not move, treat the top as North.']) + '</small></p>';
    }
    h += '<div class="nzAct"><button id="nzLoc">📍 ' + T(['لوکیشن', 'लोकेशन', 'Location', 'Location']) + '</button>' +
      '<button id="nzAsr">' + T(NAMES.asr) + ': ' + (s.hanafi ? T(['حنفی', 'हनफ़ी', 'Hanafi', 'Hanafi']) : T(['شافعی', 'शाफ़ई', 'Shafai', 'Shafi'])) + '</button>' +
      '<button id="nzCmp">🧭 ' + T(['کمپاس', 'कंपास', 'Compass', 'Compass']) + '</button>' +
      '<button id="nzX">✖</button></div></div>';
    box.innerHTML = h;
    box.onchange = function (e) { if (e.target.id === 'nzDate') { day = e.target.value || null; show(); } };
    box.onclick = function (e) {
      var el = e.target;
      if (el === box || el.id === 'nzX') return close();
      if (el.id === 'nzLoc') return locate();
      if (el.id === 'nzCmp') return compass();
      if (el.id === 'nzAsr') { s.hanafi = !s.hanafi; save(); return show(); }
      if (el.dataset.k) { s.adj[el.dataset.k] = (s.adj[el.dataset.k] || 0) + +el.dataset.d; save(); show(); }
    };
    document.body.appendChild(box);
    turn();
  }

  window.openNamaz = function () {
    var go = function () { day = null; show(); locate(); };
    if (window.adhan) return go();
    var sc = document.createElement('script');
    sc.src = LIB; sc.onload = go;
    sc.onerror = function () { sc.remove(); alert(T(['انٹرنیٹ چیک کریں', 'इंटरनेट चेक करें', 'Internet check karein', 'Check your internet'])); };
    document.head.appendChild(sc);
  };

  /* टीचर की Settings में एक लाइन */
  var oldSet = window.teacherSet;
  if (oldSet) window.teacherSet = function () {
    oldSet.apply(this, arguments);
    var c = document.getElementById('setc'), b = document.createElement('button');
    b.className = 'sr';
    b.innerHTML = '<span>🕌 ' + T(['نماز اور قبلہ', 'नमाज़ और क़िबला', 'Namaz aur Qibla', 'Prayer and Qibla']) + '</span><span>›</span>';
    b.onclick = function () { document.getElementById('set').hidden = true; window.openNamaz(); };
    c.insertBefore(b, c.querySelector('.sr'));
  };
})();
