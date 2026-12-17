/* 🙋 Student profile ("About me"), italki-style.
   window.MProfile.view(S, lang)            -> HTML (read-only card body)
   window.MProfile.edit(S, sid, onSaved)    -> opens the edit window (student only)
   Saved in students/{sid}.profile = {intro, from, city, langs:[{n, lv}], hobbies:[], foods:[], goal} */
(function () {
  var LV = [null, 'Beginner (A1)', 'Elementary (A2)', 'Intermediate (B1)', 'Upper Intermediate (B2)', 'Advanced (C1)', 'Proficient (C2)', 'Native'];
  var LVJ = [null, '入門 A1', '初級 A2', '中級 B1', '中上級 B2', '上級 C1', 'ほぼネイティブ C2', 'ネイティブ'];
  // every country (ISO code -> flag emoji) and many languages, so students AND teachers (e.g. Japanese natives learning English) can choose
  var COUNTRIES = 'Afghanistan:AF|Albania:AL|Algeria:DZ|Andorra:AD|Angola:AO|Anguilla:AI|Antarctica:AQ|Antigua & Barbuda:AG|Argentina:AR|Armenia:AM|Aruba:AW|Australia:AU|Austria:AT|Azerbaijan:AZ|Bahamas:BS|Bahrain:BH|Bangladesh:BD|Barbados:BB|Belarus:BY|Belgium:BE|Belize:BZ|Benin:BJ|Bermuda:BM|Bhutan:BT|Bolivia:BO|Bosnia & Herzegovina:BA|Botswana:BW|Bouvet Island:BV|Brazil:BR|British Indian Ocean Territory:IO|Brunei:BN|Bulgaria:BG|Burkina Faso:BF|Burundi:BI|Cambodia:KH|Cameroon:CM|Canada:CA|Cape Verde:CV|Caribbean NL:BQ|Cayman Islands:KY|Central African Rep.:CF|Chad:TD|Chile:CL|China:CN|Christmas Island:CX|Cocos (Keeling) Islands:CC|Colombia:CO|Comoros:KM|Congo:CG|Cook Islands:CK|Costa Rica:CR|Croatia:HR|Cuba:CU|Curaçao:CW|Cyprus:CY|Czech Republic:CZ|Côte d’Ivoire:CI|DR Congo:CD|Denmark:DK|Djibouti:DJ|Dominica:DM|Dominican Republic:DO|East Timor:TL|Ecuador:EC|Egypt:EG|El Salvador:SV|Equatorial Guinea:GQ|Eritrea:ER|Estonia:EE|Eswatini:SZ|Ethiopia:ET|Falkland Islands:FK|Faroe Islands:FO|Fiji:FJ|Finland:FI|France:FR|French Guiana:GF|French Polynesia:PF|French S. Terr.:TF|Gabon:GA|Gambia:GM|Georgia:GE|Germany:DE|Ghana:GH|Gibraltar:GI|Greece:GR|Greenland:GL|Grenada:GD|Guadeloupe:GP|Guam:GU|Guatemala:GT|Guernsey:GG|Guinea:GN|Guinea-Bissau:GW|Guyana:GY|Haiti:HT|Heard Island & McDonald Islands:HM|Honduras:HN|Hong Kong:HK|Hungary:HU|Iceland:IS|India:IN|Indonesia:ID|Iran:IR|Iraq:IQ|Ireland:IE|Isle of Man:IM|Israel:IL|Italy:IT|Jamaica:JM|Japan:JP|Jersey:JE|Jordan:JO|Kazakhstan:KZ|Kenya:KE|Kiribati:KI|Kuwait:KW|Kyrgyzstan:KG|Laos:LA|Latvia:LV|Lebanon:LB|Lesotho:LS|Liberia:LR|Libya:LY|Liechtenstein:LI|Lithuania:LT|Luxembourg:LU|Macau:MO|Madagascar:MG|Malawi:MW|Malaysia:MY|Maldives:MV|Mali:ML|Malta:MT|Marshall Islands:MH|Martinique:MQ|Mauritania:MR|Mauritius:MU|Mayotte:YT|Mexico:MX|Micronesia:FM|Moldova:MD|Monaco:MC|Mongolia:MN|Montenegro:ME|Montserrat:MS|Morocco:MA|Mozambique:MZ|Myanmar:MM|Namibia:NA|Nauru:NR|Nepal:NP|Netherlands:NL|New Caledonia:NC|New Zealand:NZ|Nicaragua:NI|Niger:NE|Nigeria:NG|Niue:NU|Norfolk Island:NF|North Korea:KP|North Macedonia:MK|Northern Mariana Islands:MP|Norway:NO|Oman:OM|Pakistan:PK|Palau:PW|Palestine:PS|Panama:PA|Papua New Guinea:PG|Paraguay:PY|Peru:PE|Philippines:PH|Pitcairn:PN|Poland:PL|Portugal:PT|Puerto Rico:PR|Qatar:QA|Romania:RO|Russia:RU|Rwanda:RW|Réunion:RE|Samoa (American):AS|Samoa (western):WS|San Marino:SM|Sao Tome & Principe:ST|Saudi Arabia:SA|Senegal:SN|Serbia:RS|Seychelles:SC|Sierra Leone:SL|Singapore:SG|Slovakia:SK|Slovenia:SI|Solomon Islands:SB|Somalia:SO|South Africa:ZA|South Georgia & the South Sandwich Islands:GS|South Korea:KR|South Sudan:SS|Spain:ES|Sri Lanka:LK|St Barthelemy:BL|St Helena:SH|St Kitts & Nevis:KN|St Lucia:LC|St Maarten (Dutch):SX|St Martin (French):MF|St Pierre & Miquelon:PM|St Vincent:VC|Sudan:SD|Suriname:SR|Svalbard & Jan Mayen:SJ|Sweden:SE|Switzerland:CH|Syria:SY|Taiwan:TW|Tajikistan:TJ|Tanzania:TZ|Thailand:TH|Togo:TG|Tokelau:TK|Tonga:TO|Trinidad & Tobago:TT|Tunisia:TN|Turkmenistan:TM|Turks & Caicos Is:TC|Tuvalu:TV|Türkiye (Turkey):TR|US minor outlying islands:UM|Uganda:UG|Ukraine:UA|United Arab Emirates:AE|United Kingdom:GB|United States:US|Uruguay:UY|Uzbekistan:UZ|Vanuatu:VU|Vatican City:VA|Venezuela:VE|Vietnam:VN|Virgin Islands (UK):VG|Virgin Islands (US):VI|Wallis & Futuna:WF|Western Sahara:EH|Yemen:YE|Zambia:ZM|Zimbabwe:ZW|Åland Islands:AX'.split('|').map(function (x) { var p = x.split(':'); return { n: p[0], c: p[1] }; });
  var FLAG = {}; COUNTRIES.forEach(function (x) { FLAG[x.n] = x.c.replace(/./g, function (ch) { return String.fromCodePoint(127397 + ch.charCodeAt(0)); }); });
  var LANGS = ["Afrikaans", "Albanian", "Amharic", "Arabic", "Armenian", "Azerbaijani", "Basque", "Belarusian", "Bengali", "Bosnian", "Bulgarian", "Burmese", "Cantonese", "Catalan", "Cebuano", "Chinese (Mandarin)", "Croatian", "Czech", "Danish", "Dutch", "English", "Esperanto", "Estonian", "Filipino (Tagalog)", "Finnish", "French", "Galician", "Georgian", "German", "Greek", "Gujarati", "Haitian Creole", "Hausa", "Hawaiian", "Hebrew", "Hindi", "Hmong", "Hungarian", "Icelandic", "Igbo", "Indonesian", "Irish", "Italian", "Japanese", "Javanese", "Kannada", "Kazakh", "Khmer", "Korean", "Kurdish", "Kyrgyz", "Lao", "Latin", "Latvian", "Lithuanian", "Luxembourgish", "Macedonian", "Malagasy", "Malay", "Malayalam", "Maltese", "Maori", "Marathi", "Mongolian", "Nepali", "Norwegian", "Pashto", "Persian (Farsi)", "Polish", "Portuguese", "Punjabi", "Quechua", "Romanian", "Russian", "Samoan", "Serbian", "Sign Language", "Sinhala", "Slovak", "Slovenian", "Somali", "Spanish", "Swahili", "Swedish", "Taiwanese (Hokkien)", "Tamil", "Telugu", "Thai", "Tibetan", "Tongan", "Turkish", "Ukrainian", "Urdu", "Uzbek", "Vietnamese", "Welsh", "Xhosa", "Yiddish", "Yoruba", "Zulu"];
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
  // a real dropdown (easy to see every choice) + "Other…" to type something that is not in the list
  function selHtml(id, list, val, ph, label) {
    var has = list.indexOf(val) >= 0;
    return '<select' + (id ? ' id="' + id + '"' : '') + ' data-other><option value="">' + esc(ph) + '</option>' +
      (val && !has ? '<option selected>' + esc(val) + '</option>' : '') +
      list.map(function (x) { return '<option value="' + esc(x) + '"' + (x === val ? ' selected' : '') + '>' + esc(label ? label(x) : x) + '</option>'; }).join('') +
      '<option value="__other">✏️ Other…</option></select>';
  }
  function hookOther(sel, after) {
    var last = sel.value;
    sel.addEventListener('change', function () {
      if (sel.value === '__other') {
        var t = (prompt('Type it here:') || '').trim().slice(0, 40);
        if (t) { var o = document.createElement('option'); o.textContent = t; o.value = t; sel.insertBefore(o, sel.options[1]); sel.value = t; } else sel.value = last;
      }
      last = sel.value; if (after) after(sel.value);
    });
  }
  function chips(a) { return (a || []).map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join(' '); }
  function para(t) { return esc(t).replace(/\n/g, '<br>'); }

  function view(S, lang) {
    var ja = lang === 'ja', p = S.profile || {}, out = '';
    var T = ja ? { from: '出身', langs: '話せる言語', hob: '趣味', food: '好きな食べもの', goal: '語学のゴール', none: 'まだプロフィールが書かれていません。', intake: '📝 予約フォームの答え' }
      : { from: 'From', langs: 'Languages I speak', hob: 'My hobbies', food: 'Favorite foods', goal: 'My language goal', none: 'Tell Marichan about yourself! Tap “Edit my profile”.', intake: '📝 My answers from the booking form' };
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
    if (!rows.length) rows = [{ n: '', lv: 7 }, { n: '', lv: 1 }];
    function opts(v) { var s = ''; for (var i = 1; i <= 7; i++) s += '<option value="' + i + '"' + (+v === i ? ' selected' : '') + '>' + LV[i] + '</option>'; return s; }
    function draw() {
      box.innerHTML = rows.map(function (r, i) {
        return '<div class="pf-lrow" data-i="' + i + '">' + selHtml('', LANGS, r.n, i === 0 && !r.n ? 'My first language…' : 'Choose a language…') +
          '<select>' + opts(r.lv) + '</select><span class="pf-lprev">' + lvBar(r.lv) + '</span><button type="button" class="pf-x" title="Remove">✕</button></div>';
      }).join('') + (rows.length < MAX.langs ? '<button type="button" class="btn ghost small" id="pf-addlang">+ Add a language</button>' : '');
      box.querySelectorAll('.pf-lrow').forEach(function (row) {
        var i = +row.dataset.i;
        hookOther(row.querySelector('select[data-other]'), function (v) { rows[i].n = v; });
        row.querySelector('select:not([data-other])').onchange = function () { rows[i].lv = +this.value; row.querySelector('.pf-lprev').innerHTML = lvBar(rows[i].lv); };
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

  function edit(S, sid, onSaved, teacher) { // teacher = Marichan's own profile (teacher/marichan), seen by all her students
    var p = S.profile || {}, m = $('pfmodal');
    if (!m) {
      m = document.createElement('div'); m.className = 'modal'; m.id = 'pfmodal';
      document.body.appendChild(m);
    }
    m.innerHTML = '<div class="box pf-box">' +
      (teacher ? '<h3 style="margin-top:0">🌸 先生のプロフィール</h3><p class="small">生徒みんなが、チャットで先生の写真を押すと見られます。</p>' : '<h3 style="margin-top:0">🙋 My profile</h3><p class="small">Only you and Marichan can see this.</p>') +
      '<label>About me <small>— write anything you like!</small></label>' +
      '<textarea id="pf-intro" maxlength="' + MAX.intro + '" placeholder="Hi! I\'m … I live in … I started learning Japanese because …">' + esc(p.intro || '') + '</textarea>' +
      '<div class="pf-2"><div><label>Country I\'m from</label>' + selHtml('pf-from', COUNTRIES.map(function (x) { return x.n; }), p.from || '', 'Choose your country…', function (n) { return FLAG[n] + ' ' + n; }) + '</div>' +
      '<div><label>City (optional)</label><input id="pf-city" maxlength="' + MAX.city + '" value="' + esc(p.city || '') + '"></div></div>' +
      (teacher ? '<label>🎬 自己紹介動画のリンク（YouTube か Google ドライブ。空ならホームページの動画）</label><input id="pf-video" maxlength="300" placeholder="https://youtu.be/..." value="' + esc(S.video || '') + '">' +
        '<label>👩‍🏫 レッスンの進め方・教え方（生徒に見えます）</label><textarea id="pf-teach" maxlength="2000" placeholder="例：最初に話したいテーマを聞いて…">' + esc(S.teach || '') + '</textarea>' +
        '<label>⭐ 先生の経歴（1行に1つ。空ならホームページの内容）</label><textarea id="pf-facts" maxlength="1000" style="min-height:90px" placeholder="' + esc(FACTS.join('\n')) + '">' + esc((S.facts || []).join('\n')) + '</textarea>' : '') +
      '<label>🗣️ Languages I speak (and my level)</label><div id="pf-langs"></div>' +
      '<label>My hobbies</label><div id="pf-hob"></div>' +
      '<label>Favorite foods</label><div id="pf-food"></div>' +
      '<label>🎯 My language goal</label><textarea id="pf-goal" maxlength="' + MAX.goal + '" style="min-height:60px" placeholder="e.g. Talk with my friends in Japan, pass JLPT N4, teach English…">' + esc(p.goal || '') + '</textarea>' +
      '<div id="pf-msg"></div>' +
      '<div style="display:flex;gap:10px;justify-content:flex-end;margin-top:14px"><button class="btn ghost" id="pf-cancel">Cancel</button><button class="btn" id="pf-save">Save</button></div></div>';
    var getL = langRows($('pf-langs'), p.langs), getH = tagPicker($('pf-hob'), HOB, p.hobbies), getF = tagPicker($('pf-food'), FOOD, p.foods);
    hookOther($('pf-from'));
    m.hidden = false;
    $('pf-cancel').onclick = function () { m.hidden = true; };
    $('pf-save').onclick = function () {
      var np = { intro: $('pf-intro').value.trim().slice(0, MAX.intro), from: $('pf-from').value.trim().slice(0, MAX.from), city: $('pf-city').value.trim().slice(0, MAX.city),
        langs: getL(), hobbies: getH(), foods: getF(), goal: $('pf-goal').value.trim().slice(0, MAX.goal) };
      $('pf-save').disabled = true;
      var tx = {};
      if (teacher) {
        var v = $('pf-video').value.trim();
        if (v && !vidHtml(v)) { $('pf-msg').innerHTML = '<div class="msg err">動画のリンクは YouTube か Google ドライブのリンクにしてね。</div>'; $('pf-save').disabled = false; return; }
        tx = { profile: np, video: v, teach: $('pf-teach').value.trim().slice(0, 2000), facts: $('pf-facts').value.split('\n').map(function (x) { return x.trim().slice(0, 120); }).filter(Boolean).slice(0, 10) };
      }
      var F = window.FB, ref = teacher && F.doc(F.db, 'teacher', 'marichan'), old = false;
      (teacher ? F.setDoc(ref, tx, { merge: true }).catch(function (e) { // old database rules: save the profile part, say what to do
        if (e.code !== 'permission-denied') throw e; old = true; return F.setDoc(ref, { profile: np }, { merge: true });
      }) : F.updateDoc(F.doc(F.db, 'students', sid), { profile: np })).then(function () {
        S.profile = np;
        if (old) { alert('プロフィールは保存しました。\n動画・教え方・経歴は、Firebase のルールを新しく貼り替えると保存できます。'); }
        else if (teacher) { S.video = tx.video; S.teach = tx.teach; S.facts = tx.facts; }
        m.hidden = true; if (onSaved) onSaved(np);
      }).catch(function (e) {
        $('pf-msg').innerHTML = '<div class="msg err">Could not save. Please try again later. (' + esc(e.code || '') + ')</div>';
      }).then(function () { $('pf-save').disabled = false; });
    };
  }

  // ---------- 🌸 Marichan's teacher page (what students see, like an italki teacher profile) ----------
  var INTRO = 'https://youtu.be/ToseRIKWAig';
  var FACTS = ['🎓 Certified professional Japanese teacher', '📚 3,900+ lessons since 2021', '🌍 Students from 20+ countries', '✈️ Former international flight attendant', '🔤 Degree in Linguistic Science', '📍 Based in Miyazaki, Japan'];
  var LESSONS = [['🌱', 'Trial lesson', '30 min · USD 15', 'trial'], ['💬', 'Personalized Japanese Conversation Practice', 'All levels · 30 / 60 / 90 min · USD 40 / 55 / 62', '60'],
    ['🚀', 'Advanced Output Practice', 'B1–C2 · 30 / 60 / 90 min · USD 40 / 50 / 58', '60'], ['👨‍👩‍👧', 'Group lesson (2–6 people)', '30 / 60 / 90 min · USD 55 / 75 / 85', '60'], ['🎎', 'Omotenashi — hospitality coaching', 'B2–C2 · 60 min · USD 60', 'omotenashi']];
  var BOOK = { trial: 'https://calendar.app.google/XkNG1TErJWryGdKx9', '60': 'https://calendar.app.google/nQw4MZ96btVWnXQU8', omotenashi: 'https://calendar.app.google/Mg62B4zHDQWWs1PJ7' };
  function vidHtml(u) { // only YouTube / Google Drive links become a player
    var y = (u || '').match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/), g = (u || '').match(/^https:\/\/drive\.google\.com\/file\/d\/([\w-]{10,})/);
    if (y) return { src: 'https://www.youtube-nocookie.com/embed/' + y[1] + '?autoplay=1&rel=0', poster: y[1] === 'ToseRIKWAig' ? '../intro.jpg' : 'https://img.youtube.com/vi/' + y[1] + '/hqdefault.jpg', open: 'https://youtu.be/' + y[1] };
    if (g) return { src: 'https://drive.google.com/file/d/' + g[1] + '/preview', poster: '', open: 'https://drive.google.com/file/d/' + g[1] + '/view' };
    return null;
  }
  function teacherView(T) {
    T = T || {}; var P = { profile: T.profile || {} }, v = vidHtml(T.video) || vidHtml(INTRO), facts = (T.facts && T.facts.length ? T.facts : FACTS);
    return '<div class="tp-video"><button type="button" class="tp-play" data-src="' + esc(v.src) + '" style="' + (v.poster ? 'background-image:url(' + esc(v.poster) + ')' : '') + '"><span>▶</span><small>Watch my introduction</small></button></div>' +
      '<div class="lsh-sec"><div class="who-top"><span class="cav huge"><img src="../marina.jpg" alt=""></span><div><h3 style="margin:0">Marichan 🌸</h3><p class="small" style="margin:2px 0 0">Professional Japanese teacher' + (line(P) ? ' · ' + esc(line(P)) : '') + '</p></div></div>' +
      '<div class="tp-facts">' + facts.map(function (f) { return '<span>' + esc(f) + '</span>'; }).join('') + '</div></div>' +
      '<div class="lsh-sec pf"><h4 style="margin-top:0">About me</h4>' + view(P, 'en').replace('Tell Marichan about yourself! Tap “Edit my profile”.', 'Konnichiwa! 🌸') + '</div>' +
      (T.teach ? '<div class="lsh-sec"><h4 style="margin-top:0">👩‍🏫 My lessons & teaching style</h4><p class="pf-intro">' + para(T.teach) + '</p></div>' : '') +
      '<div class="lsh-sec"><h4 style="margin-top:0">📚 Lessons</h4>' + LESSONS.map(function (l) {
        return '<a class="tp-les" href="' + BOOK[l[3]] + '" target="_blank" rel="noopener"><span class="tp-ic">' + l[0] + '</span><span><b>' + esc(l[1]) + '</b><small>' + esc(l[2]) + '</small></span><i>Book ›</i></a>';
      }).join('') + '<p class="small" style="margin:10px 0 0">Times are shown in Japan time (JST) when you book. <a href="../#lessons" target="_blank" rel="noopener">More about each lesson</a></p></div>' +
      '<p class="small" style="text-align:center;margin:6px 0 24px"><a href="' + esc(v.open) + '" target="_blank" rel="noopener">Open the video in a new tab ↗</a></p>';
  }
  function hookVideo(box) {
    var b = box.querySelector('.tp-play'); if (!b) return;
    b.onclick = function () { var f = document.createElement('iframe'); f.src = b.dataset.src; f.title = "Marichan's introduction video"; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; b.replaceWith(f); };
  }

  // one short line: "🇲🇽 Mexico · Spanish, English"
  function line(S) {
    var p = (S && S.profile) || {}, a = [];
    if (p.from) a.push((FLAG[p.from] ? FLAG[p.from] + ' ' : '') + p.from);
    if ((p.langs || []).length) a.push(p.langs.map(function (l) { return l.n; }).join(', '));
    return a.join(' · ');
  }
  window.MProfile = { view: view, edit: edit, lvBar: lvBar, line: line, teacherView: teacherView, hookVideo: hookVideo };
})();
