// Chat between a student (from 's') and Marichan (from 't'), shared by the student page and the admin page.
// Firestore: chats/{sid} = {lastText, lastAt, lastFrom, unreadT, unreadS}
//            chats/{sid}/msgs/{id} = {from, email, text, at, sticker?, img?, file?, fname?}
// Photos: made smaller, flattened onto white (so nothing can hide in see-through parts), checked by an AI
// in the browser, and only allowed for students Marichan turned "photos OK" on (the Firestore rules check this too).
// Files (PDF) only from Marichan. Videos: paste a YouTube / Google Drive link.
window.MChat = (function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // links in messages: a PayPal payment link becomes a button; other long links are shortened (the whole link still opens)
  function linkify(t) {
    return esc(t).replace(/https:\/\/[^\s<]+/g, function (u) {
      if (/^https:\/\/www\.paypal\.com\//.test(u)) {
        var amt = (u.match(/[?&;]amount=([\d.]+)/) || [])[1], L = document.documentElement.lang;
        var lab = L === 'ja' ? '💳 PayPal で支払う' : L === 'es' ? '💳 Pagar con PayPal' : '💳 Pay with PayPal';
        return '<a class="chat-pay" href="' + u + '" target="_blank" rel="noopener">' + lab + (amt ? ' · USD ' + amt : '') + '</a>';
      }
      var short = u.length > 48 ? u.replace(/^https:\/\//, '').slice(0, 40) + '…' : u;
      return '<a href="' + u + '" target="_blank" rel="noopener">' + short + '</a>';
    }).replace(/\n/g, '<br>');
  }
  function when(ts, lang) {
    var d = ts && ts.toDate ? ts.toDate() : new Date(), today = new Date().toDateString() === d.toDateString();
    var o = today ? { hour: '2-digit', minute: '2-digit' } : { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return d.toLocaleString(lang === 'ja' ? 'ja-JP' : 'en-GB', o);
  }
  function hm(ts) { var d = ts && ts.toDate ? ts.toDate() : new Date(); return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); }
  function day(ts, lang) {
    var d = ts && ts.toDate ? ts.toDate() : new Date(), n = new Date(), y = new Date(n - 864e5);
    if (d.toDateString() === n.toDateString()) return lang === 'ja' ? '今日' : 'Today';
    if (d.toDateString() === y.toDateString()) return lang === 'ja' ? '昨日' : 'Yesterday';
    return d.toLocaleDateString(lang === 'ja' ? 'ja-JP' : 'en-GB', { month: 'short', day: 'numeric', weekday: 'short' });
  }
  // full-screen chat (like LINE / WhatsApp): follow the visible screen so the keyboard never hides the box
  function vv() {
    var v = window.visualViewport, r = document.documentElement.style;
    r.setProperty('--vvh', (v ? v.height : innerHeight) + 'px'); r.setProperty('--vvt', (v ? v.offsetTop : 0) + 'px');
    document.querySelectorAll('.chatfull [data-m]').forEach(function (m) { m.scrollTop = m.scrollHeight; });
  }
  if (window.visualViewport) { visualViewport.addEventListener('resize', vv); visualViewport.addEventListener('scroll', vv); }
  addEventListener('resize', vv); vv();
  var STICKERS = { iine: 'いいね！', arigatou: 'ありがとう！', matane: 'またね！', jaane: 'じゃーね〜', ganbatte: 'がんばって！', sugoi: 'すごい！',
    ryoukai: 'りょうかい！', otsukare: 'おつかれさま！', yoroshiku: 'よろしくね！', omedetou: 'おめでとう！', gomen: 'ごめんね', oyasumi: 'おやすみ〜' };
  var IMG_RE = /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/, PDF_RE = /^data:application\/pdf;base64,[A-Za-z0-9+\/=]+$/;
  var TEACHER = '../marina.jpg';
  var REACT = ['❤️', '👍', '😂', '😮', '🙏', '🎉']; // like LINE / italki: one reaction from each person (rS = student, rT = teacher)
  function av(v) {
    if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(v || '') || v === TEACHER) return '<span class="cav"><img src="' + v + '" alt=""></span>';
    return '<span class="cav">' + esc(v && v.length <= 8 ? v : '🙂') + '</span>';
  }
  function lastOf(x) { return x.sticker ? '[' + (STICKERS[x.sticker] || 'Sticker') + ']' : x.img ? '📷 Photo' : x.file ? '📄 ' + (x.fname || 'File') : x.text; }

  // ---- photo: shrink, flatten on white, JPEG (also removes location data) ----
  function loadImg(file) {
    return new Promise(function (ok, bad) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () { ok({ im: im, u: u }); };
      im.onerror = function () { URL.revokeObjectURL(u); bad('bad'); };
      im.src = u;
    });
  }
  function flatten(im, bg, max) {
    var s = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(im.naturalWidth * s)); c.height = Math.max(1, Math.round(im.naturalHeight * s));
    var g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
    return c;
  }
  var safeP = null;
  function loadSafe() {
    if (window.MSafe) return Promise.resolve();
    if (!safeP) safeP = new Promise(function (ok, bad) { var s = document.createElement('script'); s.src = 'safe.js?v=1'; s.onload = ok; s.onerror = function () { safeP = null; bad('bad'); }; document.head.appendChild(s); });
    return safeP;
  }
  // returns a data URL that is safe to send, or rejects with 'unsafe' / 'big' / 'bad'
  function preparePhoto(file) {
    if (!/^image\//.test(file.type || '')) return Promise.reject('bad');
    if (file.size > 25e6) return Promise.reject('big');
    var L;
    return loadImg(file).then(function (r) {
      L = r;
      var white = flatten(L.im, '#fff', 1280), black = flatten(L.im, '#000', 1280);
      return loadSafe().then(function () {
        // check what is visible on white AND on black: pictures hidden in see-through parts are caught
        return Promise.all([window.MSafe.check(white), window.MSafe.check(black)]);
      }).then(function (res) {
        if (!res[0].ok || !res[1].ok) throw 'unsafe';
        var q = 0.82, d = white.toDataURL('image/jpeg', q);
        while (d.length > 650000 && q > 0.4) { q -= 0.12; d = white.toDataURL('image/jpeg', q); }
        if (d.length > 650000) { white = flatten(L.im, '#fff', 900); d = white.toDataURL('image/jpeg', 0.7); }
        if (d.length > 650000) throw 'big';
        return d; // exactly the picture that was checked (on white) is sent
      });
    }).finally(function () { if (L) URL.revokeObjectURL(L.u); });
  }
  function readPdf(file) {
    return new Promise(function (ok, bad) {
      if (file.type !== 'application/pdf') return bad('pdf');
      if (file.size > 480000) return bad('pdfbig');
      var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = function () { bad('pdf'); }; r.readAsDataURL(file);
    });
  }
  function zoom(src) {
    var z = document.createElement('div'); z.className = 'chat-zoom'; z.innerHTML = '<img src="' + src + '" alt="">';
    z.onclick = function () { z.remove(); }; document.body.appendChild(z);
  }

  // o = {sid, me: 's'|'t', email, title, lang: 'en'|'ja', avS(), media()}
  function mount(box, o) {
    var F = window.FB, ja = o.lang === 'ja';
    var T = ja ? { ph: 'メッセージ', send: '送信', empty: 'まだメッセージはありません。', err: '送れませんでした。もう一度ためしてね。', load: '読めませんでした',
      photo: '写真', st: 'スタンプ', check: '🔍 写真をチェック中…', unsafe: '🚫 この写真は送れません。', big: '写真が大きすぎます。', bad: '写真を読めませんでした。', pdf: 'PDF だけ送れます。', pdfbig: 'PDF が大きすぎます（480KB まで）。',
      hidden: '👀 生徒の写真（タップで見る）', del: '削除', delq: 'このメッセージを消しますか？', vid: '動画は YouTube や Google ドライブのリンクを貼ってね。' }
      : { ph: 'Message', send: 'Send', empty: 'No messages yet. Say hi to Marichan! 👋', err: 'Could not send. Please try again.', load: 'Could not load messages',
      photo: 'Photo', st: 'Stickers', check: '🔍 Checking your photo…', unsafe: '🚫 This photo cannot be sent.', big: 'This photo is too big.', bad: 'Could not read this photo.',
      nomedia: '📷 Photos are not turned on yet. Ask Marichan if you want to send photos!', vid: 'For videos, paste a YouTube or Google Drive link.' };
    var teacher = o.me === 't';
    var avS = function () { return av(o.avS ? o.avS() : ''); }, avT = av(TEACHER);
    var sub = o.sub ? o.sub() : '';
    var head = o.me === 's' ? avT + '<span>Marichan 🌸</span>' : avS() + '<span class="cw"><span>' + esc(o.title || '') + '</span>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>';
    if (o.onWho) head = '<button type="button" class="chat-who" data-who title="' + (ja ? 'プロフィールを見る' : 'Profile') + '">' + head + '</button>';
    if (o.onBack) head = '<button type="button" class="chat-back" data-back aria-label="' + (ja ? 'もどる' : 'Back') + '">‹</button>' + head;
    box.innerHTML = '<div class="chat"><div class="chat-h">' + head + '<span class="chat-hx" data-hx></span></div>' +
      '<div class="chat-m" data-m><p class="empty">…</p></div>' +
      '<div class="chat-st" data-st hidden>' + Object.keys(STICKERS).map(function (k) { return '<button type="button" data-k="' + k + '" title="' + esc(STICKERS[k]) + '"><img src="stickers/' + k + '.svg" alt="' + esc(STICKERS[k]) + '"></button>'; }).join('') + '</div>' +
      '<form class="chat-f" data-f><div class="chat-tools">' +
        '<button type="button" class="ct" data-tst title="' + T.st + '">😊</button>' +
        '<label class="ct" title="' + T.photo + '">📷<input type="file" accept="image/*" data-ph hidden></label>' +
        (teacher ? '<label class="ct" title="PDF">📄<input type="file" accept="application/pdf" data-pdf hidden></label>' : '') +
      '</div><textarea rows="1" maxlength="2000" placeholder="' + esc(T.ph) + '"></textarea><button class="chat-send" type="submit" aria-label="' + T.send + '" title="' + T.send + '">➤</button></form>' +
      '<div data-e></div><p class="chat-note">🎬 ' + T.vid + '</p></div>';
    var m = box.querySelector('[data-m]'), f = box.querySelector('[data-f]'), ta = f.querySelector('textarea'), btn = f.querySelector('button[type=submit]'), errEl = box.querySelector('[data-e]');
    var stBox = box.querySelector('[data-st]');
    if (o.onWho) box.querySelector('.chat-h [data-who]').onclick = o.onWho;
    if (o.onBack) box.querySelector('[data-back]').onclick = o.onBack;
    var chatRef = F.doc(F.db, 'chats', o.sid), meta = {}, shown = {};
    function info(html, bad) { errEl.innerHTML = html ? '<div class="msg' + (bad ? ' err' : '') + '">' + html + '</div>' : ''; }

    function bubble(x, id) {
      var t = esc(hm(x.at)), mine = x.from === o.me, body;
      if (x.from === 'i') return '<div class="bub note"><div>' + linkify(x.text) + '</div><span>' + t + '</span></div>';
      if (x.sticker && STICKERS[x.sticker]) body = '<img class="stk" src="stickers/' + x.sticker + '.svg" alt="' + esc(STICKERS[x.sticker]) + '">';
      else if (x.img && IMG_RE.test(x.img)) {
        // on Marichan's page, student photos stay hidden until she taps them
        var hide = teacher && x.from === 's' && !shown[id];
        body = hide ? '<button type="button" class="ph-hide" data-show="' + id + '">' + T.hidden + '</button>' : '<img class="ph" data-zoom src="' + x.img + '" alt="">';
      } else if (x.file && PDF_RE.test(x.file)) body = '<a class="pdf" href="' + x.file + '" download="' + esc((x.fname || 'file').replace(/[^\w.\- ]/g, '_')) + '">📄 ' + esc(x.fname || 'file.pdf') + '</a>';
      else body = linkify(x.text);
      var plain = x.sticker || x.img ? ' plain' : '';
      var rx = [x.rS, x.rT].filter(function (r) { return REACT.indexOf(r) >= 0; });
      var react = '<button type="button" class="rbtn" data-rx="' + id + '" title="' + (ja ? 'リアクション' : 'React') + '">☺︎+</button>' +
        (rx.length ? '<span class="rx" data-rx="' + id + '">' + rx.map(esc).join('') + '</span>' : '');
      var face = x.from === 't' ? avT : avS();
      if (o.onWho && !mine) face = '<button type="button" class="face" data-who>' + face + '</button>';
      return '<div class="crow ' + (mine ? 'mine' : 'theirs') + '">' + face +
        '<div class="bub ' + (mine ? 'mine' : 'theirs') + plain + '"><div>' + body + '</div><span>' + t +
        (teacher ? ' · <button type="button" class="delm" data-del="' + id + '">' + T.del + '</button>' : '') + '</span>' + react + '</div></div>';
    }
    var last = [];
    function draw() {
      var dd = '';
      m.innerHTML = last.length ? last.map(function (p) {
        var k = day(p[1].at, o.lang), sep = k !== dd ? '<div class="cday-sep"><span>' + esc(k) + '</span></div>' : ''; dd = k;
        return sep + bubble(p[1], p[0]);
      }).join('') : '<p class="empty">' + T.empty + '</p>';
      m.querySelectorAll('[data-show]').forEach(function (b) { b.onclick = function () { shown[b.dataset.show] = 1; draw(); }; });
      if (o.onWho) m.querySelectorAll('[data-who]').forEach(function (b) { b.onclick = o.onWho; });
      m.querySelectorAll('[data-rx]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); picker(b, b.dataset.rx); }; });
      m.querySelectorAll('[data-zoom]').forEach(function (i) { i.onclick = function () { zoom(i.src); }; });
      m.querySelectorAll('[data-del]').forEach(function (b) {
        b.onclick = function () { if (confirm(T.delq)) F.deleteDoc(F.doc(F.db, 'chats', o.sid, 'msgs', b.dataset.del)).catch(function (e) { info(T.err + ' (' + esc(e.code || '') + ')', true); }); };
      });
      m.scrollTop = m.scrollHeight;
    }
    var mine = o.me === 's' ? 'rS' : 'rT';
    function picker(anchor, id) {
      var old = m.querySelector('.rpick'); if (old) { old.remove(); if (old.dataset.id === id) return; }
      var cur = (last.filter(function (p) { return p[0] === id; })[0] || [])[1] || {};
      var pk = document.createElement('div'); pk.className = 'rpick'; pk.dataset.id = id;
      pk.innerHTML = REACT.map(function (r) { return '<button type="button"' + (cur[mine] === r ? ' class="on"' : '') + '>' + r + '</button>'; }).join('');
      var bub = anchor.closest('.bub'); bub.appendChild(pk);
      // no room above (first message at the top of the box)? open it below instead
      if (bub.getBoundingClientRect().top - m.getBoundingClientRect().top < 56) pk.classList.add('below');
      pk.scrollIntoView({ block: 'nearest' });
      pk.querySelectorAll('button').forEach(function (b) {
        b.onclick = function (e) {
          e.stopPropagation(); pk.remove();
          var v = cur[mine] === b.textContent ? '' : b.textContent, p = {}; p[mine] = v; // tap the same one again to take it back
          F.updateDoc(F.doc(F.db, 'chats', o.sid, 'msgs', id), p).catch(function (er) { info(T.err + ' (' + esc(er.code || '') + ')', true); });
        };
      });
    }
    document.addEventListener('click', function () { var pk = m.querySelector('.rpick'); if (pk) pk.remove(); });
    var u1 = F.onSnapshot(F.query(F.collection(F.db, 'chats', o.sid, 'msgs'), F.orderBy('at', 'desc'), F.limit(150)), function (snap) {
      var a = []; snap.forEach(function (d) { a.push([d.id, d.data()]); }); a.reverse(); last = a; draw(); read();
    }, function (e) { m.innerHTML = '<p class="empty">' + T.load + ' (' + esc(e.code || '') + ')</p>'; });
    var u2 = F.onSnapshot(chatRef, function (d) { meta = d.exists() ? d.data() : {}; read(); }, function () {});
    function read() { // mark as read while this conversation is open
      var k = o.me === 's' ? 'unreadS' : 'unreadT';
      if (meta[k] && !document.hidden && box.offsetParent !== null) { meta[k] = false; var p = {}; p[k] = false; F.setDoc(chatRef, p, { merge: true }).catch(function () {}); }
    }
    document.addEventListener('visibilitychange', read);

    function post(msg) {
      btn.disabled = true;
      msg.from = o.me; msg.email = o.email; msg.at = F.serverTimestamp(); if (msg.text == null) msg.text = '';
      return F.addDoc(F.collection(F.db, 'chats', o.sid, 'msgs'), msg)
        .then(function () { return F.setDoc(chatRef, { lastText: String(lastOf(msg)).slice(0, 200), lastAt: F.serverTimestamp(), lastFrom: o.me, unreadT: o.me === 's', unreadS: o.me === 't' }, { merge: true }); })
        .then(function () { info(''); return true; })
        .catch(function (e) { info(T.err + ' (' + esc(e.code || '') + ')', true); return false; })
        .finally(function () { btn.disabled = false; });
    }
    function send() {
      var text = ta.value.trim(); if (!text) return;
      post({ text: text }).then(function (ok) { if (ok) { ta.value = ''; grow(); } ta.focus(); });
    }
    f.onsubmit = function (e) { e.preventDefault(); send(); };
    function grow() { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 130) + 'px'; }
    ta.oninput = grow;
    var phone = window.matchMedia && matchMedia('(pointer:coarse)').matches;
    ta.onkeydown = function (e) { if (!phone && e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); send(); } };
    box.querySelector('[data-tst]').onclick = function () { stBox.hidden = !stBox.hidden; };
    stBox.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { stBox.hidden = true; post({ sticker: b.dataset.k }); }; });
    box.querySelector('[data-ph]').onchange = function () {
      var file = this.files[0]; this.value = ''; if (!file) return;
      if (!teacher && !(o.media && o.media())) { info(T.nomedia, true); return; }
      info(T.check); btn.disabled = true;
      preparePhoto(file).then(function (d) { return post({ img: d }); })
        .catch(function (e) { info(T[e] || T.bad, true); btn.disabled = false; });
    };
    var pdf = box.querySelector('[data-pdf]');
    if (pdf) pdf.onchange = function () {
      var file = this.files[0]; this.value = ''; if (!file) return;
      readPdf(file).then(function (d) { return post({ file: d, fname: file.name.slice(0, 100) }); }).catch(function (e) { info(T[e] || T.pdf, true); });
    };
    return { read: read, stop: function () { u1(); u2(); document.removeEventListener('visibilitychange', read); }, headExtra: box.querySelector('[data-hx]') };
  }
  return { vv: vv, mount: mount, esc: esc, when: when, av: av, STICKERS: STICKERS };
})();
