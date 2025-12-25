<template>
  <v-container>
    <v-card>
      <v-card-title class="text-h5 font-weight-bold">
        <v-icon class="mr-2" color="error">mdi-heart</v-icon>
        Chiese Preferite
      </v-card-title>

      <v-divider></v-divider>

      <v-list v-if="favoriteChurches.length > 0">
        <template v-for="(church, index) in favoriteChurches" :key="church.ID">
          <v-list-item @click="$router.push(`/church/${church.ID}`)">
            <template v-slot:prepend>
              <v-avatar color="error" size="56">
                <v-icon color="white" size="32">mdi-heart</v-icon>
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
                icon="mdi-heart-remove"
                variant="text"
                color="error"
                @click.stop="removeFavorite(church.ID)"
              ></v-btn>
            </template>
          </v-list-item>

          <v-divider v-if="index < favoriteChurches.length - 1"></v-divider>
        </template>
      </v-list>

      <v-card-text v-else class="text-center py-8">
        <v-icon size="64" color="grey-lighten-1">mdi-heart-outline</v-icon>
        <p class="text-h6 text-grey mt-4">
          Nessuna chiesa nei preferiti
        </p>
        <p class="text-body-2 text-grey">
          Aggiungi chiese ai preferiti per ritrovarle facilmente qui
        </p>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useFavoritesStore } from '@/stores/favorites'

const favoritesStore = useFavoritesStore()

const favoriteChurches = computed(() => favoritesStore.favoriteChurches)

onMounted(async () => {
  await favoritesStore.loadFavorites()
})

async function removeFavorite(churchId) {
  await favoritesStore.removeFavorite(churchId)
}
</script>
