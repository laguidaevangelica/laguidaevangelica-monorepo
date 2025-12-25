# Guida Rapida: Completare la Migrazione a Vuetify

## Stato Attuale
✅ Vuetify installato e configurato
✅ LoginView.vue - COMPLETO
✅ MainLayout.vue - COMPLETO
⚠️ Altri file - Necessitano correzione manuale

## Problema
Lo script automatico ha creato errori di sintassi nei file. È necessario correggere manualmente.

## Soluzione Rapida

### Opzione 1: Ripristina PrimeVue Temporaneamente
Se hai bisogno dell'app funzionante subito:

```bash
npm install primevue@^3.48.1 primeicons@^6.0.1
```

Poi ripristina i file dalla versione precedente.

### Opzione 2: Completa la Migrazione Manualmente

Per ogni file .vue in `src/views/`:

1. **Sostituisci gli import:**
```javascript
// Prima (PrimeVue)
import Card from 'primevue/card'
import Button from 'primevue/button'
import { useToast } from 'primevue/usetoast'

// Dopo (Vuetify)
// Rimuovi tutti gli import, i componenti sono globali
import { useSnackbar } from '@/composables/useSnackbar'
```

2. **Sostituisci i componenti nel template:**

| PrimeVue | Vuetify |
|----------|---------|
| `<Card>` | `<v-card>` |
| `<Button label="Text">` | `<v-btn>Text</v-btn>` |
| `<InputText>` | `<v-text-field>` |
| `<DataTable>` | `<v-data-table :headers="..." :items="...">` |
| `<Dialog>` | `<v-dialog>` |
| `<Dropdown>` | `<v-select>` |

3. **Converti DataTable:**
```vue
<!-- Prima -->
<DataTable :value="items">
  <Column field="name" header="Nome" />
  <Column field="email" header="Email" />
</DataTable>

<!-- Dopo -->
<v-data-table
  :items="items"
  :headers="[
    { title: 'Nome', key: 'name' },
    { title: 'Email', key: 'email' }
  ]"
/>
```

4. **Sostituisci icone:**
- `pi pi-eye` → `mdi-eye-outline`
- `pi pi-pencil` → `mdi-pencil-outline`
- `pi pi-trash` → `mdi-delete-outline`

5. **Toast → Snackbar:**
```javascript
// Prima
const toast = useToast()
toast.add({ severity: 'success', summary: 'OK', detail: 'Fatto!' })

// Dopo
const snackbar = useSnackbar()
snackbar.add({ severity: 'success', detail: 'Fatto!' })
```

## File da Correggere
1. DashboardView.vue
2. ChurchesView.vue
3. ChurchDetailView.vue
4. ChurchEditView.vue
5. UsersView.vue
6. RequestsView.vue

## Esempio Completo

Vedi `src/views/LoginView.vue` e `src/layouts/MainLayout.vue` come riferimenti per la sintassi corretta di Vuetify.
