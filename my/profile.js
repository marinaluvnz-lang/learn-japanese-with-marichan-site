/* 🙋 Student profile ("About me"), italki-style.
   window.MProfile.view(S, lang)            -> HTML (read-only card body)
   window.MProfile.edit(S, sid, onSaved)    -> opens the edit window (student only)
   Saved in students/{sid}.profile = {intro, from, city, langs:[{n, lv}], hobbies:[], foods:[], goal} */
(function () {
  var LV = [null, 'Beginner (A1)', 'Elementary (A2)', 'Intermediate (B1)', 'Upper Intermediate (B2)', 'Advanced (C1)', 'Proficient (C2)', 'Native'];
  var LVJ = [null, '入門 A1', '初級 A2', '中級 B1', '中上級 B2', '上級 C1', 'ほぼネイティブ C2', 'ネイティブ'];
  var FLAG = { 'United States': '🇺🇸', 'United Kingdom': '🇬🇧', 'Canada': '🇨🇦', 'Australia': '🇦🇺', 'New Zealand': '🇳🇿', 'Ireland': '🇮🇪',
    'Mexico': '🇲🇽', 'Spain': '🇪🇸', 'Argentina': '🇦🇷', 'Chile': '🇨🇱', 'Colombia': '🇨🇴', 'Peru': '🇵🇪', 'Venezuela': '🇻🇪', 'Ecuador': '🇪🇨',
    'Uruguay': '🇺🇾', 'Brazil': '🇧🇷', 'Portugal': '🇵🇹', 'France': '🇫🇷', 'Germany': '🇩🇪', 'Italy': '🇮🇹', 'Netherlands': '🇳🇱', 'Belgium': '🇧🇪',
    'Switzerland': '🇨🇭', 'Austria': '🇦🇹', 'Sweden': '🇸🇪', 'Norway': '🇳🇴', 'Denmark': '🇩🇰', 'Finland': '🇫🇮', 'Poland': '🇵🇱', 'Czech Republic': '🇨🇿',
    'Hungary': '🇭🇺', 'Romania': '🇷🇴', 'Greece': '🇬🇷', 'Ukraine': '🇺🇦', 'Turkey': '🇹🇷', 'Israel': '🇮🇱', 'Egypt': '🇪🇬', 'Morocco': '🇲🇦',
    'South Africa': '🇿🇦', 'Nigeria': '🇳🇬', 'Kenya': '🇰🇪', 'India': '🇮🇳', 'Pakistan': '🇵🇰', 'Bangladesh': '🇧🇩', 'China': '🇨🇳', 'Taiwan': '🇹🇼',
    'Hong Kong': '🇭🇰', 'South Korea': '🇰🇷', 'Japan': '🇯🇵', 'Philippines': '🇵🇭', 'Vietnam': '🇻🇳', 'Thailand': '🇹🇭', 'Malaysia': '🇲🇾',
    'Singapore': '🇸🇬', 'Indonesia': '🇮🇩', 'Saudi Arabia': '🇸🇦', 'United Arab Emirates': '🇦🇪', 'Russia': '🇷🇺' };
  var LANGS = ['English', 'Spanish', 'Japanese', 'Portuguese', 'French', 'German', 'Italian', 'Chinese (Mandarin)', 'Cantonese', 'Korean',
    'Russian', 'Arabic', 'Hindi', 'Tagalog', 'Vietnamese', 'Thai', 'Indonesian', 'Dutch', 'Polish', 'Ukrainian', 'Turkish', 'Swedish', 'Hebrew'];
  var HOB = ['🎌 Anime', '📚 Manga', '🎮 Games', '🎵 Music', '🎬 Movies', '✈️ Travel', '🍳 Cooking', '📖 Reading', '⚽ Sports', '🎨 Drawing',
    '📷 Photography', '👗 Fashion', '🎤 J-pop', '💃 Dance', '🥾 Hiking', '🧘 Yoga', '☕ Cafés', '🐾 Pets', '💻 Tech', '🌱 Gardening'];
  var FOOD = ['🍣 Sushi', '🍜 Ramen', '🍙 Onigiri', '🍤 Tempura', '🍵 Matcha', '🍡 Mochi', '🍛 Curry rice', '🐙 Takoyaki', '🥞 Okonomiyaki',
    '🥟 Gyoza', '🍲 Udon', '🍱 Bento', '🍕 Pizza', '🌮 Tacos', '🍫 Chocolate', '🍰 Cake'];
  var MAX = { intro: 1500, goal: 600, from: 60, city: 60, tag: 30, tags: 15, langs: 8 };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function lvBar(lv, ja) {
    lv = Math.max(1, Math.min(7, +lv || 1));
    var s = ''; for (var i = 1; i <= 6; i++) s += '<i' + (i <= lv ? ' class="on"' : '') + '></i>';
    return '<span class="lvbar' + (lv === 7 ? ' native' : '') + '" title="' + esc((ja ? LVJ : LV)[lv]) + '">' + s + '</span><small>' + esc((ja ? LVJ : LV)[lv]) + '</small>';
  }
  function chips(a) { return (a || []).map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join(' '); }
  function para(t) { return esc(t).replace(/\n/g, '<br>'); }

  function view(S, lang) {
    var ja = lang === 'ja', p = S.profile || {}, out = '';
    var T = ja ? { from: '出身', langs: '話せる言語', hob: '趣味', food: '好きな食べもの', goal: '日本語のゴール', none: 'まだプロフィールが書かれていません。', intake: '📝 予約フォームの答え' }
      : { from: 'From', langs: 'Languages I speak', hob: 'My hobbies', food: 'Favorite foods', goal: 'My Japanese goal', none: 'Tell Marichan about yourself! Tap “Edit my profile”.', intake: '📝 My answers from the booking form' };
    if (p.from || p.city) out += '<p class="pf-from">📍 ' + esc(T.from) + ': <b>' + esc(FLAG[p.from] ? FLAG[p.from] + ' ' : '') + esc(p.from || '') + '</b>' + (p.city ? ' · ' + esc(p.city) : '') + '</p>';
    if (p.intro) out += '<p class="pf-intro">' + para(p.intro) + '</p>';
    if ((p.langs || []).length) out += '<h4>🗣️ ' + T.langs + '</h4><div class="pf-langs">' + p.langs.map(function (l) {
      return '<div class="pf-lang"><b>' + esc(l.n) + '</b>' + lvBar(l.lv, ja) + '</div>'; }).join('') + '</div>';
    if ((p.hobbies || []).length) out += '<h4>' + T.hob + '</h4><div class="links">' + chips(p.hobbies) + '</div>';
    if ((p.foods || []).length) out += '<h4>' + T.food + '</h4><div class="links">' + chips(p.foods) + '</div>';
    if (p.goal) out += '<h4>🎯 ' + T.goal + '</h4><p>' + para(p.goal) + '</p>';
    if (!out) out = '<p class="empty">' + T.none + '</p>';
    var I = S.intake;
    if (I && (I.answers || []).length) out += '<details class="pf-intake"' + (ja ? ' open' : '') + '><summary>' + T.intake + '</summary>' +
      I.answers.map(function (x) { return '<p><b>' + esc(x.q) + '</b><br>' + para(x.a) + '</p>'; }).join('') + '</details>';
    return out;
  }

  // ---------- edit window (student) ----------
  function tagPicker(box, preset, have) {
    var sel = (have || []).slice();
    function draw() {
      var all = preset.concat(sel.filter(function (t) { return preset.indexOf(t) < 0; }));
      box.innerHTML = '<div class="pf-pick">' + all.map(function (t) { return '<button type="button" class="' + (sel.indexOf(t) >= 0 ? 'on' : '') + '">' + esc(t) + '</button>'; }).join('') + '</div>' +
        '<div class="pf-add"><input maxlength="' + MAX.tag + '" placeholder="Add your own…"><button type="button" class="btn ghost small">+ Add</button></div>';
      box.querySelectorAll('.pf-pick button').forEach(function (b) {
        b.onclick = function () {
          var t = b.textContent, i = sel.indexOf(t);
          if (i >= 0) sel.splice(i, 1); else if (sel.length < MAX.tags) sel.push(t);
          draw();
        };
      });
      var inp = box.querySelector('.pf-add input'), add = function () {
        var t = inp.value.trim().slice(0, MAX.tag);
        if (t && sel.indexOf(t) < 0 && sel.length < MAX.tags) sel.push(t);
        draw(); box.querySelector('.pf-add input').focus();
      };
      box.querySelector('.pf-add button').onclick = add;
      inp.onkeydown = function (e) { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); add(); } };
    }
    draw();
    return function () { return sel.slice(); };
  }
  function langRows(box, have) {
    var rows = (have || []).map(function (l) { return { n: l.n, lv: l.lv }; });
    if (!rows.length) rows = [{ n: '', lv: 7 }, { n: 'Japanese', lv: 1 }];
    function opts(v) { var s = ''; for (var i = 1; i <= 7; i++) s += '<option value="' + i + '"' + (+v === i ? ' selected' : '') + '>' + LV[i] + '</option>'; return s; }
    function draw() {
      box.innerHTML = rows.map(function (r, i) {
        return '<div class="pf-lrow" data-i="' + i + '"><input list="pf-langlist" maxlength="40" placeholder="Language" value="' + esc(r.n) + '">' +
          '<select>' + opts(r.lv) + '</select><span class="pf-lprev">' + lvBar(r.lv) + '</span><button type="button" class="pf-x" title="Remove">✕</button></div>';
      }).join('') + (rows.length < MAX.langs ? '<button type="button" class="btn ghost small" id="pf-addlang">+ Add a language</button>' : '');
      box.querySelectorAll('.pf-lrow').forEach(function (row) {
        var i = +row.dataset.i;
        row.querySelector('input').oninput = function () { rows[i].n = this.value; };
        row.querySelector('select').onchange = function () { rows[i].lv = +this.value; row.querySelector('.pf-lprev').innerHTML = lvBar(rows[i].lv); };
        row.querySelector('.pf-x').onclick = function () { rows.splice(i, 1); draw(); };
      });
      var a = $('pf-addlang'); if (a) a.onclick = function () { rows.push({ n: '', lv: 1 }); draw(); };
    }
    draw();
    return function () {
      return rows.map(function (r) { return { n: String(r.n || '').trim().slice(0, 40), lv: Math.max(1, Math.min(7, +r.lv || 1)) }; })
        .filter(function (r) { return r.n; }).slice(0, MAX.langs);
    };
  }

  function edit(S, sid, onSaved) {
    var p = S.profile || {}, m = $('pfmodal');
    if (!m) {
      m = document.createElement('div'); m.className = 'modal'; m.id = 'pfmodal';
      document.body.appendChild(m);
    }
    m.innerHTML = '<div class="box pf-box">' +
      '<h3 style="margin-top:0">🙋 My profile</h3><p class="small">Only you and Marichan can see this.</p>' +
      '<label>About me <small>— write anything you like!</small></label>' +
      '<textarea id="pf-intro" maxlength="' + MAX.intro + '" placeholder="Hi! I\'m … I live in … I started learning Japanese because …">' + esc(p.intro || '') + '</textarea>' +
      '<div class="pf-2"><div><label>Country I\'m from</label><input id="pf-from" list="pf-countries" maxlength="' + MAX.from + '" placeholder="e.g. Mexico" value="' + esc(p.from || '') + '"></div>' +
      '<div><label>City (optional)</label><input id="pf-city" maxlength="' + MAX.city + '" value="' + esc(p.city || '') + '"></div></div>' +
      '<label>🗣️ Languages I speak (and my level)</label><div id="pf-langs"></div>' +
      '<label>My hobbies</label><div id="pf-hob"></div>' +
      '<label>Favorite foods</label><div id="pf-food"></div>' +
      '<label>🎯 My Japanese goal</label><textarea id="pf-goal" maxlength="' + MAX.goal + '" style="min-height:60px" placeholder="e.g. Talk with my friends in Japan, pass JLPT N4…">' + esc(p.goal || '') + '</textarea>' +
      '<datalist id="pf-countries">' + Object.keys(FLAG).map(function (c) { return '<option value="' + esc(c) + '">'; }).join('') + '</datalist>' +
      '<datalist id="pf-langlist">' + LANGS.map(function (c) { return '<option value="' + esc(c) + '">'; }).join('') + '</datalist>' +
      '<div id="pf-msg"></div>' +
      '<div style="display:flex;gap:10px;justify-content:flex-end;margin-top:14px"><button class="btn ghost" id="pf-cancel">Cancel</button><button class="btn" id="pf-save">Save</button></div></div>';
    var getL = langRows($('pf-langs'), p.langs), getH = tagPicker($('pf-hob'), HOB, p.hobbies), getF = tagPicker($('pf-food'), FOOD, p.foods);
    m.hidden = false;
    $('pf-cancel').onclick = function () { m.hidden = true; };
    $('pf-save').onclick = function () {
      var np = { intro: $('pf-intro').value.trim().slice(0, MAX.intro), from: $('pf-from').value.trim().slice(0, MAX.from), city: $('pf-city').value.trim().slice(0, MAX.city),
        langs: getL(), hobbies: getH(), foods: getF(), goal: $('pf-goal').value.trim().slice(0, MAX.goal) };
      $('pf-save').disabled = true;
      var F = window.FB; F.updateDoc(F.doc(F.db, 'students', sid), { profile: np }).then(function () {
        S.profile = np; m.hidden = true; if (onSaved) onSaved(np);
      }).catch(function (e) {
        $('pf-msg').innerHTML = '<div class="msg err">Could not save. Please try again later. (' + esc(e.code || '') + ')</div>';
      }).then(function () { $('pf-save').disabled = false; });
    };
  }

  window.MProfile = { view: view, edit: edit, lvBar: lvBar };
})();
