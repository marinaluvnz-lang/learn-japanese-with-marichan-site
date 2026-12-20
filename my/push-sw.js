// 🔔 Marichan app notifications (phone / computer). Shows each push as a notification; a tap opens the app.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
// 🔴 the number on the Home Screen icon: +1 for each notification; the open app sets the real number of unread items
function badgeGet() { return caches.open('mj-badge').then(function (c) { return c.match('/n').then(function (r) { return r ? r.text() : '0'; }); }).then(function (t) { return +t || 0; }).catch(function () { return 0; }); }
function badgeSet(n) {
  var nav = self.navigator;
  var show = nav && nav.setAppBadge ? (n > 0 ? nav.setAppBadge(n) : nav.clearAppBadge()) : Promise.resolve();
  return Promise.all([show.catch(function () {}), badgeStore(n)]);
}
function badgeStore(n) { return caches.open('mj-badge').then(function (c) { return c.put('/n', new Response(String(n))); }).catch(function () {}); }
// the open app shows the number itself; here we only remember it, so the next notification counts on from it
self.addEventListener('message', function (e) { if (e.data && e.data.badge !== undefined) e.waitUntil(badgeStore(+e.data.badge || 0)); });
self.addEventListener('push', function (e) {
  var j = {}; try { j = e.data ? e.data.json() : {}; } catch (x) { j = { data: { body: e.data && e.data.text() } }; }
  var d = j.data || j.notification || j;
  e.waitUntil(badgeGet().then(function (n) { return badgeSet(n + 1); }).then(function () { return self.registration.showNotification(d.title || 'Marichan', {
    body: d.body || '', icon: d.icon || '/icons/student-192.png', badge: '/icons/student-192.png',
    tag: d.tag || undefined, renotify: !!d.tag, data: { url: d.url || '/my/' }
  }); }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = new URL((e.notification.data && e.notification.data.url) || '/my/', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if (list[i].url.split('#')[0] === url.split('#')[0] && 'focus' in list[i]) return list[i].focus(); }
    return self.clients.openWindow(url);
  }));
});
