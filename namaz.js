/* अल नूर: नमाज़ के वक़्त, महीने की जंतरी, क़िबला। टीचर Settings से खुलता है; बाद में openNamazTimes() कहीं से भी चलाएँ। */
(function () {
  var LIB = 'https://cdn.jsdelivr.net/npm/adhan@4.4.3/lib/bundles/adhan.umd.min.js', KEY = 'alnoorNamaz';
  var IX = { ur: 0, hi: 1, ro: 2, en: 3 };
  function lang() { try { return LG in IX ? LG : 'ur'; } catch (e) { return 'ur'; } }
  function L(u, h, r, e) { return [u, h, r, e][IX[lang()]]; }
  var s = { lat: null, lng: null, hanafi: true, adj: {}, pre: 10, place: '' };
  try { Object.assign(s, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var tab = 'day', day = new Date(), head = null, locFail = false, timer = null;

  function names() { return {
    sehri: L('ختم سحری', 'सेहरी ख़त्म', 'Sehri khatm', 'Sehri ends'), fajr: L('فجر', 'फ़ज्र', 'Fajr', 'Fajr'),
    sunrise: L('طلوع', 'तुलू', 'Tulu', 'Sunrise'), ishraq: L('اشراق', 'इशराक़', 'Ishraq', 'Ishraq'),
    chasht: L('چاشت', 'चाश्त', 'Chasht', 'Chasht'), dhuhr: L('ظہر', 'ज़ुहर', 'Zuhr', 'Dhuhr'),
    asr: L('عصر', 'अस्र', 'Asr', 'Asr'), maghrib: L('مغرب / افطار', 'मग़रिब / इफ़्तार', 'Maghrib / Iftar', 'Maghrib / Iftar'),
    isha: L('عشاء', 'इशा', 'Isha', 'Isha'), tahajjud: L('تہجد', 'तहज्जुद', 'Tahajjud', 'Tahajjud') }; }

  function plus(d, m) { return new Date(d.getTime() + m * 6e4); }
  function raw(date) {
    var p = adhan.CalculationMethod.Karachi();
    p.madhab = s.hanafi ? adhan.Madhab.Hanafi : adhan.Madhab.Shafi;
    return new adhan.PrayerTimes(new adhan.Coordinates(s.lat, s.lng), date, p);
  }
  function times(date) {
    var t = raw(date), o = {};
    ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'].forEach(function (k) { o[k] = plus(t[k], s.adj[k] || 0); });
    o.sehri = plus(o.fajr, -s.pre);
    o.ishraq = plus(o.sunrise, 20 + (s.adj.ishraq || 0));
    o.chasht = plus(o.sunrise, 90 + (s.adj.chasht || 0));
    var next = plus(raw(new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1, 12)).fajr, s.adj.fajr || 0);
    o.tahajjud = new Date(next - (next - o.maghrib) / 3);
    o.nextSehri = plus(next, -s.pre);
    return o;
  }
  function tm(d) { return '<span dir="ltr">' + d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) + '</span>'; }
  function short(d) { return d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }).replace(/\s?[ap]\.?m\.?/i, ''); }
  function loc() { return { ur: 'ur-IN-u-nu-latn', hi: 'hi-IN', ro: 'en-IN', en: 'en-IN' }[lang()]; }
  function hijri(d) {
    try {
      var p = {}, adj = +S.get('alnoor_hadj', 0) || 0;
      new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' })
        .formatToParts(new Date(d.getTime() + adj * 864e5)).forEach(function (x) { p[x.type] = x.value; });
      return p.day + ' ' + HM[lang()][p.month - 1] + ' ' + p.year;
    } catch (e) { return ''; }
  }

  var css = document.createElement('style');
  css.textContent =
    '#nz{position:fixed;inset:0;z-index:9999;background:#f3f6f4;color:#12271d;overflow:auto;padding-bottom:30px}' +
    '#nz *{box-sizing:border-box}#nz button{font:inherit;cursor:pointer;border:1px solid #cddbd3;background:#fff;color:#0b4d33;border-radius:10px;padding:7px 12px}' +
    '#nz .top{position:sticky;top:0;background:#083d28;color:#fff;padding:10px 12px;border-bottom:3px solid #c9a24a;z-index:2}' +
    '#nz .top>div,#nz .bar{display:flex;align-items:center;justify-content:space-between;gap:8px}' +
    '#nz .tabs{display:flex;gap:6px;margin-top:8px}#nz .tabs button{flex:1;padding:6px 2px}#nz .tabs .on{background:#c9a24a;border-color:#c9a24a;color:#12271d;font-weight:700}' +
    '#nz .body{max-width:480px;margin:auto;padding:10px}' +
    '#nz .box{background:#fff;border-radius:12px;padding:10px 12px;margin-bottom:10px;border:1px solid #dde8e2}' +
    '#nz .row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:11px 4px;border-bottom:1px solid #e7eeea}#nz .row:last-child{border:0}' +
    '#nz .now{background:#fbefc9;border-radius:8px}#nz .bad{background:#fdecec;color:#9b1c1c;font-size:13px;border-radius:8px;margin:3px 0}' +
    '#nz .scroll{overflow:auto}#nz table{border-collapse:collapse;width:100%;font-size:13px;text-align:center}#nz td,#nz th{padding:7px 6px;border-bottom:1px solid #e1e9e4;white-space:nowrap}' +
    '#nz input{font:inherit;padding:7px;border:1px solid #cddbd3;border-radius:8px;max-width:100%}' +
    '#nzDial{width:220px;height:220px;margin:14px auto;border:6px solid #c9a24a;border-radius:50%;position:relative;background:#fff}#nzArr{position:absolute;inset:0;text-align:center;font-size:40px;line-height:60px}';
  document.head.appendChild(css);

  function dayView() {
    var n = names(), date = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 12), t = times(date), now = new Date();
    var isToday = date.toDateString() === now.toDateString(), cur = '';
    if (isToday) {
      ['fajr', 'sunrise', 'ishraq', 'chasht', 'dhuhr', 'asr', 'maghrib', 'isha'].forEach(function (k) { if (now >= t[k]) cur = k; });
      if (now < t.fajr) cur = now.getTime() >= t.tahajjud - 864e5 ? 'tahajjud' : 'isha';
    }
    function row(k, start, end) {
      return '<div class="row' + (cur === k ? ' now' : '') + '"><b>' + n[k] + (cur === k ? ' • ' + L('ابھی', 'अभी', 'Abhi', 'Now') : '') + '</b><span dir="ltr">' + tm(start) + (end ? ' – ' + tm(end) : '') + '</span></div>';
    }
    function bad(name, a, b) {
      return '<div class="row bad"><span>⛔ ' + L('ممنوع وقت', 'मकरूह वक़्त', 'Makrooh waqt', 'Avoid prayer') + ': ' + name + '</span><span dir="ltr">' + tm(a) + ' – ' + tm(b) + '</span></div>';
    }
    return '<div class="box bar"><button data-a="prev">‹</button><div style="text-align:center"><b>' + date.toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) +
      '</b><br>🌙 ' + hijri(date) + '<br><input type="date" id="nzDate" value="' + date.toLocaleDateString('en-CA') + '"></div><button data-a="next">›</button></div>' +
      '<div class="box">' + row('sehri', t.sehri) + row('fajr', t.fajr, t.sunrise) + row('sunrise', t.sunrise) + bad(n.sunrise, t.sunrise, t.ishraq) +
      row('ishraq', t.ishraq) + row('chasht', t.chasht) + bad(L('زوال', 'ज़वाल', 'Zawal', 'Zawal'), plus(t.dhuhr, -5), plus(t.dhuhr, 5)) +
      row('dhuhr', t.dhuhr, t.asr) + row('asr', t.asr, t.maghrib) + bad(L('غروب', 'ग़ुरूब', 'Ghuroob', 'Sunset'), plus(t.maghrib, -15), t.maghrib) +
      row('maghrib', t.maghrib, t.isha) + row('isha', t.isha, t.nextSehri) + row('tahajjud', t.tahajjud, t.nextSehri) + '</div>';
  }

  function monthView() {
    var n = names(), y = day.getFullYear(), m = day.getMonth(), keys = ['sehri', 'fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
    var h = '<div class="box bar"><button data-a="pm">‹</button><b>' + day.toLocaleDateString(loc(), { month: 'long', year: 'numeric' }) + '</b><button data-a="nm">›</button></div><div class="box scroll"><table><tr><th>#</th>';
    keys.forEach(function (k) { h += '<th>' + n[k].split(' /')[0] + '</th>'; });
    for (var d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
      var t = times(new Date(y, m, d, 12));
      h += '</tr><tr><th>' + d + '</th>' + keys.map(function (k) { return '<td>' + short(t[k]) + '</td>'; }).join('');
    }
    return h + '</tr></table></div>';
  }

  function qibla() {
    var R = Math.PI / 180, a = s.lat * R, d = (39.8262 - s.lng) * R;
    return (Math.atan2(Math.sin(d), Math.cos(a) * Math.tan(21.4225 * R) - Math.sin(a) * Math.cos(d)) / R + 360) % 360;
  }
  function turn() { var a = document.getElementById('nzArr'); if (a) a.style.transform = 'rotate(' + (qibla() - (head || 0)) + 'deg)'; }
  function onTurn(e) {
    if (e.webkitCompassHeading != null) head = e.webkitCompassHeading;
    else if (e.absolute && e.alpha != null) head = 360 - e.alpha;
    else return;
    turn();
  }
  function compass() {
    function go() { addEventListener('deviceorientationabsolute', onTurn); addEventListener('deviceorientation', onTurn); }
    var D = window.DeviceOrientationEvent;
    if (D && D.requestPermission) D.requestPermission().then(function (r) { if (r === 'granted') go(); }); else go();
  }
  function qiblaView() {
    return '<div class="box" style="text-align:center"><h3>' + L('قبلہ', 'क़िबला', 'Qibla', 'Qibla') + ' <span dir="ltr">' + Math.round(qibla()) + '°</span></h3><div id="nzDial" dir="ltr"><div id="nzArr">🕋</div></div>' +
      '<button data-a="cmp">🧭 ' + L('کمپاس چلائیں', 'कंपास चलाएँ', 'Compass chalayein', 'Start compass') + '</button><p>' +
      L('فون سیدھا لٹا کر، لوہے سے دور رکھیں۔', 'फ़ोन सीधा लिटाकर, लोहे से दूर रखें।', 'Phone seedha, lohe se door rakhein.', 'Hold the phone flat, away from metal.') + '</p></div>';
  }

  function setView() {
    var n = names();
    function step(k, label, v) { return '<div class="row"><b>' + label + '</b><span dir="ltr"><button data-s="' + k + '" data-d="-1">−</button> <b style="display:inline-block;min-width:30px;text-align:center">' + v + '</b> <button data-s="' + k + '" data-d="1">+</button></span></div>'; }
    return '<div class="box"><div class="row"><b>' + L('مقام کا نام', 'जगह का नाम', 'Jagah ka naam', 'Place name') + '</b><input id="nzPlace" size="14"></div>' +
      '<div class="row"><b>' + n.asr + '</b><button data-a="asr">' + (s.hanafi ? L('حنفی', 'हनफ़ी', 'Hanafi', 'Hanafi') : L('شافعی', 'शाफ़ई', 'Shafai', 'Shafi')) + '</button></div>' +
      step('pre', L('سحری احتیاط (منٹ)', 'सेहरी एहतियात (मिनट)', 'Sehri ehtiyat (minute)', 'Sehri precaution (min)'), s.pre) + '</div>' +
      '<div class="box"><p>' + L('مسجد کے وقت سے ملائیں (منٹ)', 'मस्जिद के वक़्त से मिलाएँ (मिनट)', 'Masjid ke waqt se milayein (minute)', 'Match your masjid (minutes)') + '</p>' +
      ['fajr', 'sunrise', 'ishraq', 'chasht', 'dhuhr', 'asr', 'maghrib', 'isha'].map(function (k) { return step(k, n[k].split(' /')[0], s.adj[k] || 0); }).join('') + '</div>';
  }

  function show() {
    var box = document.getElementById('nz'), top = 0;
    if (box) top = box.scrollTop; else { box = document.createElement('div'); box.id = 'nz'; document.body.appendChild(box); }
    box.dir = lang() === 'ur' ? 'rtl' : 'ltr';
    var tabs = [['day', L('آج', 'दिन', 'Din', 'Day')], ['month', L('جنتری', 'जंतरी', 'Jantri', 'Month')], ['qibla', L('قبلہ', 'क़िबला', 'Qibla', 'Qibla')], ['set', L('سیٹنگ', 'सेटिंग', 'Setting', 'Settings')]];
    var body = s.lat === null && tab !== 'set' ? '<div class="box">' + L('اوقات کے لیے 📍 دبائیں۔', 'वक़्त के लिए 📍 दबाएँ।', 'Waqt ke liye 📍 dabayein.', 'Tap 📍 to get times.') + '</div>' : { day: dayView, month: monthView, qibla: qiblaView, set: setView }[tab]();
    box.innerHTML = '<div class="top"><div><button data-a="x">✕</button><b>🕌 ' + L('اوقاتِ نماز', 'नमाज़ के वक़्त', 'Namaz ke waqt', 'Prayer times') + '</b><button data-a="loc">📍</button></div>' +
      '<div style="justify-content:center"><small id="nzWhere"></small></div><div class="tabs">' + tabs.map(function (x) { return '<button data-t="' + x[0] + '"' + (tab === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="body">' + (locFail ? '<div class="box" style="color:#9b1c1c">' + L('لوکیشن نہیں ملی، GPS آن کریں', 'लोकेशन नहीं मिली, GPS चालू करें', 'Location nahi mili, GPS on karein', 'Location not found, turn on GPS') + '</div>' : '') + body + '</div>';
    document.getElementById('nzWhere').textContent = s.place || (s.lat === null ? '' : s.lat.toFixed(2) + ', ' + s.lng.toFixed(2));
    if (s.place && !s.manual) document.getElementById('nzWhere').textContent += ' • © OpenStreetMap';
    var pl = document.getElementById('nzPlace');
    if (pl) pl.value = s.place;
    box.onclick = click;
    box.onchange = function (e) {
      if (e.target.id === 'nzDate' && e.target.value) { day = new Date(e.target.value + 'T12:00'); show(); }
      if (e.target.id === 'nzPlace') { s.place = e.target.value.trim(); s.manual = !!s.place; s.key = ''; save(); show(); placeName(); }
    };
    box.scrollTop = top;
    turn();
  }

  function click(e) {
    var b = e.target.closest('button'); if (!b) return;
    var a = b.dataset.a, k = b.dataset.s;
    if (a === 'x') return close();
    if (a === 'loc') return locate();
    if (a === 'cmp') return compass();
    if (b.dataset.t) tab = b.dataset.t;
    if (a === 'asr') s.hanafi = !s.hanafi;
    if (a === 'prev' || a === 'next') day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + (a === 'next' ? 1 : -1), 12);
    if (a === 'pm' || a === 'nm') day = new Date(day.getFullYear(), day.getMonth() + (a === 'nm' ? 1 : -1), 1, 12);
    if (k === 'pre') s.pre = Math.max(0, s.pre + +b.dataset.d);
    else if (k) s.adj[k] = (s.adj[k] || 0) + +b.dataset.d;
    save(); show();
  }

  /* लोकेशन से जगह का नाम (OpenStreetMap); जगह या भाषा बदलने पर ही पूछता है */
  function placeName() {
    if (s.lat === null || s.manual) return;
    var lg = { ur: 'ur,en', hi: 'hi,en', ro: 'en', en: 'en' }[lang()], key = s.lat.toFixed(3) + ',' + s.lng.toFixed(3) + lg;
    if (s.key === key && s.place) return;
    fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=16&lat=' + s.lat + '&lon=' + s.lng + '&accept-language=' + lg)
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var a = j.address || {};
        var parts = [a.neighbourhood || a.quarter || a.hamlet, a.suburb || a.village || a.town, a.city || a.state_district || a.county, a.state]
          .filter(function (v, i, all) { return v && all.indexOf(v) === i; }).slice(0, 3);
        if (!parts.length || s.manual) return;
        s.place = parts.join(', '); s.key = key; save();
        if (document.getElementById('nz')) show();
      }).catch(function () {});
  }

  function locate() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(function (p) {
      var la = p.coords.latitude, ln = p.coords.longitude;
      /* दूर जाने पर पुराना जगह-नाम हटा दो */
      if (s.lat !== null && Math.abs(la - s.lat) + Math.abs(ln - s.lng) > 0.05) s.place = '';
      s.lat = la; s.lng = ln; locFail = false; save(); if (document.getElementById('nz')) show();
      placeName();
    }, function () { locFail = true; if (document.getElementById('nz')) show(); }, { timeout: 15000 });
  }
  function close() {
    var b = document.getElementById('nz'); if (b) b.remove();
    clearInterval(timer);
    removeEventListener('deviceorientationabsolute', onTurn); removeEventListener('deviceorientation', onTurn);
  }

  window.openNamazTimes = function () {
    function go() {
      tab = 'day'; day = new Date(); clearInterval(timer);
      timer = setInterval(function () { if (tab === 'day') show(); }, 60000);
      show(); locate();
    }
    if (window.adhan) return go();
    var sc = document.createElement('script');
    sc.src = LIB; sc.onload = go;
    sc.onerror = function () { sc.remove(); alert(L('انٹرنیٹ چیک کریں', 'इंटरनेट चेक करें', 'Internet check karein', 'Check your internet')); };
    document.head.appendChild(sc);
  };

  var oldSet = window.teacherSet;
  if (oldSet) window.teacherSet = function () {
    oldSet.apply(this, arguments);
    var c = document.getElementById('setc'), b = document.createElement('button');
    b.className = 'sr';
    b.innerHTML = '<span>🕌 ' + L('نماز اور قبلہ', 'नमाज़ और क़िबला', 'Namaz aur Qibla', 'Prayer and Qibla') + '</span><span>›</span>';
    b.onclick = function () { document.getElementById('set').hidden = true; window.openNamazTimes(); };
    c.insertBefore(b, c.querySelector('.sr'));
  };
})();
