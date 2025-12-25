<template>
  <v-container class="fill-height login-container" fluid>
    <v-row align="center" justify="center">
      <v-col cols="12" sm="8" md="6" lg="4" class="text-center">
        <!-- Logo -->
        <v-img
          src="/logo.png"
          alt="La Guida Evangelica"
          max-width="200"
          class="mx-auto mb-8"
        ></v-img>

        <!-- Titolo -->
        <h1 class="text-h3 font-weight-bold mb-4 text-white">
          La Guida Evangelica
        </h1>

        <p class="text-h6 mb-12 text-white">
          Scopri le chiese evangeliche nella tua zona
        </p>

        <!-- Pulsante Accedi con Google -->
        <v-btn
          color="white"
          variant="flat"
          size="x-large"
          block
          :loading="loading"
          @click="signInWithGoogle"
          class="mb-4 google-btn"
          rounded="lg"
        >
          <v-icon class="mr-2" color="#F8B022">mdi-google</v-icon>
          <span style="color: #F8B022; font-weight: 600;">Accedi con Google</span>
        </v-btn>

        <!-- Pulsante Accedi senza autenticazione -->
        <v-btn
          color="white"
          variant="outlined"
          size="x-large"
          block
          @click="continueWithoutAuth"
          rounded="lg"
          class="white-outlined-btn"
        >
          <span style="color: white; font-weight: 600;">Accedi senza autenticarti</span>
        </v-btn>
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

async function signInWithGoogle() {
  loading.value = true
  try {
    await authStore.signIn()
  } catch (error) {
    console.error('Error signing in:', error)
  } finally {
    loading.value = false
  }
}

function continueWithoutAuth() {
  router.push('/')
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  background: #F8B022;
}

.google-btn {
  background-color: white !important;
}

.white-outlined-btn {
  border-color: white !important;
}
</style>
