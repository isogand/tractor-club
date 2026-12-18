/* Tractor FC service worker: shows push messages and opens the right page when one is tapped.
   It deliberately caches nothing, so the site always shows fresh content. */

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: event.data ? event.data.text() : "" };
  }
  if (!data.title) return;
  const base = self.registration.scope; // ends with "/", includes the base path when the site lives in a sub-path
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body || "",
      icon: base + "icons/icon-192.png",
      badge: base + "icons/badge-96.png",
      tag: data.tag || undefined,
      data: { url: data.url || base },
      dir: "auto",
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL((event.notification.data && event.notification.data.url) || self.registration.scope, self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      for (const w of windows) {
        if ("focus" in w) {
          w.navigate(target).catch(() => {});
          return w.focus();
        }
      }
      return self.clients.openWindow(target);
    }),
  );
});
