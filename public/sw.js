const CACHE_NAME = 'bms-shell-v2'
const APP_SHELL = ['/', '/manifest.webmanifest', '/bms-icon.svg', '/bms-logo.jpg']

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)))
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key.startsWith('bms-shell-') && key !== CACHE_NAME).map((key) => caches.delete(key)),
    )),
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then((response) => {
      const copy = response.clone()
      caches.open(CACHE_NAME).then((cache) => cache.put('/', copy))
      return response
    }).catch(() => caches.match('/')))
    return
  }

  event.respondWith(caches.match(request).then((cached) => cached || fetch(request).then((response) => {
    if (response.ok) caches.open(CACHE_NAME).then((cache) => cache.put(request, response.clone()))
    return response
  })))
})

self.addEventListener('push', (event) => {
  let notification = {}
  try {
    notification = event.data?.json() || {}
  } catch {
    notification = { title: 'BMS update', body: event.data?.text() || 'You have a new update.' }
  }
  event.waitUntil(self.registration.showNotification(notification.title || 'BMS update', {
    body: notification.body || 'You have a new update.',
    icon: '/bms-icon.svg',
    badge: '/favicon.svg',
    data: { url: notification.url || '/' },
  }))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const destination = new URL(event.notification.data?.url || '/', self.location.origin).href
  event.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) => {
    const appWindow = windows.find((window) => new URL(window.url).origin === self.location.origin)
    if (appWindow) return appWindow.focus().then(() => appWindow.navigate(destination))
    return clients.openWindow(destination)
  }))
})
