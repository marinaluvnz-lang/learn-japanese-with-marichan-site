// 🌐 Student app language: English / Español (each student chooses; saved on the device and in their own student record).
// The page is written in English; in Spanish mode every UI text is swapped as it appears on screen.
// Messages people wrote (chat, "About me", homework) are never changed.
(function () {
  var KEY = 'mjLang';
  var saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
  var guess = /\/es\//.test(document.referrer || '') || /^es\b/i.test(navigator.language || '') ? 'es' : 'en';
  var L = saved === 'es' || saved === 'en' ? saved : guess;
  window.MJL = L;
  window.MJLang = {
    get: function () { return L; },
    set: function (v) { // from the language switch: remember it, save it to the student's record, reload
      try { localStorage.setItem(KEY, v); } catch (e) {}
      var done = function () { location.reload(); };
      var p = window.MJLangSave ? window.MJLangSave(v) : null;
      if (p && p.then) p.then(done, done); else done();
    },
    fromAccount: function (v) { // the student's saved choice follows them to a new phone
      if ((v === 'es' || v === 'en') && v !== L && !saved) { try { localStorage.setItem(KEY, v); } catch (e) {} location.reload(); }
    }
  };
  if (L !== 'es') return;
  document.documentElement.lang = 'es';

  // dates: "Fri, Dec 18" → "vie, 18 dic"
  ['toLocaleString', 'toLocaleDateString', 'toLocaleTimeString'].forEach(function (f) {
    var o = Date.prototype[f];
    Date.prototype[f] = function (loc, opt) { if (loc == null || /^en/.test(String(loc)) || (Array.isArray(loc) && !loc.length)) loc = 'es-ES'; return o.call(this, loc, opt); };
  });

  var D = {
    // header / login
    'Loading… 🌸': 'Cargando… 🌸', 'Log out': 'Cerrar sesión', 'Edit my picture': 'Cambiar mi foto', 'Make or change my password': 'Crear o cambiar mi contraseña',
    '🌸 Learn Japanese with': '🌸 Aprende japonés con',
    'Your own page for lessons, quizzes and homework.': 'Tu propia página para clases, quizzes y tareas.',
    'For students who booked directly with Marichan.': 'Para estudiantes que reservaron directamente con Marichan.',
    'Your email': 'Tu correo', 'Password': 'Contraseña', 'Log in': 'Entrar', 'First time? Create my account ✨': '¿Primera vez? Crear mi cuenta ✨',
    'Use the': 'Usa el', 'same email you booked with': 'mismo correo con el que reservaste', 'Forgot password?': '¿Olvidaste tu contraseña?',
    'or': 'o', 'Continue with Google': 'Continuar con Google',
    "Students under 18: please log in with a parent's email.": 'Menores de 18: entra con el correo de tu madre o padre.',
    'We never see your password.': 'Nunca vemos tu contraseña.',
    '📩 Check your email': '📩 Revisa tu correo', 'We sent a link to': 'Enviamos un enlace a',
    'Press the link in the email, then come back and press the button below.': 'Pulsa el enlace del correo, vuelve aquí y pulsa el botón de abajo.',
    "Can't find it? Look in your": '¿No lo encuentras? Mira en tu carpeta de', 'spam folder': 'spam',
    'I pressed the link ✅': 'Ya pulsé el enlace ✅', 'Send the email again': 'Enviar el correo otra vez', 'Use a different email': 'Usar otro correo',
    '🔒 Make a password': '🔒 Crea una contraseña',
    'Next time you can log in with your email and this password — no email link needed.': 'La próxima vez podrás entrar con tu correo y esta contraseña, sin enlace por correo.',
    'New password (6+ characters)': 'Nueva contraseña (6+ caracteres)', 'Save password': 'Guardar contraseña', 'Cancel': 'Cancelar',
    'Your page is not ready yet 🌱': 'Tu página todavía no está lista 🌱', 'You are logged in as': 'Has entrado como',
    'This page is for students who booked lessons directly on this website. Your page opens automatically about 1–2 minutes after you book — if you just booked, please wait a moment and reload this page. Used a different email to book? Log out and log in with that one.':
      'Esta página es para estudiantes que reservaron clases directamente en esta web. Tu página se abre sola 1–2 minutos después de reservar: si acabas de reservar, espera un momento y recarga. ¿Reservaste con otro correo? Cierra sesión y entra con ese.',
    'Back to the website': 'Volver a la web',
    'Please type your email first.': 'Primero escribe tu correo.',
    'Please choose a password (6 or more characters) in the Password box, then press this button again.': 'Elige una contraseña (6 o más caracteres) en la casilla Contraseña y vuelve a pulsar este botón.',
    'You already have an account with this email 🙂 Press "Log in". Forgot your password? Press "Forgot password?".': 'Ya tienes una cuenta con este correo 🙂 Pulsa "Entrar". ¿Olvidaste la contraseña? Pulsa "¿Olvidaste tu contraseña?".',
    'Please use 6 or more characters.': 'Usa 6 o más caracteres.',
    'Check your email ✉️ We sent a link to make a new password (look in spam too).': 'Revisa tu correo ✉️ Te enviamos un enlace para crear una nueva contraseña (mira también en spam).',
    'Please type your password. First time? Type a new one and press "Create my account".': 'Escribe tu contraseña. ¿Primera vez? Escribe una nueva y pulsa "Crear mi cuenta".',
    'Email or password is not right. First time? Press "Create my account". Forgot it? Press "Forgot password?".': 'El correo o la contraseña no son correctos. ¿Primera vez? Pulsa "Crear mi cuenta". ¿La olvidaste? Pulsa "¿Olvidaste tu contraseña?".',
    'Not confirmed yet. Please press the link in the email first.': 'Todavía no está confirmado. Primero pulsa el enlace del correo.',
    'Sent again ✉️': 'Enviado otra vez ✉️', 'Saved ✅': 'Guardado ✅',
    'Almost done! Type your email and press "Log in" to finish. ✨': '¡Casi listo! Escribe tu correo y pulsa "Entrar" para terminar. ✨',
    'This email does not match the link. Please type the email you booked with.': 'Este correo no coincide con el enlace. Escribe el correo con el que reservaste.',
    'Google login did not work.': 'No funcionó el inicio con Google.',
    // tabs / menu
    '🏠 Home': '🏠 Inicio', '📚 My lessons': '📚 Mis clases', '🎬 My videos': '🎬 Mis videos', '🃏 Word cards': '🃏 Tarjetas', '🏅 Progress': '🏅 Progreso',
    '💬 Messages': '💬 Mensajes', '✍️ Review': '✍️ Reseña', '👤 Me': '👤 Yo', 'NEW': 'NUEVO',
    'Home': 'Inicio', 'Lessons': 'Clases', 'Messages': 'Mensajes', 'Me': 'Yo',
    'My teacher (Marichan)': 'Mi profesora (Marichan)', 'Edit my profile': 'Editar mi perfil', 'My videos': 'Mis videos', 'Word cards': 'Tarjetas',
    'Progress': 'Progreso', 'Write a review': 'Escribir una reseña', 'Website': 'Sitio web', 'Language': 'Idioma',
    // home
    '📒 My lesson notes': '📒 Mis apuntes de clase', 'Everything we covered, organised by date.': 'Todo lo que vimos, ordenado por fecha.',
    'Open my Google Doc ↗': 'Abrir mi Google Doc ↗',
    '💬 Messages with Marichan': '💬 Mensajes con Marichan',
    'Ask anything about your lessons, homework or Japanese — Marichan usually replies within a day.': 'Pregunta lo que quieras sobre tus clases, tareas o el japonés: Marichan suele responder en un día.',
    'Ask anything about your lessons, homework or Japanese 🌸 Marichan usually replies within a day.': 'Pregunta lo que quieras sobre tus clases, tareas o el japonés 🌸 Marichan suele responder en un día.',
    'Open messages': 'Abrir mensajes', 'Read & reply': 'Leer y responder', 'Say hi 👋': 'Saluda 👋', '💌 New message from Marichan!': '💌 ¡Nuevo mensaje de Marichan!',
    '🙋 About me': '🙋 Sobre mí', '✏️ Edit my profile': '✏️ Editar mi perfil',
    'My Japanese so far': 'Mi japonés hasta ahora', 'lessons': 'clases', 'words learned': 'palabras aprendidas', 'weeks in a row 🔥': 'semanas seguidas 🔥',
    'Join Hokage Path — our community': 'Únete a Hokage Path, nuestra comunidad',
    'The Oneness Discord: weekly quizzes, Anime & Discussion Night and friends from around the world.': 'El Discord de Oneness: quizzes semanales, Noche de Anime y Debate y amigos de todo el mundo.',
    'Join Hokage Path': 'Unirme a Hokage Path',
    '📅 Next lesson': '📅 Próxima clase', '📅 Next lesson · in': '📅 Próxima clase · en', 'No lesson booked yet': 'Todavía no hay clases reservadas', 'Book a lesson': 'Reservar una clase',
    'Join on Zoom': 'Entrar en Zoom', 'Add to my calendar': 'Añadir a mi calendario',
    '✅ Paid — your Zoom link will appear here.': '✅ Pagado: tu enlace de Zoom aparecerá aquí.',
    'Not paid yet': 'Sin pagar', '— your Zoom link appears after payment.': '— tu enlace de Zoom aparece después del pago.',
    'The payment button will appear here soon.': 'El botón de pago aparecerá aquí pronto.',
    '📝 Homework': '📝 Tarea', 'No homework right now 🎉': 'No hay tarea ahora 🎉', 'not done yet': 'sin hacer', 'Open homework': 'Abrir tarea',
    'homework done ✓': 'tarea hecha ✓', 'homework to do': 'tarea pendiente', 'done ✓': 'hecho ✓',
    // lessons
    'Coming up': 'Próximas', 'Past lessons': 'Clases pasadas', 'Coming after your first lesson.': 'Aparecerá después de tu primera clase.',
    'Your lessons will appear here.': 'Tus clases aparecerán aquí.', 'No upcoming lessons.': 'No hay próximas clases.', 'Book one': 'Reservar una',
    "Need to change or cancel? It's free up to 24 hours before the lesson — just press the button 🙂 If you already paid, a cancelled lesson is refunded to your PayPal (minus PayPal's processing fee).":
      '¿Necesitas cambiar o cancelar? Es gratis hasta 24 horas antes de la clase: solo pulsa el botón 🙂 Si ya pagaste, la clase cancelada se reembolsa a tu PayPal (menos la comisión de PayPal).',
    '🔄 Change time': '🔄 Cambiar hora', '✖ Cancel': '✖ Cancelar', 'paid ✓': 'pagado ✓', 'not paid yet': 'sin pagar',
    'cancel requested ⏳': 'cancelación pedida ⏳', 'change requested ⏳': 'cambio pedido ⏳', '💸 Refunded': '💸 Reembolsado',
    '🎬 Video': '🎬 Video', '🎮 Quiz': '🎮 Quiz', '📒 Notes': '📒 Apuntes', 'Watch again ▶': 'Ver otra vez ▶',
    'Cancel this lesson?': '¿Cancelar esta clase?', 'Change the time': 'Cambiar la hora', 'Times that work for you (': 'Horarios que te vienen bien (',
    'your time': 'tu hora', ') — up to 3:': '), hasta 3:', 'Message to Marichan (optional):': 'Mensaje para Marichan (opcional):',
    '🤝 Your lessons (friend price)': '🤝 Tus clases (precio de amigo)', 'Book': 'Reservar',
    'Choose a lesson and send the times that work for you. Marichan confirms it, then you pay with PayPal on this page.': 'Elige una clase y envía los horarios que te vienen bien. Marichan la confirma y luego pagas con PayPal en esta página.',
    '☕ Casual free conversation': '☕ Conversación libre', '📝 Personalized Lesson (with prep)': '📝 Clase personalizada (con preparación)',
    'Casual free conversation': 'Conversación libre', 'Personalized Lesson (with prep)': 'Clase personalizada (con preparación)',
    "Loading Marichan's open times…": 'Cargando los horarios libres de Marichan…', "🗓️ Marichan's open times": '🗓️ Horarios libres de Marichan',
    '(your time) — tap to choose:': '(tu hora) — toca para elegir:', 'Your choices:': 'Tu elección:',
    'No open times showing right now — please write the times that work for you, or send Marichan a message 🙂': 'Ahora no se ven horarios libres. Escribe los horarios que te vienen bien o envía un mensaje a Marichan 🙂',
    'Up to 3 times 🙂 Tap a chosen time again to remove it.': 'Hasta 3 horarios 🙂 Toca otra vez un horario elegido para quitarlo.',
    '📨 Sent! Marichan will confirm soon.': '📨 ¡Enviado! Marichan lo confirmará pronto.',
    'Close': 'Cerrar', 'Send': 'Enviar', 'Send request': 'Enviar petición', 'Yes, cancel': 'Sí, cancelar',
    'Please choose at least one time 🙂': 'Elige al menos un horario 🙂', 'Marichan will read it soon.': 'Marichan lo leerá pronto.', 'Thank you! 💗': '¡Gracias! 💗',
    'This lesson is not paid yet, so there is nothing to refund.': 'Esta clase todavía no está pagada, así que no hay nada que reembolsar.',
    "💸 You paid for this lesson, so it will be refunded to your PayPal after Marichan confirms (minus PayPal's processing fee).": '💸 Pagaste esta clase, así que se reembolsará a tu PayPal cuando Marichan lo confirme (menos la comisión de PayPal).',
    'This lesson starts in less than 24 hours, so a free change is not possible. Emergency?': 'Esta clase empieza en menos de 24 horas, así que no se puede cambiar gratis. ¿Una emergencia?',
    'Message Marichan': 'Escribe a Marichan',
    // videos / cards / progress
    "Watch your lessons again 🎬 These videos are only for you — please don't share the links.": 'Vuelve a ver tus clases 🎬 Estos videos son solo para ti: no compartas los enlaces.',
    'Your lesson videos will appear here after your lessons (only if you agreed to recording).': 'Los videos de tus clases aparecerán aquí después de las clases (solo si aceptaste la grabación).',
    'Words from your own quizzes. Tap the card to see the meaning.': 'Palabras de tus propios quizzes. Toca la tarjeta para ver el significado.',
    'tap to see the meaning': 'toca para ver el significado', '😅 Again': '😅 Otra vez', '😊 I knew it!': '😊 ¡Me la sabía!',
    'Your words will appear after your first quiz 🌱': 'Tus palabras aparecerán después de tu primer quiz 🌱',
    'Words learned per month': 'Palabras aprendidas por mes', 'Your chart starts after your first quiz.': 'Tu gráfico empieza después de tu primer quiz.',
    'First lesson': 'Primera clase', '10 lessons': '10 clases', '25 lessons': '25 clases', '300 words': '300 palabras', '4 weeks in a row': '4 semanas seguidas',
    '10 homeworks done': '10 tareas hechas', 'Perfect quiz': 'Quiz perfecto', 'N5 ready': 'Listo para N5',
    // review
    'How are your lessons with Marichan?': '¿Qué tal tus clases con Marichan?', 'Write a few words about your lessons…': 'Escribe unas palabras sobre tus clases…',
    'Marichan may show my review on her website (first name only)': 'Marichan puede mostrar mi reseña en su web (solo mi nombre)',
    'If you enjoyed it, a short review would make Marichan very happy 💗 It only takes a minute.': 'Si te gustó, una reseña corta haría muy feliz a Marichan 💗 Solo toma un minuto.',
    'Later': 'Más tarde',
    'Send review': 'Enviar reseña', 'Reviews appear on the website only after Marichan checks them.': 'Las reseñas aparecen en la web solo después de que Marichan las revise.',
    'Please write a few words first 🙂': 'Primero escribe unas palabras 🙂',
    // picture
    'My picture': 'Mi foto', 'Choose one:': 'Elige una:', 'or use a photo (only you and Marichan can see it):': 'o usa una foto (solo tú y Marichan pueden verla):',
    '📷 Choose a photo': '📷 Elegir una foto', 'Save': 'Guardar', 'This file is not a picture.': 'Este archivo no es una imagen.',
    // chat
    'Message': 'Mensaje', 'Photo': 'Foto', 'Stickers': 'Stickers', 'React': 'Reaccionar', 'Back': 'Volver', 'Profile': 'Perfil',
    'No messages yet. Say hi to Marichan! 👋': 'Todavía no hay mensajes. ¡Saluda a Marichan! 👋', 'Could not send. Please try again.': 'No se pudo enviar. Inténtalo otra vez.',
    'Could not load messages': 'No se pudieron cargar los mensajes', '🔍 Checking your photo…': '🔍 Revisando tu foto…', '🚫 This photo cannot be sent.': '🚫 Esta foto no se puede enviar.',
    'This photo is too big.': 'Esta foto es demasiado grande.', 'Could not read this photo.': 'No se pudo leer esta foto.',
    '📷 Photos are not turned on yet. Ask Marichan if you want to send photos!': '📷 Las fotos todavía no están activadas. ¡Pídeselo a Marichan si quieres enviar fotos!',
    '🎬 For videos, paste a YouTube or Google Drive link.': '🎬 Para videos, pega un enlace de YouTube o Google Drive.',
    'Today': 'Hoy', 'Yesterday': 'Ayer',
    // payments
    'Payment received — thank you!': 'Pago recibido. ¡Gracias!', 'Your Zoom button is ready on your lesson.': 'Tu botón de Zoom ya está en tu clase.',
    '💗 Thank you! Confirming your payment…': '💗 ¡Gracias! Confirmando tu pago…', '(usually a few seconds)': '(normalmente unos segundos)',
    // profile
    '🙋 My profile': '🙋 Mi perfil', 'Only you and Marichan can see this.': 'Solo tú y Marichan pueden verlo.', 'About me': 'Sobre mí',
    '— write anything you like!': '— ¡escribe lo que quieras!', "Hi! I'm … I live in … I started learning Japanese because …": '¡Hola! Soy … Vivo en … Empecé a aprender japonés porque …',
    "Country I'm from": 'Mi país', 'Choose your country…': 'Elige tu país…', 'City (optional)': 'Ciudad (opcional)',
    '🗣️ Languages I speak (and my level)': '🗣️ Idiomas que hablo (y mi nivel)', '🗣️ Languages I speak': '🗣️ Idiomas que hablo',
    'My first language…': 'Mi lengua materna…', 'Choose a language…': 'Elige un idioma…', '+ Add a language': '+ Añadir un idioma', 'Remove': 'Quitar',
    'My hobbies': 'Mis hobbies', 'Favorite foods': 'Comidas favoritas', 'Add your own…': 'Añade el tuyo…', '+ Add': '+ Añadir',
    '🎯 My language goal': '🎯 Mi meta con el idioma', 'My language goal': 'Mi meta con el idioma',
    'e.g. Talk with my friends in Japan, pass JLPT N4, teach English…': 'p. ej. Hablar con mis amigos en Japón, aprobar el JLPT N4, enseñar inglés…',
    '✏️ Other…': '✏️ Otro…', 'Type it here:': 'Escríbelo aquí:', '📍 From:': '📍 De:',
    'Tell Marichan about yourself! Tap “Edit my profile”.': '¡Cuéntale a Marichan sobre ti! Toca “Editar mi perfil”.',
    '📝 My answers from the booking form': '📝 Mis respuestas del formulario de reserva',
    'Beginner (A1)': 'Principiante (A1)', 'Elementary (A2)': 'Elemental (A2)', 'Intermediate (B1)': 'Intermedio (B1)', 'Upper Intermediate (B2)': 'Intermedio alto (B2)',
    'Advanced (C1)': 'Avanzado (C1)', 'Proficient (C2)': 'Dominio (C2)', 'Native': 'Nativo',
    '🎌 Anime': '🎌 Anime', '📚 Manga': '📚 Manga', '🎮 Games': '🎮 Videojuegos', '🎵 Music': '🎵 Música', '🎬 Movies': '🎬 Películas', '✈️ Travel': '✈️ Viajar',
    '🍳 Cooking': '🍳 Cocinar', '📖 Reading': '📖 Leer', '⚽ Sports': '⚽ Deportes', '🎨 Drawing': '🎨 Dibujar', '📷 Photography': '📷 Fotografía', '👗 Fashion': '👗 Moda',
    '💃 Dance': '💃 Bailar', '🥾 Hiking': '🥾 Senderismo', '☕ Cafés': '☕ Cafeterías', '🐾 Pets': '🐾 Mascotas', '💻 Tech': '💻 Tecnología', '🌱 Gardening': '🌱 Jardinería',
    '🍛 Curry rice': '🍛 Arroz con curry', '🍫 Chocolate': '🍫 Chocolate', '🍰 Cake': '🍰 Pastel',
    // teacher page
    'My teacher': 'Mi profesora', 'Watch my introduction': 'Mira mi presentación', 'Professional Japanese teacher': 'Profesora profesional de japonés',
    '🎓 Certified professional Japanese teacher': '🎓 Profesora de japonés certificada', '📚 3,900+ lessons since 2021': '📚 Más de 3.900 clases desde 2021',
    '🌍 Students from 20+ countries': '🌍 Estudiantes de más de 20 países', '✈️ Former international flight attendant': '✈️ Ex azafata internacional',
    '🔤 Degree in Linguistic Science': '🔤 Licenciada en Lingüística', '📍 Based in Miyazaki, Japan': '📍 Vive en Miyazaki, Japón',
    '👩‍🏫 My lessons & teaching style': '👩‍🏫 Mis clases y mi forma de enseñar', '📚 Lessons': '📚 Clases', 'Book ›': 'Reservar ›',
    'Trial lesson': 'Clase de prueba', 'Personalized Japanese Conversation Practice': 'Práctica de conversación personalizada', 'Advanced Output Practice': 'Práctica avanzada de expresión',
    'Group lesson (2–6 people)': 'Clase en grupo (2–6 personas)', 'Omotenashi — hospitality coaching': 'Omotenashi: coaching de hospitalidad',
    'Times are shown in Japan time (JST) when you book.': 'Al reservar, los horarios se muestran en hora de Japón (JST).', 'More about each lesson': 'Más sobre cada clase',
    'Open the video in a new tab ↗': 'Abrir el video en otra pestaña ↗',
    'My Japanese 🌸': 'Mi japonés 🌸', 'Starts in': 'Empieza en', '⏰ Please pay by': '⏰ Paga antes del', '(your time) — after that, the lesson is cancelled automatically.': '(tu hora); si no, la clase se cancela automáticamente.', 'Sorry, the page did not load 🙏': 'Lo sentimos, la página no cargó 🙏', 'Please check your connection and try again.': 'Revisa tu conexión e inténtalo otra vez.', '🔄 Reload': '🔄 Recargar', '🔴 Happening now — join!': '🔴 ¡Ya empezó, entra!', 'Trial': 'Prueba', 'Japan': 'Japón', '© Learn Japanese with Marichan ·': '© Aprende japonés con Marichan ·', 'Privacy': 'Privacidad'
  };
  var LANGS = { English: 'Inglés', Spanish: 'Español', Japanese: 'Japonés', French: 'Francés', German: 'Alemán', Portuguese: 'Portugués', Italian: 'Italiano',
    'Chinese (Mandarin)': 'Chino (mandarín)', Korean: 'Coreano', Russian: 'Ruso', Arabic: 'Árabe', Dutch: 'Neerlandés', Catalan: 'Catalán', Basque: 'Euskera', Galician: 'Gallego',
    'Filipino (Tagalog)': 'Filipino (tagalo)', Hindi: 'Hindi', Indonesian: 'Indonesio', Thai: 'Tailandés', Vietnamese: 'Vietnamita', Turkish: 'Turco', Polish: 'Polaco',
    Swedish: 'Sueco', Norwegian: 'Noruego', Danish: 'Danés', Finnish: 'Finlandés', Greek: 'Griego', Hebrew: 'Hebreo', Ukrainian: 'Ucraniano', Romanian: 'Rumano',
    Quechua: 'Quechua', Cantonese: 'Cantonés', 'Sign Language': 'Lengua de signos' };
  try { // other language names: English name → Spanish name from the browser's own list
    var enN = new Intl.DisplayNames(['en'], { type: 'language' }), esN = new Intl.DisplayNames(['es'], { type: 'language' });
    'af sq am ar hy az eu be bn bs bg my ca ceb zh hr cs da nl en eo et fi fr gl ka de el gu ht ha haw he hi hmn hu is ig id ga it ja jv kn kk km ko ku ky lo la lv lt lb mk mg ms ml mt mi mr mn ne no ps fa pl pt pa qu ro ru sm sr si sk sl so es sw sv tl tg ta te th bo to tr uk ur uz vi cy xh yi yo zu'.split(' ').forEach(function (c) {
      var e = enN.of(c), x = esN.of(c); if (e && x && e !== x && !LANGS[e]) LANGS[e] = x.charAt(0).toUpperCase() + x.slice(1); });
  } catch (e) {}
  LANGS['Persian (Farsi)'] = 'Persa (farsi)'; LANGS['Taiwanese (Hokkien)'] = 'Taiwanés (hokkien)'; LANGS.Kurdish = 'Kurdo'; LANGS.Hmong = 'Hmong';
  Object.keys(LANGS).forEach(function (k) { if (!D[k]) D[k] = LANGS[k]; });
  var KIND = { 'Trial lesson': 'Clase de prueba', 'Personalized Conversation': 'Conversación personalizada', 'Advanced Output Practice': 'Práctica avanzada', 'Group lesson': 'Clase en grupo', 'Omotenashi coaching': 'Coaching Omotenashi', 'Casual free conversation': 'Conversación libre', 'Personalized Lesson (with prep)': 'Clase personalizada (con preparación)', 'Japanese lesson': 'Clase de japonés', 'Personalized': 'Personalizada', 'Trial': 'Prueba' };
  var region = null; try { region = new Intl.DisplayNames(['es'], { type: 'region' }); } catch (e) {}
  var RX = [
    [/^Welcome back, (.+?) 👋$/, '¡Hola de nuevo, $1! 👋'],
    [/^⭐ How was your lesson on (.+)\?$/, '⭐ ¿Qué tal tu clase del $1?'],
    [/^(\d+) stars?$/, '$1 estrellas'], [/^(\d+)% of the way$/, '$1% del camino'],
    [/^(\d+) hours?$/, function (m, n) { return n + (n === '1' ? ' hora' : ' horas'); }], [/^(\d+) days?$/, function (m, n) { return n + (n === '1' ? ' día' : ' días'); }],
    [/^(\d+) minutes?$/, '$1 min'],
    [/^🎯 Goal: (.+)$/, '🎯 Meta: $1'], [/^Lesson (.+)$/, 'Clase $1'], [/^You: /, 'Tú: '],
    [/ JST · your time /, ' JST · tu hora '], [/^Your time: /, 'Tu hora: '], [/ \(your time\)/, ' (tu hora)'],
    [/^💳 Pay with PayPal/, '💳 Pagar con PayPal'],
    [/^(\d+) min · USD (\d+)( 🤝)?$/, '$1 min · USD $2$3'],
    [/^Book: (.+)$/, function (m, k) { return 'Reservar: ' + (D[k] || k); }],
    [/^⏳ Request sent: (.*) — Marichan will confirm soon\.$/, function (m, k) { return '⏳ Petición enviada: ' + (D[k] || k) + ' — Marichan la confirmará pronto.'; }],
    [/^(Trial lesson|Personalized Conversation|Advanced Output Practice|Group lesson|Omotenashi coaching|Casual free conversation|Personalized Lesson \(with prep\)|Japanese lesson) \((\d+) min\)$/, function (m, k, n) { return KIND[k] + ' (' + n + ' min)'; }],
    [/^(Personalized|Trial|Japanese lesson) · (\d+) min$/, function (m, k, n) { return KIND[k] + ' · ' + n + ' min'; }],
    [/^Professional Japanese teacher · /, 'Profesora profesional de japonés · '],
    [/^All levels · /, 'Todos los niveles · '],
    [/^Could not (?:send|save|log in|create the account|send the email)[^(]*\(/, 'No se pudo hacer. ('],
    [/^Please wait a little and try again\. \(/, 'Espera un poco y vuelve a intentarlo. (']
  ];
  var FLAG = /^((?:\uD83C[\uDDE6-\uDDFF]){2}) (.+)$/;
  function tr(t) {
    var s = t.trim(); if (!s || !/[A-Za-z]/.test(s)) return null;
    if (D[s]) return t.replace(s, D[s]);
    var f = s.match(FLAG);
    if (f && region) { var cc = String.fromCharCode(f[1].codePointAt(0) - 127397, f[1].codePointAt(2) - 127397); try { var nm = region.of(cc); if (nm && nm !== cc) return t.replace(s, f[1] + ' ' + nm); } catch (e) {} }
    var out = s, hit = false;
    RX.forEach(function (r) { if (r[0].test(out)) { out = out.replace(r[0], r[1]); hit = true; } });
    if (hit && out !== s) return t.replace(s, out);
    if (s.indexOf(' · ') > 0) { // "Professional Japanese teacher · 🇯🇵 Japan · Japanese, English"
      var parts = s.split(' · '), ch = false;
      parts = parts.map(function (x) { var r = x ? tr(x) : null; if (r != null && r !== x) { ch = true; return r; } return x; });
      if (ch) return t.replace(s, parts.join(' · '));
    }
    // ", Japanese, English" style language lists
    if (/^[A-Za-z ()]+(, [A-Za-z ()]+)+$/.test(s) && s.split(', ').every(function (x) { return LANGS[x]; })) return t.replace(s, s.split(', ').map(function (x) { return LANGS[x]; }).join(', '));
    return null;
  }
  window.MJT = function (s) { var r = tr(String(s)); return r == null ? s : r; };
  // never touch what people wrote: chat messages, "About me", names, homework text
  var SKIP = '.bub > div, .pf-intro, .pf-intake, #mename, #noneemail, #vmail, [data-noi18n], .rpick';
  function walk(root) {
    if (root.nodeType === 3) { fix(root); return; }
    if (root.nodeType !== 1) return;
    if (root.closest && root.closest(SKIP)) return;
    ['placeholder', 'title', 'aria-label'].forEach(function (a) { var v = root.getAttribute && root.getAttribute(a); if (v) { var r = tr(v); if (r != null && r !== v) root.setAttribute(a, r); } });
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      acceptNode: function (n) { return n.nodeType === 1 && n.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } });
    var n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (x) {
      if (x.nodeType === 3) fix(x);
      else ['placeholder', 'title', 'aria-label'].forEach(function (a) { var v = x.getAttribute(a); if (v) { var r = tr(v); if (r != null && r !== v) x.setAttribute(a, r); } });
    });
  }
  function fix(n) { var p = n.parentElement; if (!p || p.closest(SKIP) || p.closest('script,style,textarea')) return; var r = tr(n.nodeValue); if (r != null && r !== n.nodeValue) n.nodeValue = r; }
  var a0 = window.alert, c0 = window.confirm, p0 = window.prompt;
  window.alert = function (m) { return a0.call(window, window.MJT(m)); };
  window.confirm = function (m) { return c0.call(window, window.MJT(m)); };
  window.prompt = function (m, d) { return p0.call(window, window.MJT(m), d); };
  function start() {
    walk(document.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === 'characterData') fix(m.target);
        else if (m.type === 'attributes') walk(m.target);
        else m.addedNodes.forEach(walk);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'title'] });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
