// 🔔 Marichan app notifications (phone / computer). Shows each push as a notification; a tap opens the app.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function (e) {
  var j = {}; try { j = e.data ? e.data.json() : {}; } catch (x) { j = { data: { body: e.data && e.data.text() } }; }
  var d = j.data || j.notification || j;
  e.waitUntil(self.registration.showNotification(d.title || 'Marichan', {
    body: d.body || '', icon: d.icon || '/icons/student-192.png', badge: '/icons/student-192.png',
    tag: d.tag || undefined, renotify: !!d.tag, data: { url: d.url || '/my/' }
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = new URL((e.notification.data && e.notification.data.url) || '/my/', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if (list[i].url.split('#')[0] === url.split('#')[0] && 'focus' in list[i]) return list[i].focus(); }
    return self.clients.openWindow(url);
  }));
});
