<template>
  <v-app>
    <v-snackbar-queue />
    <div v-if="authStore.loading" class="loading-container">
      <v-progress-circular indeterminate color="primary" size="64" />
    </div>
    <router-view v-else />
  </v-app>
</template>

<script setup>
import { onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

onMounted(async () => {
  await authStore.initialize()
})
</script>

<style>
.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
}
</style>
