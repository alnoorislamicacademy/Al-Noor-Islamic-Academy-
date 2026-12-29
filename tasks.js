/* अल-नूर अकादमी — काम (Tasks) मॉड्यूल. Tasks.mount(el) | Tasks.late() | Tasks.refresh() */
(function () {
  'use strict';
  var KEY = 'alnoor_tasks', mem = null, broken = false, el = null, timer = null, L = 'hi';
  var cloud = '', changed = null, st = { view: 'main', draft: '', open: null, q: '', cat: '', status: '', del: null };

  // हर लाइन: [ur, hi, ro, en]
  var T = {
    title: ['کام', 'काम', 'Kaam', 'Tasks'],
    ph: ['یہاں کام لکھیں…', 'यहाँ काम लिखें…', 'Yahan kaam likhein…', 'Write a task here…'],
    save: ['محفوظ کریں', 'सेव करें', 'Save karein', 'Save'],
    saved: ['محفوظ ہو گیا', 'सेव हो गया', 'Save ho gaya', 'Saved'],
    fail: ['محفوظ نہیں ہوا، بیک اپ لیں', 'सेव नहीं हुआ, बैकअप लें', 'Save nahi hua, backup lein', 'Not saved. Take a backup'],
    set: ['سیٹنگ', 'सेटिंग', 'Setting', 'Settings'],
    back: ['واپس', 'वापस', 'Wapas', 'Back'],
    now: ['آج اور دیر والے', 'आज और देर वाले', 'Aaj aur der wale', 'Today and overdue'],
    next: ['آگے', 'आगे', 'Aage', 'Upcoming'],
    nodate: ['بغیر تاریخ', 'बिना तारीख़', 'Bina tareekh', 'No date'],
    empty: ['کوئی کام نہیں۔ اوپر لکھیں۔', 'कोई काम नहीं। ऊपर लिखें।', 'Koi kaam nahi. Upar likhein.', 'No tasks. Write one above.'],
    late: ['دن دیر', 'दिन देर', 'din der', 'days late'],
    today: ['آج', 'आज', 'Aaj', 'Today'],
    name: ['کام', 'काम', 'Kaam', 'Task'],
    cat: ['قسم', 'श्रेणी', 'Category', 'Category'],
    pri: ['اہمیت', 'प्राथमिकता', 'Ahmiyat', 'Priority'],
    stat: ['حالت', 'हालत', 'Haalat', 'Status'],
    due: ['ہدف تاریخ', 'टारगेट तारीख़', 'Target tareekh', 'Target date'],
    note: ['نوٹ', 'नोट', 'Note', 'Note'],
    star: ['آج کا سب سے بڑا کام', 'आज का सबसे बड़ा काम', 'Aaj ka sabse bada kaam', 'Main task of today'],
    unstar: ['ستارہ ہٹائیں', 'तारा हटाएँ', 'Tara hatayein', 'Remove star'],
    rep: ['دہرائیں', 'दोहराएँ', 'Dohrayein', 'Repeat'],
    cal: ['کیلنڈر میں ڈالیں', 'कैलेंडर में डालें', 'Calendar mein daalein', 'Add to calendar'],
    cOk: ['☁️ کلاؤڈ میں محفوظ', '☁️ Cloud में सेव है', '☁️ Cloud mein save hai', '☁️ Saved to cloud'],
    cNo: ['⚠️ کلاؤڈ سنک باقی ہے', '⚠️ Cloud सिंक बाक़ी है', '⚠️ Cloud sync baaki hai', '⚠️ Cloud sync pending'],
    cOff: ['📱 صرف اس فون میں (کلاؤڈ لاگ اِن نہیں)', '📱 सिर्फ़ इस फ़ोन में (Cloud लॉग-इन नहीं)', '📱 Sirf is phone mein (Cloud login nahi)', '📱 This phone only (no cloud login)'],
    tom: ['کل پر', 'कल पर टालें', 'Kal par taalein', 'Tomorrow'],
    week: ['اگلے ہفتے', 'अगले हफ़्ते', 'Agle hafte', 'Next week'],
    del: ['حذف کریں', 'हटाएँ', 'Hatayein', 'Delete'],
    sure: ['پکا حذف؟ دوبارہ دبائیں', 'पक्का? फिर दबाएँ', 'Pakka? Phir dabayein', 'Sure? Tap again'],
    search: ['تلاش', 'खोजें', 'Khojein', 'Search'],
    all: ['سب', 'सब', 'Sab', 'All'],
    hist: ['مکمل کاموں کی تاریخ', 'पूरे हुए काम', 'Poore hue kaam', 'Completed'],
    done: ['مکمل ہوا', 'पूरा हुआ', 'Poora hua', 'Completed'],
    exp: ['بیک اپ نکالیں', 'बैकअप निकालें', 'Backup nikalein', 'Export backup'],
    imp: ['بیک اپ جوڑیں', 'बैकअप जोड़ें', 'Backup jodein', 'Import backup'],
    bad: ['فائل درست نہیں', 'फ़ाइल सही नहीं', 'File sahi nahi', 'Invalid file']
  };
  var CATS = { app: ['ایپ', 'ऐप', 'App', 'App'], maktab: ['مکتب', 'मकतब', 'Maktab', 'Maktab'], home: ['گھر', 'घर', 'Ghar', 'Home'], personal: ['ذاتی', 'पर्सनल', 'Personal', 'Personal'], deen: ['دینی', 'दीनी', 'Deeni', 'Deeni'] };
  var PRI = { high: ['ضروری', 'ज़रूरी', 'Zaroori', 'Important'], normal: ['عام', 'आम', 'Aam', 'Normal'], low: ['کبھی بھی', 'कभी भी', 'Kabhi bhi', 'Anytime'] };
  var STAT = { new: ['نیا', 'नया', 'Naya', 'New'], doing: ['جاری', 'जारी', 'Jaari', 'In progress'], done: ['مکمل', 'पूरा', 'Poora', 'Done'] };

  var REP = { '': ['نہیں', 'नहीं', 'Nahi', 'No'], d: ['روز', 'रोज़', 'Roz', 'Daily'], w: ['ہر ہفتے', 'हर हफ़्ते', 'Har hafte', 'Weekly'], m: ['ہر مہینے', 'हर महीने', 'Har mahine', 'Monthly'] };

  function lang() { try { var l = String(localStorage.getItem('alnoor_lang')).replace(/"/g, ''); if (/^(ur|hi|ro|en)$/.test(l)) return l; } catch (e) {} return 'hi'; }
  function tx(a) { return a[{ ur: 0, hi: 1, ro: 2, en: 3 }[L]]; }
  function t(k) { return tx(T[k]); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function day(n) { var d = new Date(); d.setDate(d.getDate() + (n || 0)); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
  function show(d) { return d ? d.split('-').reverse().join('-') : ''; }
  function uid() { return 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  function load() {
    if (mem) return mem;
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) {}
    try { var a = JSON.parse(raw || '[]'); if (!Array.isArray(a)) throw 0; return a; }
    catch (e) { broken = true; return []; } // ख़राब डेटा पर कभी ऊपर से नहीं लिखेंगे
  }
  function store(a, quiet) {
    if (!quiet && changed) setTimeout(changed, 0); // Cloud सिंक को ख़बर
    if (!broken) try { localStorage.setItem(KEY, JSON.stringify(a)); mem = null; return true; } catch (e) {}
    mem = a; return false;
  }
  function live() { return load().filter(function (x) { return !x.deleted; }); }
  function days(x) { return x.due && x.status !== 'done' && x.due < day() ? Math.round((Date.parse(day()) - Date.parse(x.due)) / 864e5) : 0; }

  function guess(s) {
    if (/ऐप|एप|\bapp\b|ایپ/i.test(s)) return 'app';
    if (/मकतब|मदरसा|सबक़|सबक|maktab|مکتب|مدرسہ/i.test(s)) return 'maktab';
    if (/घर|ghar|گھر/i.test(s)) return 'home';
    if (/क़ुरआन|कुरान|नमाज़|दुआ|quran|namaz|قرآن|نماز|دعا/i.test(s)) return 'deen';
    return 'personal';
  }
  function iso(d) { return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
  // "कल", "जुमा", "रोज़" जैसे पूरे शब्द पहचानो
  function parse(s) {
    var w = ' ' + s.toLowerCase().replace(/\u093c/g, '').normalize('NFC').replace(/[.,!?।؟،]/g, ' ').replace(/\s+/g, ' ') + ' ';
    function has(list) { return list.split('|').some(function (k) { return w.indexOf(' ' + k.replace(/\u093c/g, '') + ' ') > -1; }); }
    var rep = has('रोज|रोजाना|हर रोज|roz|روز|روزانہ|daily') ? 'd' : has('हर जुमा|हर जुमे|हर हफ्ते|har juma|har hafte|ہر جمعہ|ہر ہفتے|weekly') ? 'w' : has('हर महीने|हर महीना|har mahine|ہر مہینے|monthly') ? 'm' : '';
    var due = '';
    if (has('आज|aaj|آج|today')) due = day();
    else if (has('कल|kal|کل|tomorrow')) due = day(1);
    else if (has('परसों|parso|پرسوں')) due = day(2);
    else if (has('जुमा|जुमे|juma|jumma|جمعہ|جمعے|friday')) due = day((5 - new Date().getDay() + 7) % 7);
    return { due: due || (rep ? day() : ''), rep: rep };
  }
  function make(title) {
    var p = parse(title);
    return { id: uid(), title: title, cat: guess(title), pri: 'normal', status: 'new', due: p.due, rep: p.rep, star: false, note: '', doneAt: '', updated: Date.now() };
  }
  function after(x) { // दोहराने वाले काम की अगली तारीख़
    var d = new Date((x.due || day()) + 'T12:00:00'), dom = x.dom || d.getDate(), s;
    do {
      if (x.rep === 'm') { d.setDate(1); d.setMonth(d.getMonth() + 1); d.setDate(Math.min(dom, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); }
      else d.setDate(d.getDate() + (x.rep === 'w' ? 7 : 1));
      s = iso(d);
    } while (s <= day());
    return { due: s, dom: dom };
  }
  function star(id) {
    var a = load();
    a.forEach(function (x) {
      var on = x.id === id && !x.star;
      if (!!x.star !== on) { x.star = on; x.updated = Date.now(); }
    });
    if (!store(a)) toast(t('fail'));
  }
  function calendar(id) {
    var x = live().filter(function (y) { return y.id === id; })[0];
    if (!x) return;
    var d = (x.due || day()).replace(/-/g, ''), r = { d: 'DAILY', w: 'WEEKLY', m: 'MONTHLY' }[x.rep];
    window.open('https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(x.title) + '&details=' + encodeURIComponent(x.note || '') + '&dates=' + d + 'T090000/' + d + 'T093000' + (r ? '&recur=' + encodeURIComponent('RRULE:FREQ=' + r) : ''), '_blank', 'noopener');
  }
  function add(text) {
    var lines = text.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    if (!lines.length) return;
    var ok = store(load().concat(lines.map(function (l) { var m = make(l); if (st.cat) m.cat = st.cat; return m; })));
    st.draft = ''; draw(); toast(t(ok ? 'saved' : 'fail'));
  }
  function patch(id, p) {
    var a = load();
    a.forEach(function (x) {
      if (x.id !== id) return;
      if (p.status) x.doneAt = p.status === 'done' ? (x.doneAt || day()) : '';
      for (var k in p) x[k] = p[k];
      x.updated = Date.now();
    });
    var y = a.filter(function (x) { return x.id === id; })[0];
    if (p.status === 'done' && y && y.rep) {
      var n = after(y), nid = y.id.split('_')[0] + '_' + n.due;
      if (!a.some(function (x) { return x.id === nid; })) a.push(Object.assign({}, y, n, { id: nid, status: 'new', doneAt: '', updated: Date.now() }));
      y.star = false;
    }
    if (!store(a)) toast(t('fail'));
  }

  function opts(map, v, all) {
    return (all ? '<option value="">' + t('all') + '</option>' : '') + Object.keys(map).map(function (k) {
      return '<option value="' + k + '"' + (k === v ? ' selected' : '') + '>' + tx(map[k]) + '</option>';
    }).join('');
  }
  function btn(act, label, cls, id) { return '<button type="button" class="tk-b ' + (cls || '') + '" data-a="' + act + '"' + (id ? ' data-id="' + esc(id) + '"' : '') + '>' + label + '</button>'; }
  function field(label, html) { return '<label><span>' + label + '</span>' + html + '</label>'; }

  function row(x) {
    var late = days(x), done = x.status === 'done';
    var meta = [tx(CATS[x.cat] || CATS.personal)];
    if (late) meta.push('<b class="tk-red">' + late + ' ' + t('late') + '</b>');
    else if (done) meta.push(t('done') + ' ' + show(x.doneAt));
    else if (x.due) meta.push(x.due === day() ? t('today') : show(x.due));
    if (x.pri === 'high') meta.push('<b class="tk-gold">' + tx(PRI.high) + '</b>');
    if (x.rep) meta.push('🔁 ' + tx(REP[x.rep] || REP['']));
    if (x.status === 'doing') meta.push(tx(STAT.doing));
    var h = '<li class="' + (late ? 'late' : '') + (done ? ' done' : '') + '"><div class="tk-row">' +
      '<button type="button" class="tk-tick" data-a="tick" data-id="' + esc(x.id) + '" aria-pressed="' + done + '" aria-label="' + tx(STAT.done) + '">' + (done ? '✓' : '') + '</button>' +
      '<button type="button" class="tk-text" data-a="open" data-id="' + esc(x.id) + '"><bdi>' + esc(x.title) + '</bdi><small>' + meta.join(' · ') + '</small></button></div>';
    if (st.open === x.id) {
      var d = ' data-id="' + esc(x.id) + '" data-f="';
      h += '<div class="tk-edit">' +
        field(t('name'), '<input dir="auto"' + d + 'title" value="' + esc(x.title) + '">') +
        field(t('cat'), '<select' + d + 'cat">' + opts(CATS, x.cat) + '</select>') +
        field(t('pri'), '<select' + d + 'pri">' + opts(PRI, x.pri) + '</select>') +
        field(t('stat'), '<select' + d + 'status">' + opts(STAT, x.status) + '</select>') +
        field(t('due'), '<input type="date"' + d + 'due" value="' + esc(x.due) + '">') +
        field(t('rep'), '<select' + d + 'rep">' + opts(REP, x.rep || '') + '</select>') +
        field(t('note'), '<textarea rows="2" dir="auto"' + d + 'note">' + esc(x.note) + '</textarea>') +
        '<div class="tk-two">' + btn('tom', t('tom'), '', x.id) + btn('week', t('week'), '', x.id) + '</div>' +
        btn('star', '⭐ ' + t(x.star ? 'unstar' : 'star'), '', x.id) + btn('cal', '📅 ' + t('cal'), '', x.id) +
        btn('copy', '📋 ' + tx(['کاپی', 'कॉपी', 'Copy', 'Copy']), '', x.id) +
        btn('del', t(st.del === x.id ? 'sure' : 'del'), 'tk-red', x.id) + '</div>';
    }
    return h + '</li>';
  }
  function list(a) { return '<ul>' + a.map(row).join('') + '</ul>'; }
  function byDate(a, b) { return (a.due || '9').localeCompare(b.due || '9') || (b.pri === 'high') - (a.pri === 'high') || b.updated - a.updated; }

  function mainList() {
    var a = live().filter(function (x) { return x.status !== 'done' && (!st.cat || x.cat === st.cat); }).sort(byDate), td = day();
    if (!a.length) return '<p class="tk-empty">' + t('empty') + '</p>';
    var s0 = a.filter(function (x) { return x.star; });
    a = a.filter(function (x) { return !x.star; });
    return (s0.length ? '<h3>⭐ ' + t('star') + '</h3><div class="tk-star">' + list(s0) + '</div>' : '') + [['now', function (x) { return x.due && x.due <= td; }], ['next', function (x) { return x.due > td; }], ['nodate', function (x) { return !x.due; }]]
      .map(function (g) { var s = a.filter(g[1]); return s.length ? '<h3>' + t(g[0]) + '</h3>' + list(s) : ''; }).join('');
  }
  function found() {
    var q = st.q.toLowerCase();
    return live().filter(function (x) {
      return (!st.cat || x.cat === st.cat) && (!st.status || x.status === st.status) && (!q || (x.title + ' ' + x.note).toLowerCase().indexOf(q) > -1);
    }).sort(st.status === 'done' ? function (a, b) { return b.doneAt.localeCompare(a.doneAt); } : byDate);
  }

  function cats() {
    var u = []; try { u = JSON.parse(localStorage.getItem('alnoor_taskcats')) || []; } catch (e) {}
    u.concat(live().map(function (x) { return x.cat; })).forEach(function (c) { if (c && !CATS[c]) CATS[c] = [c, c, c, c]; });
  }
  function chips() {
    var a = live().filter(function (x) { return x.status !== 'done'; });
    var chip = function (k, label, n) { return '<button type="button" class="tk-b' + (st.cat === k ? ' tk-on' : '') + '" style="width:auto;flex:none;margin:0;padding:0 14px;white-space:nowrap" data-a="chip" data-id="' + k + '">' + label + ' (' + n + ')</button>'; };
    return '<div style="display:flex;gap:6px;overflow-x:auto;padding:6px 0">' + chip('', t('all'), a.length) +
      Object.keys(CATS).map(function (k) { return chip(k, tx(CATS[k]), a.filter(function (x) { return x.cat === k; }).length); }).join('') +
      '<button type="button" class="tk-b" style="width:auto;flex:none;margin:0;padding:0 14px;white-space:nowrap" data-a="newcat" aria-label="+">+</button></div>';
  }
  function draw() {
    if (!el) return;
    L = lang();
    cats();
    var h;
    if (st.view === 'main') {
      h = '<header><h2>' + t('title') + '</h2>' + '<button type="button" onclick="Vision.open()">🎯 ' + ({ur:'میرا پلان',hi:'मेरा प्लान',ro:'Mera plan',en:'My plan'}[L]) + '</button>' + btn('set', '⚙️ ' + t('set')) + '</header>' + chips() +
        '<textarea class="tk-new" rows="2" dir="auto" placeholder="' + t('ph') + '">' + esc(st.draft) + '</textarea>' +
        btn('add', t('save'), 'tk-main') + '<p class="tk-cloud">' + (cloud ? t(cloud) : '') + '</p><div class="tk-list">' + mainList() + '</div>';
    } else {
      h = '<header><h2>' + t('set') + '</h2>' + btn('back', t('back')) + '</header>' +
        '<input type="search" class="tk-q" dir="auto" placeholder="🔍 ' + t('search') + '" value="' + esc(st.q) + '">' +
        '<div class="tk-two">' + field(t('cat'), '<select data-s="cat">' + opts(CATS, st.cat, 1) + '</select>') +
        field(t('stat'), '<select data-s="status">' + opts(STAT, st.status, 1) + '</select>') + '</div>' +
        btn('hist', t('hist'), st.status === 'done' ? 'tk-on' : '') +
        '<div class="tk-two">' + btn('exp', t('exp')) + btn('imp', t('imp')) + '</div><input type="file" class="tk-file" accept=".json,application/json" hidden>' +
        '<div class="tk-list">' + list(found()) + '</div>';
    }
    el.innerHTML = '<div class="tk" dir="' + (L === 'ur' ? 'rtl' : 'ltr') + '">' + h + '<div class="tk-toast" role="status"></div></div>';
  }
  function toast(m) {
    var n = el && el.querySelector('.tk-toast');
    if (!n) return;
    n.textContent = m; n.className = 'tk-toast on';
    setTimeout(function () { n.className = 'tk-toast'; }, 2200);
  }
  function merge(items) {
    if (!Array.isArray(items)) throw 0;
    var a = load(), at = {};
    a.forEach(function (x, i) { at[x.id] = i; });
    items.forEach(function (y) {
      if (!y || !y.id || typeof y.title !== 'string') return;
      var x = Object.assign(make(y.title), y);
      if (!(x.id in at)) { at[x.id] = a.length; a.push(x); }
      else if (x.updated > a[at[x.id]].updated) a[at[x.id]] = x;
    });
    return store(a, true);
  }

  function click(e) {
    var b = e.target.closest('[data-a]');
    if (!b) return;
    var a = b.dataset.a, id = b.dataset.id;
    if (a === 'add') return add(st.draft);
    if (a === 'chip') { st.cat = id || ''; st.open = null; return draw(); }
    if (a === 'newcat') {
      var nm = (prompt(tx(['نئی قسم کا نام', 'नई श्रेणी का नाम', 'Nai category ka naam', 'New category name'])) || '').replace(/[<>"'&]/g, '').trim();
      if (!nm) return;
      try { var u = JSON.parse(localStorage.getItem('alnoor_taskcats')) || []; if (u.indexOf(nm) < 0) u.push(nm); localStorage.setItem('alnoor_taskcats', JSON.stringify(u)); } catch (er) {}
      st.cat = nm; return draw();
    }
    if (a === 'set' || a === 'back') { st.view = a === 'set' ? 'set' : 'main'; st.open = null; }
    else if (a === 'open') { st.open = st.open === id ? null : id; st.del = null; }
    else if (a === 'tick') patch(id, { status: b.getAttribute('aria-pressed') === 'true' ? 'new' : 'done' });
    else if (a === 'tom' || a === 'week') { patch(id, { due: day(a === 'tom' ? 1 : 7) }); st.open = null; }
    else if (a === 'del') { if (st.del !== id) st.del = id; else { patch(id, { deleted: true }); st.del = st.open = null; } }
    else if (a === 'hist') st.status = st.status === 'done' ? '' : 'done';
    else if (a === 'star') star(id);
    else if (a === 'copy') { var c = live().filter(function (y) { return y.id === id; })[0], no = function () { toast(tx(['کاپی نہیں ہوا', 'कॉपी नहीं हुआ', 'Copy nahi hua', 'Could not copy'])); }; if (c && navigator.clipboard) navigator.clipboard.writeText(c.title + (c.note ? '\n' + c.note : '')).then(function () { toast(tx(['کاپی ہو گیا', 'कॉपी हो गया', 'Copy ho gaya', 'Copied'])); }, no); else no(); return; }
    else if (a === 'cal') return calendar(id);
    else if (a === 'exp') {
      var u = URL.createObjectURL(new Blob([JSON.stringify(load(), null, 1)], { type: 'application/json' }));
      var link = document.createElement('a'); link.href = u; link.download = 'alnoor-tasks-' + day() + '.json';
      document.body.appendChild(link); link.click(); link.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
      return;
    } else if (a === 'imp') return el.querySelector('.tk-file').click();
    draw();
  }
  function input(e) {
    var n = e.target;
    if (n.classList.contains('tk-new')) st.draft = n.value;
    if (n.classList.contains('tk-q')) { st.q = n.value; el.querySelector('.tk-list').innerHTML = list(found()); }
  }
  function change(e) {
    var n = e.target, f = n.dataset.f;
    if (n.dataset.s) { st[n.dataset.s] = n.value; draw(); }
    else if (f) {
      var p = {}; p[f] = n.value;
      if (f === 'title' && !n.value.trim()) return draw();
      patch(n.dataset.id, p);
      if (f !== 'title' && f !== 'note') draw(); // लिखते वक़्त स्क्रीन न कूदे
    } else if (n.classList.contains('tk-file') && n.files[0]) {
      var r = new FileReader();
      r.onload = function () { try { var ok = merge(JSON.parse(r.result)); if (changed) changed(); draw(); toast(t(ok ? 'saved' : 'fail')); } catch (x) { toast(t('bad')); } };
      r.readAsText(n.files[0]);
    }
  }

  var CSS = '.tk{--g:#2a651b;--gd:#1e4d14;--au:#d4af37;--bg:#f7f6f0;--c:#fff;--x:#1f2937;--ln:#e2ded0;--r:#c62828;background:var(--bg);color:var(--x);font-size:17px;padding:12px;max-width:640px;margin:auto}' +
    '.tk *{box-sizing:border-box;font-family:inherit}.tk header{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}.tk h2{margin:0;font-size:26px;color:var(--g)}' +
    '.tk h3{font-size:15px;color:var(--g);margin:20px 4px 6px}' +
    '.tk input:not([type=checkbox]),.tk select,.tk textarea{width:100%;min-height:52px;font-size:17px;padding:12px;border:1px solid var(--ln);border-radius:12px;background:var(--c);color:var(--x)}' +
    '.tk textarea.tk-new{border:2px solid var(--au);min-height:84px;font-size:19px}' +
    '.tk .tk-b{display:block;width:100%;min-height:52px;margin-top:10px;font-size:17px;border:1px solid var(--au);border-bottom:4px solid #b88a2e;border-radius:12px;background:var(--c);color:var(--x)}' +
    '.tk header .tk-b{width:auto;margin:0;padding:0 14px}.tk .tk-main,.tk .tk-on{background:linear-gradient(var(--g),var(--gd));color:#fff;font-weight:700}' +
    '.tk ul{list-style:none;margin:0;padding:0;background:var(--c);border-radius:14px;overflow:hidden}.tk li{border-bottom:1px solid var(--ln);border-inline-start:5px solid transparent}.tk li.late{border-inline-start-color:var(--r)}' +
    '.tk-row{display:flex;align-items:center;gap:10px;padding:6px 10px}.tk-tick{flex:none;width:34px;height:34px;border-radius:50%;border:2px solid var(--g);background:none;color:#fff;font-size:20px}.tk li.done .tk-tick{background:var(--g)}' +
    '.tk-pick{width:24px;height:24px;flex:none}.tk-text{flex:1;min-width:0;min-height:52px;text-align:start;background:none;border:0;color:inherit;font-size:18px;overflow-wrap:anywhere}.tk-text small{display:block;font-size:14px;opacity:.75;margin-top:2px}' +
    '.tk .tk-red{color:var(--r)}.tk-gold{color:#96701c}.tk-edit{padding:4px 12px 14px}.tk label{display:block;margin-top:8px}.tk label span{display:block;font-size:14px;margin-bottom:3px}' +
    '.tk-two{display:flex;gap:8px}.tk-two>*{flex:1;min-width:0}.tk .tk-q{margin-bottom:2px}.tk-set,.tk .tk-list{margin-top:14px}.tk-empty{text-align:center;opacity:.7;padding:24px 0}' +
    '.tk-star ul{border:2px solid var(--au)}.tk-star .tk-text{font-size:21px;font-weight:700}' +
    '.tk-cloud{font-size:13px;text-align:center;opacity:.75;margin:8px 0 0}' +
    '.tk-toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:var(--gd);color:#fff;padding:10px 18px;border-radius:30px;opacity:0;pointer-events:none;z-index:99;white-space:nowrap}.tk-toast.on{opacity:1}' +
    '@media(prefers-color-scheme:dark){.tk{--bg:#141a12;--c:#1f271c;--x:#f1f0e8;--ln:#384231;--r:#ff7b72}.tk h2,.tk h3{color:#9fd08f}.tk-gold{color:#e6c35c}.tk-tick{border-color:#9fd08f}}';

  function mount(node, o) {
    if (o && o.key) KEY = o.key; // सिर्फ़ टेस्ट पेज के लिए
    if (!document.getElementById('tk-css')) {
      var s = document.createElement('style'); s.id = 'tk-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    if (el) { el.removeEventListener('click', click); el.removeEventListener('input', input); el.removeEventListener('change', change); }
    el = node; st.view = 'main'; st.open = null;
    el.addEventListener('click', click); el.addEventListener('input', input); el.addEventListener('change', change);
    draw();
    clearInterval(timer);
    // 🌐 से ज़ुबान बदले तो अपने-आप बदल जाए
    timer = setInterval(function () {
      if (!el.isConnected || !el.querySelector('.tk')) return clearInterval(timer);
      if (lang() !== L) draw();
    }, 700);
  }

  window.Tasks = {
    back: function () { if (st.view === 'main' && !st.open) return false; st.view = 'main'; st.open = null; draw(); return true; },
    mount: mount,
    refresh: function () { if (el && el.querySelector('.tk')) draw(); },
    late: function () { return live().filter(days).length; },
    importData: merge,
    exportData: load,
    onChange: function (f) { changed = f; },
    setCloud: function (s) { // सिर्फ़ छोटी लाइन बदले, लिखते वक़्त स्क्रीन न हिले
      cloud = s;
      var p = el && el.querySelector('.tk-cloud');
      if (p) p.textContent = t(s);
    }
  };
})();
