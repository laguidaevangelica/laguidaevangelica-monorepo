<template>
  <div class="church-edit-view">
    <!-- Header with Back Button -->
    <div class="edit-header">
      <v-btn
        icon="mdi-arrow-left"
        variant="text"
        @click="$router.back()"
        class="back-btn"
      ></v-btn>
      <h1 class="edit-title">Modifica Chiesa</h1>
      <v-btn
        icon="mdi-content-save"
        variant="text"
        :loading="saving"
        :disabled="!valid"
        @click="save"
        class="save-btn"
      ></v-btn>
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

    <!-- Form Content -->
    <div class="edit-content">
      <v-form ref="formRef" v-model="valid">
          <v-text-field
            v-model="form.NOME"
            label="Nome Chiesa"
            variant="outlined"
            density="compact"
            :rules="[rules.required]"
            hide-details="auto"
            class="mb-3"
          ></v-text-field>

          <v-text-field
            v-model="form.INDIRIZZO"
            label="Indirizzo"
            variant="outlined"
            density="compact"
            :rules="[rules.required]"
            hide-details="auto"
            class="mb-3"
          ></v-text-field>

          <v-row>
            <v-col cols="12" md="4">
              <v-text-field
                v-model="form.CAP"
                label="CAP"
                variant="outlined"
                density="compact"
                hide-details="auto"
                class="mb-3"
              ></v-text-field>
            </v-col>
            <v-col cols="12" md="8">
              <v-text-field
                v-model="form.CITTA"
                label="Città"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
                hide-details="auto"
                class="mb-3"
              ></v-text-field>
            </v-col>
          </v-row>

          <v-row>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="form.PROVINCIA"
                label="Provincia"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
                hide-details="auto"
                class="mb-3"
              ></v-text-field>
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="form.REGIONE"
                label="Regione"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
                hide-details="auto"
                class="mb-3"
              ></v-text-field>
            </v-col>
          </v-row>

          <!-- Metadata Fields -->
          <v-divider class="my-4"></v-divider>
          <h3 class="text-h6 mb-4">Informazioni Aggiuntive</h3>

        <div v-for="variable in availableVariables" :key="variable.ID" class="mb-4">
          <v-text-field
            v-if="variable.TYPE === 'text'"
            v-model="metadataForm[variable.ID]"
            :label="variable.VAR_NAME"
            variant="outlined"
            rounded
          ></v-text-field>

          <v-textarea
            v-else-if="variable.TYPE === 'textarea'"
            v-model="metadataForm[variable.ID]"
            :label="variable.VAR_NAME"
            variant="outlined"
            rounded
            rows="3"
          ></v-textarea>
        </div>
      </v-form>
    </div>

    <!-- Snackbar -->
    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
    >
      {{ snackbar.text }}
    </v-snackbar>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useChurchesStore } from '@/stores/churches'
import { useAuthStore } from '@/stores/auth'
import { supabase } from '@/lib/supabase'

const route = useRoute()
const router = useRouter()
const churchesStore = useChurchesStore()
const authStore = useAuthStore()

const formRef = ref(null)
const valid = ref(false)
const saving = ref(false)
const uploadingImage = ref(false)
const deletingImage = ref(false)
const bannerImageUrl = ref(null)
const bannerMetadata = ref(null)
const fileInput = ref(null)

const form = ref({
  NOME: '',
  INDIRIZZO: '',
  CAP: '',
  CITTA: '',
  PROVINCIA: '',
  REGIONE: ''
})

const metadataForm = ref({})
const availableVariables = ref([])

const snackbar = ref({
  show: false,
  text: '',
  color: 'success'
})

const rules = {
  required: value => !!value || 'Campo obbligatorio'
}

onMounted(async () => {
  await loadChurch()
  await loadAvailableVariables()
})

async function loadChurch() {
  try {
    const id = route.params.id
    const church = await churchesStore.getChurchById(id)
    form.value = { ...church }

    const metadata = await churchesStore.getChurchMetadata(id)
    metadata.forEach(m => {
      metadataForm.value[m.VAR_ID] = m.VAR_VALUE
    })

    // Load banner image
    await loadBannerImage()
  } catch (error) {
    console.error('Error loading church:', error)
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
    snackbar.value = {
      show: true,
      text: 'Il file deve essere un\'immagine',
      color: 'error'
    }
    return
  }

  // Validate file size (max 5MB)
  if (file.size > 5 * 1024 * 1024) {
    snackbar.value = {
      show: true,
      text: 'L\'immagine non può superare i 5MB',
      color: 'error'
    }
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

    snackbar.value = {
      show: true,
      text: 'Immagine caricata con successo',
      color: 'success'
    }

    // Reload banner image
    await loadBannerImage()
  } catch (error) {
    console.error('Error uploading image:', error)
    snackbar.value = {
      show: true,
      text: error.message || 'Errore nel caricamento dell\'immagine',
      color: 'error'
    }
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

    snackbar.value = {
      show: true,
      text: 'Immagine eliminata con successo',
      color: 'success'
    }

    bannerImageUrl.value = null
    bannerMetadata.value = null
  } catch (error) {
    console.error('Error deleting image:', error)
    snackbar.value = {
      show: true,
      text: error.message || 'Errore nell\'eliminazione dell\'immagine',
      color: 'error'
    }
  } finally {
    deletingImage.value = false
  }
}

async function loadAvailableVariables() {
  try {
    const { data, error } = await supabase
      .from('variables')
      .select('*')
      .eq('SHOW_IN_GUI', true)
      .order('ORDER')

    if (error) throw error
    availableVariables.value = data || []
  } catch (error) {
    console.error('Error loading variables:', error)
  }
}

async function save() {
  if (!valid.value) return

  saving.value = true
  try {
    const id = route.params.id

    // Update church basic info
    await churchesStore.updateChurch(id, {
      NOME: form.value.NOME,
      INDIRIZZO: form.value.INDIRIZZO,
      CAP: form.value.CAP,
      CITTA: form.value.CITTA,
      PROVINCIA: form.value.PROVINCIA,
      REGIONE: form.value.REGIONE
    })

    // Update metadata
    const metadata = []
    Object.keys(metadataForm.value).forEach(varId => {
      if (metadataForm.value[varId]) {
        metadata.push({
          VAR_ID: parseInt(varId),
          VAR_VALUE: metadataForm.value[varId]
        })
      }
    })

    if (metadata.length > 0) {
      await churchesStore.updateChurchMetadata(id, metadata, authStore.user.id)
    }

    snackbar.value = {
      show: true,
      text: 'Chiesa aggiornata con successo',
      color: 'success'
    }

    setTimeout(() => {
      router.push(`/church/${id}`)
    }, 1500)
  } catch (error) {
    console.error('Error saving church:', error)
    snackbar.value = {
      show: true,
      text: 'Errore durante il salvataggio',
      color: 'error'
    }
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.church-edit-view {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #f5f7fa;
}

/* Header */
.edit-header {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  position: sticky;
  top: 0;
  z-index: 10;
}

.back-btn {
  margin-right: 8px;
}

.edit-title {
  flex: 1;
  font-size: 1.25rem;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0;
}

.save-btn {
  color: #667eea;
}

/* Banner Section */
.banner-section {
  width: 100%;
  background: white;
}

.banner-image-container {
  position: relative;
  width: 100%;
  height: 250px;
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

.banner-image-container:active .banner-overlay {
  opacity: 1;
}

.banner-placeholder {
  width: 100%;
  height: 250px;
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

.banner-placeholder:active {
  background-color: #e2e8f0;
  border-color: #94a3b8;
}

.banner-placeholder p {
  margin: 0;
  color: #64748b;
  font-size: 0.95rem;
  padding: 0 20px;
  text-align: center;
}

/* Content */
.edit-content {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  -webkit-overflow-scrolling: touch;
}

.edit-content :deep(.v-text-field),
.edit-content :deep(.v-textarea) {
  background: white;
}

.edit-content :deep(.v-input__control) {
  border-radius: 12px;
}

/* Fix Vuetify outlined variant white space */
.edit-content :deep(.v-field__outline) {
  --v-field-padding-top: 8px;
  --v-field-padding-bottom: 8px;
}

.edit-content :deep(.v-field--variant-outlined) {
  --v-field-padding-top: 8px;
}

.edit-content :deep(.v-field__input) {
  padding-top: 8px !important;
  padding-bottom: 8px !important;
  min-height: 40px !important;
}

.edit-content :deep(.v-field--variant-outlined .v-field__outline__start) {
  flex: 0 0 8px;
}
</style>
