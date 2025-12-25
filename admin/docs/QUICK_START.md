# Quick Start - La Guida Evangelica Admin

Guida rapida per iniziare a usare il pannello admin.

## 🚀 Setup Iniziale (Prima Volta)

### 1. Configurazione Database Supabase

1. Vai su [Supabase Dashboard](https://app.supabase.com)
2. Seleziona il progetto `knivbuaqawmakbegmvvk`
3. Vai su **SQL Editor**
4. Esegui lo script `docs/rls-policies.sql` per creare le policy di sicurezza

### 2. Configurazione Google OAuth

1. Vai su [Google Cloud Console](https://console.cloud.google.com)
2. Crea un nuovo progetto o usa uno esistente
3. Abilita **Google+ API**
4. Crea credenziali OAuth 2.0:
   - **Application type**: Web application
   - **Authorized redirect URIs**:
     ```
     https://knivbuaqawmakbegmvvk.supabase.co/auth/v1/callback
     ```

5. Copia **Client ID** e **Client Secret**

6. In Supabase Dashboard:
   - Vai su **Authentication** > **Providers**
   - Abilita **Google**
   - Incolla Client ID e Client Secret
   - Salva

### 3. Primo Accesso Super Admin

1. Vai all'URL del pannello admin
2. Clicca su "Accedi con Google"
3. Accedi con **scarioti@gmail.com**
4. Dopo il login, vai su Supabase Dashboard > **SQL Editor**
5. Esegui:
   ```sql
   UPDATE profiles
   SET is_admin = true
   WHERE email = 'scarioti@gmail.com';
   ```

6. Ricarica la pagina - ora hai accesso completo come Super Admin!

## 👥 Gestione Ruoli e Permessi

### Gerarchia Ruoli

1. **Super Admin** (`scarioti@gmail.com`)
   - Può fare tutto
   - Può creare Admin

2. **Admin**
   - Può creare Gestori (Chiesa, Regionale, Nazionale)
   - Può gestire tutte le chiese
   - Può eliminare chiese

3. **Gestore Nazionale**
   - Può gestire tutte le chiese italiane
   - Non può creare altri gestori

4. **Gestore Regionale**
   - Può gestire solo chiese della propria regione
   - Assegnato a regioni specifiche

5. **Gestore Chiesa**
   - Può gestire solo chiese specifiche assegnate
   - Può modificare dati chiesa e amministratori

### Come Assegnare Ruoli

#### Opzione 1: Tramite Interfaccia

1. Vai su **Utenti Admin**
2. Clicca su un utente esistente
3. Modifica il campo **Ruolo**
4. Per Gestore Chiesa, seleziona le chiese da assegnare
5. Salva

#### Opzione 2: Tramite SQL

```sql
-- Crea un admin
UPDATE profiles
SET is_admin = true
WHERE email = 'admin@esempio.com';

-- Assegna permessi
INSERT INTO user_permissions (USER_ID, CHURCH_ID, PERMISSION, ACTIVE)
VALUES (
  (SELECT id FROM profiles WHERE email = 'admin@esempio.com'),
  'ID_CHIESA',
  'gestore_chiesa',
  true
);
```

## 🏛️ Gestione Chiese

### Creare una Nuova Chiesa

1. Vai su **Chiese**
2. Clicca **Nuova Chiesa**
3. Compila i campi obbligatori:
   - Nome *
   - Città *
   - Regione *
4. Compila i campi opzionali:
   - Indirizzo
   - CAP
   - Provincia
5. Clicca **Crea**

### Assegnare Amministratori a una Chiesa

1. Vai su **Chiese**
2. Clicca sull'icona 👁️ per vedere i dettagli
3. Nella sezione **Amministratori Chiesa**, clicca **Aggiungi**
4. Seleziona l'utente dal menu
5. Scegli il ruolo
6. Attiva/disattiva se necessario
7. Clicca **Aggiungi**

### Modificare una Chiesa

1. Vai su **Chiese**
2. Clicca sull'icona ✏️ accanto alla chiesa
3. Modifica i campi
4. Clicca **Salva**

**Nota**: Puoi modificare solo chiese per cui hai i permessi.

### Eliminare una Chiesa

**⚠️ Solo Super Admin e Admin possono eliminare chiese**

1. Vai su **Chiese**
2. Clicca sull'icona 🗑️ accanto alla chiesa
3. Conferma l'eliminazione

## 📨 Gestione Richieste Admin

Gli utenti dall'app mobile possono richiedere di diventare amministratori di una chiesa.

### Approvare una Richiesta

1. Vai su **Richieste Admin**
2. Clicca sull'icona 👁️ per vedere i dettagli della richiesta
3. Verifica le informazioni:
   - Utente richiedente
   - Chiesa richiesta
   - Ruolo richiesto
4. Clicca **Approva**
5. Scegli se rendere l'utente immediatamente attivo
6. Conferma

**Cosa succede dopo l'approvazione:**
- L'utente viene marcato come `is_admin = true`
- Viene creato un permesso nella tabella `user_permissions`
- La richiesta viene rimossa dalla lista

### Rifiutare una Richiesta

1. Vai su **Richieste Admin**
2. Clicca sull'icona ❌ accanto alla richiesta
3. Conferma il rifiuto

**Nota**: L'utente non riceverà notifiche automatiche. Considera di contattarlo manualmente.

## 🔍 Ricerca e Filtri

### Ricerca Chiese

- Usa la barra di ricerca per cercare per:
  - Nome chiesa
  - Città
  - Regione
- Usa il filtro **Regione** per vedere solo chiese di una regione specifica

### Ricerca Utenti

- Cerca per nome o email
- Filtra per ruolo dal menu a tendina

### Ricerca Richieste

- Cerca per nome utente, email o nome chiesa
- Filtra per ruolo richiesto

## 🎨 Dashboard

La dashboard mostra:

1. **Statistiche**:
   - Numero totale chiese
   - Numero amministratori
   - Richieste in sospeso
   - Numero regioni

2. **Chiese Recenti**: Ultime chiese aggiunte/modificate

3. **Richieste Recenti**: Ultime richieste ricevute

4. **Il Tuo Ruolo**: Informazioni sul tuo ruolo e permessi

## 🔐 Sicurezza

### Best Practices

1. **Non condividere le credenziali di accesso**
2. **Verifica sempre le richieste admin prima di approvarle**
3. **Revoca immediatamente i permessi ad utenti che non necessitano più dell'accesso**
4. **Usa ruoli con il minimo privilegio necessario**

### Revocare Accesso

Per revocare l'accesso admin a un utente:

1. Vai su **Utenti Admin**
2. Clicca su **Modifica** (✏️)
3. Deseleziona **Amministratore Attivo**
4. Salva

Oppure elimina i permessi specifici:

1. Vai su **Chiese** > Dettaglio chiesa
2. Nella sezione **Amministratori Chiesa**, clicca 🗑️ accanto all'utente
3. Conferma

## 🆘 Problemi Comuni

### Non riesco ad accedere

**Verifica**:
1. Stai usando un account Google?
2. L'account è stato marcato come `is_admin = true` nel database?
3. Google OAuth è configurato correttamente in Supabase?

**Soluzione**:
```sql
-- Verifica lo stato admin
SELECT email, is_admin FROM profiles WHERE email = 'tua@email.com';

-- Se is_admin è false, aggiorna
UPDATE profiles SET is_admin = true WHERE email = 'tua@email.com';
```

### Non vedo tutte le chiese

**Causa**: Probabilmente non hai i permessi per vederle tutte.

**Soluzione**:
- Se sei Gestore Chiesa, vedrai solo le chiese assegnate a te
- Se sei Gestore Regionale, vedrai solo chiese della tua regione
- Solo Gestore Nazionale, Admin e Super Admin vedono tutte le chiese

### Non posso modificare/eliminare una chiesa

**Causa**: Permessi insufficienti.

**Chi può fare cosa**:
- **Modifica**: Chi ha permessi sulla chiesa (anche Gestore Chiesa)
- **Elimina**: Solo Admin e Super Admin

### Le modifiche non vengono salvate

**Verifica**:
1. Controlla la console del browser (F12) per errori
2. Verifica la connessione internet
3. Controlla che le policy RLS siano configurate correttamente

## 📱 Supporto

Per problemi tecnici o domande:
- Contatta il Super Admin: scarioti@gmail.com
- Verifica la documentazione in `docs/`
- Controlla i log in Supabase Dashboard > Logs

## 🔄 Aggiornamenti

Quando viene rilasciato un aggiornamento:

1. Riceverai una notifica
2. Ricarica la pagina (Ctrl+F5 o Cmd+Shift+R)
3. Se necessario, esegui eventuali script SQL di migrazione

---

**Versione**: 1.0.0
**Ultimo aggiornamento**: 2024
