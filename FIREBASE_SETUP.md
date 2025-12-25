# Configurazione Firebase per Deploy Separati

Questo documento descrive come configurare Firebase Hosting per deployare admin e mobile-app su siti separati.

## Prerequisiti

1. Firebase CLI installato:
   ```bash
   npm install -g firebase-tools
   ```

2. Login a Firebase:
   ```bash
   firebase login
   ```

## Situazione Attuale

- **Admin** è già configurato e deployato su Firebase
- **Mobile App** è nuova e necessita di un nuovo sito Firebase

## Step 1: Visualizza Progetti Firebase

```bash
firebase projects:list
```

Identifica il progetto Firebase corrente (probabilmente quello usato per admin).

## Step 2: Crea un Nuovo Sito per Mobile App

Hai due opzioni:

### Opzione A: Stesso Progetto, Siti Diversi (Consigliato)

Questa opzione usa lo stesso progetto Firebase ma con siti hosting separati.

1. Crea un nuovo sito nel progetto esistente:
   ```bash
   firebase hosting:sites:create laguidaevangelica-app
   ```

2. Configura i target:
   ```bash
   # Target per admin (già esistente, ma riconfiguriamolo)
   firebase target:apply hosting admin laguidaevangelica-admin

   # Target per mobile app (nuovo)
   firebase target:apply hosting app laguidaevangelica-app
   ```

### Opzione B: Progetti Firebase Separati

Se preferisci usare progetti Firebase completamente separati:

1. Crea un nuovo progetto Firebase dalla console web
2. Usa `.firebaserc` per configurare entrambi i progetti

## Step 3: Verifica la Configurazione

Il file `firebase.json` è già configurato con due hosting targets:

```json
{
  "hosting": [
    {
      "target": "admin",
      "public": "admin/dist",
      ...
    },
    {
      "target": "app",
      "public": "mobile-app/dist",
      ...
    }
  ]
}
```

Verifica che i target siano configurati correttamente:

```bash
firebase target:list
```

Dovresti vedere:
```
┌──────────────┬──────────┬────────────────────────────┐
│ Resource     │ Target   │ Hosting Site               │
├──────────────┼──────────┼────────────────────────────┤
│ hosting      │ admin    │ laguidaevangelica-admin    │
│ hosting      │ app      │ laguidaevangelica-app      │
└──────────────┴──────────┴────────────────────────────┘
```

## Step 4: Deploy

### Deploy Admin
```bash
npm run admin:deploy
```

Questo comando:
1. Builda l'admin (`npm run build --workspace=admin`)
2. Deploy solo il sito admin (`firebase deploy --only hosting:admin`)

### Deploy Mobile App
```bash
npm run app:deploy
```

Questo comando:
1. Builda la mobile app (`npm run build --workspace=mobile-app`)
2. Deploy solo il sito app (`firebase deploy --only hosting:app`)

### Deploy Entrambi
```bash
npm run build:all
firebase deploy --only hosting
```

## URL dei Siti

Dopo il deploy, i tuoi siti saranno disponibili a:

- **Admin**: `https://laguidaevangelica-admin.web.app` o `https://laguidaevangelica-admin.firebaseapp.com`
- **Mobile App**: `https://laguidaevangelica-app.web.app` o `https://laguidaevangelica-app.firebaseapp.com`

Puoi anche configurare domini personalizzati dalla console Firebase.

## Domini Personalizzati (Opzionale)

1. Vai su Firebase Console > Hosting
2. Clicca su "Add custom domain" per ogni sito:
   - Admin: `admin.laguidaevangelica.it`
   - Mobile App: `app.laguidaevangelica.it` o `www.laguidaevangelica.it`

3. Segui le istruzioni per configurare i record DNS

## Risoluzione Problemi

### Errore: "No hosting target found"

Se ricevi questo errore, assicurati che i target siano configurati:
```bash
firebase target:list
```

Se mancano, riconfigurali come descritto nello Step 2.

### Errore: "Site not found"

Se il sito non esiste ancora:
```bash
firebase hosting:sites:create <site-name>
```

### Deploy del Progetto Sbagliato

Se sei nel progetto Firebase sbagliato:
```bash
firebase use <project-id>
```

## File .firebaserc

Il file `.firebaserc` contiene la mappatura dei target. Esempio:

```json
{
  "projects": {
    "default": "your-project-id"
  },
  "targets": {
    "your-project-id": {
      "hosting": {
        "admin": [
          "laguidaevangelica-admin"
        ],
        "app": [
          "laguidaevangelica-app"
        ]
      }
    }
  }
}
```

Questo file viene aggiornato automaticamente quando usi `firebase target:apply`.

## Note di Sicurezza

- Assicurati che le variabili d'ambiente `.env` non siano committate
- Configura correttamente i domini autorizzati in Supabase per entrambi i siti
- Aggiorna gli URL di redirect OAuth in Google Cloud Console per entrambi i domini

## Supporto

Per ulteriori informazioni:
- [Firebase Hosting Docs](https://firebase.google.com/docs/hosting)
- [Firebase Multiple Sites](https://firebase.google.com/docs/hosting/multisites)
