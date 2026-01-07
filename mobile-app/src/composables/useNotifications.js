import { ref, onMounted, onUnmounted } from 'vue'
import { getFirebaseMessaging, getToken, onMessage } from '@/lib/firebase'
import { supabase } from '@/lib/supabase'

export function useNotifications() {
  const hasPermission = ref(false)
  const currentToken = ref(null)
  const notificationError = ref(null)
  const latestNotification = ref(null)

  // Chiedi il permesso per le notifiche
  async function requestPermission() {
    try {
      const permission = await Notification.requestPermission()
      hasPermission.value = permission === 'granted'

      if (hasPermission.value) {
        await registerToken()
      } else {
        console.log('Notification permission denied')
        notificationError.value = 'Permesso notifiche negato'
      }

      return hasPermission.value
    } catch (error) {
      console.error('Error requesting notification permission:', error)
      notificationError.value = error.message
      return false
    }
  }

  // Registra il token FCM nel database
  async function registerToken() {
    try {
      const messaging = getFirebaseMessaging()

      // Ottieni il token FCM
      const token = await getToken(messaging, {
        vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY
      })

      if (token) {
        currentToken.value = token
        console.log('FCM Token:', token)

        // Salva il token nel database se l'utente è autenticato
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        console.log('Auth check:', { user: user?.id, authError })

        if (user) {
          console.log('User is authenticated, saving token...')
          await saveFCMToken(user.id, token)
        } else {
          console.warn('User not authenticated, token will not be saved')
          console.warn('Auth error:', authError)
        }
      } else {
        console.log('No registration token available')
        notificationError.value = 'Token non disponibile'
      }
    } catch (error) {
      console.error('Error getting FCM token:', error)
      notificationError.value = error.message
    }
  }

  // Salva il token FCM nel database
  async function saveFCMToken(userId, token) {
    try {
      console.log('Saving FCM token for user:', userId)

      // Ottieni info sul dispositivo
      const deviceInfo = {
        userAgent: navigator.userAgent,
        platform: navigator.platform,
        language: navigator.language,
        screenResolution: `${window.screen.width}x${window.screen.height}`,
        timestamp: new Date().toISOString()
      }

      // Verifica se il token esiste già (usa maybeSingle per evitare errori se non esiste)
      const { data: existingToken, error: selectError } = await supabase
        .from('fcm_tokens')
        .select('id')
        .eq('token', token)
        .maybeSingle()

      if (selectError) {
        console.error('Error checking existing token:', selectError)
        throw selectError
      }

      if (existingToken) {
        console.log('Token already exists, updating...', existingToken.id)
        // Aggiorna il token esistente
        const { error } = await supabase
          .from('fcm_tokens')
          .update({
            user_id: userId,
            device_info: deviceInfo,
            updated_at: new Date().toISOString()
          })
          .eq('id', existingToken.id)

        if (error) {
          console.error('Update error:', error)
          throw error
        }
        console.log('FCM token updated successfully')
      } else {
        console.log('Inserting new token...')
        // Inserisci un nuovo token
        const { error } = await supabase
          .from('fcm_tokens')
          .insert({
            user_id: userId,
            token: token,
            device_info: deviceInfo
          })

        if (error) {
          console.error('Insert error:', error)
          throw error
        }
        console.log('FCM token saved successfully')
      }
    } catch (error) {
      console.error('Error saving FCM token:', error)
      console.error('Error details:', JSON.stringify(error, null, 2))
      throw error
    }
  }

  // Rimuovi il token FCM dal database
  async function removeFCMToken() {
    if (!currentToken.value) return

    try {
      const { error } = await supabase
        .from('fcm_tokens')
        .delete()
        .eq('token', currentToken.value)

      if (error) throw error
      console.log('FCM token removed successfully')
      currentToken.value = null
    } catch (error) {
      console.error('Error removing FCM token:', error)
    }
  }

  // Gestisci messaggi in foreground
  function setupForegroundListener() {
    try {
      const messaging = getFirebaseMessaging()

      const unsubscribe = onMessage(messaging, (payload) => {
        console.log('Message received in foreground:', payload)

        latestNotification.value = {
          title: payload.notification?.title,
          body: payload.notification?.body,
          image: payload.notification?.image,
          data: payload.data,
          timestamp: Date.now()
        }

        // Mostra notifica anche in foreground
        if (Notification.permission === 'granted') {
          new Notification(payload.notification?.title || 'Notifica', {
            body: payload.notification?.body,
            icon: '/icon-192x192.png',
            image: payload.notification?.image,
            data: payload.data,
            tag: payload.data?.tag || 'default'
          })
        }
      })

      return unsubscribe
    } catch (error) {
      console.error('Error setting up foreground listener:', error)
      return () => {}
    }
  }

  // Controlla se le notifiche sono supportate
  function isNotificationSupported() {
    return 'Notification' in window && 'serviceWorker' in navigator
  }

  // Inizializzazione
  let unsubscribe = null

  onMounted(async () => {
    if (!isNotificationSupported()) {
      console.log('Notifications not supported')
      notificationError.value = 'Notifiche non supportate su questo dispositivo'
      return
    }

    // Controlla se il permesso è già stato concesso
    if (Notification.permission === 'granted') {
      hasPermission.value = true
      await registerToken()
      unsubscribe = setupForegroundListener()
    }
  })

  onUnmounted(() => {
    if (unsubscribe) {
      unsubscribe()
    }
  })

  return {
    hasPermission,
    currentToken,
    notificationError,
    latestNotification,
    requestPermission,
    removeFCMToken,
    isNotificationSupported
  }
}
