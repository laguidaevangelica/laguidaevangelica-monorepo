import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Mappa di sostituzione componenti PrimeVue -> Vuetify
const componentMap = {
  // Imports
  "import Card from 'primevue/card'": "// Card migrato a v-card",
  "import Button from 'primevue/button'": "// Button migrato a v-btn",
  "import InputText from 'primevue/inputtext'": "// InputText migrato a v-text-field",
  "import DataTable from 'primevue/datatable'": "// DataTable migrato a v-data-table",
  "import Column from 'primevue/column'": "// Column rimosso (parte di v-data-table)",
  "import Dialog from 'primevue/dialog'": "// Dialog migrato a v-dialog",
  "import Dropdown from 'primevue/dropdown'": "// Dropdown migrato a v-select",
  "import Avatar from 'primevue/avatar'": "// Avatar migrato a v-avatar",
  "import Badge from 'primevue/badge'": "// Badge migrato a v-badge",
  "import Tag from 'primevue/tag'": "// Tag migrato a v-chip",
  "import ProgressSpinner from 'primevue/progressspinner'": "// ProgressSpinner migrato a v-progress-circular",
  "import { useToast } from 'primevue/usetoast'": "import { useSnackbar } from '@/composables/useSnackbar'",
  "import Divider from 'primevue/divider'": "// Divider migrato a v-divider",
  "import Message from 'primevue/message'": "// Message migrato a v-alert",
  "import Checkbox from 'primevue/checkbox'": "// Checkbox migrato a v-checkbox",
  "import MultiSelect from 'primevue/multiselect'": "// MultiSelect migrato a v-select (multiple)",
  "import InputGroup from 'primevue/inputgroup'": "// InputGroup non necessario in Vuetify",
  "import InputGroupAddon from 'primevue/inputgroupaddon'": "// InputGroupAddon non necessario in Vuetify",

  // useToast -> useSnackbar
  "const toast = useToast()": "const snackbar = useSnackbar()",
  "toast.add({": "snackbar.add({",
}

// Template replacements - semplici sostituzioni di tag
const templateReplacements = [
  // Card
  { from: /<Card/g, to: '<v-card' },
  { from: /<\/Card>/g, to: '</v-card>' },
  { from: /#content>/g, to: '>' },
  { from: /#header>/g, to: '>' },
  { from: /#footer>/g, to: '>' },

  // Button
  { from: /<Button\s/g, to: '<v-btn ' },
  { from: /<\/Button>/g, to: '</v-btn>' },
  { from: /\slabel="/g, to: ' >' },
  { from: /\sicon="pi pi-/g, to: ' icon="mdi-' },
  { from: /severity="success"/g, to: 'color="success"' },
  { from: /severity="danger"/g, to: 'color="error"' },
  { from: /severity="warning"/g, to: 'color="warning"' },
  { from: /severity="info"/g, to: 'color="info"' },
  { from: /\stext\s/g, to: ' variant="text" ' },
  { from: /\srounded\s/g, to: ' ' },
  { from: /\soutlined\s/g, to: ' variant="outlined" ' },

  // InputText
  { from: /<InputText\s/g, to: '<v-text-field ' },
  { from: /<\/InputText>/g, to: '</v-text-field>' },
  { from: /:class="\{ 'p-invalid':/g, to: ':error="' },

  // DataTable & Column
  { from: /<DataTable\s/g, to: '<v-data-table ' },
  { from: /<\/DataTable>/g, to: '</v-data-table>' },
  { from: /<Column /g, to: '<!-- Column convertito a headers prop --> ' },
  { from: /<\/Column>/g, to: '' },
  { from: /responsiveLayout="scroll"/g, to: '' },
  { from: /stripedRows/g, to: '' },

  // Dialog
  { from: /<Dialog\s/g, to: '<v-dialog ' },
  { from: /<\/Dialog>/g, to: '</v-dialog>' },
  { from: /:modal="true"/g, to: '' },
  { from: /:style="\{ width:/g, to: 'max-width=' },

  // Dropdown
  { from: /<Dropdown\s/g, to: '<v-select ' },
  { from: /<\/Dropdown>/g, to: '</v-select>' },
  { from: /optionLabel/g, to: 'item-title' },
  { from: /optionValue/g, to: 'item-value' },
  { from: /showClear/g, to: 'clearable' },

  // Avatar
  { from: /<Avatar\s/g, to: '<v-avatar ' },
  { from: /<\/Avatar>/g, to: '</v-avatar>' },
  { from: /shape="circle"/g, to: '' },
  { from: /size="large"/g, to: 'size="40"' },

  // Tag
  { from: /<Tag\s/g, to: '<v-chip ' },
  { from: /<\/Tag>/g, to: '</v-chip>' },
  { from: /:value="/g, to: '>' },

  // Badge
  { from: /<Badge\s/g, to: '<v-badge ' },
  { from: /<\/Badge>/g, to: '</v-badge>' },
  { from: /:value="/g, to: ':content="' },

  // ProgressSpinner
  { from: /<ProgressSpinner \/>/g, to: '<v-progress-circular indeterminate />' },

  // Divider
  { from: /<Divider \/>/g, to: '<v-divider />' },
  { from: /<Divider>/g, to: '<v-divider />' },
  { from: /<\/Divider>/g, to: '' },

  // Message/Alert
  { from: /<Message\s/g, to: '<v-alert ' },
  { from: /<\/Message>/g, to: '</v-alert>' },
  { from: /severity="/g, to: 'type="' },
  { from: /:closable="false"/g, to: '' },

  // Checkbox
  { from: /<Checkbox\s/g, to: '<v-checkbox ' },
  { from: /<\/Checkbox>/g, to: '</v-checkbox>' },
  { from: /:binary="true"/g, to: '' },

  // MultiSelect
  { from: /<MultiSelect\s/g, to: '<v-select ' },
  { from: /<\/MultiSelect>/g, to: '</v-select>' },
  { from: /display="chip"/g, to: 'chips' },

  // Icons
  { from: /pi pi-home/g, to: 'mdi-home-outline' },
  { from: /pi pi-building/g, to: 'mdi-office-building-outline' },
  { from: /pi pi-users/g, to: 'mdi-account-group-outline' },
  { from: /pi pi-inbox/g, to: 'mdi-inbox-outline' },
  { from: /pi pi-eye/g, to: 'mdi-eye-outline' },
  { from: /pi pi-pencil/g, to: 'mdi-pencil-outline' },
  { from: /pi pi-trash/g, to: 'mdi-delete-outline' },
  { from: /pi pi-check/g, to: 'mdi-check' },
  { from: /pi pi-times/g, to: 'mdi-close' },
  { from: /pi pi-plus/g, to: 'mdi-plus' },
  { from: /pi pi-search/g, to: 'mdi-magnify' },
  { from: /pi pi-arrow-left/g, to: 'mdi-arrow-left' },
  { from: /pi pi-google/g, to: 'mdi-google' },
  { from: /pi pi-sign-out/g, to: 'mdi-logout' },
  { from: /pi pi-exclamation-triangle/g, to: 'mdi-alert' },
  { from: /pi pi-exclamation-circle/g, to: 'mdi-alert-circle' },
  { from: /pi pi-check-circle/g, to: 'mdi-check-circle' },
  { from: /pi pi-times-circle/g, to: 'mdi-close-circle' },
  { from: /pi pi-book/g, to: 'mdi-book-open-variant' },
  { from: /pi pi-database/g, to: 'mdi-database' },
  { from: /pi pi-user-plus/g, to: 'mdi-account-plus' },
  { from: /pi pi-angle-left/g, to: 'mdi-chevron-left' },
  { from: /pi pi-angle-right/g, to: 'mdi-chevron-right' },
]

function migrateFile(filePath) {
  console.log(`Migrando: ${filePath}`)

  let content = fs.readFileSync(filePath, 'utf8')

  // Sostituisci imports
  for (const [from, to] of Object.entries(componentMap)) {
    content = content.replace(new RegExp(from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), to)
  }

  // Sostituisci template
  for (const { from, to } of templateReplacements) {
    content = content.replace(from, to)
  }

  // Salva il file
  fs.writeFileSync(filePath, content, 'utf8')
  console.log(`✓ Migrato: ${filePath}`)
}

// Lista dei file da migrare
const filesToMigrate = [
  'src/views/DashboardView.vue',
  'src/views/ChurchesView.vue',
  'src/views/ChurchDetailView.vue',
  'src/views/ChurchEditView.vue',
  'src/views/UsersView.vue',
  'src/views/RequestsView.vue',
]

console.log('=== Inizio migrazione PrimeVue -> Vuetify ===\n')

filesToMigrate.forEach(file => {
  const fullPath = path.join(__dirname, file)
  if (fs.existsSync(fullPath)) {
    migrateFile(fullPath)
  } else {
    console.log(`⚠ File non trovato: ${file}`)
  }
})

console.log('\n=== Migrazione completata ===')
console.log('\nNota: Alcuni componenti potrebbero richiedere aggiustamenti manuali.')
console.log('Controlla soprattutto DataTable che richiede la conversione delle Column in headers.')
