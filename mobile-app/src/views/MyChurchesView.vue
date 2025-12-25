<template>
  <v-container>
    <v-card>
      <v-card-title class="text-h5 font-weight-bold">
        <v-icon class="mr-2">mdi-church</v-icon>
        Le Mie Chiese
      </v-card-title>

      <v-divider></v-divider>

      <v-list v-if="churches.length > 0">
        <template v-for="(church, index) in churches" :key="church.ID">
          <v-list-item @click="$router.push(`/church/${church.ID}`)">
            <template v-slot:prepend>
              <v-avatar color="primary" size="56">
                <v-icon color="white" size="32">mdi-church</v-icon>
              </v-avatar>
            </template>

            <v-list-item-title class="text-h6 font-weight-medium">
              {{ church.NOME }}
            </v-list-item-title>
            <v-list-item-subtitle>
              {{ church.CITTA }}, {{ church.PROVINCIA }}
            </v-list-item-subtitle>

            <template v-slot:append>
              <v-btn
                icon="mdi-pencil"
                variant="text"
                color="primary"
                @click.stop="$router.push(`/church/${church.ID}/edit`)"
              ></v-btn>
            </template>
          </v-list-item>

          <v-divider v-if="index < churches.length - 1"></v-divider>
        </template>
      </v-list>

      <v-card-text v-else-if="!loading" class="text-center py-8">
        <v-icon size="64" color="grey-lighten-1">mdi-church-outline</v-icon>
        <p class="text-h6 text-grey mt-4">
          Non sei amministratore di nessuna chiesa
        </p>
        <p class="text-body-2 text-grey">
          Contatta l'amministratore per richiedere l'accesso
        </p>
      </v-card-text>

      <v-progress-circular
        v-if="loading"
        indeterminate
        color="primary"
        class="d-block mx-auto my-8"
      ></v-progress-circular>
    </v-card>
  </v-container>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useChurchesStore } from '@/stores/churches'
import { useAuthStore } from '@/stores/auth'
import { Icon } from '@iconify/vue'

const churchesStore = useChurchesStore()
const authStore = useAuthStore()

const churches = ref([])
const loading = ref(false)

onMounted(async () => {
  await loadMyChurches()
})

async function loadMyChurches() {
  if (!authStore.user) return

  loading.value = true
  try {
    churches.value = await churchesStore.getUserChurches(authStore.user.id)
  } catch (error) {
    console.error('Error loading churches:', error)
  } finally {
    loading.value = false
  }
}
</script>
