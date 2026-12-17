// 📱 App-style admin: bottom tabs (ホーム・メッセージ・生徒・プロフィール), home summary, badges.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var tabs = document.querySelectorAll('#btabs [data-tab]');
  function tab(name, keepScroll) {
    document.querySelectorAll('.pane').forEach(function (p) { p.hidden = p.dataset.pane !== name; });
    tabs.forEach(function (b) { b.classList.toggle('on', b.dataset.tab === name); });
    if (!keepScroll) scrollTo(0, 0);
    if (history.replaceState) history.replaceState(null, '', '#' + name);
  }
  function sub(name) {
    document.querySelectorAll('.subtabs [data-sub]').forEach(function (b) { b.classList.toggle('on', b.dataset.sub === name); });
    document.querySelectorAll('[data-subpane]').forEach(function (p) { p.hidden = p.dataset.subpane !== name; });
  }
  tabs.forEach(function (b) { b.onclick = function () { tab(b.dataset.tab); if (b.dataset.tab === 'cal') cal(); }; });
  document.querySelectorAll('.subtabs [data-sub]').forEach(function (b) { b.onclick = function () { sub(b.dataset.sub); }; });
  // Any jump to a card (from 🔔 actions, menus…) first opens the tab that holds it.
  var orig = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function (o) {
    var p = this.closest && this.closest('.pane');
    if (p && p.hidden) tab(p.dataset.pane, true);
    var sp = this.closest && this.closest('[data-subpane]');
    if (sp && sp.hidden) sub(sp.dataset.subpane);
    var el = this; setTimeout(function () { orig.call(el, o); }, 30);
  };
  document.querySelectorAll('.menu [data-go]').forEach(function (b) {
    b.onclick = function () { if (b.dataset.to) $(b.dataset.to).scrollIntoView({ behavior: 'smooth' }); else { tab(b.dataset.go); if (b.dataset.go === 'cal') cal(); } };
  });
  var h = (location.hash || '').slice(1); if (['home', 'cal', 'msg', 'stu', 'me'].indexOf(h) >= 0) tab(h, true);

  // show the bar only once logged in
  new MutationObserver(function () { $('btabs').hidden = $('app').hidden; $('pfmail').textContent = $('mename').textContent; })
    .observe($('app'), { attributes: true, attributeFilter: ['hidden'] });

  // ---------- home ----------
  var JST = { timeZone: 'Asia/Tokyo' };
  function ym(d) { return new Date(d).toLocaleDateString('en-CA', JST).slice(0, 7); }
  function when(d) { return new Date(d).toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo', month: 'numeric', day: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit' }); }
  function face(s) { return window.MChat ? MChat.av(s && s.avatar) : '<span class="cav">🙂</span>'; }
  var NEXT = null;
  function home() {
    if (!window.ADM) return;
    var S = ADM.stu(), now = Date.now(), up = [], month = 0, last = 0, cm = ym(now), lm = ym(new Date(new Date(now).setDate(0)));
    Object.keys(S).forEach(function (sid) {
      (S[sid].lessons || []).forEach(function (l) {
        var t = new Date(l.start).getTime(); if (!t) return;
        var end = t + (+l.mins || 60) * 60000;
        if (end > now) up.push({ sid: sid, s: S[sid], l: l, t: t });
        if (l.paid && +l.price > 0) { if (ym(t) === cm) month += +l.price; else if (ym(t) === lm) last += +l.price; }
      });
    });
    up.sort(function (a, b) { return a.t - b.t; });
    NEXT = up[0] || null;
    $('hmonth').textContent = '$' + month.toFixed(0); $('hlast').textContent = '$' + last.toFixed(0);
    $('hstu').textContent = Object.keys(S).length + ' 人'; $('hcount').textContent = up.length;
    $('hup').innerHTML = up.length ? up.slice(0, 20).map(function (x) {
      return '<div class="lc"><div class="lct">' + esc(when(x.t)) + '</div><div class="lcn">' + esc(x.l.title || 'Japanese lesson') + '</div>' +
        '<div class="lcs">' + face(x.s) + '<b>' + esc(x.s.name || x.sid) + '</b></div>' +
        '<div class="lcp ' + (x.l.paid ? 'ok' : 'no') + '">' + (x.l.paid ? '✅ 支払い済み' : '⏳ 未払い') + (+x.l.price > 0 ? ' · $' + (+x.l.price) : '') + '</div>' +
        '<button class="btn ghost small" data-hchat="' + esc(x.sid) + '">💬 メッセージ</button></div>';
    }).join('') : '<p class="empty">予定はまだありません。</p>';
    $('hup').querySelectorAll('[data-hchat]').forEach(function (b) { b.onclick = function () { ADM.open(b.dataset.hchat); $('chatcard').scrollIntoView({ behavior: 'smooth' }); }; });
    tick();
  }
  function tick() {
    if (!NEXT) { $('hnext').innerHTML = '<span class="small">次の授業</span><b class="hcd">予定なし</b>'; return; }
    var ms = NEXT.t - Date.now(), on = ms <= 0;
    var d = Math.floor(ms / 864e5), hh = Math.floor(ms % 864e5 / 36e5), mm = Math.floor(ms % 36e5 / 6e4), ss = Math.floor(ms % 6e4 / 1e3);
    var cd = on ? '授業中 🎉' : (d ? d + 'd ' : '') + hh + 'h ' + mm + 'm ' + ss + 's';
    $('hnext').innerHTML = '<span class="small">レッスン開始まで</span><b class="hcd">' + cd + '</b><div>' + esc(NEXT.l.title || 'Japanese lesson') + ' · ' + esc(when(NEXT.t)) + '</div>' +
      '<div class="lcs">' + face(NEXT.s) + '<b>' + esc(NEXT.s.name || NEXT.sid) + '</b>' + (NEXT.l.paid ? ' <span class="small">✅ 支払い済み</span>' : ' <span class="small">⏳ 未払い</span>') + '</div>';
  }
  setInterval(function () { if (!$('app').hidden && !document.querySelector('[data-pane=home]').hidden) tick(); }, 1000);

  // ---------- badges ----------
  var acts = 0;
  function badges() {
    var CH = window.ADM ? ADM.ch() : {}, S = window.ADM ? ADM.stu() : {};
    var unread = Object.keys(CH).filter(function (k) { return CH[k].unreadT && S[k]; }).length;
    $('chatdot2').hidden = !unread; $('notedot').hidden = acts - unread <= 0;
    var n = Math.max(acts, unread); $('bmsg').textContent = n ? (n > 9 ? '9+' : n) : '';
  }
  // ---------- 📅 calendar (week / month, like italki) ----------
  var HOURS = null, CV = 'week', C0 = null, H0 = 7, H1 = 24, PX = 52;
  fetch('../hours.json?t=' + Date.now()).then(function (r) { return r.json(); }).then(function (j) { HOURS = {}; (j.days || []).forEach(function (d) { HOURS[d.date] = d.slots; }); cal(); }).catch(function () { HOURS = {}; });
  function dkey(d) { return d.toLocaleDateString('en-CA', JST); }
  function jday(t) { var k = dkey(new Date(t)); return new Date(k + 'T00:00:00+09:00'); }
  function addD(d, n) { return new Date(d.getTime() + n * 864e5); }
  function mins(hm) { var a = hm.split(':'); return +a[0] * 60 + +a[1]; }
  function lessonsAll() {
    var S = window.ADM ? ADM.stu() : {}, L = [];
    Object.keys(S).forEach(function (sid) { (S[sid].lessons || []).forEach(function (l) { var t = new Date(l.start).getTime(); if (t) L.push({ sid: sid, s: S[sid], l: l, t: t }); }); });
    return L;
  }
  document.querySelectorAll('[data-cv]').forEach(function (b) { b.onclick = function () { CV = b.dataset.cv; document.querySelectorAll('[data-cv]').forEach(function (x) { x.classList.toggle('on', x === b); }); cal(); }; });
  $('ctoday').onclick = function () { C0 = null; cal(); };
  $('cprev').onclick = function () { C0 = CV === 'week' ? addD(C0, -7) : new Date(C0.getTime() - 15 * 864e5); cal(); };
  $('cnext').onclick = function () { C0 = CV === 'week' ? addD(C0, 7) : new Date(C0.getTime() + 45 * 864e5); cal(); };
  function cal() {
    if (!$('calbox')) return;
    var today = jday(Date.now()), L = lessonsAll();
    if (!C0) C0 = CV === 'week' ? today : today;
    if (CV === 'month') {
      var k = dkey(C0).slice(0, 7), first = new Date(k + '-01T00:00:00+09:00');
      var wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(first.toLocaleDateString('en-US', { timeZone: 'Asia/Tokyo', weekday: 'short' }));
      C0 = first; $('cmonth').textContent = k.replace('-', '年') + '月';
      var h = '<div class="cmon">' + '日月火水木金土'.split('').map(function (x) { return '<b>' + x + '</b>'; }).join('');
      for (var i = 0; i < wd; i++) h += '<span></span>';
      for (var d = first; dkey(d).slice(0, 7) === k; d = addD(d, 1)) {
        var dk = dkey(d), ls = L.filter(function (x) { return dkey(new Date(x.t)) === dk; });
        h += '<button class="cday' + (dk === dkey(today) ? ' now' : '') + (HOURS && HOURS[dk] ? ' open' : '') + '" data-day="' + dk + '"><i>' + (+dk.slice(8)) + '</i>' + ls.map(function () { return '<em></em>'; }).join('') + '</button>';
      }
      $('calbox').innerHTML = h + '</div>';
      $('calbox').querySelectorAll('[data-day]').forEach(function (b) { b.onclick = function () { C0 = new Date(b.dataset.day + 'T00:00:00+09:00'); CV = 'week'; document.querySelectorAll('[data-cv]').forEach(function (x) { x.classList.toggle('on', x.dataset.cv === 'week'); }); cal(); }; });
      return;
    }
    var days = []; for (var j = 0; j < 7; j++) days.push(addD(C0, j));
    $('cmonth').textContent = dkey(days[0]).slice(0, 7).replace('-', '年') + '月';
    var g = '<div class="cweek"><div class="chead"><span></span>' + days.map(function (d) {
      var dk = dkey(d); return '<b class="' + (dk === dkey(today) ? 'now' : '') + '"><small>' + d.toLocaleDateString('ja-JP', { timeZone: 'Asia/Tokyo', weekday: 'short' }) + '</small>' + (+dk.slice(8)) + '</b>';
    }).join('') + '</div><div class="cbody" style="height:' + (H1 - H0) * PX + 'px"><div class="ctimes">';
    for (var hh = H0; hh < H1; hh++) g += '<span style="top:' + (hh - H0) * PX + 'px">' + hh + ':00</span>';
    g += '</div>';
    days.forEach(function (d) {
      var dk = dkey(d); g += '<div class="ccol">';
      ((HOURS && HOURS[dk]) || []).forEach(function (sl) { var a = mins(sl[0]) - H0 * 60, b = (sl[1] === '24:00' ? 1440 : mins(sl[1])) - H0 * 60; g += '<div class="cfree" style="top:' + a * PX / 60 + 'px;height:' + (b - a) * PX / 60 + 'px">予約可能</div>'; });
      L.filter(function (x) { return dkey(new Date(x.t)) === dk; }).forEach(function (x) {
        var hm = new Date(x.t).toLocaleTimeString('en-GB', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit' }), a = mins(hm) - H0 * 60, len = +x.l.mins || 60;
        g += '<button class="clsn' + (x.l.paid ? '' : ' unpaid') + '" data-csid="' + esc(x.sid) + '" style="top:' + Math.max(0, a) * PX / 60 + 'px;height:' + Math.max(len * PX / 60 - 2, 26) + 'px" title="' + esc(hm + ' ' + (x.l.title || '')) + '">' + face(x.s) + '<span>' + esc(x.s.name || x.sid) + '</span>' + (x.l.paid ? '' : '<small>未払い</small>') + '</button>';
      });
      if (dk === dkey(today)) { var nm = mins(new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit' })) - H0 * 60; if (nm > 0) g += '<div class="cnow" style="top:' + nm * PX / 60 + 'px"></div>'; }
      g += '</div>';
    });
    $('calbox').innerHTML = g + '</div></div>';
    $('calbox').querySelectorAll('[data-csid]').forEach(function (b) { b.onclick = function () { ADM.open(b.dataset.csid); $('chatcard').scrollIntoView({ behavior: 'smooth' }); }; });
    $('calbox').querySelector('.cweek').scrollTop = PX;
  }
  window.addEventListener('adm-update', function (e) { acts = e.detail.acts || 0; home(); badges(); if (!document.querySelector('[data-pane=cal]').hidden) cal(); });
  setInterval(badges, 3000);
})();
