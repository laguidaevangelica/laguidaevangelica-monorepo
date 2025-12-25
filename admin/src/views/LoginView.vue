<template>
  <div class="login-container">
    <v-card class="login-card" elevation="8">
      <div class="login-header">
        <v-icon size="64" color="white">mdi-office-building</v-icon>
        <h1>La Guida Evangelica</h1>
        <p>Pannello di Amministrazione</p>
      </div>

      <v-card-text class="login-content">
        <p class="login-description">
          Accedi con il tuo account Google per gestire le chiese e gli utenti
          della piattaforma.
        </p>

        <v-alert v-if="error" type="error" variant="tonal" class="mb-4">
          {{ error }}
        </v-alert>

        <v-btn
          block
          size="large"
          color="#4285f4"
          prepend-icon="mdi-google"
          :loading="loading"
          @click="handleGoogleLogin"
          class="google-button"
        >
          Accedi con Google
        </v-btn>

        <v-divider class="my-6" />

        <v-sheet class="login-info" color="grey-lighten-4" rounded>
          <p><strong>Profili disponibili:</strong></p>
          <ul>
            <li>Gestore Chiesa - Gestisce chiese assegnate</li>
            <li>Gestore Regionale - Gestisce chiese della regione</li>
            <li>Gestore Nazionale - Gestisce tutte le chiese</li>
            <li>Admin - Crea gestori e gestisce tutto</li>
            <li>Super Admin - Accesso completo</li>
          </ul>
        </v-sheet>
      </v-card-text>

      <v-card-actions class="login-footer">
        <small>
          Accedendo accetti i termini di servizio e l'informativa sulla privacy
        </small>
      </v-card-actions>
    </v-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(false)
const error = ref('')

async function handleGoogleLogin() {
  loading.value = true
  error.value = ''

  try {
    await authStore.signInWithGoogle()
    // Il redirect verrà gestito dal callback OAuth
  } catch (err) {
    console.error('Login error:', err)
    error.value = 'Errore durante l\'accesso. Riprova più tardi.'
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem;
}

.login-card {
  width: 100%;
  max-width: 500px;
}

.login-header {
  text-align: center;
  padding: 2rem 2rem 1.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.login-header h1 {
  margin: 1rem 0 0.5rem;
  font-size: 1.75rem;
  font-weight: 600;
}

.login-header p {
  margin: 0;
  opacity: 0.9;
  font-size: 1rem;
}

.login-content {
  padding: 2rem !important;
}

.login-description {
  text-align: center;
  color: #64748b;
  margin-bottom: 2rem;
  line-height: 1.6;
}

.google-button {
  text-transform: none;
  font-weight: 500;
  letter-spacing: 0;
}

.login-info {
  padding: 1rem 1.25rem;
}

.login-info p {
  margin: 0 0 0.5rem;
  color: #2c3e50;
  font-size: 0.9rem;
}

.login-info ul {
  margin: 0;
  padding-left: 1.5rem;
  color: #64748b;
  font-size: 0.85rem;
  line-height: 1.8;
}

.login-footer {
  justify-content: center;
  padding: 1.5rem;
  color: #94a3b8;
}

@media (max-width: 600px) {
  .login-container {
    padding: 1rem;
  }

  .login-header h1 {
    font-size: 1.5rem;
  }
}
</style>
