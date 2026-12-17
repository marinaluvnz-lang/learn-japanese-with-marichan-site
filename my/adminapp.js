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
        '<div class="lcb"><button class="btn small" data-lsid="' + esc(x.sid) + '" data-lst="' + esc(x.l.start) + '">📋 詳しく</button><button class="btn ghost small" data-hchat="' + esc(x.sid) + '">💬 メッセージ</button></div></div>';
    }).join('') : '<p class="empty">予定はまだありません。</p>';
    $('hup').querySelectorAll('[data-lsid]').forEach(function (b) { b.onclick = function () { sheet(b.dataset.lsid, b.dataset.lst); }; });
    $('hup').querySelectorAll('[data-hchat]').forEach(function (b) { b.onclick = function () { tab('msg', true); sub('chat'); ADM.open(b.dataset.hchat); }; });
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
        g += '<button class="clsn' + (x.l.paid ? '' : ' unpaid') + '" data-csid="' + esc(x.sid) + '" data-cst="' + esc(x.l.start) + '" style="top:' + Math.max(0, a) * PX / 60 + 'px;height:' + Math.max(len * PX / 60 - 2, 26) + 'px" title="' + esc(hm + ' ' + (x.l.title || '')) + '">' + face(x.s) + '<span>' + esc(x.s.name || x.sid) + '</span>' + (x.l.paid ? '' : '<small>未払い</small>') + '</button>';
      });
      if (dk === dkey(today)) { var nm = mins(new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit' })) - H0 * 60; if (nm > 0) g += '<div class="cnow" style="top:' + nm * PX / 60 + 'px"></div>'; }
      g += '</div>';
    });
    $('calbox').innerHTML = g + '</div></div>';
    $('calbox').querySelectorAll('[data-csid]').forEach(function (b) { b.onclick = function () { sheet(b.dataset.csid, b.dataset.cst); }; });
    $('calbox').querySelector('.cweek').scrollTop = PX;
  }
  // ---------- 📋 one lesson (like italki): time, PayPal link while unpaid → Zoom button once paid, change the time ----------
  var SH = null;
  function sameT(a, b) { return new Date(a).getTime() === new Date(b).getTime(); }
  function jstParts(t) { return new Date(t + 9 * 36e5).toISOString(); }
  function hm(t) { return new Date(t).toLocaleTimeString('en-GB', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit' }); }
  function es(s) { return !!(s && s.lang === 'es'); } // student chose Español in their app
  function esDay(t) { return new Date(t).toLocaleDateString('es-ES', { timeZone: 'Asia/Tokyo', weekday: 'short', day: 'numeric', month: 'short' }); }
  function enDay(t) { return new Date(t).toLocaleDateString('en-GB', { timeZone: 'Asia/Tokyo', weekday: 'short', day: 'numeric', month: 'short' }); }
  function payUrl(sid, s, l) { // same link as the student's own Pay button (the "ref" lets the payment match this lesson)
    var t = new Date(l.start).getTime(), j = jstParts(t), ref = 'ref ' + sid + '-' + j.slice(0, 4) + j.slice(5, 7) + j.slice(8, 10) + j.slice(11, 13) + j.slice(14, 16);
    var q = { cmd: '_xclick', business: 'marinaluvnz@gmail.com', item_name: 'Japanese lesson - ' + (s.name || sid) + ' - ' + enDay(t) + ' ' + hm(t) + ' JST - ' + ref,
      currency_code: 'USD', amount: String(+l.price), no_shipping: '1', no_note: '0', 'return': location.origin + '/my/?paid=1', cancel_return: location.origin + '/my/' };
    if (window.MJ_IPN) q.notify_url = window.MJ_IPN;
    return 'https://www.paypal.com/cgi-bin/webscr?' + Object.keys(q).map(function (k) { return k + '=' + encodeURIComponent(q[k]); }).join('&');
  }
  function safe(u) { return /^https:\/\/[^\s"'<>]+$/.test(u || '') ? u : ''; }
  window.ADMsay = function (sid, en, esT) { return tell(sid, es(ADM.stu()[sid]) ? esT : en); }; // for admin.js (friend-lesson OK)
  window.ADMfmt = { hm: hm, esDay: esDay, enDay: enDay };
  function tell(sid, text) { // a message from Marichan in this student's chat (only when she presses the button)
    var F = window.FB;
    return F.addDoc(F.collection(F.db, 'chats', sid, 'msgs'), { from: 't', email: $('mename').textContent, text: text, at: F.serverTimestamp() })
      .then(function () { return F.setDoc(F.doc(F.db, 'chats', sid), { lastText: text.slice(0, 200), lastAt: F.serverTimestamp(), lastFrom: 't', unreadT: false, unreadS: true }, { merge: true }); });
  }
  function saveL(sid, fn) {
    var F = window.FB, s = ADM.stu()[sid], L = (s.lessons || []).slice(), i = L.findIndex(function (l) { return sameT(l.start, SH.st); });
    if (i < 0) return Promise.reject({ code: 'その授業が見つかりません' });
    L[i] = fn(Object.assign({}, L[i]));
    return F.setDoc(F.doc(F.db, 'students', sid), { lessons: L, updated: new Date().toISOString() }, { merge: true }).then(function () { s.lessons = L; SH.st = L[i].start; return L[i]; });
  }
  function sheet(sid, st) {
    SH = { sid: sid, st: st };
    var m = $('lsheet');
    if (!m) { m = document.createElement('div'); m.id = 'lsheet'; m.className = 'lsheet'; document.body.appendChild(m); }
    if (history.pushState && !(history.state && history.state.ls)) history.pushState({ ls: 1 }, '');
    m.hidden = false; document.body.classList.add('chat-open'); drawSheet();
  }
  function closeSheet() { var m = $('lsheet'); if (m) m.hidden = true; SH = null; document.body.classList.remove('chat-open'); }
  addEventListener('popstate', function () { if (SH) closeSheet(); });
  function drawSheet(note) {
    var m = $('lsheet'), S = ADM.stu(), s = S[SH.sid], sid = SH.sid;
    var l = s && (s.lessons || []).filter(function (x) { return sameT(x.start, SH.st); })[0];
    if (!l) { m.innerHTML = '<div class="lsh-top"><button class="chat-back" data-x>‹</button></div><p class="empty">この授業は見つかりません（消えたか、日時が変わったかも）。</p>'; m.querySelector('[data-x]').onclick = function () { history.back(); }; return; }
    var t = new Date(l.start).getTime(), end = t + (+l.mins || 60) * 6e4, now = Date.now(), zoom = safe(s.zoom);
    var st = l.refunded ? ['返金済み', 'gray'] : now > end ? ['終了', 'gray'] : now >= t ? ['授業中', 'live'] : !l.paid ? ['未払い', 'warn'] : ['予定', 'ok'];
    var date = new Date(t).toLocaleDateString('ja-JP', { timeZone: 'Asia/Tokyo', year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
    var main;
    if (l.paid || l.refunded) {
      main = '<p class="lsh-p">' + (l.paid ? '✅ 支払い済み' + (+l.price > 0 ? '（USD ' + (+l.price) + '）' : '') + (l.paypalTx ? ' · PayPal で自動確認' : '') + '。生徒のページには Zoom ボタンが出ています。' : '') + '</p>' +
        (zoom ? '<a class="btn lbig" href="' + esc(zoom) + '" target="_blank" rel="noopener">🎥 Zoom に入る</a>'
          : '<div class="lsh-z"><p class="lsh-p">⚠️ この生徒の Zoom リンクがまだありません。入れると生徒のページに Zoom ボタンが出ます。</p><input id="lzoom" placeholder="https://zoom.us/j/..."><button class="btn" id="lzsave">Zoom リンクを保存</button></div>');
    } else {
      main = '<p class="lsh-p">💳 まだ支払いがありません。PayPal で払われると、<b>すぐに自動で「支払い済み」になり、生徒のページが Zoom ボタンに変わります</b>。</p>' +
        (l.booked && +l.price > 0 ? '<p class="lsh-p">⏰ 支払いしめきり：' + esc(new Date(l.payDue ? new Date(l.payDue).getTime() : t - 864e5).toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo', month: 'numeric', day: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit' })) + '（48時間前にお知らせ → 過ぎても未払いなら自動でキャンセル）</p>' : '') +
        (+l.price > 0 ? '<button class="btn lbig pp" id="lpsend">💬 PayPal の支払いリンクを生徒に送る（USD ' + (+l.price) + '）</button>' : '<p class="lsh-p">料金が入っていません（「生徒」タブの授業の編集で入れられます）。</p>');
    }
    var cal = 'https://calendar.google.com/calendar/r/day/' + jstParts(t).slice(0, 10).replace(/-/g, '/');
    var loc = jstParts(t).slice(0, 16);
    m.innerHTML = '<div class="lsh-top"><button class="chat-back" data-x aria-label="もどる">‹</button><span class="lbadge ' + st[1] + '">' + st[0] + '</span><span style="width:40px"></span></div>' +
      '<div class="lsh-b"><div class="lsh-sec"><p class="ldate">' + esc(date) + '</p><div class="ltime"><b>' + hm(t) + '</b><i></i><b>' + hm(end) + '</b></div><p class="small" style="text-align:center;margin:0 0 14px">日本時間</p>' +
      (note ? '<div class="msg">' + note + '</div>' : '') + main +
      (now < t ? '<button class="btn lbig ghost" id="lmove">📅 日時を変更する</button>' +
        '<div id="lmovebox" hidden class="lsh-z"><label>新しい日時（日本時間）</label><input type="datetime-local" id="lnew" value="' + loc + '">' +
        '<label style="display:flex;gap:8px;align-items:center;margin:6px 0 10px"><input type="checkbox" id="ltell" checked style="width:auto;margin:0"> 💬 生徒にメッセージで知らせる</label>' +
        '<button class="btn" id="lmsave">この日時にする</button> <a class="small" href="' + cal + '" target="_blank" rel="noopener">Google カレンダーを開く</a>' +
        '<p class="small">⚠️ 予約の空き時間がずれないように、Google カレンダーの予定も同じ時間に動かしてください。</p></div>' +
        '<button class="btn lbig ghost lcancel" id="lcan">✖ この授業をキャンセルする</button>' +
        '<div id="lcanbox" hidden class="lsh-z"><p class="lsh-p" style="margin-top:0">' + (l.paid ? '💸 支払い済みなので、<b>PayPal の手数料を引いた金額を、1時間以内に自動で返金</b>します。' : 'まだ未払いなので、返金はありません。') + '<br>授業は生徒のページから消えます。</p>' +
        '<label style="display:flex;gap:8px;align-items:center;margin:0 0 10px"><input type="checkbox" id="lcantell" checked style="width:auto;margin:0"> 💬 生徒にメッセージで知らせる</label>' +
        '<button class="btn" id="lcango" style="background:#d33;border-color:#d33">キャンセルする</button> <button class="btn ghost" id="lcanno">やめる</button></div>' : '') +
      '</div><div class="lsh-sec lsh-who"><button class="lsh-wb" data-who>' + face(s) + '<span><b>' + esc(s.name || sid) + '</b><small>' + esc(window.MProfile ? MProfile.line(s) : '') + '</small></span></button><button class="btn ghost small" data-chat>メッセージ</button></div>' +
      '<div class="lsh-sec"><b>' + esc(l.title || 'Japanese lesson') + '</b><div class="small">日本語 - ' + (+l.mins || 60) + ' 分' + (+l.price > 0 ? ' · USD ' + (+l.price) : '') + '</div></div>' +
      '<div class="lsh-sec"><b>記録</b><ul class="lsh-log">' + (l.friend ? '<li>🤝 友達割：生徒のお願いを OK しました</li>' : l.booked ? '<li>ホームページから予約されました</li>' : '<li>管理ページで追加しました</li>') +
      (l.paid ? '<li>支払い済み' + (l.paypalTx ? '（PayPal ' + esc(l.paypalTx) + '）' : '') + '</li>' : '<li>支払い待ち</li>') + (l.moved ? '<li>日時を変更しました（' + esc(l.moved) + '）</li>' : '') + (l.refunded ? '<li>返金しました</li>' : '') + '</ul></div></div><div class="small" id="lout" style="padding:0 16px 20px"></div>';
    var out = $('lout'); function fail(e) { out.textContent = 'できませんでした ' + (e.code || ''); }
    m.querySelector('[data-x]').onclick = function () { if (history.state && history.state.ls) history.back(); else closeSheet(); };
    m.querySelector('[data-chat]').onclick = function () { closeSheet(); tab('msg', true); sub('chat'); ADM.open(sid); }; // the chat lives in the Messages tab: show it first
    m.querySelector('[data-who]').onclick = function () { ADM.who(sid); };
    var b;
    if ((b = $('lpsend'))) b.onclick = function () {
      b.disabled = true;
      tell(sid, es(s) ? '💳 Enlace de pago para tu clase del ' + esDay(t) + ', ' + hm(t) + '–' + hm(end) + ' (hora de Japón) — USD ' + (+l.price) + ':\n' + payUrl(sid, s, l) +
        '\n\nDespués de pagar, el botón de Zoom aparecerá en tu página: https://learn-japanese-with-marichan.com/my/ 🌸'
        : '💳 Payment link for your lesson on ' + enDay(t) + ', ' + hm(t) + '–' + hm(end) + ' (Japan time) — USD ' + (+l.price) + ':\n' + payUrl(sid, s, l) +
        '\n\nAfter you pay, the Zoom button will appear on your student page: https://learn-japanese-with-marichan.com/my/ 🌸')
        .then(function () { drawSheet('💬 支払いリンクを送りました ✅'); }).catch(function (e) { b.disabled = false; fail(e); });
    };
    if ((b = $('lzsave'))) b.onclick = function () {
      var u = safe($('lzoom').value.trim()); if (!u) { out.textContent = 'https:// で始まる Zoom リンクを入れてね'; return; }
      window.FB.updateDoc(window.FB.doc(window.FB.db, 'students', sid), { zoom: u }).then(function () { s.zoom = u; drawSheet('🎥 Zoom リンクを保存しました ✅'); }).catch(fail);
    };
    if ((b = $('lcan'))) b.onclick = function () { $('lcanbox').hidden = !$('lcanbox').hidden; $('lcanbox').scrollIntoView({ block: 'nearest' }); };
    if ((b = $('lcanno'))) b.onclick = function () { $('lcanbox').hidden = true; };
    if ((b = $('lcango'))) b.onclick = function () {
      var F = window.FB, tellIt = $('lcantell').checked, paid = !!l.paid, calOk = false; b.disabled = true;
      var L = (s.lessons || []).slice(), i = L.findIndex(function (x) { return sameT(x.start, l.start); });
      if (i < 0) { out.textContent = 'その授業が見つかりません'; return; }
      L.splice(i, 1);
      (paid ? F.addDoc(F.collection(F.db, 'requests'), { email: (s.viewers || [])[0] || '', sid: sid, type: 'cancel', lessonStart: l.start, wish: [], note: '先生がキャンセル',
        status: 'done', decided: 'teacher', refund: 'todo', tx: l.paypalTx || '', amount: +l.price || 0, createdAt: F.serverTimestamp() }) : Promise.resolve())
        .then(function () { return F.setDoc(F.doc(F.db, 'students', sid), { lessons: L, updated: new Date().toISOString() }, { merge: true }); })
        .then(function () { s.lessons = L; return window.calJob ? calJob('cancel', sid, s, l.start) : false; })
        .then(function (cq) { calOk = cq; })
        .then(function () { return tellIt ? tell(sid, es(ADM.stu()[sid]) ? '✖ Tu clase del ' + esDay(t) + ', ' + hm(t) + '–' + hm(end) + ' (hora de Japón) ha sido cancelada.' + (paid ? ' Tu pago se reembolsará a tu PayPal en aproximadamente una hora (menos la comisión de PayPal).' : '') + ' Puedes reservar otro horario cuando quieras: https://learn-japanese-with-marichan.com/es/#book 🌸' : '✖ Your lesson on ' + enDay(t) + ', ' + hm(t) + '–' + hm(end) + ' (Japan time) has been cancelled.' + (paid ? ' Your payment will be refunded to your PayPal within about an hour (minus PayPal\'s processing fee).' : '') + ' Feel free to book another time anytime: https://learn-japanese-with-marichan.com/#book 🌸') : null; })
        .then(function () {
          ADM.reload();
          m.querySelector('.lsh-b').innerHTML = '<div class="lsh-sec"><p class="ldate">' + esc(date) + ' ' + hm(t) + '–' + hm(end) + '</p><div class="msg">✖ キャンセルしました' + (paid ? '。💸 1時間以内に自動で返金します（「メッセージ → 通知」の返金で確認できます）' : '') + (tellIt ? '。生徒に知らせました' : '') + '。</div>' +
            (calOk ? '<p class="lsh-p">📅 Google カレンダーの予約も、1分くらいで自動で消えます（その時間はまた予約できるようになります）。</p>'
              : '<p class="lsh-p">⚠️ カレンダーに自動でつながりませんでした。Google カレンダーの予定を手で消してください。</p><a class="btn lbig ghost" href="' + cal + '" target="_blank" rel="noopener">📅 Google カレンダーを開く</a>') + '</div>';
          m.querySelector('.lbadge').textContent = 'キャンセル'; m.querySelector('.lbadge').className = 'lbadge gray';
        })
        .catch(function (e) { b.disabled = false; fail(e); });
    };
    if ((b = $('lmove'))) b.onclick = function () { $('lmovebox').hidden = !$('lmovebox').hidden; };
    if ((b = $('lmsave'))) b.onclick = function () {
      var v = $('lnew').value; if (!v) return;
      var nt = new Date(v + ':00+09:00').getTime();
      if (!nt || nt < Date.now()) { out.textContent = '未来の日時を選んでね'; return; }
      if (nt === t) { out.textContent = '同じ日時です'; return; }
      var conflict = lessonsAll().some(function (x) { return !(x.sid === sid && sameT(x.l.start, l.start)) && nt < x.t + (+x.l.mins || 60) * 6e4 && x.t < nt + (+l.mins || 60) * 6e4; });
      if (conflict && !confirm('その時間は、ほかの授業と重なっています。それでも変えますか？')) return;
      var tellIt = $('ltell').checked, ne = nt + (+l.mins || 60) * 6e4;
      b.disabled = true;
      // moved here, so it no longer follows the old calendar booking (the hourly sync would otherwise remove it)
      saveL(sid, function (x) { x.start = new Date(nt).toISOString(); x.moved = hm(t) + ' ' + jstParts(t).slice(5, 10).replace('-', '/') + ' → ' + hm(nt) + ' ' + jstParts(nt).slice(5, 10).replace('-', '/'); delete x.ev; return x; })
        .then(function () { return tellIt ? tell(sid, es(ADM.stu()[sid]) ? '📅 Tu clase se ha cambiado al ' + esDay(nt) + ', ' + hm(nt) + '–' + hm(ne) + ' (hora de Japón). Tu página la muestra en tu propia hora: https://learn-japanese-with-marichan.com/my/ 🌸' : '📅 Your lesson has moved to ' + enDay(nt) + ', ' + hm(nt) + '–' + hm(ne) + ' (Japan time). Your student page shows it in your own time: https://learn-japanese-with-marichan.com/my/ 🌸') : null; })
        .then(function () { return window.calJob ? calJob('move', sid, s, t, nt) : false; })
        .then(function (cq) { drawSheet('📅 日時を変えました ✅' + (tellIt ? '（生徒に知らせました）' : '') + (cq ? '<br>Google カレンダーの予定も、1分くらいで自動で動きます。' : '<br>Google カレンダーの予定も動かしてね → <a href="' + cal + '" target="_blank" rel="noopener">開く</a>')); ADM.reload(); })
        .catch(function (e) { b.disabled = false; fail(e); });
    };
  }
  window.addEventListener('adm-update', function (e) { acts = e.detail.acts || 0; home(); badges(); if (!document.querySelector('[data-pane=cal]').hidden) cal(); });
  setInterval(badges, 3000);
})();
