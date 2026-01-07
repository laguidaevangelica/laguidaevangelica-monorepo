# Changelog

Tutte le modifiche notevoli a questo progetto saranno documentate in questo file.

Il formato è basato su [Keep a Changelog](https://keepachangelog.com/it/1.0.0/),
e questo progetto aderisce al [Semantic Versioning](https://semver.org/lang/it/).

## [1.0.9] - 2025-12-25

### Miglioramenti
- **Pre-popolamento cache geocoding con tutti i 7896 comuni italiani**
- **Zero chiamate API a OpenStreetMap**: tutte le coordinate sono già nel database
- **Ricerca istantanea**: nessun tempo di attesa per geocoding
- **Dati ufficiali ISTAT**: coordinate GPS precise per tutti i comuni
- **Performance**: ricerca per distanza ora <1 secondo in tutti i casi

### Dettagli Tecnici
- Migration `populate_geocoding_cache.sql`: 7896 comuni italiani pre-caricati
- Copertura completa: tutte le 107 province italiane
- Fonte dati: ISTAT (Istituto Nazionale di Statistica)
- File size: ~430 KB
- Formato cache: `city_key` ("Città, SIGLA, Italy"), `latitude`, `longitude`

## [1.0.7] - 2025-12-25

### Miglioramenti
- **Ricerca per distanza drasticamente ottimizzata con sistema di cache persistente**
- **Nuova tabella `geocoding_cache`**: salva permanentemente le coordinate delle città nel database
- **Prima ricerca**: Geocoding delle città + salvataggio in cache
- **Ricerche successive**: Lettura istantanea dalla cache (riduzione 90%+ del tempo di attesa)
- Algoritmo ottimizzato in 4 step:
  1. Estrae città uniche nella regione dal database chiese
  2. Verifica quali città sono già in cache
  3. Geocodifica solo le città mancanti e le salva in cache
  4. Calcola distanze precise per tutte le chiese
- Ridotto tempo di ricerca: da ~20 secondi a ~2-3 secondi (prima ricerca), <1 secondo (ricerche successive)

### Dettagli Tecnici
- Creata tabella `geocoding_cache` con RLS policies
- Implementato `geocodingCache.js` utility per gestione cache persistente
- `batchGeocodeWithCache()`: geocoding in batch con fallback su cache
- `getOrFetchCityCoordinates()`: check cache → fetch API → save cache
- Query ottimizzata: `WHERE città IN (città1, città2, ...)` invece di scansione completa
- Cache si popola automaticamente durante l'uso (nessun pre-popolamento richiesto)

## [1.0.6] - 2025-12-25

### Feature
- Aggiunto slider per selezionare il raggio di ricerca (da 5 a 100 km)
- Implementato calcolo preciso della distanza con formula di Haversine
- Aggiunta visualizzazione della distanza in km per ogni chiesa nei risultati
- Implementato sistema di cache per il geocoding degli indirizzi
- La ricerca per posizione ora filtra accuratamente in base al raggio selezionato

### Miglioramenti
- Ottimizzata la ricerca per posizione con elaborazione a batch per rispettare i limiti delle API
- Risultati ordinati automaticamente per distanza crescente quando si usa la ricerca per posizione

## [1.0.5] - 2025-12-25

### Feature
- Migliorata ricerca per posizione "Vicino" per trovare chiese nella stessa regione/provincia
- Implementato reverse geocoding per identificare automaticamente città, provincia e regione dell'utente
- Aggiunto titolo dinamico "Chiese nelle vicinanze" quando si effettua una ricerca per posizione

### Bugfix
- Risolto problema della ricerca "Vicino" che restituiva sempre gli stessi risultati
- Ora la ricerca per posizione filtra correttamente le chiese in base alla posizione GPS dell'utente

## [1.0.2] - 2025-01-15

### Feature
- Aggiunto sistema di controllo versione automatico
- Implementato dialog di aggiornamento con notifica persistente
- Aggiunto pulsante refresh per controllo manuale aggiornamenti nella sidebar
- Migliorato il sistema di cache per le ricerche con pulizia automatica

### Bugfix
- Risolto problema di cache che causava risultati obsoleti
- Corretta la navigazione tra pagine di ricerca e dettaglio chiese

## [1.0.1] - 2025-01-10

### Feature
- Implementato sistema di preferiti con sincronizzazione Supabase
- Aggiunta possibilità di salvare chiese preferite
- Migrazione automatica preferiti da localStorage a Supabase al login

### Bugfix
- Migliorata la gestione dello stato di autenticazione
- Corretti vari problemi di UI nella visualizzazione mobile

## [1.0.0] - 2025-01-01

### Feature
- Prima release pubblica dell'applicazione
- Ricerca chiese evangeliche in Italia
- Visualizzazione dettagli chiesa con mappa
- Sistema di autenticazione con Supabase
- Supporto PWA con installazione su dispositivi mobili
- Condivisione app via Web Share API
- Sezioni donazioni e contatti
