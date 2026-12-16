(function () {
  var F = window.FB, $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function show(id) { ['loading', 'login', 'none', 'app'].forEach(function (x) { $(x).hidden = x !== id; }); }
  function msg(el, text, err) { $(el).innerHTML = text ? '<div class="msg' + (err ? ' err' : '') + '">' + esc(text) + '</div>' : ''; }
  function url(u) { u = (u || '').trim(); return /^https:\/\/\S+$/.test(u) ? u : ''; }
  var STU = {};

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
      var ids = Object.keys(STU).sort();
      $('l-sid').innerHTML = ids.map(function (i) { return '<option value="' + esc(i) + '">' + esc(STU[i].name || i) + ' (' + esc(i) + ')</option>'; }).join('');
      $('list').innerHTML = ids.length ? '<table><tr><th>ID</th><th>名前</th><th>ログインメール</th><th>授業</th><th></th></tr>' + ids.map(function (i) {
        var s = STU[i];
        return '<tr><td>' + esc(i) + '</td><td>' + esc(s.name) + '</td><td>' + esc((s.viewers || []).join(', ')) + '</td><td>' + (s.lessons || []).length + '</td><td><button class="btn ghost small" data-edit="' + esc(i) + '">編集</button></td></tr>';
      }).join('') + '</table>' : '<p class="empty">まだ生徒がいません。</p>';
      document.querySelectorAll('[data-edit]').forEach(function (b) {
        b.onclick = function () {
          var i = b.dataset.edit, s = STU[i];
          $('f-sid').value = i; $('f-name').value = s.name || ''; $('f-viewers').value = (s.viewers || []).join(', ');
          $('f-doc').value = s.doc || ''; $('f-zoom').value = s.zoom || ''; $('f-goal').value = s.goal || 'JLPT N5'; scrollTo(0, 0);
        };
      });
      return F.getDocs(F.query(F.collection(F.db, 'reviews'), F.where('status', '==', 'pending')));
    }).then(function (qs) {
      var R = []; qs.forEach(function (d) { R.push([d.id, d.data()]); });
      $('reviews').innerHTML = R.length ? R.map(function (r) {
        var d = r[1];
        return '<div class="lesson" style="grid-template-columns:1fr auto"><div><b>' + '★'.repeat(d.stars || 0) + '</b> <span class="small">' + esc(d.email) + (d.consent ? ' · サイト掲載OK' : ' · 掲載NG') + '</span><p style="margin:4px 0">' + esc(d.text) + '</p></div><div><button class="btn small" data-r="' + r[0] + '" data-s="approved">OK</button> <button class="btn ghost small" data-r="' + r[0] + '" data-s="hidden">出さない</button></div></div>';
      }).join('') : '<p class="empty">確認待ちのレビューはありません。</p>';
      document.querySelectorAll('[data-r]').forEach(function (b) {
        b.onclick = function () { F.updateDoc(F.doc(F.db, 'reviews', b.dataset.r), { status: b.dataset.s }).then(load); };
      });
    });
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
    writeStudent(b, sid, { name: $('f-name').value.trim() || sid, viewers: viewers, doc: url($('f-doc').value), zoom: url($('f-zoom').value), goal: $('f-goal').value.trim() || 'JLPT N5', updated: new Date().toISOString() });
    old.filter(function (e) { return viewers.indexOf(e) < 0; }).forEach(function (e) { b.delete(F.doc(F.db, 'access', e)); });
    b.commit().then(function () { msg('savemsg', '保存しました ✅'); return load(); }).catch(function (e) { msg('savemsg', '保存できませんでした ' + (e.code || ''), true); });
  };

  $('addlesson').onclick = function () {
    var sid = $('l-sid').value, v = $('l-start').value;
    if (!sid || !v) { msg('lessonmsg', '生徒と日時を入れてください', true); return; }
    var s = STU[sid], L = (s.lessons || []).slice();
    L.push({ start: v + ':00+09:00', mins: +$('l-mins').value || 60, title: $('l-title').value.trim() || 'Japanese lesson', quiz: url($('l-quiz').value), hwText: $('l-hw').value.trim(), hwDone: false });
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
        d.updated = new Date().toISOString();
        writeStudent(b, sid, d);
      });
      return b.commit().then(function () { msg('syncmsg', list.length + '人分を更新しました ✅'); return load(); });
    }).catch(function (e) { msg('syncmsg', '更新できませんでした: ' + (e.code || e.message || e), true); });
  };
})();
