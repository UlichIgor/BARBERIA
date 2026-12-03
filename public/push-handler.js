self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { body: event.data ? event.data.text() : '' };
  }
  const title = payload.title || 'BARBERIA YARO';
  const options = {
    body: payload.body || 'Tienes una actualización sobre tu cita.',
    icon: '/BARBERIA/images/yaro-logo.webp',
    badge: '/BARBERIA/images/yaro-logo.webp',
    tag: payload.tag || 'barberia-update',
    data: { url: payload.url || '/BARBERIA/#/account' },
    renotify: true,
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || '/BARBERIA/#/account', self.location.origin).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) {
      if ('navigate' in client) {
        await client.navigate(target);
        return client.focus();
      }
    }
    return self.clients.openWindow(target);
  })());
});
