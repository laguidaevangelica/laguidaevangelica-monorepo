# La Guida Evangelica Admin
Pannello di controllo dell'app La Guida evangelica per la gestione delle chiede, degli utenti e degli amministratori.




## Tecnologia
Il pannello deve essere scritto in VueJS e deve usare la libreria supabaseJS per connettersi al backend.
Nel file.env sono già definiti i puntamenti
nel file schema.md è definito lo schema del database

## Funzionalità

### Admin Chiese
In questa sezione è possibile cercare e gestire le chiese nonchè crearne delle nuove. Per ogni chiesa inoltre deve essere possibile chi sono gli utenti amministratori.

### Gestione Utenti Admin
Pagina dalla quale gestire gli utenti che possono accedere al pannello admin. L'accesso deve avvenire tramite Google.
I profini devono essere:

 - Gestore Chiesa: Può gestire solo le chiese assegnate
 - Gestore Regionale: Può gestire le chiese della propria regione
  - Gestore Nazionale: Può gestire tutte le chiese
  - Admin: Eredita le permission degli altri profili  può creare i gestori 
  - Super Admin: Può Fare tutto, creare anche gli admin.

  All'avvio creare admin con utente scarioti@gmail.com

### Gestione richieste admin:
Dall'app è possibile fare richiesta di amministratore di una chiesa. Le richieste vanno a finire nella tabella church_admin_requests.

