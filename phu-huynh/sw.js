// Nhận thông báo đẩy cho web phụ huynh
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data.json(); } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.tieu_de || 'English with Mr Thinh', { body: d.noi_dung || 'Thầy Thịnh gửi kết quả mới của con.', icon: '/phu-huynh/app/icon-192.png', badge: '/phu-huynh/app/icon-192.png', lang: 'vi', tag: d.ngay || undefined, data: { mo: /^#\/[\w\/%.-]*$/.test(d.mo || '') ? d.mo : '#/' } }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var mo = (e.notification.data || {}).mo || '#/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (ds) {
    var c = ds.filter(function (x) { return x.url.indexOf('/phu-huynh/') > 0; })[0];
    if (c) { c.postMessage({ mo: mo }); return c.focus(); }
    return self.clients.openWindow('/phu-huynh/' + mo);
  }));
});
