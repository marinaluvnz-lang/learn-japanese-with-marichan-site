/* 餅蔵 (Mochizou-san) — a small help bot for Learn Japanese with Marichan.
   It runs only in the visitor's browser: no AI service, no tracking, nothing typed here is sent anywhere. */
(function () {
  var me = document.currentScript;
  var base = me ? me.src.replace(/mochi-bot\.js.*$/, '') : '/';
  var ES = (document.documentElement.lang || '').slice(0, 2) === 'es';
  var home = base; // site root
  var L = function (h, t) { var u = (ES && h.charAt(0) === '#') ? base + 'es/' + h : home + h; return '<a href="' + u + '">' + t + '</a>'; };

  var A = {
    hi: "Hi! I'm <b>Mochizou-san (餅蔵さん)</b> 🍡, Marichan's little helper. What would you like to know?",
    price: "💴 <b>Trial lesson: 30 min · USD 15</b> (first time only).<br>Personalized Conversation: USD 40 (30 min), 55 (60 min), 62 (90 min). Group lessons and Omotenashi coaching too — see " + L('#lessons', 'the price table') + ".",
    trial: "🌱 The <b>trial lesson</b> is 30 minutes of relaxed conversation for <b>USD 15</b>. Marichan checks your level and goals, corrects your mistakes and takes notes for you.<br>👉 " + L('#book', 'Choose a time for a trial'),
    book: "📅 How to book:<br>1. Pick an open time in " + L('#open-times', 'Open times') + " (shown in Japan time).<br>2. Book it on the booking page.<br>3. Pay with <b>PayPal within 24 hours</b>.<br>4. When the payment arrives, you get the Zoom link ✉️",
    times: "🕒 All open times are listed in " + L('#open-times', 'Open times') + ". They are in Japan time (JST), and if you are outside Japan your local time is shown too. They update automatically several times a day.",
    level: "📚 All levels are welcome — complete beginners to advanced, kids and adults! Lessons follow your interests: anime, travel, JLPT, business… Try the " + L('learn/', 'free lessons') + " — each one has a JLPT level tag (N5 = easiest, N1 = hardest).",
    free: "🎁 Free lessons with photos and phrase cards are here: " + L('learn/', 'Free Japanese lessons') + ". New ones are added every week, and you can filter by level.",
    after: "📝 After every class you get <b>your own review quiz and homework</b> made from what you practiced, so you can review at your own pace.",
    cancel: "🔁 Rescheduling is free <b>up to 24 hours</b> before the lesson.<br>💸 If you cancel up to 24 hours before, Marichan refunds your PayPal payment <b>minus PayPal's processing fee</b>.<br>⏰ Less than 24 hours before: no changes or refunds (emergency? please message her).",
    teacher: "🌸 Marichan (Marina) is a certified Japanese teacher in Miyazaki, Japan — former international flight attendant, Linguistic Science degree, speaks Japanese, English and Spanish, and has taught 3,900+ lessons to students from 20+ countries. " + L('#about', 'More about her'),
    group: "👨‍👩‍👧 Group lessons for 2–6 people (family, friends, couples) are available at all levels. See " + L('#lessons', 'Lessons') + ".",
    kids: "🧒 Kids are welcome! Lessons are fun and fit the child's level. Recording only happens with a parent's permission.",
    record: "🔒 Lessons are recorded only with your permission (and a parent's permission for students under 18). See the " + L('privacy.html', 'Privacy Policy') + ".",
    lang: "🗣️ Marichan teaches in Japanese with English or Spanish support — whatever helps you most.",
    pay: "💳 Payment is by <b>PayPal</b> (cards work through PayPal too) within 24 hours after booking.",
    zoom: "💻 Lessons are online on <b>Zoom</b>. You receive the link by email after your payment is confirmed.",
    thanks: "You're welcome! がんばってね 💪🍡",
    other: "Hmm, I'm a simple helper and I'm not sure about that one 🙇 You can read the " + L('#faq', 'FAQ') + ", or ask Marichan directly via " + L('#contact', 'Contact') + " — or ask in your " + L('#book', 'trial lesson') + "!"
  };

  if (ES) A = {
    hi: "¡Hola! Soy <b>Mochizou-san (餅蔵さん)</b> 🍡, el pequeño ayudante de Marichan. ¿Qué te gustaría saber?",
    price: "💴 <b>Clase de prueba: 30 min · USD 15</b> (solo la primera vez).<br>Conversación personalizada: USD 40 (30 min), 55 (60 min), 62 (90 min). También hay clases en grupo y Omotenashi — mira " + L('#lessons', 'la tabla de precios') + ".",
    trial: "🌱 La <b>clase de prueba</b> son 30 minutos de conversación relajada por <b>USD 15</b>. Marichan ve tu nivel y tus metas, corrige tus errores y toma notas para ti.<br>👉 " + L('#book', 'Elegir un horario'),
    book: "📅 Cómo reservar:<br>1. Elige un horario en " + L('#open-times', 'Horarios disponibles') + " (hora de Japón).<br>2. Resérvalo en la página de reservas.<br>3. Paga con <b>PayPal en 24 horas</b>.<br>4. Cuando llegue el pago, recibes el enlace de Zoom ✉️",
    times: "🕒 Todos los horarios están en " + L('#open-times', 'Horarios disponibles') + ". Están en hora de Japón (JST) y, si estás fuera de Japón, también ves tu hora local. Se actualizan varias veces al día.",
    level: "📚 ¡Todos los niveles son bienvenidos! Desde cero hasta avanzado, niños y adultos. Las clases siguen tus intereses: anime, viajes, JLPT, negocios… Prueba las " + L(ES ? 'es/aprende/' : 'learn/', 'lecciones gratis') + ", cada una con su nivel JLPT (N5 = más fácil, N1 = más difícil).",
    free: "🎁 Las lecciones gratis con fotos y tarjetas de frases están aquí: " + L('es/aprende/', 'Lecciones gratis en español') + ". Hay nuevas cada semana, y puedes filtrar por nivel.",
    after: "📝 Después de cada clase recibes <b>tu propio quiz de repaso y tarea</b>, hechos con lo que practicaste, para repasar a tu ritmo.",
    cancel: "🔁 Cambiar la fecha es gratis <b>hasta 24 horas</b> antes de la clase.<br>💸 Si cancelas hasta 24 horas antes, Marichan te devuelve el pago de PayPal <b>menos la comisión de PayPal</b>.<br>⏰ Con menos de 24 horas: no hay cambios ni reembolsos (¿emergencia? escríbele).",
    teacher: "🌸 Marichan (Marina) es profesora de japonés certificada en Miyazaki, Japón. Fue azafata internacional, estudió Ciencias Lingüísticas, habla japonés, inglés y español, y ha dado más de 3.900 clases a estudiantes de más de 20 países. " + L('#about', 'Más sobre ella'),
    group: "👨‍👩‍👧 Hay clases en grupo para 2–6 personas (familia, amigos, parejas) de todos los niveles. Mira " + L('#lessons', 'Clases') + ".",
    kids: "🧒 ¡Los niños son bienvenidos! Las clases son divertidas y se adaptan a su nivel. Solo se graba con permiso de los padres.",
    record: "🔒 Las clases solo se graban con tu permiso (y con permiso de los padres si eres menor de 18). Mira la " + L('privacy.html', 'Política de privacidad') + " (en inglés).",
    lang: "🗣️ Marichan enseña en japonés y puede ayudarte en español sencillo (nivel intermedio) o en inglés — lo que te ayude más.",
    pay: "💳 El pago es con <b>PayPal</b> (también puedes usar tarjeta a través de PayPal) dentro de las 24 horas después de reservar.",
    zoom: "💻 Las clases son en línea por <b>Zoom</b>. Recibes el enlace por correo cuando se confirma tu pago.",
    thanks: "¡De nada! がんばってね 💪🍡",
    other: "Mmm, soy un ayudante sencillo y no estoy seguro de eso 🙇 Puedes leer las " + L('#faq', 'preguntas frecuentes') + " o escribir a Marichan en " + L('#contact', 'Contacto') + ", ¡o preguntarle en tu " + L('#book', 'clase de prueba') + "!"
  };
  var K = [
    ['thanks', /thank|gracias|ありがと/i],
    ['trial', /trial|first (lesson|class)|prueba|体験/i],
    ['price', /price|cost|how much|fee|usd|\$|precio|cu[aá]nto|料金|値段|いくら/i],
    ['cancel', /cancel|reschedul|change.*(time|date)|cambiar|キャンセル|変更/i],
    ['pay', /pay|paypal|card|credit|pago|支払/i],
    ['zoom', /zoom|online|link|video|en l[ií]nea|enlace/i],
    ['times', /time|when|schedule|available|open|slot|horario|hora|時間|空き/i],
    ['book', /book|reserv|sign up|start|join|empezar|予約/i],
    ['free', /free|article|blog|gratis|lecci[oó]n|無料|記事/i],
    ['kids', /kid|child|son|daughter|niñ|hij|子ども|子供/i],
    ['group', /group|family|friends|couple|grupo|familia|グループ/i],
    ['level', /level|beginner|advanced|jlpt|n[1-5]\b|nivel|principiante|レベル|初心者/i],
    ['after', /quiz|homework|review|tarea|repaso|宿題|復習/i],
    ['record', /record|privacy|grab|privacidad|録画/i],
    ['lang', /english|spanish|español|ingl[eé]s|英語|スペイン/i],
    ['teacher', /teacher|marina|marichan|who|experience|profesora|qui[eé]n|experiencia|先生/i],
    ['hi', /^(hi|hello|hey|hola|こんにちは|やあ)\b/i]
  ];
  var CHIPS = ES ? [['💴 Precio', 'price'], ['🌱 Clase de prueba', 'trial'], ['📅 Cómo reservar', 'book'], ['🕒 Horarios', 'times'],
    ['📚 Niveles', 'level'], ['🎁 Lecciones gratis', 'free'], ['🔁 Cancelar', 'cancel'], ['🌸 Sobre Marichan', 'teacher']] : [['💴 Price', 'price'], ['🌱 Trial lesson', 'trial'], ['📅 How to book', 'book'], ['🕒 Open times', 'times'],
    ['📚 Levels', 'level'], ['🎁 Free lessons', 'free'], ['🔁 Cancel', 'cancel'], ['🌸 About Marichan', 'teacher']];

  var css = '#mk-btn{position:fixed;right:18px;bottom:18px;z-index:50;width:68px;height:68px;border-radius:50%;border:3px solid #fff;background:#fdeef2;box-shadow:0 6px 20px rgba(0,0,0,.18);cursor:pointer;padding:0;overflow:hidden;transition:transform .2s}' +
    '#mk-btn:hover{transform:scale(1.06)}#mk-btn img{width:100%;height:100%;display:block}' +
    '#mk-tease{position:fixed;right:96px;bottom:34px;z-index:50;background:#fff;color:#3b2a30;border-radius:16px 16px 4px 16px;padding:10px 14px;font-size:.9rem;box-shadow:0 6px 20px rgba(0,0,0,.12);cursor:pointer;max-width:220px}' +
    '#mk-box{position:fixed;right:18px;bottom:96px;z-index:51;width:min(360px,calc(100vw - 24px));height:min(520px,calc(100vh - 130px));background:#fffafb;border-radius:20px;box-shadow:0 12px 40px rgba(0,0,0,.22);display:flex;flex-direction:column;overflow:hidden;font-size:.92rem}' +
    '#mk-box[hidden],#mk-tease[hidden]{display:none}' +
    '#mk-head{display:flex;align-items:center;gap:10px;padding:10px 12px;background:#c9566f;color:#fff}#mk-head img{width:40px;height:40px;border-radius:50%;background:#fff}' +
    '#mk-head b{display:block}#mk-head small{opacity:.85}#mk-x{margin-left:auto;background:none;border:0;color:#fff;font-size:1.4rem;cursor:pointer}' +
    '#mk-log{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px}' +
    '.mk-m{max-width:85%;padding:9px 12px;border-radius:14px;line-height:1.5}.mk-b{background:#fff;border:1px solid #f3d6de;align-self:flex-start;border-bottom-left-radius:4px}' +
    '.mk-u{background:#c9566f;color:#fff;align-self:flex-end;border-bottom-right-radius:4px}.mk-b a{color:#c9566f;font-weight:700}' +
    '#mk-chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 12px 8px}#mk-chips button{font:inherit;font-size:.8rem;border:1px solid #e8879c;background:#fff;color:#c9566f;border-radius:999px;padding:5px 10px;cursor:pointer}' +
    '#mk-f{display:flex;gap:6px;padding:8px 10px;border-top:1px solid #f3d6de;background:#fff}#mk-f input{flex:1;font:inherit;border:1px solid #f3d6de;border-radius:999px;padding:8px 12px;min-width:0}' +
    '#mk-f button{font:inherit;border:0;background:#c9566f;color:#fff;border-radius:999px;padding:0 14px;cursor:pointer}' +
    '@media(max-width:700px){#mk-chips{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}#mk-chips button{flex:none}}' +
    '#mk-note{font-size:.7rem;color:#7a6870;text-align:center;padding:0 10px 6px;background:#fff}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var av = base + 'mochi.svg';
  var T = ES ? ['¡Hola! ¿Preguntas sobre las clases? Te ayudo 🍡', 'Abrir chat de ayuda con Mochizou-san', 'Chat de ayuda', 'Ayudante de Marichan', 'Cerrar', 'Pregúntame algo…', 'Enviar', 'Bot sencillo · nada de lo que escribes se guarda ni se envía']
    : ['Hi! Questions about lessons? I can help 🍡', 'Open help chat with Mochizou-san', 'Help chat', "Marichan's helper", 'Close', 'Ask me something…', 'Send', 'Simple helper bot · nothing you type is saved or sent'];
  var wrap = document.createElement('div');
  wrap.innerHTML =
    '<div id="mk-tease" hidden>' + T[0] + '</div>' +
    '<button id="mk-btn" type="button" aria-label="' + T[1] + '"><img src="' + av + '" alt=""></button>' +
    '<div id="mk-box" role="dialog" aria-label="' + T[2] + '" hidden>' +
    '<div id="mk-head"><img src="' + av + '" alt=""><div><b>Mochizou-san 餅蔵さん</b><small>' + T[3] + '</small></div><button id="mk-x" type="button" aria-label="' + T[4] + '">×</button></div>' +
    '<div id="mk-log" aria-live="polite"></div><div id="mk-chips"></div>' +
    '<form id="mk-f"><input id="mk-in" placeholder="' + T[5] + '" autocomplete="off" maxlength="200"><button type="submit">' + T[6] + '</button></form>' +
    '<div id="mk-note">' + T[7] + '</div></div>';
  document.body.appendChild(wrap);

  var $ = function (id) { return document.getElementById(id); };
  var log = $('mk-log');
  function say(html, who) {
    var d = document.createElement('div'); d.className = 'mk-m ' + (who === 'u' ? 'mk-u' : 'mk-b');
    if (who === 'u') d.textContent = html; else d.innerHTML = html;
    log.appendChild(d); log.scrollTop = log.scrollHeight;
  }
  function answer(key) { setTimeout(function () { say(A[key] || A.other); }, 350); }
  function match(t) { for (var i = 0; i < K.length; i++) if (K[i][1].test(t)) return K[i][0]; return 'other'; }
  CHIPS.forEach(function (c) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = c[0];
    b.onclick = function () { say(c[0], 'u'); answer(c[1]); }; $('mk-chips').appendChild(b);
  });
  var started = false;
  function open() {
    $('mk-box').hidden = false; $('mk-tease').hidden = true;
    try { sessionStorage.setItem('mk-seen', '1'); } catch (e) {}
    if (!started) { started = true; say(A.hi); }
    if (window.innerWidth > 700) $('mk-in').focus();
  }
  $('mk-btn').onclick = function () { $('mk-box').hidden ? open() : ($('mk-box').hidden = true); };
  $('mk-tease').onclick = open;
  $('mk-x').onclick = function () { $('mk-box').hidden = true; };
  $('mk-f').onsubmit = function (e) {
    e.preventDefault(); var t = $('mk-in').value.trim(); if (!t) return;
    say(t, 'u'); $('mk-in').value = ''; answer(match(t));
  };
  // a's links inside the chat close it on the same page so the visitor sees the section
  log.addEventListener('click', function (e) { if (e.target.tagName === 'A' && e.target.getAttribute('href').indexOf('#') >= 0 && window.innerWidth < 700) $('mk-box').hidden = true; });
  var seen = false; try { seen = sessionStorage.getItem('mk-seen'); } catch (e) {}
  if (!seen) setTimeout(function () { if ($('mk-box').hidden) $('mk-tease').hidden = false; }, 7000);
})();
