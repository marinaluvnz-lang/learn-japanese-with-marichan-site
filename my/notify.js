// 🔔 Phone notifications (new messages, bookings…) for the student page and Marichan's admin page.
// Works on Android / computers in the browser, and on iPhone (iOS 16.4+) once the page is added to the Home Screen.
// The device's push address (token) is saved in push/{email}; only that person (and Marichan) can read it.
(function () {
  var adm = document.body.classList.contains('adm');
  var L = adm ? 'ja' : (window.MJL === 'es' ? 'es' : 'en');
  var T = {
    en: { title: '🔔 Get notified on your phone', p: 'Get a notification when Marichan sends you a message — even when this page is closed.',
      on: 'Turn on', later: 'Not now', menu: 'Notifications', sOn: 'On ›', sOff: 'Off ›',
      home: 'On iPhone/iPad, notifications work only in the app on your Home Screen:\n1. In Safari, tap the Share button (□↑)\n2. Tap "Add to Home Screen"\n3. Open "Learn JP" from your Home Screen, log in, and press this button again.',
      denied: 'Notifications are blocked for this page. Please allow them in your phone or browser settings, then try again.',
      no: 'Sorry, this browser cannot show notifications. Please try Chrome, Edge or Firefox (or Safari on iPhone with the page added to the Home Screen).',
      done: '✅ Notifications are on! You will get one when Marichan sends you a message.', off: 'Turn notifications off on this device?', fail: 'Could not turn on notifications. Please try again later.' },
    es: { title: '🔔 Recibe avisos en tu teléfono', p: 'Recibe una notificación cuando Marichan te envíe un mensaje, aunque esta página esté cerrada.',
      on: 'Activar', later: 'Ahora no', menu: 'Notificaciones', sOn: 'Sí ›', sOff: 'No ›',
      home: 'En iPhone/iPad, las notificaciones solo funcionan en la app de tu pantalla de inicio:\n1. En Safari, toca el botón Compartir (□↑)\n2. Toca «Agregar a inicio»\n3. Abre «Learn JP» desde tu pantalla de inicio, inicia sesión y vuelve a tocar este botón.',
      denied: 'Las notificaciones están bloqueadas para esta página. Permítelas en los ajustes de tu teléfono o navegador y vuelve a intentarlo.',
      no: 'Lo siento, este navegador no puede mostrar notificaciones. Prueba con Chrome, Edge o Firefox (o Safari en iPhone con la página en la pantalla de inicio).',
      done: '✅ ¡Notificaciones activadas! Recibirás una cuando Marichan te envíe un mensaje.', off: '¿Desactivar las notificaciones en este dispositivo?', fail: 'No se pudieron activar las notificaciones. Inténtalo más tarde.' },
    ja: { title: '🔔 スマホにお知らせ', p: '生徒からのメッセージ・予約・支払い・キャンセル申請・レビューが来たら、スマホにお知らせが届きます（アプリを閉じていても）。',
      on: 'オンにする', later: 'あとで', menu: 'お知らせ（通知）', sOn: 'オン ›', sOff: 'オフ ›',
      home: 'iPhone では、ホーム画面のアプリの中でだけ通知が使えます：\n1. Safari の共有ボタン（□↑）\n2.「ホーム画面に追加」\n3. ホーム画面の「Learn JP」を開いてログイン →（先生モード）→ もう一度このボタン',
      denied: 'このページの通知がブロックされています。iPhone の「設定」→「通知」→「Learn JP」で許可してから、もう一度押してください。',
      no: 'このブラウザでは通知が使えません。iPhone はホーム画面のアプリから、パソコンは Chrome などで開いてください。',
      done: '✅ お知らせがオンになりました！', off: 'この端末のお知らせをオフにしますか？', fail: 'うまくオンにできませんでした。少しあとでもう一度試してください。' }
  }[L];
  // remembered per account (one phone can be used with two accounts, e.g. a test student and Marichan)
  var SKIP = 'mjPushSkip';
  function KEY() { return 'mjPush:' + me(); }
  function OFF() { return 'mjPushOff:' + me(); }
  try { localStorage.removeItem('mjPush'); } catch (e) {}
  function $(id) { return document.getElementById(id); }
  function ios() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  function standalone() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
  function sup() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
  function state() {
    if (!sup()) return ios() && !standalone() ? 'home' : 'no';
    if (Notification.permission === 'denied') return 'denied';
    return Notification.permission === 'granted' && localStorage.getItem(KEY()) ? 'on' : 'off';
  }
  function me() { var u = window.FB && FB.auth.currentUser; return u && u.emailVerified && u.email ? u.email.toLowerCase() : ''; }
  var lib = null;
  function loadLib() {
    if (window.FBPush) return Promise.resolve(window.FBPush);
    return lib || (lib = new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = 'push.js?v=1';
      s.onload = function () { window.FBPush ? ok(window.FBPush) : no(new Error('push lib')); }; s.onerror = no;
      document.head.appendChild(s);
    }));
  }
  function getTok() {
    return navigator.serviceWorker.register('/my/push-sw.js', { scope: '/my/' })
      .then(function () { return navigator.serviceWorker.ready; })
      .then(function (reg) { return loadLib().then(function (P) { return P.isSupported().then(function (ok) { if (!ok) throw new Error('unsupported'); return P.token(reg); }); }); });
  }
  function save(tok, drop) {
    var email = me(); if (!email) return Promise.reject(new Error('not signed in'));
    var ref = FB.doc(FB.db, 'push', email);
    return FB.getDoc(ref).then(function (s) {
      var old = (s.exists() && s.data().tokens) || [], keep = old.filter(function (t) { return t !== tok && t !== drop; });
      var toks = (tok ? [tok] : []).concat(keep).slice(0, 5);
      return FB.setDoc(ref, { tokens: toks, lang: L, at: FB.serverTimestamp() });
    });
  }
  function turnOn() {
    var st = state();
    if (st === 'home') { alert(T.home); return; }
    if (st === 'no') { alert(T.no); return; }
    if (st === 'denied') { alert(T.denied); return; }
    // ask first, straight from the tap (iPhone needs this)
    Notification.requestPermission().then(function (p) {
      if (p !== 'granted') { if (p === 'denied') alert(T.denied); return; }
      return getTok().then(function (tok) { return save(tok).then(function () { localStorage.setItem(KEY(), tok); localStorage.removeItem(OFF()); paint(); alert(T.done); }); });
    }).catch(function (e) { console.error(e); alert(T.fail); });
  }
  function turnOff() {
    if (!confirm(T.off)) return;
    var tok = localStorage.getItem(KEY()); localStorage.removeItem(KEY()); localStorage.setItem(OFF(), '1'); paint();
    save('', tok).catch(function (e) { console.error(e); });
    loadLib().then(function (P) { return P.drop(); }).catch(function () {});
  }
  function click() { state() === 'on' ? turnOff() : turnOn(); }
  function paint() {
    var st = state(), b = $('pushmenu'), c = $('pushcard');
    if (b) b.querySelector('i').textContent = st === 'on' ? T.sOn : T.sOff;
    if (c) c.hidden = !(st === 'off' || st === 'home') || !!localStorage.getItem(SKIP);
  }
  function build() {
    if ($('pushmenu')) return;
    var menu = adm ? document.querySelector('.pane[data-pane="me"] .menu') : $('memenu');
    if (menu) {
      var b = document.createElement('button'); b.id = 'pushmenu'; b.setAttribute('data-noi18n', '');
      b.innerHTML = '<span>🔔</span>' + T.menu + '<i></i>'; b.onclick = click;
      menu.insertBefore(b, menu.firstChild);
    }
    var host = adm ? document.querySelector('.pane[data-pane="home"]') : $('t-home');
    if (host) {
      var c = document.createElement('div'); c.className = 'card pushcard'; c.id = 'pushcard'; c.hidden = true; c.setAttribute('data-noi18n', '');
      c.innerHTML = '<h3></h3><p class="small"></p><div class="row"><button class="btn small" data-a="on"></button> <button class="btn ghost small" data-a="later"></button></div>';
      c.querySelector('h3').textContent = T.title; c.querySelector('p').textContent = T.p;
      c.querySelector('[data-a=on]').textContent = T.on; c.querySelector('[data-a=later]').textContent = T.later;
      c.querySelector('[data-a=on]').onclick = turnOn;
      c.querySelector('[data-a=later]').onclick = function () { localStorage.setItem(SKIP, '1'); paint(); };
      var after = adm ? host.querySelector('.ph1') : $('rvask');
      if (after && after.nextSibling) host.insertBefore(c, after.nextSibling); else host.insertBefore(c, host.firstChild);
    }
    paint();
  }
  // keep the saved push address fresh (it can change now and then)
  function refresh() {
    // notifications already allowed on this device → make sure THIS account has it too (unless it was turned off here)
    if (!sup() || Notification.permission !== 'granted' || localStorage.getItem(OFF())) return;
    var k = KEY(), old = localStorage.getItem(k);
    getTok().then(function (tok) { if (tok && tok !== old) return save(tok, old).then(function () { localStorage.setItem(k, tok); paint(); }); })
      .catch(function (e) { console.warn('push refresh', e); });
  }
  function go() {
    FB.onAuthStateChanged(FB.auth, function (u) {
      if (!(u && u.emailVerified)) return;
      // show the button only once the database rules for push/ are in place (otherwise saving would fail)
      FB.getDoc(FB.doc(FB.db, 'push', me())).then(function () { build(); refresh(); }, function (e) { console.warn('push rules not ready', e && e.code); });
    });
  }
  // 🔴 while the app is open, the Home Screen icon shows the real number of unread messages / to-dos (0 = no number)
  function badge() {
    if (document.hidden) return;
    var el = $('bmsg'), t = el ? el.textContent.trim() : '', n = t === '9+' ? 10 : (parseInt(t, 10) || 0);
    if (navigator.setAppBadge) (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(function () {});
    if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage({ badge: n });
  }
  setInterval(badge, 3000); document.addEventListener('visibilitychange', function () { setTimeout(badge, 1500); });
  if (window.FB) go(); else addEventListener('fb-ready', go);
  window.MJPush = { state: state, on: turnOn };
})();
