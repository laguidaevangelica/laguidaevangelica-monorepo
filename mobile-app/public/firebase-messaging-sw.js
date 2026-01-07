// Firebase Cloud Messaging Service Worker
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js')

// Configurazione Firebase
// NOTA: Sostituisci questi valori con la tua configurazione Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDmg8-MSiLXjqMzc_l1CMXzuxVEsKiXiAU",
  authDomain: "la-guida-evangelica-40271.firebaseapp.com",
  databaseURL: "https://la-guida-evangelica-40271-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "la-guida-evangelica-40271",
  storageBucket: "la-guida-evangelica-40271.firebasestorage.app",
  messagingSenderId: "593986215945",
  appId: "1:593986215945:web:0823ca4dba948604a158d8",
  measurementId: "G-K2J8R3QV9B"
};

// Inizializza Firebase
firebase.initializeApp(firebaseConfig)

// Recupera l'istanza di messaging
const messaging = firebase.messaging()

// Gestione notifiche in background
messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload)

  const notificationTitle = payload.notification?.title || 'La Guida Evangelica'
  const notificationOptions = {
    body: payload.notification?.body || '',
    icon: '/icon-192x192.png',
    badge: '/icon-72x72.png',
    tag: payload.data?.tag || 'default',
    data: payload.data,
    requireInteraction: false,
    vibrate: [200, 100, 200]
  }

  // Aggiungi immagine se presente
  if (payload.notification?.image) {
    notificationOptions.image = payload.notification.image
  }

  return self.registration.showNotification(notificationTitle, notificationOptions)
})

// Gestione click sulla notifica
self.addEventListener('notificationclick', (event) => {
  console.log('[firebase-messaging-sw.js] Notification click received.', event)

  event.notification.close()

  // Determina l'URL da aprire
  let urlToOpen = '/'

  if (event.notification.data?.link_url) {
    urlToOpen = event.notification.data.link_url
  } else if (event.notification.data?.url) {
    urlToOpen = event.notification.data.url
  }

  // Apri o focalizza la finestra dell'app
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Cerca una finestra già aperta
      for (const client of clientList) {
        if (client.url === urlToOpen && 'focus' in client) {
          return client.focus()
        }
      }

      // Se non c'è una finestra aperta, aprila
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen)
      }
    })
  )
})
