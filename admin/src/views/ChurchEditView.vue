<template>
  <div class="page-container">
    <div v-if="loading" class="loading-container">
      <v-progress-circular indeterminate />
    </div>

    <div v-else-if="church">
      <div class="page-header">
        <div>
          <v-btn
            icon="mdi-arrow-left"
            variant="text"
            @click="$router.push(`/churches/${church.ID}`)"
            class="back-button"
          />
          <h1 class="page-title">Modifica Chiesa</h1>
        </div>
      </div>

      <!-- Banner Image Section -->
      <div class="banner-section">
        <div v-if="bannerImageUrl" class="banner-image-container">
          <img :src="bannerImageUrl" alt="Church banner" class="banner-image" />
          <div class="banner-overlay">
            <v-btn
              icon="mdi-pencil"
              color="white"
              variant="elevated"
              size="small"
              @click="triggerImageUpload"
            />
            <v-btn
              icon="mdi-delete"
              color="error"
              variant="elevated"
              size="small"
              @click="deleteBannerImage"
              :loading="deletingImage"
            />
          </div>
        </div>
        <div v-else class="banner-placeholder" @click="triggerImageUpload">
          <v-icon size="64" color="grey-lighten-1">mdi-image-plus</v-icon>
          <p>Clicca per caricare un'immagine banner</p>
        </div>
        <input
          ref="fileInput"
          type="file"
          accept="image/*"
          style="display: none"
          @change="handleImageUpload"
        />
      </div>

      <v-card>
        <v-card-text>
          <div class="form-grid">
            <v-text-field
              v-model="formData.NOME"
              label="Nome *"
              :error-messages="errors.NOME"
              placeholder="Nome della chiesa"
              variant="outlined"
              density="compact"
              hide-details="auto"
            />

            <v-text-field
              v-model="formData.INDIRIZZO"
              label="Indirizzo"
              placeholder="Via, numero civico"
              variant="outlined"
              density="compact"
              hide-details="auto"
            />

            <div class="field-group">
              <v-text-field
                v-model="formData.CAP"
                label="CAP"
                placeholder="00100"
                maxlength="5"
                variant="outlined"
                density="compact"
                hide-details="auto"
              />

              <v-text-field
                v-model="formData.CITTA"
                label="Città *"
                :error-messages="errors.CITTA"
                placeholder="Nome città"
                variant="outlined"
                density="compact"
                hide-details="auto"
              />
            </div>

            <div class="field-group">
              <v-text-field
                v-model="formData.PROVINCIA"
                label="Provincia"
                placeholder="RM"
                maxlength="2"
                variant="outlined"
                density="compact"
                hide-details="auto"
              />

              <v-select
                v-model="formData.REGIONE"
                :items="italianRegions"
                label="Regione *"
                placeholder="Seleziona regione"
                :error-messages="errors.REGIONE"
                variant="outlined"
                density="compact"
                hide-details="auto"
              />
            </div>

            <div class="form-actions">
              <v-btn
                variant="outlined"
                prepend-icon="mdi-close"
                @click="$router.push(`/churches/${church.ID}`)"
              >
                Annulla
              </v-btn>
              <v-btn
                color="primary"
                prepend-icon="mdi-check"
                @click="saveChurch"
                :loading="saving"
              >
                Salva Modifiche
              </v-btn>
            </div>
          </div>
        </v-card-text>
      </v-card>
    </div>

    <div v-else class="error-state">
      <v-icon size="80" color="error">mdi-alert-circle</v-icon>
      <h2>Chiesa non trovata</h2>
      <v-btn
        prepend-icon="mdi-arrow-left"
        @click="$router.push('/churches')"
      >
        Torna alle chiese
      </v-btn>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { supabase } from '@/lib/supabase'
// Card migrato a v-card
// Button migrato a v-btn
// InputText migrato a v-text-field
// Dropdown migrato a v-select
// ProgressSpinner migrato a v-progress-circular
import { useSnackbar } from '@/composables/useSnackbar'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const snackbar = useSnackbar()

const loading = ref(true)
const saving = ref(false)
const church = ref(null)
const uploadingImage = ref(false)
const deletingImage = ref(false)
const bannerImageUrl = ref(null)
const bannerMetadata = ref(null)
const fileInput = ref(null)

const formData = ref({
  ID: null,
  NOME: '',
  INDIRIZZO: '',
  CAP: '',
  CITTA: '',
  PROVINCIA: '',
  REGIONE: '',
})

const errors = ref({})

const italianRegions = [
  'Abruzzo', 'Basilicata', 'Calabria', 'Campania', 'Emilia-Romagna',
  'Friuli-Venezia Giulia', 'Lazio', 'Liguria', 'Lombardia', 'Marche',
  'Molise', 'Piemonte', 'Puglia', 'Sardegna', 'Sicilia', 'Toscana',
  'Trentino-Alto Adige', 'Umbria', 'Valle d\'Aosta', 'Veneto'
]

async function loadChurch() {
  loading.value = true

  try {
    const { data, error } = await supabase
      .from('chiese')
      .select('*')
      .eq('ID', route.params.id)
      .single()

    if (error) throw error

    church.value = data
    formData.value = { ...data }

    // Load banner image metadata
    await loadBannerImage()
  } catch (error) {
    console.error('Error loading church:', error)
    snackbar.add({
      severity: 'error',
      summary: 'Errore',
      detail: 'Errore nel caricamento della chiesa',
      life: 3000
    })
  } finally {
    loading.value = false
  }
}

async function loadBannerImage() {
  try {
    const { data, error } = await supabase
      .from('church_metadata')
      .select('*')
      .eq('CHURCH_ID', route.params.id)
      .eq('VAR_ID', 4)
      .single()

    if (error && error.code !== 'PGRST116') throw error

    if (data) {
      bannerMetadata.value = data
      // Get public URL for the image
      const { data: urlData } = supabase.storage
        .from('churchimages')
        .getPublicUrl(data.VAR_VALUE)

      bannerImageUrl.value = urlData.publicUrl
    }
  } catch (error) {
    console.error('Error loading banner image:', error)
  }
}

function triggerImageUpload() {
  fileInput.value?.click()
}

async function handleImageUpload(event) {
  const file = event.target.files?.[0]
  if (!file) return

  // Validate file type
  if (!file.type.startsWith('image/')) {
    snackbar.add({
      severity: 'error',
      summary: 'Errore',
      detail: 'Il file deve essere un\'immagine',
      life: 3000
    })
    return
  }

  // Validate file size (max 5MB)
  if (file.size > 5 * 1024 * 1024) {
    snackbar.add({
      severity: 'error',
      summary: 'Errore',
      detail: 'L\'immagine non può superare i 5MB',
      life: 3000
    })
    return
  }

  uploadingImage.value = true

  try {
    // Generate unique filename
    const fileExt = file.name.split('.').pop()
    const fileName = `church_${route.params.id}_${Date.now()}.${fileExt}`

    // Delete old image if exists
    if (bannerMetadata.value?.VAR_VALUE) {
      await supabase.storage
        .from('churchimages')
        .remove([bannerMetadata.value.VAR_VALUE])
    }

    // Upload new image
    const { error: uploadError } = await supabase.storage
      .from('churchimages')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false
      })

    if (uploadError) throw uploadError

    // Save metadata
    const userId = authStore.user?.id

    if (bannerMetadata.value) {
      // Update existing metadata
      const { error: updateError } = await supabase
        .from('church_metadata')
        .update({
          VAR_VALUE: fileName,
          UPDATED_AT: new Date().toISOString(),
          UPDATED_BY: userId
        })
        .eq('ID', bannerMetadata.value.ID)

      if (updateError) throw updateError
    } else {
      // Create new metadata
      const { error: insertError } = await supabase
        .from('church_metadata')
        .insert({
          CHURCH_ID: route.params.id,
          VAR_ID: 4,
          VAR_VALUE: fileName,
          CREATED_BY: userId
        })

      if (insertError) throw insertError
    }

    snackbar.add({
      severity: 'success',
      summary: 'Successo',
      detail: 'Immagine caricata con successo',
      life: 3000
    })

    // Reload banner image
    await loadBannerImage()
  } catch (error) {
    console.error('Error uploading image:', error)
    snackbar.add({
      severity: 'error',
      summary: 'Errore',
      detail: error.message || 'Errore nel caricamento dell\'immagine',
      life: 3000
    })
  } finally {
    uploadingImage.value = false
    // Reset file input
    if (fileInput.value) {
      fileInput.value.value = ''
    }
  }
}

async function deleteBannerImage() {
  if (!bannerMetadata.value) return

  deletingImage.value = true

  try {
    // Delete from storage
    const { error: storageError } = await supabase.storage
      .from('churchimages')
      .remove([bannerMetadata.value.VAR_VALUE])

    if (storageError) throw storageError

    // Delete metadata
    const { error: metadataError } = await supabase
      .from('church_metadata')
      .delete()
      .eq('ID', bannerMetadata.value.ID)

    if (metadataError) throw metadataError

    snackbar.add({
      severity: 'success',
      summary: 'Successo',
      detail: 'Immagine eliminata con successo',
      life: 3000
    })

    bannerImageUrl.value = null
    bannerMetadata.value = null
  } catch (error) {
    console.error('Error deleting image:', error)
    snackbar.add({
      severity: 'error',
      summary: 'Errore',
      detail: error.message || 'Errore nell\'eliminazione dell\'immagine',
      life: 3000
    })
  } finally {
    deletingImage.value = false
  }
}

function validateForm() {
  errors.value = {}
  let isValid = true

  if (!formData.value.NOME?.trim()) {
    errors.value.NOME = 'Il nome è obbligatorio'
    isValid = false
  }

  if (!formData.value.CITTA?.trim()) {
    errors.value.CITTA = 'La città è obbligatoria'
    isValid = false
  }

  if (!formData.value.REGIONE) {
    errors.value.REGIONE = 'La regione è obbligatoria'
    isValid = false
  }

  return isValid
}

async function saveChurch() {
  if (!validateForm()) return

  // Verifica permessi
  if (!authStore.canManageChurch(church.value.ID, church.value.REGIONE)) {
    snackbar.add({
      severity: 'warn',
      summary: 'Attenzione',
      detail: 'Non hai i permessi per modificare questa chiesa',
      life: 3000
    })
    return
  }

  saving.value = true

  try {
    const { data, error } = await supabase
      .from('chiese')
      .update({
        NOME: formData.value.NOME,
        INDIRIZZO: formData.value.INDIRIZZO,
        CAP: formData.value.CAP,
        CITTA: formData.value.CITTA,
        PROVINCIA: formData.value.PROVINCIA,
        REGIONE: formData.value.REGIONE
      })
      .eq('ID', formData.value.ID)
      .select()

    if (error) throw error

    // Verifica se l'aggiornamento ha effettivamente modificato qualche riga
    if (!data || data.length === 0) {
      throw new Error('Nessuna chiesa è stata aggiornata. Verifica i permessi o che la chiesa esista ancora.')
    }

    snackbar.add({
      severity: 'success',
      summary: 'Successo',
      detail: 'Chiesa aggiornata con successo',
      life: 3000
    })

    // Torna alla pagina di dettaglio
    router.push(`/churches/${church.value.ID}`)
  } catch (error) {
    console.error('Error saving church:', error)
    snackbar.add({
      severity: 'error',
      summary: 'Errore',
      detail: error.message || 'Errore nel salvataggio della chiesa',
      life: 3000
    })
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  loadChurch()
})
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
}

.page-header > div {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.back-button {
  margin-left: -0.5rem;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.banner-section {
  width: 100%;
  margin-bottom: 1.5rem;
  border-radius: 8px;
  overflow: hidden;
}

.banner-image-container {
  position: relative;
  width: 100%;
  height: 300px;
  background-color: #f5f5f5;
}

.banner-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.banner-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.banner-image-container:hover .banner-overlay {
  opacity: 1;
}

.banner-placeholder {
  width: 100%;
  height: 300px;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  cursor: pointer;
  border: 2px dashed #cbd5e1;
  transition: all 0.3s ease;
}

.banner-placeholder:hover {
  background-color: #e2e8f0;
  border-color: #94a3b8;
}

.banner-placeholder p {
  margin: 0;
  color: #64748b;
  font-size: 0.95rem;
}

.form-grid {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem 0;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.field label {
  font-weight: 600;
  color: #2c3e50;
}

.field-group {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 1rem;
}

.form-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  padding-top: 1rem;
  border-top: 1px solid #e2e8f0;
  margin-top: 0.5rem;
}

.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  padding: 4rem 1rem;
  text-align: center;
}

.error-state h2 {
  color: #2c3e50;
}

@media (max-width: 768px) {
  .banner-image-container,
  .banner-placeholder {
    height: 200px;
  }

  .field-group {
    grid-template-columns: 1fr;
  }

  .form-actions {
    flex-direction: column-reverse;
  }

  .form-actions button {
    width: 100%;
  }
}

/* Fix Vuetify outlined variant white space */
:deep(.v-field__outline) {
  --v-field-padding-top: 8px;
  --v-field-padding-bottom: 8px;
}

:deep(.v-field--variant-outlined) {
  --v-field-padding-top: 8px;
}

:deep(.v-field__input) {
  padding-top: 8px !important;
  padding-bottom: 8px !important;
  min-height: 40px !important;
}

:deep(.v-field--variant-outlined .v-field__outline__start) {
  flex: 0 0 8px;
}
</style>
