<template>
  <v-container class="fill-height">
    <v-row justify="center" align="center">
      <v-col cols="12" sm="8" md="6">
        <v-card class="pa-4">
          <v-card-title class="text-h5 text-center mb-4">
            <v-icon size="64" color="warning" class="mb-2">mdi-alert-circle</v-icon>
            <div>Accesso Non Autorizzato</div>
          </v-card-title>

          <v-card-text class="text-center">
            <p class="text-body-1 mb-4">
              Il tuo account non ha i permessi necessari per accedere a questa applicazione.
            </p>
            <p class="text-body-2 text-medium-emphasis mb-4">
              Per poter utilizzare il sistema di gestione, devi avere almeno un ruolo assegnato da un amministratore.
            </p>
            <v-divider class="my-4"></v-divider>
            <p class="text-body-2">
              Se ritieni di dover avere accesso, contatta un amministratore del sistema.
            </p>
          </v-card-text>

          <v-card-actions class="justify-center">
            <v-btn
              color="primary"
              variant="elevated"
              @click="handleSignOut"
              :loading="loading"
            >
              <v-icon left>mdi-logout</v-icon>
              Esci
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()
const loading = ref(false)

const handleSignOut = async () => {
  loading.value = true
  try {
    await authStore.signOut()
    router.push('/login')
  } catch (error) {
    console.error('Error signing out:', error)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.fill-height {
  min-height: 100vh;
}
</style>
