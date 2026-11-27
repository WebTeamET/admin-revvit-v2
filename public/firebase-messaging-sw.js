/* global importScripts, firebase, clients */

importScripts(
  'https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js',
)
importScripts(
  'https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js',
)

// Config is passed by lib/firebase.js in the registration URL, so it follows
// the build's environment (staging / production).
const urlParams = new URLSearchParams(self.location.search)

const firebaseConfig = {
  apiKey: urlParams.get('apiKey'),
  authDomain: urlParams.get('authDomain'),
  projectId: urlParams.get('projectId'),
  storageBucket: urlParams.get('storageBucket'),
  messagingSenderId: urlParams.get('messagingSenderId'),
  appId: urlParams.get('appId'),
  measurementId: urlParams.get('measurementId'),
}

const NOTIFICATION_ICON = `${self.location.origin}/favicon.ico`
const DEFAULT_URL = '/notifications'

// Registered before firebase.messaging() so it runs ahead of the SDK's own
// click listener. Notifications the SDK displays keep their FCM payload under
// data.FCM_MSG; ours keep payload.data directly.
self.addEventListener('notificationclick', function (event) {
  const notificationData = event.notification.data || {}
  const fcmData = notificationData.FCM_MSG?.data || notificationData
  const urlToOpen = new URL(
    fcmData.click_action || DEFAULT_URL,
    self.location.origin,
  ).href

  event.stopImmediatePropagation()
  event.notification.close()

  event.waitUntil(
    clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((windowClients) => {
        // Reuse an open admin tab: focus it and show the target page
        for (const client of windowClients) {
          if (new URL(client.url).origin === self.location.origin) {
            return client
              .focus()
              .then((focused) =>
                focused && 'navigate' in focused
                  ? focused.navigate(urlToOpen)
                  : focused,
              )
          }
        }
        if (clients.openWindow) {
          return clients.openWindow(urlToOpen)
        }
      }),
  )
})

firebase.initializeApp(firebaseConfig)

const messaging = firebase.messaging()

messaging.onBackgroundMessage((payload) => {
  // Messages with a `notification` block are already displayed by the SDK;
  // showing them here too would duplicate the banner. Only data-only
  // messages need to be displayed manually.
  if (payload.notification) return

  const data = payload.data || {}
  if (!data.title && !data.body) return

  self.registration.showNotification(data.title || 'Revvit Admin', {
    body: data.body || '',
    icon: NOTIFICATION_ICON,
    data,
  })
})
