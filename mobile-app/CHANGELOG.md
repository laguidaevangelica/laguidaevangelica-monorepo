# Changelog

Tutte le modifiche notevoli a questo progetto saranno documentate in questo file.

Il formato è basato su [Keep a Changelog](https://keepachangelog.com/it/1.0.0/),
e questo progetto aderisce al [Semantic Versioning](https://semver.org/lang/it/).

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
