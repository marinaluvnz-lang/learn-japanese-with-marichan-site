(function () {
  var F = window.FB, $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function show(id) { ['loading', 'login', 'none', 'app'].forEach(function (x) { $(x).hidden = x !== id; }); }
  function msg(el, text, err) { $(el).innerHTML = text ? '<div class="msg' + (err ? ' err' : '') + '">' + esc(text) + '</div>' : ''; }
  function url(u) { u = (u || '').trim(); return /^https:\/\/\S+$/.test(u) ? u : ''; }
  var STU = {}, RQ = [], RF = [], RV = [];
  // 📅 cancel / move in this page → the Google Calendar booking is deleted / moved too (Apps Script, about 1 minute)
  window.calJob = function (op, sid, s, start, to, extra) {
    var o = { op: op, sid: sid, start: new Date(start).toISOString(), emails: ((s && s.viewers) || []).slice(0, 5), at: F.serverTimestamp() };
    if (to) o.to = new Date(to).toISOString();
    if (extra) { o.title = String(extra.title || '').slice(0, 100); o.mins = +extra.mins || 60; } // op 'add': a new event in Marichan's calendar
    return F.addDoc(F.collection(F.db, 'calq'), o).then(function () { return true; }, function (e) { console.warn('calendar job', e); return false; });
  };
  var AUTO_REFUND = true; // PayPal personal account: refunds are done by hand (true = PayPal business + Apps Script keys)

  $('google').onclick = function () { F.signInWithPopup(F.auth, new F.GoogleAuthProvider()).catch(function (e) { msg('loginmsg', 'ログインできませんでした ' + (e.code || ''), true); }); };
  $('logout').onclick = function () { F.signOut(F.auth); };

  F.onAuthStateChanged(F.auth, function (u) {
    if (!u) { show('login'); $('me').hidden = true; return; }
    $('me').hidden = false; $('mename').textContent = u.email;
    load().then(function () { show('app'); }).catch(function (e) { $('noneemail').textContent = u.email + ' (' + (e.code || e) + ')'; show('none'); });
  });

  function load() {
    return F.getDocs(F.collection(F.db, 'students')).then(function (qs) {
      STU = {}; qs.forEach(function (d) { STU[d.id] = d.data(); });
      if (typeof drawProfile === 'function') drawProfile();
      var ids = Object.keys(STU).sort();
      $('l-sid').innerHTML = ids.map(function (i) { return '<option value="' + esc(i) + '">' + esc(STU[i].name || i) + ' (' + esc(i) + ')</option>'; }).join('');
      // one card per student (fits a phone: long emails wrap instead of being cut off)
      $('list').innerHTML = ids.length ? ids.map(function (i) {
        var s = STU[i], L = s.lessons || [], unpaid = L.filter(function (l) { return !l.paid && new Date(l.start) > new Date(); }).length;
        return '<div class="srow">' + MChat.av(s.avatar) + '<div class="srow-b"><b>' + esc(s.name || i) + '</b> <small class="srow-id">' + esc(i) + '</small>' +
          '<div class="srow-m">' + esc((s.viewers || []).join(', ')) + '</div>' +
          '<div class="srow-t">📚 授業 ' + L.length + (unpaid ? ' · <span class="srow-w">未払い ' + unpaid + '</span>' : '') + ' · ' + (s.recordingConsent ? '🎬 録画OK' : '録画なし') + ' · ' + (s.lang === 'es' ? '🇪🇸 スペイン語' : '🇬🇧 英語') + (s.friend ? ' · 🤝 友達割' : '') + '</div></div>' +
          '<div class="srow-a"><button class="btn ghost small" data-edit="' + esc(i) + '">編集</button><button class="btn ghost small" data-delstu="' + esc(i) + '" title="この生徒を消す">🗑</button></div></div>';
      }).join('') : '<p class="empty">まだ生徒がいません。</p>';
      document.querySelectorAll('[data-edit]').forEach(function (b) {
        b.onclick = function () {
          var i = b.dataset.edit, s = STU[i];
          $('f-sid').value = i; $('f-name').value = s.name || ''; $('f-viewers').value = (s.viewers || []).join(', ');
          $('f-doc').value = s.doc || ''; $('f-zoom').value = s.zoom || ''; $('f-goal').value = s.goal || 'JLPT N5'; $('f-rec').checked = !!s.recordingConsent; $('f-friend').checked = !!s.friend; $('l-sid').value = i; editor(); $('f-sid').scrollIntoView({ behavior: 'smooth', block: 'center' });
        };
      });
      document.querySelectorAll('[data-delstu]').forEach(function (b) { b.onclick = function () { delStudent(b.dataset.delstu); }; });
      editor(); loadRq(); loadRefunds(); inbox(); copyTeacher();
      return F.getDocs(F.query(F.collection(F.db, 'reviews'), F.where('status', '==', 'pending')));
    }).then(function (qs) {
      var R = []; qs.forEach(function (d) { R.push([d.id, d.data()]); });
      RV = R; actions();
      $('reviews').innerHTML = R.length ? R.map(function (r) {
        var d = r[1];
        return '<div class="lesson" style="grid-template-columns:1fr auto"><div><b>' + '★'.repeat(d.stars || 0) + '</b> <span class="small">' + esc(d.email) + (d.consent ? ' · サイト掲載OK' : ' · 掲載NG') + '</span><p style="margin:4px 0">' + esc(d.text) + '</p></div><div><button class="btn small" data-r="' + r[0] + '" data-s="approved">' + (d.consent ? 'OK（サイトに出す）' : 'OK（読んだ）') + '</button> <button class="btn ghost small" data-r="' + r[0] + '" data-s="hidden">出さない</button></div></div>';
      }).join('') : '<p class="empty">確認待ちのレビューはありません。</p>';
      document.querySelectorAll('[data-r]').forEach(function (b) {
        b.onclick = function () {
          var rid = b.dataset.r, d = (RV.filter(function (x) { return x[0] === rid; })[0] || [])[1] || {};
          if (b.dataset.s !== 'approved' || !d.consent) { F.updateDoc(F.doc(F.db, 'reviews', rid), { status: b.dataset.s }).then(load); return; }
          // 🌐 show it on the website: first name + flag only (never the email)
          var sid = Object.keys(STU).filter(function (i) { return (STU[i].viewers || []).indexOf(d.email) >= 0; })[0], s = STU[sid] || {};
          var name = prompt('ホームページに出す名前（下の名前だけ）', String(s.name || d.email.split('@')[0]).split(/\s+/)[0]);
          if (name === null) return;
          var flag = prompt('国旗の絵文字（なくてもOK。例: 🇺🇸）', '');
          if (flag === null) return;
          var past = (s.lessons || []).filter(function (l) { return new Date(l.start) <= new Date(); }).length;
          var when = d.createdAt && d.createdAt.toDate ? d.createdAt.toDate() : new Date();
          var pub = { name: String(name).trim().slice(0, 40) || 'Student', flag: String(flag).trim().slice(0, 16), text: String(d.text || '').slice(0, 2000), stars: d.stars || 5,
            month: when.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'Asia/Tokyo' }), lessons: past, at: F.serverTimestamp() };
          b.disabled = true;
          F.setDoc(F.doc(F.db, 'pubreviews', rid), pub).then(function () { return F.updateDoc(F.doc(F.db, 'reviews', rid), { status: 'approved' }); })
            .then(load, function (e) { b.disabled = false; alert('ホームページに出せませんでした（Firebase のルールの貼り直しがまだかも）: ' + (e.code || e)); });
        };
      });
      F.getDocs(F.collection(F.db, 'pubreviews')).then(function (qs) {
      var P = []; qs.forEach(function (d) { P.push([d.id, d.data()]); });
      $('pubreviews').innerHTML = P.length ? P.map(function (r) {
        var d = r[1];
        return '<div class="lesson" style="grid-template-columns:1fr auto"><div><b>' + '★'.repeat(d.stars || 0) + '</b> <span class="small">' + esc(d.name) + ' ' + esc(d.flag || '') + ' · ' + esc(d.month || '') + '</span><p style="margin:4px 0">' + esc(d.text) + '</p></div><div><button class="btn ghost small" data-unpub="' + esc(r[0]) + '">サイトから消す</button></div></div>';
      }).join('') : '<p class="empty">まだありません。</p>';
      document.querySelectorAll('[data-unpub]').forEach(function (b) {
        b.onclick = function () { if (!confirm('このレビューをホームページから消しますか？')) return; F.deleteDoc(F.doc(F.db, 'pubreviews', b.dataset.unpub)).then(load); };
      });
      }).catch(function (e) { if ($('pubreviews')) $('pubreviews').innerHTML = '<p class="empty">（ルールの貼り直し後に表示されます）</p>'; console.warn('pubreviews', e); });
    });
  }

  // 💬 inbox like italki: students on the left (newest message first), the conversation on the right
  var CH = {}, openSid = '', openChat = null, inboxOn = false;
  window.ADM = { stu: function () { return STU; }, ch: function () { return CH; }, open: function (sid) { openConvo(sid); }, reload: function () { load(); }, who: function (sid) { whoModal(sid); } };
  function inbox() {
    drawWho();
    if (inboxOn) return; inboxOn = true;
    F.onSnapshot(F.collection(F.db, 'chats'), function (qs) {
      CH = {}; qs.forEach(function (d) { CH[d.id] = d.data(); });
      drawWho(); actions();
    }, function (e) { $('who').innerHTML = '<p class="empty">メッセージを読めませんでした（' + esc(e.code || '') + '）。ルールの貼り替えが必要かもしれません。</p>'; });
  }
  function drawWho() {
    var ids = Object.keys(STU).sort(function (a, b) {
      var x = CH[a] && CH[a].lastAt ? CH[a].lastAt.toMillis() : 0, y = CH[b] && CH[b].lastAt ? CH[b].lastAt.toMillis() : 0;
      return y - x || String(STU[a].name).localeCompare(String(STU[b].name));
    });
    var unread = ids.filter(function (i) { return CH[i] && CH[i].unreadT; }).length;
    $('chatdot').hidden = !unread;
    document.title = (unread ? '(' + unread + ') ' : '') + '管理ページ · My Japanese';
    $('who').innerHTML = ids.length ? ids.map(function (i) {
      var c = CH[i] || {};
      return '<button data-chat="' + esc(i) + '"' + (c.unreadT ? ' class="new"' : '') + '>' + MChat.av(STU[i].avatar) + '<span class="wt"><span class="wr"><b>' + esc(STU[i].name || i) + '</b>' +
        (c.lastAt ? '<small class="wtm">' + esc(when2(c.lastAt)) + '</small>' : '') + '</span><span class="wr"><small class="wpv">' +
        (c.lastText ? (c.lastFrom === 't' ? 'あなた: ' : '') + esc(c.lastText) : 'まだメッセージはありません') + '</small>' + (c.unreadT ? '<i class="wdot"></i>' : '') + '</span></span></button>';
    }).join('') : '<p class="empty">まだ生徒がいません。</p>';
    document.querySelectorAll('[data-chat]').forEach(function (b) { b.onclick = function () { openConvo(b.dataset.chat); }; });
  }
  // list time like LINE: today → 9:13, yesterday → 昨日, older → 12月14日
  function when2(ts) {
    var d = ts.toDate(), n = new Date();
    if (d.toDateString() === n.toDateString()) return d.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' });
    if (d.toDateString() === new Date(n - 864e5).toDateString()) return '昨日';
    return d.toLocaleDateString('ja-JP', { month: 'long', day: 'numeric' });
  }
  // the conversation opens over the whole screen; ‹ (or the phone's back) goes back to the list
  function closeConvo() {
    if (!openSid) return;
    openSid = ''; if (openChat) { openChat.stop(); openChat = null; }
    $('cpane').classList.remove('chatfull'); document.body.classList.remove('chat-open');
    $('convo').innerHTML = ''; drawWho();
  }
  addEventListener('popstate', function () { closeConvo(); });
  function openConvo(sid) {
    if (!STU[sid]) return;
    if (!openSid && history.pushState) history.pushState({ chat: 1 }, '');
    openSid = sid; if (openChat) openChat.stop();
    $('cpane').classList.add('chatfull'); document.body.classList.add('chat-open'); MChat.vv();
    openChat = MChat.mount($('convo'), { sid: sid, me: 't', email: $('mename').textContent, title: (STU[sid].name || sid) + ' さん', lang: 'ja', avS: function () { return STU[sid] && STU[sid].avatar; },
      sub: function () { return window.MProfile ? MProfile.line(STU[sid]) : ''; }, onWho: function () { whoModal(sid); },
      onBack: function () { if (history.state && history.state.chat) history.back(); else closeConvo(); } });
    // 📷 photos from this student: off until Marichan turns them on (the Firestore rules check this too)
    var hx = openChat.headExtra;
    hx.innerHTML = '<label class="mediasw"><input type="checkbox"' + (STU[sid].media ? ' checked' : '') + '> 📷 写真OK</label>';
    hx.querySelector('input').onchange = function () {
      var on = this.checked, box = this;
      F.updateDoc(F.doc(F.db, 'students', sid), { media: on }).then(function () { STU[sid].media = on; })
        .catch(function () { box.checked = !on; alert('保存できませんでした'); });
    };
    drawWho(); drawProfile();
  }

  // 🔔 "Action needed" (like italki): everything Marichan should do now, with a button for each
  function actions() {
    var A = [], now = Date.now(), H = 36e5;
    function nm(sid) { return esc((STU[sid] && STU[sid].name) || sid); }
    Object.keys(CH).forEach(function (sid) { if (CH[sid].unreadT && STU[sid]) A.push([1, '💬', '<b>' + nm(sid) + '</b> さんから新しいメッセージ：「' + esc(CH[sid].lastText || '') + '」', '返事をする', 'chat:' + sid]); });
    RQ.forEach(function (r) { var q = r[1]; A.push(q.type === 'book' ? [0, '🤝', '<b>' + nm(q.sid) + '</b> さんが友達割の授業（' + esc(fr(q.kind).title || '') + '）をお願いしています', '確認する', 'go:rqcard'] : [0, q.type === 'cancel' ? '✖' : '🔄', '<b>' + nm(q.sid) + '</b> さんが' + (q.type === 'cancel' ? 'キャンセル' : '日時の変更') + 'をお願いしています（' + esc(jst(q.lessonStart)) + '）', '確認する', 'go:rqcard']); });
    RF.forEach(function (q) { if (q.refund === 'error' || q.refund === 'manual') A.push([0, '💸', '<b>' + nm(q.sid) + '</b> さんの返金が自動でできませんでした（' + esc(jst(q.lessonStart)) + '）', '返金を見る', 'go:rfcard']); });
    Object.keys(STU).forEach(function (sid) {
      (STU[sid].lessons || []).forEach(function (l) {
        var t = new Date(l.start).getTime(); if (isNaN(t)) return;
        if (!l.paid && !l.refunded && t > now && t - now < 48 * H) A.push([2, '💳', '<b>' + nm(sid) + '</b> さんの授業（' + esc(jst(l.start)) + '）がまだ未払いです', '授業を見る', 'lesson:' + sid]);
        if (l.hwText && !l.hwDone && t < now && now - t < 21 * 24 * H) A.push([3, '📝', '<b>' + nm(sid) + '</b> さんの宿題チェック：「' + esc(l.hwText) + '」（' + esc(jst(l.start)) + ' の授業）', '宿題を見る', 'lesson:' + sid]);
        if (t < now && now - t < 3 * 24 * H && !l.quiz) A.push([4, '🎮', '<b>' + nm(sid) + '</b> さんの授業（' + esc(jst(l.start)) + '）のクイズ・宿題がまだです（Claude に「' + nm(sid) + 'さんのクイズ作って」）', '授業を見る', 'lesson:' + sid]);
      });
    });
    Object.keys(STU).forEach(function (sid) { // booked on the website → became a student automatically
      var c = Date.parse(STU[sid].created || '');
      if (STU[sid].auto && c && now - c < 3 * 24 * H) A.push([1, '🆕', '<b>' + nm(sid) + '</b> さんが予約して、自動で生徒になりました（' + esc((STU[sid].viewers || [])[0] || '') + '）', 'あいさつする', 'chat:' + sid]);
    });
    if (RV.length) A.push([5, '✍️', 'レビューが ' + RV.length + ' 件、確認を待っています', '確認する', 'go:rvcard']);
    A.sort(function (a, b) { return a[0] - b[0]; });
    $('actcount').textContent = A.length ? A.length + ' 件' : '';
    window.dispatchEvent(new CustomEvent('adm-update', { detail: { acts: A.length } }));
    $('actcard').classList.toggle('calm', !A.length);
    $('acts').innerHTML = A.length ? A.map(function (a, i) {
      return '<div class="act"><span class="ai">' + a[1] + '</span><span class="at">' + a[2] + '</span><button class="btn small" data-act="' + i + '">' + a[3] + '</button></div>';
    }).join('') : '<p class="empty">いま、やることはありません 🎉</p>';
    $('acts').querySelectorAll('[data-act]').forEach(function (b) {
      var go = A[+b.dataset.act][4], k = go.split(':')[0], v = go.slice(k.length + 1);
      b.onclick = function () {
        if (k === 'chat') { openConvo(v); $('chatcard').scrollIntoView({ behavior: 'smooth' }); }
        else if (k === 'lesson') { $('l-sid').value = v; editor(); $('editcard').scrollIntoView({ behavior: 'smooth' }); }
        else $(v).scrollIntoView({ behavior: 'smooth' });
      };
    });
  }
  // tap the student's picture or name → their "About me" (like italki)
  // 🗑 Remove a student made by mistake (test booking, wrong email). Marina types the name to confirm.
  function delStudent(sid) {
    var s = STU[sid] || {}, nm = s.name || sid;
    var paid = (s.lessons || []).filter(function (l) { return l.paid; }).length;
    var warn = '「' + nm + '」さん（' + sid + '）を消します。\n\n消えるもの：生徒ページ、授業 ' + (s.lessons || []).length + ' 件、メッセージ全部、ログイン（' + (s.viewers || []).join(', ') + '）\n' +
      (paid ? '\n⚠️ 支払い済みの授業が ' + paid + ' 件あります。返金が必要なら、先に返金してください。\n' : '') +
      '\nもとに戻せません。消すときは、名前「' + nm + '」を入力してください。';
    var t = prompt(warn, '');
    if (t === null) return;
    if (t.trim() !== String(nm).trim()) { alert('名前がちがうので、消しませんでした。'); return; }
    var emails = (s.viewers || []).map(function (e) { return String(e).toLowerCase(); });
    F.getDocs(F.collection(F.db, 'chats', sid, 'msgs')).then(function (qs) {
      var all = []; qs.forEach(function (d) { all.push(F.deleteDoc(d.ref)); });
      return Promise.all(all);
    }).then(function () {
      return F.setDoc(F.doc(F.db, 'chats', sid), { lastText: '', lastFrom: '', unreadT: false, unreadS: false });
    }).then(function () {
      return Promise.all(emails.map(function (e) {
        return F.getDoc(F.doc(F.db, 'access', e)).then(function (d) { if (d.exists() && d.data().sid === sid) return F.deleteDoc(d.ref); });
      }));
    }).then(function () {
      return F.deleteDoc(F.doc(F.db, 'students', sid));
    }).then(function () { alert('「' + nm + '」さんを消しました。'); return load(); })
      .catch(function (e) { alert('消せませんでした（' + (e.code || e) + '）'); });
  }
  function whoModal(sid) {
    var s = STU[sid]; if (!s || !window.MProfile) return;
    var m = $('whomodal');
    if (!m) { m = document.createElement('div'); m.id = 'whomodal'; m.className = 'modal'; document.body.appendChild(m); m.onclick = function (e) { if (e.target === m) m.hidden = true; }; }
    m.innerHTML = '<div class="box pf-box pf"><div class="who-top">' + MChat.av(s.avatar).replace('class="cav"', 'class="cav huge"') + '<div><h3 style="margin:0">' + esc(s.name || sid) + ' さん</h3><p class="small" style="margin:2px 0 0">' + esc(MProfile.line(s)) + '</p></div></div>' +
      MProfile.view(s, 'ja') + '<div style="text-align:right;margin-top:14px"><button class="btn ghost" id="whoclose">閉じる</button></div></div>';
    m.hidden = false; $('whoclose').onclick = function () { m.hidden = true; };
  }
  // Marichan's own "About me" (the one she wrote on her test student page) is used for her teacher profile
  function myStudentProfile() {
    var me = $('mename').textContent.toLowerCase(), hit = null;
    Object.keys(STU).forEach(function (i) { var x = STU[i]; if (!hit && x.profile && (x.viewers || []).indexOf(me) >= 0) hit = x.profile; });
    return hit;
  }
  var teacherChecked = false;
  function copyTeacher() { // once: if the teacher profile is still empty, fill it from her student-page profile
    if (teacherChecked) return; teacherChecked = true;
    var mine = myStudentProfile(); if (!mine) return;
    F.getDoc(F.doc(F.db, 'teacher', 'marichan')).then(function (d) {
      if (d.exists() && d.data().profile && Object.keys(d.data().profile).length) return;
      return F.setDoc(F.doc(F.db, 'teacher', 'marichan'), { profile: mine }, { merge: true }).then(function () { $('tedit').textContent = '🌸 先生のプロフィール ✅'; });
    }).catch(function () { teacherChecked = false; });
  }
  $('tview').onclick = function () { // preview: the teacher page exactly as students see it
    var m = $('tview-m');
    if (!m) { m = document.createElement('div'); m.id = 'tview-m'; m.className = 'lsheet'; document.body.appendChild(m); }
    F.getDoc(F.doc(F.db, 'teacher', 'marichan')).then(function (d) {
      m.innerHTML = '<div class="lsh-top"><button class="chat-back" data-x>‹</button><b>生徒から見た先生ページ</b><span style="width:40px"></span></div>' + MProfile.teacherView(d.exists() ? d.data() : null);
      m.hidden = false; MProfile.hookVideo(m); m.querySelector('[data-x]').onclick = function () { m.hidden = true; m.innerHTML = ''; };
    });
  };
  $('tedit').onclick = function () {
    F.getDoc(F.doc(F.db, 'teacher', 'marichan')).then(function (d) {
      var T = d.exists() ? d.data() : {};
      if (!T.profile || !Object.keys(T.profile).length) T.profile = myStudentProfile() || {};
      MProfile.edit(T, '', function () { $('tedit').textContent = '🌸 先生のプロフィール ✅'; }, true);
    }).catch(function (e) { alert('読めませんでした（ルールの貼り替えが必要かも）' + (e.code || '')); });
  };
  function drawProfile() {
    var s = openSid && STU[openSid];
    $('pview').hidden = !s || !window.MProfile;
    if (s && window.MProfile) $('pviewb').innerHTML = MProfile.view(s, 'ja');
  }

  function editor() {
    var sid = $('l-sid').value, s = STU[sid];
    if (!s) { $('edit').innerHTML = '<p class="empty">生徒を選んでください。</p>'; return; }
    var L = (s.lessons || []).map(function (l, i) { return [i, l]; }).sort(function (a, b) { return new Date(b[1].start) - new Date(a[1].start); });
    if (!L.length) { $('edit').innerHTML = '<p class="empty">' + esc(s.name) + ' さんの授業はまだありません。</p>'; return; }
    $('edit').innerHTML = '<p><b>' + esc(s.name) + '</b> さん' + (s.recordingConsent ? '' : '　<span class="done todo">録画OKではないので、録画リンクは入れられません</span>') + '</p>' + L.map(function (p) {
      var i = p[0], l = p[1], d = new Date(l.start);
      return '<div class="lesson" style="grid-template-columns:110px 1fr;align-items:start" data-i="' + i + '"><div class="date"><b>' + esc(d.toLocaleDateString('ja-JP', { timeZone: 'Asia/Tokyo', month: 'numeric', day: 'numeric', weekday: 'short' })) + '</b>' + esc(d.toLocaleTimeString('ja-JP', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit' })) + '</div><div>' +
        '<label>レッスンの種類（料金が自動で入ります）</label><select data-type style="width:100%;padding:10px;border-radius:10px;border:1px solid var(--line);margin:4px 0 10px">' + typeOptions(l) + '</select>' +
        '<label>🎬 録画リンク</label><input data-k="video" value="' + esc(l.video || '') + '" placeholder="https://fathom.video/share/..."' + (s.recordingConsent ? '' : ' disabled') + '>' +

        '<label>🧾 PayPal 取引ID（自動で入ります）</label><input data-k="paypalTx" value="' + esc(l.paypalTx || '') + '">' +
        '<label>🎮 クイズのリンク</label><input data-k="quiz" value="' + esc(l.quiz || '') + '">' +
        '<label>📝 宿題</label><input data-k="hwText" value="' + esc(l.hwText || '') + '">' +
        '<label style="display:flex;gap:8px;color:var(--ink)"><input type="checkbox" data-k="paid" style="width:auto"' + (l.paid ? ' checked' : '') + '> 💳 支払い済み（または無料）</label>' +
        '<label style="display:flex;gap:8px;color:var(--ink)"><input type="checkbox" data-k="hwDone" style="width:auto"' + (l.hwDone ? ' checked' : '') + '> 宿題できた</label>' +
        '<button class="btn small" data-save>この授業を保存</button> <button class="btn ghost small" data-del>授業を消す</button>' +
        (l.refunded ? ' <span class="done">💸 返金ずみ / 返金中</span>' : l.paid ? ' <button class="btn ghost small" data-refund>💸 返金する（手数料を引く）</button>' : '') + '<span data-msg></span></div></div>';
    }).join('');
    $('edit').querySelectorAll('[data-i]').forEach(function (row) {
      var i = +row.dataset.i, out = row.querySelector('[data-msg]');
      function put(L2, ok) {
        F.setDoc(F.doc(F.db, 'students', sid), { lessons: L2, updated: new Date().toISOString() }, { merge: true })
          .then(function () { s.lessons = L2; out.textContent = ' ' + ok; if (ok !== '保存しました ✅') editor(); })
          .catch(function (e) { out.textContent = ' 保存できませんでした ' + (e.code || ''); });
      }
      row.querySelector('[data-save]').onclick = function () {
        var L2 = s.lessons.slice(), l = Object.assign({}, L2[i]), ty = row.querySelector('[data-type]').value;
        if (ty !== 'keep') { var T = TYPES[+ty]; l.title = T[0]; l.mins = T[1]; l.price = T[2]; }
        row.querySelectorAll('[data-k]').forEach(function (inp) {
          var k = inp.dataset.k;
          l[k] = (k === 'hwDone' || k === 'paid') ? inp.checked : k === 'price' ? (+inp.value || 0) : k === 'paypalTx' ? inp.value.trim().toUpperCase() : (k === 'video' || k === 'quiz') ? url(inp.value) : inp.value.trim();
        });
        if (!s.recordingConsent) l.video = '';
        L2[i] = l; put(L2, '保存しました ✅');
      };
      var rb = row.querySelector('[data-refund]');
      if (rb) rb.onclick = function () { // late cancel / no-show: Marina decides to refund (always minus PayPal's fee)
        var l = s.lessons[i], future = new Date(l.start) > new Date();
        if (!confirm(jst(l.start) + ' の授業を返金しますか？\n（PayPal の手数料を引いた金額が、1時間以内に自動で返金されます）' + (future ? '\nこの授業は生徒のページから消えます。' : ''))) return;
        rb.disabled = true;
        F.addDoc(F.collection(F.db, 'requests'), { email: (s.viewers || [])[0] || '', sid: sid, type: 'cancel', lessonStart: l.start, wish: [], note: future ? '先生が返金（直前キャンセル）' : '先生が返金（No show など）',
          status: 'done', decided: 'teacher', refund: AUTO_REFUND ? 'todo' : 'manual', tx: l.paypalTx || '', amount: +l.price || 0, createdAt: F.serverTimestamp() })
          .then(function () {
            var L2 = s.lessons.slice();
            if (future) { L2.splice(i, 1); calJob('cancel', sid, s, l.start); } else L2[i] = Object.assign({}, l, { refunded: true });
            put(L2, '💸 返金の手続きをしました（下の「返金」で確認できます）'); loadRefunds();
          })
          .catch(function (e) { rb.disabled = false; out.textContent = ' 返金を始められませんでした ' + (e.code || ''); });
      };
      row.querySelector('[data-del]').onclick = function () {
        if (!confirm('この授業を消しますか？')) return;
        var L2 = s.lessons.slice(); L2.splice(i, 1); put(L2, '消しました');
      };
    });
  }
  $('l-sid').onchange = editor;
  // Same prices as the price table on the website (USD)
  var TYPES = [
    ['Trial lesson', 30, 15],
    ['Personalized Conversation', 30, 40], ['Personalized Conversation', 60, 55], ['Personalized Conversation', 90, 62],
    ['Advanced Output Practice', 30, 40], ['Advanced Output Practice', 60, 50], ['Advanced Output Practice', 90, 58],
    ['Group lesson', 30, 55], ['Group lesson', 60, 75], ['Group lesson', 90, 85],
    ['Omotenashi coaching', 60, 60],
    ['☕ Casual free conversation (🤝 friend)', 30, 15], ['📝 Personalized Lesson (with prep) (🤝 friend)', 30, 25],
    ['🧪 Payment test', 30, 1]]; // for testing the PayPal → Zoom switch with USD 1 (refund it afterwards)
  $('l-type').innerHTML = TYPES.map(function (t, i) { return '<option value="' + i + '"' + (i === 2 ? ' selected' : '') + '>' + esc(t[0]) + ' · ' + t[1] + '分 · USD ' + t[2] + '</option>'; }).join('');
  function pickType() { var t = TYPES[+$('l-type').value]; $('l-mins').value = t[1]; $('l-price').value = t[2]; $('l-title').value = t[0]; $('l-sum').textContent = '→ ' + t[1] + '分 · USD ' + t[2] + '（自動で入りました）'; }
  $('l-type').onchange = pickType; pickType();
  function typeOptions(l) {
    var cur = -1; TYPES.forEach(function (t, i) { if (t[0] === l.title && t[1] === (+l.mins || 60) && (!l.price || +l.price === t[2])) cur = i; });
    var keep = cur < 0 ? '<option value="keep" selected>' + esc((l.title || 'Japanese lesson') + ' · ' + (l.mins || 60) + '分 · ' + (l.price ? 'USD ' + l.price : '料金なし')) + '（いまのまま）</option>' : '';
    return keep + TYPES.map(function (t, i) { return '<option value="' + i + '"' + (i === cur ? ' selected' : '') + '>' + esc(t[0]) + ' · ' + t[1] + '分 · USD ' + t[2] + '</option>'; }).join('');
  }
  function priceFor(title, mins) { var t = TYPES.filter(function (x) { return x[0] === title && x[1] === +mins; })[0]; return t ? t[2] : 0; }

  function jst(iso) { var d = new Date(iso); return d.toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo', month: 'numeric', day: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit' }); }
  function paidOf(q) {
    var s = STU[q.sid]; if (!s) return false;
    var l = (s.lessons || []).filter(function (l) { return new Date(l.start).getTime() === new Date(q.lessonStart).getTime(); })[0];
    return !!(l && l.paid);
  }
  function loadRefunds() {
    F.getDocs(F.query(F.collection(F.db, 'requests'), F.where('refund', 'in', ['todo', 'manual', 'error', 'done']))).then(function (qs) {
      var R = []; qs.forEach(function (d) { var x = d.data(); x._id = d.id; R.push(x); });
      R.sort(function (a, b) { return String(b.lessonStart).localeCompare(String(a.lessonStart)); });
      RF = R; actions();
      var label = { todo: '⏳ 返金まち（1時間以内）', done: '✅ 返金ずみ', manual: '✋ PayPal で返金してください（受け取った金額＝手数料を引いたあとの金額を返金）', error: '⚠️ 返金できませんでした' };
      $('refunds').innerHTML = R.length ? R.slice(0, 20).map(function (q) {
        var who = (STU[q.sid] && STU[q.sid].name) || q.sid;
        return '<div class="lesson" style="grid-template-columns:1fr auto"><div><b>' + esc(who) + '</b> さん · ' + esc(jst(q.lessonStart)) + (q.amount ? ' · USD ' + (+q.amount) : '') +
          (q.refundNote ? '<div class="small">' + esc(q.refundNote) + '</div>' : '') + '</div><span class="small">' + (label[q.refund] || '') +
          (q.refund === 'manual' || q.refund === 'error' ? ' <a href="https://www.paypal.com/myaccount/activities/" target="_blank" rel="noopener">PayPal を開く</a> <button class="btn small" data-refdone="' + esc(q._id) + '">返金した ✓</button>' : '') + '</span></div>';
      }).join('') : '<p class="empty">返金はありません。</p>';
      document.querySelectorAll('[data-refdone]').forEach(function (b) {
        b.onclick = function () { F.updateDoc(F.doc(F.db, 'requests', b.dataset.refdone), { refund: 'done', refundAt: new Date().toISOString(), refundNote: 'Refunded by hand in PayPal' }).then(loadRefunds); };
      });
    }).catch(function () { $('refunds').innerHTML = ''; });
  }
  function loadRq() {
    F.getDocs(F.query(F.collection(F.db, 'requests'), F.where('status', '==', 'pending'))).then(function (qs) {
      var R = []; qs.forEach(function (d) { R.push([d.id, d.data()]); });
      RQ = R; actions();
      $('requests').innerHTML = R.length ? R.map(function (r) {
        var q = r[1], who = (STU[q.sid] && STU[q.sid].name) || q.sid;
        if (q.type === 'book') { var f = fr(q.kind);
          return '<div class="lesson" style="grid-template-columns:1fr"><div><b>' + esc(who) + '</b> さん · 🤝 予約のお願い（友達割）<div class="small">' + esc((f.emoji || '') + ' ' + (f.title || q.kind)) + ' · ' + (f.mins || 60) + '分（カレンダーは' + (f.block || f.mins || 60) + '分おさえる） · USD ' + (f.price || '?') + '</div>' +
            (q.note ? '<p style="margin:4px 0">💬 ' + esc(q.note) + '</p>' : '') + '<div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap">' +
            (q.wish || []).map(function (w, i) { return '<button class="btn small" data-ok="' + r[0] + '" data-w="' + i + '">' + esc(jst(w)) + ' にする</button>'; }).join(' ') +
            ' <button class="btn ghost small" data-no="' + r[0] + '">今回はできない</button></div><span class="small" data-out="' + r[0] + '"></span></div></div>'; }
        var opts = q.type === 'cancel' ? '<button class="btn small" data-ok="' + r[0] + '">キャンセルOK</button>' :
          (q.wish || []).map(function (w, i) { return '<button class="btn small" data-ok="' + r[0] + '" data-w="' + i + '">' + esc(jst(w)) + ' にする</button>'; }).join(' ');
        return '<div class="lesson" style="grid-template-columns:1fr"><div><b>' + esc(who) + '</b> さん · ' + (q.type === 'cancel' ? '✖ キャンセル' : '🔄 日時変更') + '<div class="small">今の授業: ' + esc(jst(q.lessonStart)) + '（日本時間）' + (paidOf(q) ? ' · 💳 支払い済み' : ' · 未払い') + '</div>' +
          (q.note ? '<p style="margin:4px 0">💬 ' + esc(q.note) + '</p>' : '') + '<div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap">' + opts + ' <button class="btn ghost small" data-no="' + r[0] + '">今回はできない</button></div><span class="small" data-out="' + r[0] + '"></span></div></div>';
      }).join('') + '<p class="small">📅 OK すると、Google カレンダーの予定も1分くらいで自動で直ります。</p>' : '<p class="empty">お願いはありません。</p>';
      R.forEach(function (r) {
        var q = r[1], out = document.querySelector('[data-out="' + r[0] + '"]');
        document.querySelectorAll('[data-ok="' + r[0] + '"]').forEach(function (b) {
          b.onclick = function () {
            var s = STU[q.sid]; if (!s) { out.textContent = '生徒が見つかりません'; return; }
            if (q.type === 'book') { okBook(r[0], q, s, q.wish[+b.dataset.w], out, b); return; }
            var L = (s.lessons || []).slice(), i = L.findIndex(function (l) { return new Date(l.start).getTime() === new Date(q.lessonStart).getTime(); });
            if (i < 0) { out.textContent = 'その授業が見つかりません（もう消えているかも）'; return; }
            var refund = q.type === 'cancel' && L[i].paid, gone = L[i];
            var done = q.type === 'cancel' ? 'キャンセルしました' + (refund ? (AUTO_REFUND ? '。💸 1時間以内に PayPal から自動で返金します' : '。💸 下の「返金」から PayPal で返金してください') : '') : '日時を変えました';
            if (q.type === 'cancel') L.splice(i, 1); else { L[i] = Object.assign({}, L[i], { start: q.wish[+b.dataset.w] }); delete L[i].ev; }
            F.setDoc(F.doc(F.db, 'students', q.sid), { lessons: L, updated: new Date().toISOString() }, { merge: true })
              .then(function () { return q.type === 'cancel' ? calJob('cancel', q.sid, s, gone.start) : calJob('move', q.sid, s, gone.start, q.wish[+b.dataset.w]); })
              .then(function () { return F.updateDoc(F.doc(F.db, 'requests', r[0]), { status: 'done', decided: q.type === 'cancel' ? 'cancel' : q.wish[+b.dataset.w] }); })
              .then(function () { return F.updateDoc(F.doc(F.db, 'requests', r[0]), { refund: refund ? (AUTO_REFUND ? 'todo' : 'manual') : 'none', tx: (gone && gone.paypalTx) || '', amount: (gone && gone.price) || 0 }); })
              .then(function () { out.textContent = ' ' + done + ' ✅'; setTimeout(load, refund ? 4000 : 0); })
              .catch(function (e) { out.textContent = ' できませんでした ' + (e.code || ''); });
          };
        });
        document.querySelector('[data-no="' + r[0] + '"]').onclick = function () {
          F.updateDoc(F.doc(F.db, 'requests', r[0]), { status: 'declined' }).then(load);
        };
      });
    }).catch(function (e) { $('requests').innerHTML = '<p class="msg err">読み込めませんでした（ルールの更新が必要かも）: ' + esc(e.code || e) + '</p>'; });
  }

  // 🤝 friend-price lessons (the list FRIEND below)
  // Only in the admin page: written into the student's own record when 友達割 is checked, so no other student's page has it.
  var FRIEND = [
    { k: 'casual', emoji: '☕', title: 'Casual free conversation', mins: 30, block: 60, price: 15 },
    { k: 'prep', emoji: '📝', title: 'Personalized Lesson (with prep)', mins: 30, block: 60, price: 25 }];
  function fr(k) { return FRIEND.filter(function (x) { return x.k === k; })[0] || {}; }
  function okBook(rid, q, s, when, out, btn) {
    var f = fr(q.kind), t = new Date(when).getTime(), mins = f.mins || 60, blk = Math.max(f.block || 0, mins);
    if (!f.k || isNaN(t)) { out.textContent = ' お願いの内容が読めませんでした'; return; }
    if (t < Date.now()) { out.textContent = ' その時間はもう過ぎています'; return; }
    var clash = Object.keys(STU).some(function (id) { return (STU[id].lessons || []).some(function (l) { var a = new Date(l.start).getTime(); return a < t + blk * 6e4 && t < a + (+l.mins || 60) * 6e4; }); });
    if (clash && !confirm('この時間、ほかの授業と重なっています。それでも OK にしますか？')) return;
    btn.disabled = true;
    var L = (s.lessons || []).slice(), start = new Date(t).toISOString();
    L.push({ start: start, mins: mins, title: f.title, price: f.price, booked: true, friend: true });
    L.sort(function (a, b) { return new Date(a.start) - new Date(b.start); });
    var A = window.ADMfmt || {}, ok = '✅';
    F.setDoc(F.doc(F.db, 'students', q.sid), { lessons: L, updated: new Date().toISOString() }, { merge: true })
      .then(function () { return calJob('add', q.sid, s, start, null, { title: f.title, mins: blk }); })
      .then(function (c) { if (!c) ok = '✅（Google カレンダーには手で入れてね）'; return F.updateDoc(F.doc(F.db, 'requests', rid), { status: 'done', decided: start }); })
      .then(function () {
        if (!window.ADMsay || !A.hm) return;
        var e = t + mins * 6e4;
        return ADMsay(q.sid, '🤝 Your lesson is booked: ' + f.title + ' — ' + A.enDay(t) + ', ' + A.hm(t) + '–' + A.hm(e) + ' (Japan time), USD ' + f.price + '. Please pay with the PayPal button on your student page (it shows your own time): https://learn-japanese-with-marichan.com/my/ 🌸',
          '🤝 Tu clase está reservada: ' + f.title + ' — ' + A.esDay(t) + ', ' + A.hm(t) + '–' + A.hm(e) + ' (hora de Japón), USD ' + f.price + '. Paga con el botón de PayPal en tu página (muestra tu propia hora): https://learn-japanese-with-marichan.com/my/ 🌸');
      })
      .then(function () { out.textContent = ' 予約を入れました。生徒に知らせました ' + ok; setTimeout(load, 1500); })
      .catch(function (e) { btn.disabled = false; out.textContent = ' できませんでした ' + (e.code || ''); });
  }

  function writeStudent(batch, sid, data) {
    batch.set(F.doc(F.db, 'students', sid), data, { merge: true });
    (data.viewers || []).forEach(function (em) { batch.set(F.doc(F.db, 'access', em), { sid: sid }); });
  }

  $('save').onclick = function () {
    var sid = $('f-sid').value.trim().toLowerCase();
    if (!/^[a-z0-9_-]{2,40}$/.test(sid)) { msg('savemsg', 'ID は英数字で入れてください', true); return; }
    var viewers = $('f-viewers').value.split(/[,\s]+/).map(function (x) { return x.trim().toLowerCase(); }).filter(function (x) { return /@/.test(x); });
    if (!viewers.length) { msg('savemsg', 'メールを1つ以上入れてください', true); return; }
    var old = (STU[sid] && STU[sid].viewers) || [];
    var b = F.writeBatch(F.db);
    writeStudent(b, sid, { name: $('f-name').value.trim() || sid, viewers: viewers, doc: url($('f-doc').value), zoom: url($('f-zoom').value), goal: $('f-goal').value.trim() || 'JLPT N5', recordingConsent: $('f-rec').checked, friend: $('f-friend').checked, friendLessons: $('f-friend').checked ? FRIEND : [], updated: new Date().toISOString() });
    old.filter(function (e) { return viewers.indexOf(e) < 0; }).forEach(function (e) { b.delete(F.doc(F.db, 'access', e)); });
    b.commit().then(function () { msg('savemsg', '保存しました ✅'); return load(); }).catch(function (e) { msg('savemsg', '保存できませんでした ' + (e.code || ''), true); });
  };

  $('addlesson').onclick = function () {
    var sid = $('l-sid').value, v = $('l-start').value;
    if (!sid || !v) { msg('lessonmsg', '生徒と日時を入れてください', true); return; }
    var s = STU[sid], L = (s.lessons || []).slice(), vid = url($('l-video').value);
    if (vid && !s.recordingConsent) { msg('lessonmsg', 'この生徒は「録画OK」になっていません。録画リンクは入れられません。', true); return; }
    L.push({ start: v + ':00+09:00', mins: +$('l-mins').value || 60, title: $('l-title').value.trim() || 'Japanese lesson', quiz: url($('l-quiz').value), hwText: $('l-hw').value.trim(), hwDone: false, video: vid, paid: $('l-paid').checked, price: +$('l-price').value || 0 });
    F.setDoc(F.doc(F.db, 'students', sid), { lessons: L, updated: new Date().toISOString() }, { merge: true })
      .then(function () { msg('lessonmsg', '追加しました ✅'); return load(); }).catch(function (e) { msg('lessonmsg', '追加できませんでした ' + (e.code || ''), true); });
  };

  $('sync').onclick = function () {
    var f = $('file').files[0]; if (!f) { msg('syncmsg', 'ファイルを選んでください', true); return; }
    f.text().then(function (t) {
      var J = JSON.parse(t), list = J.students || [];
      if (!list.length) throw 'students が空です';
      var b = F.writeBatch(F.db);
      list.forEach(function (s) {
        var sid = String(s.sid || '').toLowerCase(); if (!/^[a-z0-9_-]{2,40}$/.test(sid)) throw 'ID がおかしい: ' + sid;
        var d = Object.assign({}, s); delete d.sid;
        d.viewers = (d.viewers || []).map(function (x) { return String(x).toLowerCase(); });
        if (!d.recordingConsent && d.lessons) d.lessons = d.lessons.map(function (l) { var x = Object.assign({}, l); delete x.video; return x; });
        d.updated = new Date().toISOString();
        writeStudent(b, sid, d);
      });
      return b.commit().then(function () { msg('syncmsg', list.length + '人分を更新しました ✅'); return load(); });
    }).catch(function (e) { msg('syncmsg', '更新できませんでした: ' + (e.code || e.message || e), true); });
  };
})();
