// 📱 Student page: italki-style bottom tabs (Home · Lessons · Messages · Me).
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var ME = ['me', 'videos', 'cards', 'badges', 'review'];
  function top(t) { var b = document.querySelector('.tabs [data-t="' + t + '"]'); if (b) b.click(); }
  function mark() {
    var on = document.querySelector('.tabs button.on'), t = on ? on.dataset.t : 'home';
    var key = ME.indexOf(t) >= 0 ? 'me' : t;
    document.querySelectorAll('#btabs [data-b]').forEach(function (b) { b.classList.toggle('on', b.dataset.b === key); });
  }
  document.querySelectorAll('#btabs [data-b]').forEach(function (b) {
    b.onclick = function () { top(b.dataset.b); scrollTo(0, 0); };
  });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.tabs button, #mc-go')) setTimeout(mark, 0); }, true);
  document.querySelectorAll('#memenu [data-mt]').forEach(function (b) {
    b.onclick = function () {
      var k = b.dataset.mt;
      if (k === 'pf') { var e = $('pfedit'); if (e) e.click(); }
      else if (k === 'teacher') { if (window.teacherPage) window.teacherPage(); }
      else if (k === 'pw') $('pwbtn').click();
      else if (k === 'lang') { if (window.MJLang) MJLang.set(MJLang.get() === 'es' ? 'en' : 'es'); }
      else if (k === 'out') $('logout').click();
      else { top(k); scrollTo(0, 0); }
      mark();
    };
  });
  // 🌐 language switch (English / Español)
  document.querySelectorAll('[data-lang]').forEach(function (a) {
    a.classList.toggle('on', window.MJL === a.dataset.lang);
    a.onclick = function (e) { e.preventDefault(); if (window.MJLang && a.dataset.lang !== MJLang.get()) MJLang.set(a.dataset.lang); };
  });
  var ln = document.querySelector('.langnow'); if (ln) ln.textContent = window.MJL === 'es' ? 'Español ›' : 'English ›';
  // the "About me" card lives under Me (like italki); show the bar once logged in
  new MutationObserver(function () {
    var app = $('app'); $('btabs').hidden = app.hidden;
    var u = window.FB && FB.auth.currentUser; // teacher-mode switch: only Marichan's own account sees it (admin page itself is locked by the database rules)
    $('tmode').hidden = !(u && u.emailVerified && (u.email || '').toLowerCase() === 'marinaluvnz@gmail.com');
    var pf = $('pfcard'); if (!app.hidden && pf && pf.parentNode !== $('mepf')) $('mepf').appendChild(pf);
  }).observe($('app'), { attributes: true, attributeFilter: ['hidden'] });
  // 💬 Messages opens full screen (like LINE); ‹ or the phone's back goes Home
  var cOn = false;
  function chatMode() {
    var on = !$('t-chat').hidden, card = $('t-chat').querySelector('.card');
    if (on === cOn) return; cOn = on;
    card.classList.toggle('chatfull', on); document.body.classList.toggle('chat-open', on);
    if (on) { if (history.pushState && !(history.state && history.state.chat)) history.pushState({ chat: 1 }, ''); if (window.MChat) MChat.vv(); }
    else if (history.state && history.state.chat) history.back();
  }
  new MutationObserver(chatMode).observe($('t-chat'), { attributes: true, attributeFilter: ['hidden'] });
  addEventListener('popstate', function () { if (cOn) { top('home'); mark(); } });
  // NEW badge on Messages mirrors the old one
  setInterval(function () { var d = $('chatdot'); $('bmsg').textContent = d && !d.hidden ? '1' : ''; }, 1500);
})();
