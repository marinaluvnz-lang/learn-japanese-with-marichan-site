// Chat between a student (from 's') and Marichan (from 't'), shared by the student page and the admin page.
// Firestore: chats/{sid} = {lastText, lastAt, lastFrom, unreadT, unreadS}; chats/{sid}/msgs/{id} = {from, email, text, at}
window.MChat = (function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function linkify(t) { return esc(t).replace(/https:\/\/[^\s<]+/g, function (u) { return '<a href="' + u + '" target="_blank" rel="noopener">' + u + '</a>'; }).replace(/\n/g, '<br>'); }
  function when(ts, lang) {
    var d = ts && ts.toDate ? ts.toDate() : new Date(), today = new Date().toDateString() === d.toDateString();
    var o = today ? { hour: '2-digit', minute: '2-digit' } : { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return d.toLocaleString(lang === 'ja' ? 'ja-JP' : 'en-GB', o);
  }
  // profile pictures: a photo (data:image) or an emoji; Marichan's photo is the one on the website
  var TEACHER = '../marina.jpg';
  function av(v) {
    if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(v || '') || v === TEACHER) return '<span class="cav"><img src="' + v + '" alt=""></span>';
    return '<span class="cav">' + esc(v && v.length <= 8 ? v : '🙂') + '</span>';
  }
  // o = {sid, me: 's'|'t', email, title, lang: 'en'|'ja', avS: function () { return student's picture }}
  function mount(box, o) {
    var F = window.FB, ja = o.lang === 'ja';
    var T = ja ? { ph: 'メッセージを書く…（Enter で送信、Shift+Enter で改行）', send: '送信', empty: 'まだメッセージはありません。', err: '送れませんでした。もう一度ためしてね。', load: '読めませんでした' }
               : { ph: 'Write a message… (Enter to send, Shift+Enter for a new line)', send: 'Send', empty: 'No messages yet. Say hi to Marichan! 👋', err: 'Could not send. Please try again.', load: 'Could not load messages' };
    var avS = function () { return av(o.avS ? o.avS() : ''); }, avT = av(TEACHER);
    var head = o.me === 's' ? avT + '<span>Marichan 🌸</span>' : avS() + '<span>' + esc(o.title || '') + '</span>';
    box.innerHTML = '<div class="chat"><div class="chat-h">' + head + '</div>' +
      '<div class="chat-m" data-m><p class="empty">…</p></div>' +
      '<form class="chat-f" data-f><textarea rows="2" maxlength="2000" placeholder="' + esc(T.ph) + '"></textarea><button class="btn small" type="submit">' + T.send + '</button></form><div data-e></div></div>';
    var m = box.querySelector('[data-m]'), f = box.querySelector('[data-f]'), ta = f.querySelector('textarea'), btn = f.querySelector('button'), errEl = box.querySelector('[data-e]');
    var chatRef = F.doc(F.db, 'chats', o.sid), meta = {};
    var u1 = F.onSnapshot(F.query(F.collection(F.db, 'chats', o.sid, 'msgs'), F.orderBy('at', 'desc'), F.limit(300)), function (snap) {
      var a = []; snap.forEach(function (d) { a.push(d.data()); }); a.reverse();
      m.innerHTML = a.length ? a.map(function (x) {
        if (x.from === 'i') return '<div class="bub note"><div>' + linkify(x.text) + '</div><span>' + esc(when(x.at, o.lang)) + '</span></div>';
        var mine = x.from === o.me;
        return '<div class="crow ' + (mine ? 'mine' : 'theirs') + '">' + (x.from === 't' ? avT : avS()) +
          '<div class="bub ' + (mine ? 'mine' : 'theirs') + '"><div>' + linkify(x.text) + '</div><span>' + esc(when(x.at, o.lang)) + '</span></div></div>';
      }).join('') : '<p class="empty">' + T.empty + '</p>';
      m.scrollTop = m.scrollHeight; read();
    }, function (e) { m.innerHTML = '<p class="empty">' + T.load + ' (' + esc(e.code || '') + ')</p>'; });
    var u2 = F.onSnapshot(chatRef, function (d) { meta = d.exists() ? d.data() : {}; read(); }, function () {});
    function read() { // mark as read while this conversation is open
      var k = o.me === 's' ? 'unreadS' : 'unreadT';
      if (meta[k] && !document.hidden && box.offsetParent !== null) { meta[k] = false; var p = {}; p[k] = false; F.setDoc(chatRef, p, { merge: true }).catch(function () {}); }
    }
    document.addEventListener('visibilitychange', read);
    function send() {
      var text = ta.value.trim(); if (!text) return;
      btn.disabled = true; errEl.innerHTML = '';
      F.addDoc(F.collection(F.db, 'chats', o.sid, 'msgs'), { from: o.me, email: o.email, text: text, at: F.serverTimestamp() })
        .then(function () {
          ta.value = '';
          return F.setDoc(chatRef, { lastText: text.slice(0, 200), lastAt: F.serverTimestamp(), lastFrom: o.me, unreadT: o.me === 's', unreadS: o.me === 't' }, { merge: true });
        })
        .catch(function (e) { errEl.innerHTML = '<div class="msg err">' + T.err + ' (' + esc(e.code || '') + ')</div>'; })
        .then(function () { btn.disabled = false; ta.focus(); });
    }
    f.onsubmit = function (e) { e.preventDefault(); send(); };
    ta.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); send(); } };
    return { read: read, stop: function () { u1(); u2(); document.removeEventListener('visibilitychange', read); } };
  }
  return { mount: mount, esc: esc, when: when, av: av };
})();
