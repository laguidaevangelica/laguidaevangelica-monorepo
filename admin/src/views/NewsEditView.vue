<template>
  <div>
    <v-row class="mb-4">
      <v-col>
        <div class="d-flex align-center">
          <v-btn
            icon="mdi-arrow-left"
            variant="text"
            @click="$router.back()"
            class="mr-2"
          />
          <div>
            <h1 class="text-h4 mb-2">{{ isNew ? 'Nuova News' : 'Modifica News' }}</h1>
            <p class="text-medium-emphasis">{{ isNew ? 'Crea una nuova news' : 'Modifica la news esistente' }}</p>
          </div>
        </div>
      </v-col>
    </v-row>

    <v-card>
      <v-card-text>
        <v-form ref="formRef">
          <v-text-field
            v-model="form.title"
            label="Titolo"
            :rules="[v => !!v || 'Il titolo è obbligatorio']"
            variant="outlined"
            class="mb-4"
          />

          <div class="mb-4">
            <label class="text-subtitle-2 mb-2 d-block">Immagine in Evidenza</label>
            <div v-if="imagePreview" class="mb-3">
              <v-img
                :src="imagePreview"
                max-height="300"
                max-width="600"
                class="rounded"
              />
              <v-btn
                color="error"
                variant="text"
                size="small"
                class="mt-2"
                @click="removeImage"
              >
                Rimuovi Immagine
              </v-btn>
            </div>
            <v-file-input
              v-model="imageFile"
              accept="image/*"
              label="Carica immagine"
              variant="outlined"
              prepend-icon="mdi-camera"
              @update:model-value="handleImageChange"
            />
          </div>

          <div class="mb-4">
            <label class="text-subtitle-2 mb-2 d-block">Contenuto</label>
            <div class="editor-wrapper">
              <div v-if="editor" class="editor-toolbar">
                <v-btn-group density="compact" variant="outlined">
                  <v-btn
                    :class="{ 'is-active': editor.isActive('bold') }"
                    @click="editor.chain().focus().toggleBold().run()"
                    icon="mdi-format-bold"
                    size="small"
                  />
                  <v-btn
                    :class="{ 'is-active': editor.isActive('italic') }"
                    @click="editor.chain().focus().toggleItalic().run()"
                    icon="mdi-format-italic"
                    size="small"
                  />
                  <v-btn
                    :class="{ 'is-active': editor.isActive('strike') }"
                    @click="editor.chain().focus().toggleStrike().run()"
                    icon="mdi-format-strikethrough"
                    size="small"
                  />
                </v-btn-group>

                <v-btn-group density="compact" variant="outlined" class="ml-2">
                  <v-btn
                    :class="{ 'is-active': editor.isActive('heading', { level: 1 }) }"
                    @click="editor.chain().focus().toggleHeading({ level: 1 }).run()"
                    size="small"
                  >
                    H1
                  </v-btn>
                  <v-btn
                    :class="{ 'is-active': editor.isActive('heading', { level: 2 }) }"
                    @click="editor.chain().focus().toggleHeading({ level: 2 }).run()"
                    size="small"
                  >
                    H2
                  </v-btn>
                  <v-btn
                    :class="{ 'is-active': editor.isActive('heading', { level: 3 }) }"
                    @click="editor.chain().focus().toggleHeading({ level: 3 }).run()"
                    size="small"
                  >
                    H3
                  </v-btn>
                </v-btn-group>

                <v-btn-group density="compact" variant="outlined" class="ml-2">
                  <v-btn
                    :class="{ 'is-active': editor.isActive('bulletList') }"
                    @click="editor.chain().focus().toggleBulletList().run()"
                    icon="mdi-format-list-bulleted"
                    size="small"
                  />
                  <v-btn
                    :class="{ 'is-active': editor.isActive('orderedList') }"
                    @click="editor.chain().focus().toggleOrderedList().run()"
                    icon="mdi-format-list-numbered"
                    size="small"
                  />
                </v-btn-group>

                <v-btn-group density="compact" variant="outlined" class="ml-2">
                  <v-btn
                    @click="editor.chain().focus().undo().run()"
                    :disabled="!editor.can().undo()"
                    icon="mdi-undo"
                    size="small"
                  />
                  <v-btn
                    @click="editor.chain().focus().redo().run()"
                    :disabled="!editor.can().redo()"
                    icon="mdi-redo"
                    size="small"
                  />
                </v-btn-group>
              </div>
              <editor-content :editor="editor" class="editor-content" />
            </div>
          </div>

          <v-switch
            v-model="form.published"
            label="Pubblica"
            color="success"
            hide-details
            class="mb-4"
          />

          <div class="d-flex justify-end gap-2">
            <v-btn @click="$router.back()">Annulla</v-btn>
            <v-btn
              color="primary"
              :loading="saving"
              @click="saveNews"
            >
              Salva
            </v-btn>
          </div>
        </v-form>
      </v-card-text>
    </v-card>

    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      :timeout="3000"
    >
      {{ snackbar.text }}
    </v-snackbar>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const newsId = computed(() => route.params.id)
const isNew = computed(() => route.name === 'NewsCreate' || !newsId.value)

const formRef = ref(null)
const saving = ref(false)
const imageFile = ref(null)
const imagePreview = ref(null)
const existingImage = ref(null)

const form = ref({
  title: '',
  content: '',
  featured_image: null,
  published: false
})

const snackbar = ref({
  show: false,
  text: '',
  color: 'success'
})

const editor = useEditor({
  extensions: [
    StarterKit,
    Placeholder.configure({
      placeholder: 'Scrivi il contenuto della news...'
    })
  ],
  content: form.value.content,
  onUpdate: ({ editor }) => {
    form.value.content = editor.getHTML()
  }
})

onMounted(async () => {
  if (!isNew.value) {
    await loadNews()
  }
})

onBeforeUnmount(() => {
  if (editor.value) {
    editor.value.destroy()
  }
})

async function loadNews() {
  try {
    const { data, error } = await supabase
      .from('news')
      .select('*')
      .eq('id', newsId.value)
      .single()

    if (error) throw error

    form.value = {
      title: data.title,
      content: data.content,
      featured_image: data.featured_image,
      published: data.published
    }

    if (data.featured_image) {
      existingImage.value = data.featured_image
      imagePreview.value = getImageUrl(data.featured_image)
    }

    if (editor.value) {
      editor.value.commands.setContent(data.content)
    }
  } catch (error) {
    console.error('Error loading news:', error)
    snackbar.value = {
      show: true,
      text: 'Errore nel caricamento della news',
      color: 'error'
    }
  }
}

function handleImageChange(file) {
  console.log('handleImageChange called', file)

  if (file) {
    console.log('Reading file:', file.name)
    const reader = new FileReader()
    reader.onload = (e) => {
      imagePreview.value = e.target.result
      console.log('Image preview set')
    }
    reader.readAsDataURL(file)
  }
}

async function resizeImage(file, maxWidth = 1200, maxHeight = 800, quality = 0.85) {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        let width = img.width
        let height = img.height

        // Calculate new dimensions
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width)
            width = maxWidth
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height)
            height = maxHeight
          }
        }

        canvas.width = width
        canvas.height = height

        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)

        canvas.toBlob(
          (blob) => {
            // Create a new File object from the blob
            const resizedFile = new File([blob], file.name, {
              type: file.type,
              lastModified: Date.now()
            })
            console.log(`Image resized from ${img.width}x${img.height} to ${width}x${height}`)
            console.log(`File size reduced from ${(file.size / 1024).toFixed(2)}KB to ${(resizedFile.size / 1024).toFixed(2)}KB`)
            resolve(resizedFile)
          },
          file.type,
          quality
        )
      }
      img.src = e.target.result
    }
    reader.readAsDataURL(file)
  })
}

function removeImage() {
  imageFile.value = null
  imagePreview.value = null
  form.value.featured_image = null
  existingImage.value = null
}

async function uploadImage(newsIdForFilename) {
  console.log('uploadImage called', { imageFile: imageFile.value, newsIdForFilename })

  if (!imageFile.value) {
    console.log('No image file to upload, returning existing:', existingImage.value)
    return existingImage.value
  }

  // Resize image before upload
  console.log('Resizing image...')
  const file = await resizeImage(imageFile.value)
  console.log('Uploading file:', file.name, 'Size:', file.size)

  const fileExt = file.name.split('.').pop()
  const timestamp = Date.now()
  const fileName = `news_${newsIdForFilename || 'new'}_${timestamp}.${fileExt}`
  const filePath = fileName

  console.log('Uploading to path:', filePath)

  const { error: uploadError } = await supabase.storage
    .from('newsimages')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false
    })

  if (uploadError) {
    console.error('Upload error:', uploadError)
    throw uploadError
  }

  console.log('Upload successful:', filePath)

  // Delete old image if exists and is different
  if (existingImage.value && existingImage.value !== filePath) {
    console.log('Deleting old image:', existingImage.value)
    const { error: deleteError } = await supabase.storage
      .from('newsimages')
      .remove([existingImage.value])

    if (deleteError) {
      console.warn('Error deleting old image:', deleteError)
    } else {
      console.log('Old image deleted successfully')
    }
  }

  return filePath
}

async function saveNews() {
  const { valid } = await formRef.value.validate()
  if (!valid) return

  saving.value = true
  console.log('saveNews called', { isNew: isNew.value, hasImage: !!imageFile.value })

  // Track if we're publishing for the first time
  const wasUnpublished = !isNew.value && !form.value.published
  const isPublishing = form.value.published

  try {
    let createdNewsId = null
    let featuredImagePath = null

    if (isNew.value) {
      // For new news: first create the record, then upload image with the ID
      const newsData = {
        title: form.value.title,
        content: form.value.content,
        published: form.value.published,
        created_by: authStore.user.id,
        updated_by: authStore.user.id
      }

      console.log('Inserting news:', newsData)

      const { data: newNews, error: insertError } = await supabase
        .from('news')
        .insert([newsData])
        .select()
        .single()

      if (insertError) throw insertError

      console.log('News created with ID:', newNews.id)
      createdNewsId = newNews.id

      // Now upload image with the news ID
      if (imageFile.value) {
        console.log('Has image, uploading...')
        featuredImagePath = await uploadImage(newNews.id)

        console.log('Image uploaded, updating news with path:', featuredImagePath)

        // Update the news with the image path
        const { error: updateError } = await supabase
          .from('news')
          .update({ featured_image: featuredImagePath })
          .eq('id', newNews.id)

        if (updateError) throw updateError

        console.log('News updated with image path')
      } else {
        console.log('No image to upload')
      }
    } else {
      // For existing news: upload image with existing ID
      featuredImagePath = form.value.featured_image

      if (imageFile.value) {
        featuredImagePath = await uploadImage(newsId.value)
      }

      const newsData = {
        title: form.value.title,
        content: form.value.content,
        featured_image: featuredImagePath,
        published: form.value.published,
        updated_by: authStore.user.id,
        updated_at: new Date().toISOString()
      }

      const { error } = await supabase
        .from('news')
        .update(newsData)
        .eq('id', newsId.value)

      if (error) throw error
    }

    // Send notification if publishing for the first time
    if (isPublishing && (isNew.value || wasUnpublished)) {
      console.log('News is being published, sending notification...')
      await sendNewsNotification(form.value.title, createdNewsId || newsId.value, featuredImagePath)
    }

    snackbar.value = {
      show: true,
      text: 'News salvata con successo',
      color: 'success'
    }

    setTimeout(() => {
      router.push('/news')
    }, 1000)
  } catch (error) {
    console.error('Error saving news:', error)
    snackbar.value = {
      show: true,
      text: 'Errore nel salvataggio della news',
      color: 'error'
    }
  } finally {
    saving.value = false
  }
}

async function sendNewsNotification(newsTitle, newsId, imagePath) {
  try {
    // Get image URL if available
    let imageUrl = null
    if (imagePath) {
      const { data } = supabase.storage
        .from('newsimages')
        .getPublicUrl(imagePath)
      imageUrl = data.publicUrl
    }

    // Create notification
    const { data: notification, error: notificationError } = await supabase
      .from('notifications')
      .insert({
        title: 'Nuova News Pubblicata',
        body: newsTitle,
        image_url: imageUrl,
        link_url: `/news/${newsId}`,
        target_audience: 'all',
        sent_by: authStore.user.id,
        status: 'draft'
      })
      .select()
      .single()

    if (notificationError) {
      console.error('Error creating notification:', notificationError)
      return
    }

    console.log('Notification created:', notification.id)

    // Send notification via Edge Function
    const { error: sendError } = await supabase.functions.invoke('send-notification', {
      body: {
        notificationId: notification.id
      }
    })

    if (sendError) {
      console.error('Error sending notification:', sendError)
    } else {
      console.log('Notification sent successfully')
    }
  } catch (error) {
    console.error('Error in sendNewsNotification:', error)
    // Don't throw - notification is not critical to news creation
  }
}

function getImageUrl(path) {
  if (!path) return ''
  const { data } = supabase.storage
    .from('newsimages')
    .getPublicUrl(path)
  return data.publicUrl
}
</script>

<style scoped>
.editor-wrapper {
  border: 1px solid rgba(0, 0, 0, 0.23);
  border-radius: 4px;
  overflow: hidden;
}

.editor-toolbar {
  padding: 8px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.12);
  background-color: #f5f5f5;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.editor-toolbar .v-btn.is-active {
  background-color: rgb(var(--v-theme-primary));
  color: white;
}

.editor-content {
  padding: 16px;
  min-height: 300px;
}

:deep(.ProseMirror) {
  outline: none;
  min-height: 300px;
}

:deep(.ProseMirror p.is-editor-empty:first-child::before) {
  color: #adb5bd;
  content: attr(data-placeholder);
  float: left;
  height: 0;
  pointer-events: none;
}

:deep(.ProseMirror h1) {
  font-size: 2em;
  font-weight: 700;
  margin-bottom: 0.5em;
}

:deep(.ProseMirror h2) {
  font-size: 1.5em;
  font-weight: 700;
  margin-bottom: 0.5em;
}

:deep(.ProseMirror h3) {
  font-size: 1.25em;
  font-weight: 700;
  margin-bottom: 0.5em;
}

:deep(.ProseMirror ul),
:deep(.ProseMirror ol) {
  padding-left: 1.5em;
  margin-bottom: 1em;
}

:deep(.ProseMirror p) {
  margin-bottom: 1em;
}
</style>
