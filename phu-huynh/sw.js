// Nhận thông báo đẩy cho web phụ huynh
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data.json(); } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.tieu_de || 'English with Mr Thinh', { body: d.noi_dung || 'Có kết quả mới.', icon: '/phu-huynh/app/icon-192.png', badge: '/phu-huynh/app/icon-192.png', lang: 'vi', tag: d.ngay || undefined, data: { ngay: d.ngay || '' } }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (ds) {
    var c = ds.filter(function (x) { return x.url.indexOf('/phu-huynh/') > 0; })[0];
    if (c) { c.postMessage('mo-thong-bao'); return c.focus(); }
    return self.clients.openWindow('/phu-huynh/');
  }));
});
