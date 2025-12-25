# Implementazione Sistema di Verifica Chiese

## Data: 2025-12-10

## Panoramica
Aggiunto un sistema di verifica delle chiese che permette agli amministratori di marcare le chiese come "verificate". Le chiese verificate non compaiono più nel filtro delle chiese strane.

## Modifiche Implementate

### 1. Database - Migrazione SQL
**File**: `docs/add-verified-field-migration.sql`

- Aggiunta colonna `verified` (BOOLEAN, default: false) alla tabella `chiese`
- Creato indice `idx_chiese_verified` per ottimizzare le query
- Aggiunto commento esplicativo sulla colonna

**Come applicare la migrazione**:
Esegui il file SQL nel Supabase SQL Editor o tramite CLI:
```bash
supabase db execute -f docs/add-verified-field-migration.sql
```

### 2. Frontend - Material Symbols
**File**: `index.html`

Aggiunta libreria Material Symbols per le icone:
```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" />
```

### 3. Componente Vue - ChurchesView
**File**: `src/views/ChurchesView.vue`

#### Nuove funzionalità:

1. **Pulsante Verifica nella Sezione Azioni**
   - Icona Material Symbols "verified"
   - Colore **blu** (#2196F3) se verificata
   - Colore **rosso** (#F44336) se non verificata
   - Tooltip dinamico: "Verifica chiesa" / "Rimuovi verifica"
   - Disponibile solo per amministratori

2. **Dialog di Conferma**
   - Mostra icona colorata in base allo stato
   - Messaggio diverso per verifica/rimozione verifica
   - Testo informativo sull'effetto sul filtro chiese strane
   - Bottone con azione dinamica e colori appropriati

3. **Funzioni Implementate**
   - `confirmToggleVerified(church)`: Apre il dialog di conferma
   - `toggleVerified()`: Esegue il toggle dello stato verified nel database
   - Gestione errori e notifiche di successo/errore

4. **Filtro Chiese Strane Aggiornato**
   - Le chiese con `verified = true` vengono **escluse automaticamente** dal filtro
   - Prima riga del filtro: `if (church.verified === true) return false`

#### Variabili Aggiunte:
```javascript
const verifying = ref(false)          // Loading state per verifica
const verifyDialogVisible = ref(false) // Visibilità dialog conferma
const churchToVerify = ref(null)       // Chiesa selezionata per verifica
```

#### Stili CSS:
```css
.info-text {
  color: #64748b;
  font-size: 0.875rem;
}

.material-symbols-outlined {
  font-variation-settings:
    'FILL' 1,
    'wght' 400,
    'GRAD' 0,
    'opsz' 24;
}
```

## Comportamento

### Stati dell'icona:
- 🔵 **Verificata** (verified = true): Icona blu
- 🔴 **Non verificata** (verified = false): Icona rossa

### Funzionamento Toggle:
1. L'utente clicca sull'icona verified
2. Si apre un dialog di conferma con:
   - Icona colorata in base allo stato attuale
   - Messaggio di conferma
   - Info sull'impatto sul filtro chiese strane
3. L'utente conferma
4. Il campo `verified` viene aggiornato nel database
5. La lista delle chiese viene ricaricata
6. Notifica di successo/errore

### Filtro Chiese Strane:
- Le chiese **verificate** non compaiono più nel filtro "Da Verificare"
- Solo le chiese **non verificate** possono essere mostrate come "strane"
- Questo permette di pulire gradualmente l'elenco delle chiese da verificare

## Permessi
- Solo gli **amministratori** possono verificare/rimuovere la verifica delle chiese
- Il pulsante è disabilitato per utenti non admin

## Testing

### Test da eseguire:
1. ✅ Applicare la migrazione SQL su Supabase
2. ✅ Verificare che il campo `verified` sia presente nella tabella `chiese`
3. ✅ Testare il pulsante di verifica su una chiesa non verificata
4. ✅ Verificare che l'icona diventi blu dopo la verifica
5. ✅ Testare il filtro "Chiese Strane" e verificare che le chiese verificate non compaiano
6. ✅ Testare la rimozione della verifica
7. ✅ Verificare che la chiesa torni nel filtro dopo aver rimosso la verifica
8. ✅ Testare i permessi (il pulsante deve essere disabilitato per non-admin)

## Note Tecniche
- Icona Material Symbols con `FILL: 1` per renderla piena
- Colori conformi al Material Design
- Dialog riutilizzabile e consistente con il resto dell'UI
- Gestione errori robusta con try-catch
- Feedback utente con snackbar notifications
