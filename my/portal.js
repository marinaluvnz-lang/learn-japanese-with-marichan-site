(function () {
  var F = window.FB, $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function safeUrl(u) { return /^https:\/\/[^\s"'<>]+$/.test(u || '') ? u : ''; }
  function show(id) { ['loading', 'login', 'verify', 'setpw', 'none', 'app'].forEach(function (x) { $(x).hidden = x !== id; }); }
  function msg(el, text, err) { $(el).innerHTML = text ? '<div class="msg' + (err ? ' err' : '') + '">' + esc(text) + '</div>' : ''; }
  var JST = { timeZone: 'Asia/Tokyo' };

  // ---------- login ----------
  var here = location.origin + location.pathname;
  // First time: make an account with email + password, then confirm the email (free plan: plenty of these emails;
  // email "login links" are limited to 5 a day, so we don't use them any more).
  function mail() { var em = $('email').value.trim().toLowerCase(); if (!/^\S+@\S+\.\S+$/.test(em)) { msg('loginmsg', 'Please type your email first.', true); return ''; } return em; }
  $('creatego').onclick = function () {
    var em = mail(), pw = $('pw').value; if (!em) return;
    if (pw.length < 6) { msg('loginmsg', 'Please choose a password (6 or more characters) in the Password box, then press this button again.', true); $('pw').focus(); return; }
    F.createUserWithEmailAndPassword(F.auth, em, pw).then(function (c) { return F.sendEmailVerification(c.user, { url: here }); })
      .catch(function (e) {
        msg('loginmsg', e.code === 'auth/email-already-in-use' ? 'You already have an account with this email 🙂 Press "Log in". Forgot your password? Press "Forgot password?".' :
          e.code === 'auth/weak-password' ? 'Please use 6 or more characters.' : 'Could not create the account. (' + (e.code || '') + ')', true);
      });
  };
  $('forgot').onclick = function (e) {
    e.preventDefault(); var em = mail(); if (!em) return;
    F.sendPasswordResetEmail(F.auth, em, { url: here }).then(function () { msg('loginmsg', 'Check your email ✉️ We sent a link to make a new password (look in spam too).'); })
      .catch(function (e) { msg('loginmsg', 'Could not send the email. (' + (e.code || '') + ')', true); });
  };
  $('mailform').onsubmit = function (e) {
    e.preventDefault();
    var em = $('email').value.trim().toLowerCase(), pw = $('pw').value;
    if (LINK) { finishLink(em); return; }
    if (!pw) { msg('loginmsg', 'Please type your password. First time? Type a new one and press "Create my account".', true); return; }
    F.signInWithEmailAndPassword(F.auth, em, pw).catch(function (e) {
      msg('loginmsg', /invalid|wrong|not-found|credential/.test(e.code || '') ? 'Email or password is not right. First time? Press "Create my account". Forgot it? Press "Forgot password?".' :
        'Could not log in. (' + (e.code || '') + ')', true);
    });
  };
  function verifyScreen(user) {
    show('verify'); $('vmail').textContent = user.email || '';
    $('verdone').onclick = function () {
      user.reload().then(function () { return user.getIdToken(true); }).then(function () {
        if (F.auth.currentUser && F.auth.currentUser.emailVerified) location.reload();
        else msg('vmsg', 'Not confirmed yet. Please press the link in the email first.', true);
      });
    };
    $('verresend').onclick = function () { F.sendEmailVerification(user, { url: here }).then(function () { msg('vmsg', 'Sent again ✉️'); }).catch(function (e) { msg('vmsg', 'Please wait a little and try again. (' + (e.code || '') + ')', true); }); };
    $('verout').onclick = function (e) { e.preventDefault(); F.signOut(F.auth); };
  }
  $('google').onclick = function () {
    F.signInWithPopup(F.auth, new F.GoogleAuthProvider()).catch(function (e) {
      if (e.code !== 'auth/popup-closed-by-user') msg('loginmsg', 'Google login did not work. ' + (e.code || ''), true);
    });
  };
  $('logout').onclick = function () { F.signOut(F.auth).then(function () { location.href = here; }); };

  // After an email-link login, ask once for a password, so next time is just email + password.
  // (Saving it also replaces any password someone else might have set on this email before.)
  function askPw(user) {
    show('setpw'); $('pwuser').value = user.email || '';
    function done() { sessionStorage.removeItem('mjNeedPw'); location.reload(); }
    $('pwform').onsubmit = function (e) {
      e.preventDefault();
      F.updatePassword(user, $('newpw').value).then(function () { msg('pwmsg', 'Saved ✅'); setTimeout(done, 700); })
        .catch(function (e) {
          if (e.code === 'auth/weak-password') msg('pwmsg', 'Please use 6 or more characters.', true);
          else if (e.code === 'auth/requires-recent-login') { msg('pwmsg', 'For safety, please log out, log in again with "Send me a login link", then make your password.', true); }
          else { msg('pwmsg', 'Could not save a password now (' + (e.code || '') + '). You can keep using the email link.', true); setTimeout(done, 2500); }
        });
    };
  }

  $('pwbtn').onclick = function () { if (F.auth.currentUser) { $('pwcancel').hidden = false; askPw(F.auth.currentUser); } };
  $('pwcancel').onclick = function () { location.reload(); };

  // Email link: the email rides along in the link (?e=…), so it works even in a mail app's own browser
  // (Yahoo/Gmail apps open links in a mini browser where pop-ups don't show).
  var LINK = F.isSignInWithEmailLink(F.auth, location.href) ? location.href : '';
  function finishLink(em) {
    sessionStorage.setItem('mjNeedPw', '1');
    return F.signInWithEmailLink(F.auth, em.trim().toLowerCase(), LINK).then(function () {
      localStorage.removeItem('mjEmail'); LINK = ''; history.replaceState(null, '', here);
    }).catch(function (e) {
      sessionStorage.removeItem('mjNeedPw'); LINK = ''; history.replaceState(null, '', here);
      if (F.auth.currentUser) return;
      show('login'); msg('loginmsg', /invalid-email/.test(e.code || '') ? 'This email does not match the link. Please type the email you booked with.' :
        'This login link is old or already used. Please press "Send me a login link" again. (' + (e.code || '') + ')', true);
    });
  }
  if (LINK) {
    var em0 = new URLSearchParams(location.search).get('e') || localStorage.getItem('mjEmail');
    if (em0) finishLink(em0);
    else { show('login'); msg('loginmsg', 'Almost done! Type your email and press "Log in" to finish. ✨'); }
  }

  F.onAuthStateChanged(F.auth, function (user) {
    if (!user) { show('login'); $('me').hidden = true; return; }
    if (sessionStorage.getItem('mjNeedPw')) { askPw(user); return; }
    if (!user.emailVerified) { verifyScreen(user); return; }
    $('me').hidden = false;
    var email = (user.email || '').toLowerCase();
    var sid;
    F.getDoc(F.doc(F.db, 'access', email)).then(function (a) {
      if (!a.exists()) throw { code: 'none' };
      sid = a.data().sid;
      return F.getDoc(F.doc(F.db, 'students', sid));
    }).then(function (s) {
      if (!s.exists()) throw { code: 'none' };
      var sd = s.data();
      // 🌐 language: saved in the student's own record (so Marichan's messages can be in their language too)
      window.MJLangSave = function (v) { return F.updateDoc(F.doc(F.db, 'students', sid), { lang: v }).catch(function () {}); };
      if (window.MJLang) { if (sd.lang) MJLang.fromAccount(sd.lang); else if (MJLang.get() === 'es') MJLangSave('es'); }
      render(sd, email, sid); livePay(sid, sd);
    }).catch(function (e) {
      if (e && e.code === 'none' && !sessionStorage.getItem('mjMade')) { makeMine(user, email); return; }
      $('noneemail').textContent = email; $('mename').textContent = email; show('none');
      if (e && e.code && e.code !== 'none') console.warn(e);
    });
  });

  // 🆕 a new account → its own student page, made right away (Marina: no work for her). Only an empty page:
  // no lessons, no Zoom, no consent — the rules allow nothing else. Booking / paying fills it later as before.
  function makeMine(user, email) {
    sessionStorage.setItem('mjMade', '1');
    var sid = 'u' + user.uid.toLowerCase(), now = new Date().toISOString();
    var nm = String(user.displayName || email.split('@')[0]).replace(/[^\p{L}\p{N} ._'-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 40) || 'friend';
    var b = F.writeBatch(F.db);
    b.set(F.doc(F.db, 'students', sid), { name: nm, viewers: [email], lessons: [], recordingConsent: false, auto: true, self: true, created: now, updated: now });
    b.set(F.doc(F.db, 'access', email), { sid: sid });
    b.commit().then(function () { sessionStorage.removeItem('mjMade'); location.reload(); }, function (e) {
      console.warn(e); $('noneemail').textContent = email; $('mename').textContent = email; show('none');
    });
  }


  // ---------- avatar ----------
  var EMO = ['🙂', '😺', '🐼', '🦊', '🐸', '🐶', '🐰', '🦄', '🌸', '🍙', '🍣', '🍡', '⛩️', '🗻', '🎌', '🎮', '📚', '⭐'];
  function okImg(a) { return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(a || ''); }
  function avHtml(a) { return okImg(a) ? '<img src="' + a + '" alt="">' : esc(EMO.indexOf(a) >= 0 ? a : '🙂'); }
  function paintAv(a) { $('avbtn').innerHTML = avHtml(a); $('bigav').innerHTML = avHtml(a) + '<span class="pen">✏️</span>'; }
  function shrink(file) {
    return new Promise(function (ok, bad) {
      var img = new Image(), u = URL.createObjectURL(file);
      img.onload = function () {
        var n = 160, c = document.createElement('canvas'); c.width = c.height = n;
        var m = Math.min(img.width, img.height);
        c.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, n, n);
        URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = function () { bad('This file is not a picture.'); };
      img.src = u;
    });
  }
  function avatarEditor(S, sid) {
    var pick = S.avatar || '🙂';
    function prev() { $('avprev').innerHTML = avHtml(pick); $('emojis').querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.textContent === pick); }); }
    $('emojis').innerHTML = EMO.map(function (e) { return '<button type="button">' + e + '</button>'; }).join('');
    $('emojis').querySelectorAll('button').forEach(function (b) { b.onclick = function () { pick = b.textContent; prev(); }; });
    $('avfile').onchange = function () {
      var f = this.files[0]; if (!f) return;
      shrink(f).then(function (d) { pick = d; prev(); msg('avmsg', ''); }).catch(function (e) { msg('avmsg', e, true); });
    };
    var open = function () { pick = S.avatar || '🙂'; msg('avmsg', ''); prev(); $('avmodal').hidden = false; };
    $('avbtn').onclick = $('bigav').onclick = open;
    $('avcancel').onclick = function () { $('avmodal').hidden = true; };
    $('avsave').onclick = function () {
      $('avsave').disabled = true;
      F.updateDoc(F.doc(F.db, 'students', sid), { avatar: pick }).then(function () {
        S.avatar = pick; paintAv(pick); $('avmodal').hidden = true;
      }).catch(function (e) { msg('avmsg', 'Could not save. (' + (e.code || '') + ')', true); })
        .then(function () { $('avsave').disabled = false; });
    };
  }

  var PAYHOW = 'Pay with PayPal to <b>marinaluvnz@gmail.com</b> (choose “goods or services”, and write your name and the lesson date).';
  var SID = '';
  function refOf(l) { // e.g. "ref test-202612170821" (student id + lesson time in JST) so the payment is matched to this lesson
    var j = new Date(l.d.getTime() + 9 * 3600000).toISOString();
    return 'ref ' + SID + '-' + j.slice(0, 4) + j.slice(5, 7) + j.slice(8, 10) + j.slice(11, 13) + j.slice(14, 16);
  }
  function payUrl(l, name) {
    var label = 'Japanese lesson - ' + name + ' - ' + fmtDate(l.d, { month: 'short', day: 'numeric' }) + ' ' + l.d.toLocaleTimeString('en-GB', Object.assign({ hour: '2-digit', minute: '2-digit' }, JST)) + ' JST - ' + refOf(l);
    var q = { cmd: '_xclick', business: 'marinaluvnz@gmail.com', item_name: label, currency_code: 'USD', no_shipping: '1', no_note: '0',
      'return': location.origin + location.pathname + '?paid=1', cancel_return: location.origin + location.pathname };
    if (+l.price > 0) q.amount = String(+l.price);
    if (window.MJ_IPN) q.notify_url = window.MJ_IPN;
    return 'https://www.paypal.com/cgi-bin/webscr?' + Object.keys(q).map(function (k) { return k + '=' + encodeURIComponent(q[k]); }).join('&');
  }
  function payBtn(l, name, light) {
    if (!(+l.price > 0)) return '<span class="small">The payment button will appear here soon.</span>';
    return '<a class="btn small' + (light ? '' : ' pp') + '" href="' + esc(payUrl(l, name)) + '" target="_blank" rel="noopener">💳 Pay with PayPal' + (+l.price > 0 ? ' · USD ' + (+l.price) : '') + '</a>';
  }
  // after paying: a friendly note, and the page switches to the Zoom button by itself the moment the payment is confirmed
  function toast(html, ms) {
    var t = document.createElement('div'); t.className = 'mj-toast'; t.innerHTML = html; document.body.appendChild(t);
    if (ms) setTimeout(function () { t.remove(); }, ms); return t;
  }
  if (/[?&]paid=1/.test(location.search)) { history.replaceState(null, '', location.pathname); sessionStorage.setItem('mjWaitPay', '1'); }
  if (sessionStorage.getItem('mjPaidNow')) { sessionStorage.removeItem('mjPaidNow'); setTimeout(function () { toast('✅ <b>Payment received — thank you!</b> 💗<br>Your Zoom button is ready on your lesson.', 9000); }, 400); }
  else if (sessionStorage.getItem('mjWaitPay')) setTimeout(function () { toast('💗 Thank you! Confirming your payment… <small>(usually a few seconds)</small>', 12000); }, 400);
  function livePay(sid, S) {
    var paidN = function (x) { return (x.lessons || []).filter(function (l) { return l.paid; }).length; }, n0 = paidN(S), z0 = S.zoom || '';
    if (!(S.lessons || []).some(function (l) { return !l.paid && new Date(l.start) > new Date(Date.now() - 2 * 36e5); })) return;
    F.onSnapshot(F.doc(F.db, 'students', sid), function (d) {
      if (!d.exists()) return; var x = d.data();
      if (paidN(x) > n0 || (x.zoom || '') !== z0) { sessionStorage.removeItem('mjWaitPay'); sessionStorage.setItem('mjPaidNow', '1'); location.reload(); }
    }, function () {});
  }

  // ---------- Marichan's profile (tap her picture in Messages) ----------
  function teacherModal() { // full page like an italki teacher profile: intro video, about, lessons
    var m = $('tmodal');
    if (!m) { m = document.createElement('div'); m.id = 'tmodal'; m.className = 'lsheet'; document.body.appendChild(m); }
    function close() { m.hidden = true; m.innerHTML = ''; document.body.classList.remove('chat-open-t'); }
    function draw(T) {
      m.innerHTML = '<div class="lsh-top"><button class="chat-back" data-x aria-label="Back">‹</button><b>My teacher</b><span style="width:40px"></span></div>' +
        (window.MProfile ? MProfile.teacherView(T) : '');
      m.hidden = false; document.body.classList.add('chat-open-t'); if (window.MProfile) MProfile.hookVideo(m);
      m.querySelector('[data-x]').onclick = close;
    }
    F.getDoc(F.doc(F.db, 'teacher', 'marichan')).then(function (d) { draw(d.exists() ? d.data() : null); }).catch(function () { draw(null); });
  }
  window.teacherPage = teacherModal;

  // ---------- page ----------
  function fmtDate(d, o) { return d.toLocaleDateString('en-US', Object.assign({}, JST, o)); }
  // ⏰ payment deadline (website bookings): pay 24 hours before, or the lesson is cancelled automatically
  function dueNote(l) {
    if (l.paid || !l.booked || !(+l.price > 0)) return '';
    var due = l.payDue ? new Date(l.payDue) : new Date(new Date(l.start).getTime() - 864e5);
    if (isNaN(due)) return '';
    return ' <br>⏰ Please pay by <b>' + esc(due.toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })) + '</b> (your time) — after that, the lesson is cancelled automatically.';
  }

  // ⏰ live countdown to the next lesson (like italki): 4d 03h 12m 05s → "Happening now"
  function tick(st, en) {
    clearInterval(window.mjTick);
    var p2 = function (x) { return (x < 10 ? '0' : '') + x; };
    function draw() {
      var box = $('cdown'); if (!box) return clearInterval(window.mjTick);
      var ms = st - Date.now(), num = box.querySelector('.cd-n'), lab = box.querySelector('.cd-l');
      if (ms > 0) {
        var s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
        num.textContent = (d ? d + 'd ' : '') + p2(h) + 'h ' + p2(m) + 'm ' + p2(s % 60) + 's';
        box.classList.toggle('soon', ms < 36e5);
      } else if (Date.now() < en) {
        lab.textContent = '🔴 Happening now — join!'; num.textContent = ''; box.classList.add('soon');
      } else { clearInterval(window.mjTick); location.reload(); }
    }
    draw(); window.mjTick = setInterval(draw, 1000);
  }

  function render(S, email, sid) {
    SID = sid;
    var name = S.name || 'friend', now = new Date();
    paintAv(S.avatar); avatarEditor(S, sid);
    if (window.MProfile) {
      var pf = function () { $('pfbody').innerHTML = MProfile.view(S, 'en'); };
      pf(); $('pfedit').onclick = function () { MProfile.edit(S, sid, pf); };
    }
    $('mename').textContent = name; $('hello').textContent = 'Welcome back, ' + name + ' 👋';
    var L = (S.lessons || []).map(function (l) { return Object.assign({}, l, { d: new Date(l.start) }); }).filter(function (l) { return !isNaN(l.d); });
    var up = L.filter(function (l) { return l.d > now; }).sort(function (a, b) { return a.d - b.d; });
    var past = L.filter(function (l) { return l.d <= now; }).sort(function (a, b) { return b.d - a.d; });
    var zoom = safeUrl(S.zoom), doc = safeUrl(S.doc);
    var FR = Array.isArray(S.friendLessons) ? S.friendLessons : []; // 🤝 only in this student's own record (Marichan's 友達割 checkbox)

    // next lesson
    if (up.length) {
      var n = up[0], ms = n.d - now, dd = Math.floor(ms / 864e5), hh = Math.floor(ms % 864e5 / 36e5);
      var t = fmtDate(n.d, { weekday: 'short', month: 'short', day: 'numeric' }) + ' · ' + n.d.toLocaleTimeString('en-GB', Object.assign({ hour: '2-digit', minute: '2-digit' }, JST)) + ' JST';
      var loc = n.d.toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
      var end = new Date(n.d.getTime() + (n.mins || 60) * 6e4), g = function (x) { return x.toISOString().replace(/[-:]|\.\d+/g, ''); };
      var cal = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Japanese lesson with Marichan') + '&dates=' + g(n.d) + '/' + g(end) + (zoom ? '&details=' + encodeURIComponent(zoom) : '');
      $('nextcard').innerHTML = '<p class="count">📅 Next lesson</p><div class="cdown" id="cdown"><span class="cd-l">Starts in</span><span class="cd-n" data-noi18n></span></div><div class="when">' + esc(t) + '</div><p class="count">Your time: ' + esc(loc) + '</p><p class="count">' + esc((n.title || 'Japanese lesson').replace(/\s*\(\d+ min\)$/, '')) + ' · ' + (n.mins || 60) + ' min</p>' +
        (n.paid ? (zoom ? '<a class="btn small" href="' + esc(zoom) + '" target="_blank" rel="noopener">Join on Zoom</a> ' : '<p class="count">✅ Paid — your Zoom link will appear here.</p>') : '<p class="count" style="background:rgba(255,255,255,.2);border-radius:12px;padding:8px 12px">💳 <b>Not paid yet</b> — your Zoom link appears after payment.' + dueNote(n) + '</p>' + payBtn(n, name, true) + ' ') +
        '<a class="btn small" style="background:transparent;color:#fff;border:2px solid #fff" href="' + esc(cal) + '" target="_blank" rel="noopener">Add to my calendar</a>';
      tick(n.d.getTime(), end.getTime());
    } else {
      $('nextcard').innerHTML = '<p class="count">📅 Next lesson</p><div class="when" style="font-size:1.2rem">No lesson booked yet</div>' + (S.friend && FR.length ? '<a class="btn small" href="#friendcard" data-gofr>Book a lesson</a>' : '<a class="btn small" href="../#book">Book a lesson</a>');
    }

    // homework (latest past lesson with homework)
    var hw = past.filter(function (l) { return l.homework || l.hwText; })[0];
    $('hwcard').innerHTML = '<h3>📝 Homework</h3>' + (hw ?
      '<p>Lesson ' + esc(fmtDate(hw.d, { month: 'short', day: 'numeric' })) + ' · <span class="done' + (hw.hwDone ? '' : ' todo') + '">' + (hw.hwDone ? 'done ✓' : 'not done yet') + '</span></p>' +
      (hw.hwText ? '<p class="small">' + esc(hw.hwText) + '</p>' : '') + (safeUrl(hw.homework) ? '<a class="chip h" href="' + esc(hw.homework) + '" target="_blank" rel="noopener">Open homework</a>' : '')
      : '<p class="empty">No homework right now 🎉</p>');
    $('doclink').innerHTML = doc ? '<a class="chip d" href="' + esc(doc) + '" target="_blank" rel="noopener">Open my Google Doc ↗</a>' : '<p class="empty">Coming after your first lesson.</p>';

    // ⭐ after class: ask for a short review (lesson ended within 7 days; hidden after a review or "Later")
    (function () {
      var box = $('rvask'), nowT = Date.now();
      var last = past.filter(function (l) { var e = l.d.getTime() + (l.mins || 60) * 6e4; return e <= nowT && nowT - e < 7 * 864e5; })[0];
      if (!box || !last) return;
      var key = 'mjRv:' + sid, st = {}; try { st = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (e) {}
      if ((st.done && nowT - st.done < 60 * 864e5) || st.skip === last.start) return;
      box.innerHTML = '<h3>⭐ How was your lesson on ' + esc(fmtDate(last.d, { month: 'short', day: 'numeric' })) + '?</h3><p class="small">If you enjoyed it, a short review would make Marichan very happy 💗 It only takes a minute.</p><button class="btn small" id="rvgo">Write a review</button> <button class="btn ghost small" id="rvlater">Later</button>';
      box.hidden = false;
      $('rvgo').onclick = function () { var t = document.querySelector('.tabs [data-t="review"]'); if (t) t.click(); };
      $('rvlater').onclick = function () { st.skip = last.start; try { localStorage.setItem(key, JSON.stringify(st)); } catch (e) {} box.hidden = true; };
      // already wrote one recently (maybe on another device)? then don't ask
      F.getDocs(F.query(F.collection(F.db, 'reviews'), F.where('email', '==', email))).then(function (qs) {
        qs.forEach(function (d) { var c = d.data().createdAt; if (c && c.toMillis && nowT - c.toMillis() < 60 * 864e5) box.hidden = true; });
      }).catch(function () {});
    })();

    // stats
    var words = S.words || [];
    $('s-lessons').textContent = past.length;
    $('s-words').textContent = S.wordsLearned || words.length;
    $('s-streak').textContent = S.streakWeeks || 0;
    var pct = Math.max(0, Math.min(100, S.goalPct || 0));
    $('goalcard').innerHTML = '<h3>🎯 Goal: ' + esc(S.goal || 'JLPT N5') + '</h3><div class="bar"><i style="width:' + pct + '%"></i></div><p class="small">' + pct + '% of the way</p>';

    // lessons tab
    var RQ = {};
    function drawUp() {
      $('upcoming').innerHTML = up.length ? up.map(function (l, k) {
        var r = RQ[l.start], late = (l.d - new Date()) < 864e5, right;
        var pay = l.paid ? '<span class="done">paid ✓</span>' : '<span class="done todo">not paid yet</span> ' + payBtn(l, name) + (dueNote(l) ? '<div class="small">' + dueNote(l) + '</div>' : '');
        if (r) right = '<span class="pend">' + (r.type === 'cancel' ? 'cancel requested ⏳' : 'change requested ⏳') + '</span>';
        else right = '<div class="rqbtns"><button class="btn ghost small" data-rq="reschedule" data-k="' + k + '">🔄 Change time</button><button class="btn ghost small" data-rq="cancel" data-k="' + k + '">✖ Cancel</button></div>';
        return '<div class="lesson"><div class="date"><b>' + esc(fmtDate(l.d, { month: 'short', day: 'numeric' })) + '</b>' + esc(fmtDate(l.d, { weekday: 'short' })) + '</div><div><b>' + esc(l.title || 'Japanese lesson') + ' · ' + (l.mins || 60) + ' min</b><div class="small">' + esc(l.d.toLocaleTimeString('en-GB', Object.assign({ hour: '2-digit', minute: '2-digit' }, JST))) + ' JST · your time ' + esc(l.d.toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })) + '</div><div style="margin-top:6px">' + pay + '</div></div>' + right + '</div>';
      }).join('') : '<p class="empty">No upcoming lessons. ' + (S.friend && FR.length ? '<a href="#friendcard" data-gofr>Book one</a>' : '<a href="../#book">Book one</a>') + '</p>';
      $('upcoming').querySelectorAll('[data-rq]').forEach(function (b) { b.onclick = function () { openRq(up[+b.dataset.k], b.dataset.rq); }; });
    }
    function openRq(l, type) {
      var late = (l.d - new Date()) < 864e5;
      $('rqtitle').textContent = type === 'cancel' ? 'Cancel this lesson?' : 'Change the time';
      $('rqlesson').textContent = fmtDate(l.d, { weekday: 'short', month: 'short', day: 'numeric' }) + ' · ' + l.d.toLocaleString([], { hour: 'numeric', minute: '2-digit' }) + ' (your time)';
      $('rqwish').hidden = type === 'cancel'; $('rqnote').value = ''; msg('rqmsg', ''); $('rqfree').hidden = true;
      document.querySelectorAll('.rqt').forEach(function (x) { x.value = ''; });
      $('rqsend').hidden = false; $('rqsend').disabled = false;
      if (late) {
        $('rqmsg').innerHTML = '<div class="msg err">This lesson starts in less than 24 hours, so a free change is not possible. Emergency? <a href="mailto:marinaluvnz@gmail.com?subject=' + encodeURIComponent('Lesson ' + fmtDate(l.d, { month: 'short', day: 'numeric' })) + '">Message Marichan</a> 🙏</div>';
        $('rqwish').hidden = true; $('rqsend').hidden = true;
      }
      $('rqsend').textContent = type === 'cancel' ? 'Yes, cancel' : 'Send request';
      if (!late && type === 'cancel') $('rqmsg').innerHTML = '<div class="msg">' + (l.paid ? '💸 You paid for this lesson, so it will be refunded to your PayPal after Marichan confirms (minus PayPal\'s processing fee).' : 'This lesson is not paid yet, so there is nothing to refund.') + '</div>';
      $('rqsend').onclick = function () {
        var wish = [];
        document.querySelectorAll('.rqt').forEach(function (x) { if (x.value) { var d = new Date(x.value); if (!isNaN(d)) wish.push(d.toISOString()); } });
        if (type === 'reschedule' && !wish.length) { msg('rqmsg', 'Please choose at least one time 🙂', true); return; }
        $('rqsend').disabled = true;
        var doc = { email: email, sid: sid, type: type, lessonStart: l.start, wish: wish, note: $('rqnote').value.trim(), status: 'pending', createdAt: F.serverTimestamp() };
        F.addDoc(F.collection(F.db, 'requests'), doc).then(function () {
          RQ[l.start] = doc; drawUp(); $('rqmodal').hidden = true;
        }).catch(function (e) { $('rqsend').disabled = false; msg('rqmsg', 'Could not send. (' + (e.code || '') + ')', true); });
      };
      $('rqcancel').onclick = function () { $('rqmodal').hidden = true; };
      $('rqmodal').hidden = false;
    }
    // 🤝 friend-price lessons (only for students Marichan marked): request a time, Marichan confirms it
    var BK = [];
    function drawFriend() {
      var c = $('friendcard'); if (!c) return;
      var on = !!(S.friend && FR.length); c.hidden = !on; if (!on) return;
      c.innerHTML = '<h3>🤝 Your lessons (friend price)</h3><p class="small">Choose a lesson and send the times that work for you. Marichan confirms it, then you pay with PayPal on this page.</p>' +
        FR.map(function (f) { return '<div class="frow"><div><b>' + f.emoji + ' ' + esc(f.title) + '</b><div class="small">' + f.mins + ' min · USD ' + f.price + '</div></div><button class="btn small" data-fb="' + f.k + '">Book</button></div>'; }).join('') +
        BK.map(function (r) { var f = FR.filter(function (x) { return x.k === r.kind; })[0] || {}; return '<p class="pend" style="margin:10px 0 0">⏳ Request sent: ' + esc(f.title || '') + ' — Marichan will confirm soon.</p>'; }).join('');
      c.querySelectorAll('[data-fb]').forEach(function (b) { b.onclick = function () { openBook(FR.filter(function (x) { return x.k === b.dataset.fb; })[0]); }; });
    }
    // 🗓️ Marichan's open times (the same hours.json the website uses: italki opening hours minus booked lessons), shown in the student's own time
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function localVal(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
    function freeTimes(f) {
      var box = $('rqfree'); box.hidden = false; box.innerHTML = '<p class="small">Loading Marichan\'s open times…</p>';
      var need = Math.max(f.block || 0, f.mins || 60) * 6e4, mine = L.map(function (l) { return [l.d.getTime(), l.d.getTime() + Math.max(+l.mins || 60, 60) * 6e4]; });
      fetch('../hours.json?t=' + Date.now()).then(function (r) { return r.json(); }).then(function (h) {
        var byDay = {}, order = [], soon = Date.now() + 864e5;
        (h.days || []).forEach(function (d) {
          (d.slots || []).forEach(function (sl) {
            var a = new Date(d.date + 'T' + sl[0] + ':00+09:00').getTime(), b = sl[1] === '24:00' ? new Date(d.date + 'T00:00:00+09:00').getTime() + 864e5 : new Date(d.date + 'T' + sl[1] + ':00+09:00').getTime();
            for (var t = a; t + need <= b; t += 18e5) {
              if (t < soon || mine.some(function (m) { return t < m[1] && m[0] < t + need; })) continue;
              var dt = new Date(t), k = dt.toDateString();
              if (!byDay[k]) { byDay[k] = []; order.push(k); }
              byDay[k].push(dt);
            }
          });
        });
        if (!order.length) { box.innerHTML = '<p class="small">No open times showing right now — please write the times that work for you, or send Marichan a message 🙂</p>'; return; }
        box.innerHTML = '<p class="small" style="margin-bottom:6px"><b>🗓️ Marichan\'s open times</b> (your time) — tap to choose:</p><div class="frees">' + order.slice(0, 14).map(function (k) {
          var ds = byDay[k];
          return '<div class="fday"><b>' + esc(ds[0].toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })) + '</b><div>' +
            ds.map(function (dt) { return '<button type="button" class="ftime" data-v="' + localVal(dt) + '" data-noi18n>' + esc(dt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })) + '</button>'; }).join('') + '</div></div>';
        }).join('') + '</div>';
        box.querySelectorAll('.ftime').forEach(function (b) {
          b.onclick = function () {
            var ins = [].slice.call(document.querySelectorAll('.rqt')), same = ins.filter(function (x) { return x.value === b.dataset.v; })[0];
            if (same) { same.value = ''; b.classList.remove('on'); return; }
            var empty = ins.filter(function (x) { return !x.value; })[0];
            if (!empty) { msg('rqmsg', 'Up to 3 times 🙂 Tap a chosen time again to remove it.', true); return; }
            empty.value = b.dataset.v; b.classList.add('on'); msg('rqmsg', '');
          };
        });
      }).catch(function () { box.innerHTML = ''; box.hidden = true; });
    }
    function openBook(f) {
      $('rqtitle').textContent = 'Book: ' + f.emoji + ' ' + f.title;
      $('rqlesson').textContent = f.mins + ' min · USD ' + f.price + ' 🤝';
      $('rqwish').hidden = false; $('rqnote').value = ''; msg('rqmsg', '');
      document.querySelectorAll('.rqt').forEach(function (x) { x.value = ''; });
      $('rqsend').hidden = false; $('rqsend').disabled = false; $('rqsend').textContent = 'Send request';
      freeTimes(f);
      $('rqsend').onclick = function () {
        var wish = [];
        document.querySelectorAll('.rqt').forEach(function (x) { if (x.value) { var d = new Date(x.value); if (!isNaN(d) && d > new Date()) wish.push(d.toISOString()); } });
        if (!wish.length) { msg('rqmsg', 'Please choose at least one time 🙂', true); return; }
        $('rqsend').disabled = true;
        var doc = { email: email, sid: sid, type: 'book', kind: f.k, lessonStart: '', wish: wish, note: $('rqnote').value.trim(), status: 'pending', createdAt: F.serverTimestamp() };
        F.addDoc(F.collection(F.db, 'requests'), doc).then(function () { BK.push(doc); drawFriend(); $('rqmodal').hidden = true; toast('📨 Sent! Marichan will confirm soon.'); })
          .catch(function (e) { $('rqsend').disabled = false; msg('rqmsg', 'Could not send. (' + (e.code || '') + ')', true); });
      };
      $('rqcancel').onclick = function () { $('rqmodal').hidden = true; };
      $('rqmodal').hidden = false;
    }
    document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-gofr]'); if (!a) return; e.preventDefault(); var t = document.querySelector('.tabs [data-t="lessons"]'); if (t) t.click(); setTimeout(function () { $('friendcard').scrollIntoView({ behavior: 'smooth' }); }, 50); });
    drawFriend();
    drawUp();
    F.getDocs(F.query(F.collection(F.db, 'requests'), F.where('email', '==', email))).then(function (qs) {
      qs.forEach(function (d) { var r = d.data(); if (r.status !== 'pending') return; if (r.type === 'book') BK.push(r); else RQ[r.lessonStart] = r; }); drawUp(); drawFriend();
    }).catch(function (e) { console.warn(e); });
    $('past').innerHTML = past.length ? past.map(function (l) {
      var c = '';
      if (l.refunded) c += '<span class="chip">💸 Refunded</span>';
      if (safeUrl(l.quiz)) c += '<a class="chip q" href="' + esc(l.quiz) + '" target="_blank" rel="noopener">🎮 Quiz</a>';
      if (safeUrl(l.homework)) c += '<a class="chip h" href="' + esc(l.homework) + '" target="_blank" rel="noopener">📝 Homework</a>';
      if (safeUrl(l.video)) c += '<a class="chip v" href="' + esc(l.video) + '" target="_blank" rel="noopener">🎬 Video</a>';
      if (doc) c += '<a class="chip d" href="' + esc(doc) + '" target="_blank" rel="noopener">📒 Notes</a>';
      var st = (l.homework || l.hwText) ? '<span class="st done' + (l.hwDone ? '' : ' todo') + '">' + (l.hwDone ? 'homework done ✓' : 'homework to do') + '</span>' : '<span></span>';
      return '<div class="lesson"><div class="date"><b>' + esc(fmtDate(l.d, { month: 'short', day: 'numeric' })) + '</b>' + esc(fmtDate(l.d, { weekday: 'short' })) + '</div><div><b>' + esc(l.title || 'Japanese lesson') + '</b><div class="links" style="margin-top:6px">' + c + '</div></div>' + st + '</div>';
    }).join('') : '<p class="empty">Your lessons will appear here.</p>';

    // videos
    var V = past.filter(function (l) { return safeUrl(l.video); });
    $('videos').innerHTML = V.length ? V.map(function (l) {
      return '<div class="card vid"><a class="thumb" href="' + esc(l.video) + '" target="_blank" rel="noopener">▶</a><b>' + esc(l.title || 'Japanese lesson') + '</b><span class="small">' + esc(fmtDate(l.d, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })) + '</span><a class="btn small" href="' + esc(l.video) + '" target="_blank" rel="noopener">Watch again ▶</a></div>';
    }).join('') : '<p class="empty">Your lesson videos will appear here after your lessons (only if you agreed to recording).</p>';

    // word cards
    var C = words.filter(function (w) { return w && w[0]; }), ci = 0, fl = false;
    function card() {
      if (!C.length) { $('flash').innerHTML = '<small>Your words will appear after your first quiz 🌱</small>'; $('fcn').textContent = ''; return; }
      var c = C[ci];
      $('flash').innerHTML = fl ? '<span style="font-size:1.6rem">' + esc(c[2]) + '</span><small>' + esc(c[1]) + '</small>' : '<span class="jp">' + esc(c[0]) + '</span><small>tap to see the meaning</small>';
      $('fcn').textContent = (ci + 1) + ' / ' + C.length;
    }
    for (var i = C.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), tmp = C[i]; C[i] = C[j]; C[j] = tmp; }
    $('flash').onclick = function () { fl = !fl; card(); };
    $('again').onclick = $('knew').onclick = function () { if (C.length) { ci = (ci + 1) % C.length; fl = false; card(); } };
    card();

    // badges
    var hwDone = past.filter(function (l) { return l.hwDone; }).length, nw = S.wordsLearned || words.length;
    var B = [['🌱', 'First lesson', past.length >= 1], ['🔟', '10 lessons', past.length >= 10], ['🔥', '4 weeks in a row', (S.streakWeeks || 0) >= 4], ['📝', '10 homeworks done', hwDone >= 10],
      ['💯', 'Perfect quiz', !!S.perfectQuiz], ['🏆', '25 lessons', past.length >= 25], ['📖', '300 words', nw >= 300], ['🎌', (S.goal || 'N5') + ' ready', pct >= 100]];
    $('badges').innerHTML = B.map(function (b) { return '<div class="badge' + (b[2] ? '' : ' off') + '"><b>' + b[0] + '</b>' + esc(b[1]) + '</div>'; }).join('');
    var M = (S.monthly || []).slice(-6), mx = Math.max.apply(null, [1].concat(M.map(function (m) { return m[1]; })));
    $('chart').innerHTML = M.length ? M.map(function (m) {
      var lab = new Date(m[0] + '-01T00:00:00Z').toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
      return '<div style="display:flex;align-items:center;gap:10px;margin:6px 0"><span class="small" style="width:34px">' + esc(lab) + '</span><div class="bar" style="flex:1"><i style="width:' + (m[1] / mx * 100) + '%"></i></div><span class="small" style="width:28px">' + (+m[1] || 0) + '</span></div>';
    }).join('') : '<p class="empty">Your chart starts after your first quiz.</p>';

    // review
    var stars = 5, st = $('stars'); st.innerHTML = '';
    for (var k = 1; k <= 5; k++) (function (k) {
      var b = document.createElement('button'); b.textContent = '★'; b.className = 'on'; b.type = 'button'; b.setAttribute('aria-label', k + ' stars');
      b.onclick = function () { stars = k; st.querySelectorAll('button').forEach(function (x, j) { x.classList.toggle('on', j < k); }); };
      st.appendChild(b);
    })(k);
    $('rsend').onclick = function () {
      var text = $('rtext').value.trim();
      if (text.length < 5) { msg('rmsg', 'Please write a few words first 🙂', true); return; }
      $('rsend').disabled = true;
      F.addDoc(F.collection(F.db, 'reviews'), { email: email, stars: stars, text: text, consent: $('rconsent').checked, status: 'pending', createdAt: F.serverTimestamp() })
        .then(function () { try { var k = 'mjRv:' + sid, o = JSON.parse(localStorage.getItem(k) || '{}') || {}; o.done = Date.now(); localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} if ($('rvask')) $('rvask').hidden = true; $('rsend').textContent = 'Thank you! 💗'; msg('rmsg', 'Marichan will read it soon.'); $('rtext').value = ''; })
        .catch(function (e) { $('rsend').disabled = false; msg('rmsg', 'Could not send. Please try again. (' + (e.code || '') + ')', true); });
    };

    // 💬 chat with Marichan (live). The red dot shows a new message from her.
    var chat = window.MChat ? window.MChat.mount($('chatbox'), { sid: sid, me: 's', email: email, lang: 'en', avS: function () { return S.avatar; }, media: function () { return !!S.media; }, onWho: teacherModal, onBack: function () { if (history.state && history.state.chat) history.back(); else { var h = document.querySelector('.tabs [data-t="home"]'); if (h) h.click(); } } }) : null;
    F.onSnapshot(F.doc(F.db, 'chats', sid), function (d) {
      var c = d.exists() ? d.data() : {}, isNew = !!c.unreadS;
      $('chatdot').hidden = !isNew;
      $('msgcard').classList.toggle('new', isNew);
      var mc = $('msgcard'), g = document.querySelector('#t-home .grid'); // a new message jumps to the top of Home (easy to see on phones)
      if (isNew) g.parentNode.insertBefore(mc, g); else g.parentNode.insertBefore(mc, g.nextSibling);
      $('mc-h').textContent = isNew ? '💌 New message from Marichan!' : '💬 Messages with Marichan';
      $('mc-p').textContent = c.lastText ? (c.lastFrom === 't' ? 'Marichan: ' : c.lastFrom === 's' ? 'You: ' : '') + c.lastText
        : 'Ask anything about your lessons, homework or Japanese — Marichan usually replies within a day.';
      $('mc-go').textContent = isNew ? 'Read & reply' : (c.lastText ? 'Open messages' : 'Say hi 👋');
    }, function () {});
    $('mc-go').onclick = function () { document.querySelector('[data-t=chat]').click(); window.scrollTo({ top: 0, behavior: 'smooth' }); };

    document.querySelectorAll('.tabs button').forEach(function (b) {
      b.onclick = function () {
        document.querySelectorAll('.tabs button').forEach(function (x) { x.classList.toggle('on', x === b); });
        document.querySelectorAll('section.tab').forEach(function (s) { s.hidden = s.id !== 't-' + b.dataset.t; });
        if (b.dataset.t === 'chat' && chat) chat.read();
      };
    });
    if (/[#&]chat\b/.test(location.hash)) document.querySelector('[data-t=chat]').click();
    show('app');
  }
})();
