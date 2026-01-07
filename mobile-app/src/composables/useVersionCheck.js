import { ref, onMounted } from 'vue'

/**
 * Composable per il controllo automatico della versione dell'app
 * Confronta la versione locale con quella sul server e notifica se disponibile un aggiornamento
 */
export function useVersionCheck() {
  const currentVersion = ref(__APP_VERSION__ || '1.0.0')
  const serverVersion = ref(null)
  const updateAvailable = ref(false)
  const isChecking = ref(false)
  const checkError = ref(null)
  const versionChangelog = ref(null)

  // Intervallo di controllo (in millisecondi) - default: 5 minuti
  const CHECK_INTERVAL = 5 * 60 * 1000

  /**
   * Confronta due versioni in formato semver (x.y.z)
   * @param {string} v1 - Prima versione
   * @param {string} v2 - Seconda versione
   * @returns {number} - Negativo se v1 < v2, 0 se uguali, positivo se v1 > v2
   */
  function compareVersions(v1, v2) {
    const parts1 = v1.split('.').map(Number)
    const parts2 = v2.split('.').map(Number)

    for (let i = 0; i < 3; i++) {
      const part1 = parts1[i] || 0
      const part2 = parts2[i] || 0

      if (part1 > part2) return 1
      if (part1 < part2) return -1
    }

    return 0
  }

  /**
   * Carica il changelog per una specifica versione
   */
  async function loadVersionChangelog(version) {
    try {
      const response = await fetch('/changelog.json')
      if (!response.ok) {
        throw new Error('Impossibile caricare il changelog')
      }

      const data = await response.json()
      const versionInfo = data.versions.find(v => v.version === version)
      return versionInfo || null
    } catch (error) {
      console.error('Errore nel caricamento del changelog:', error)
      return null
    }
  }

  /**
   * Controlla se è disponibile una nuova versione sul server
   */
  async function checkForUpdate() {
    isChecking.value = true
    checkError.value = null

    try {
      // Aggiungi timestamp per evitare cache del browser
      const timestamp = new Date().getTime()
      const response = await fetch(`/version.json?t=${timestamp}`, {
        cache: 'no-cache',
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      serverVersion.value = data.version

      // Confronta le versioni
      if (compareVersions(serverVersion.value, currentVersion.value) > 0) {
        updateAvailable.value = true
        // Carica il changelog della nuova versione
        versionChangelog.value = await loadVersionChangelog(serverVersion.value)
        return true
      }

      return false
    } catch (error) {
      console.error('Errore nel controllo della versione:', error)
      checkError.value = error.message
      return false
    } finally {
      isChecking.value = false
    }
  }

  /**
   * Forza il reload dell'app per applicare l'aggiornamento
   */
  async function applyUpdate() {
    try {
      // Svuota la cache del service worker e ricarica
      if ('serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations()
        await Promise.all(registrations.map(registration => registration.unregister()))
      }

      // Svuota la cache del browser
      if ('caches' in window) {
        const names = await caches.keys()
        await Promise.all(names.map(name => caches.delete(name)))
      }

      // Ricarica la pagina forzando il download dal server
      window.location.reload(true)
    } catch (error) {
      console.error('Errore durante l\'applicazione dell\'aggiornamento:', error)
      // In caso di errore, prova comunque a ricaricare
      window.location.reload(true)
    }
  }

  /**
   * Avvia il controllo periodico della versione
   */
  function startPeriodicCheck(interval = CHECK_INTERVAL) {
    // Controllo iniziale
    checkForUpdate()

    // Controllo periodico
    return setInterval(() => {
      checkForUpdate()
    }, interval)
  }

  /**
   * Inizializzazione al mount del componente
   */
  onMounted(() => {
    // Controllo immediato all'avvio
    checkForUpdate()

    // Avvia controllo periodico
    const intervalId = startPeriodicCheck()

    // Listener per quando l'app torna visibile (da background a foreground)
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        // L'app è tornata visibile, controlla aggiornamenti
        console.log('App tornata in foreground, controllo versione...')
        checkForUpdate()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)

    // Cleanup all'unmount (viene gestito automaticamente da Vue)
    return () => {
      clearInterval(intervalId)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  })

  return {
    currentVersion,
    serverVersion,
    updateAvailable,
    isChecking,
    checkError,
    versionChangelog,
    checkForUpdate,
    applyUpdate
  }
}
