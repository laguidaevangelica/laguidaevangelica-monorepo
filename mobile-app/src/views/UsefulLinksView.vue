<template>
  <v-container>
    <v-card>
      <v-card-title class="text-h5 font-weight-bold bg-primary">
        <v-icon class="mr-2">mdi-link-variant</v-icon>
        Link Utili
      </v-card-title>

      <v-divider></v-divider>

      <v-card-text class="pa-6">
        <p class="text-body-1 mb-6">
          Seguici sui nostri canali social e scopri di più sul progetto
        </p>

        <v-list>
          <!-- Sito Web Ufficiale -->
          <v-list-item
            href="https://www.laguidaevangelica.it/"
            target="_blank"
          >
            <template v-slot:prepend>
              <v-avatar color="primary">
                <v-icon color="white">mdi-web</v-icon>
              </v-avatar>
            </template>
            <v-list-item-title class="font-weight-bold">Sito Web Ufficiale</v-list-item-title>
            <v-list-item-subtitle>
              laguidaevangelica.it
            </v-list-item-subtitle>
            <template v-slot:append>
              <v-icon>mdi-open-in-new</v-icon>
            </template>
          </v-list-item>

          <v-divider class="my-2"></v-divider>

          <!-- Canale YouTube -->
          <v-list-item
            href="https://www.youtube.com/@LaGuidaEvangelica"
            target="_blank"
          >
            <template v-slot:prepend>
              <v-avatar color="red">
                <v-icon color="white">mdi-youtube</v-icon>
              </v-avatar>
            </template>
            <v-list-item-title class="font-weight-bold">Canale YouTube</v-list-item-title>
            <v-list-item-subtitle>
              La Guida Evangelica
            </v-list-item-subtitle>
            <template v-slot:append>
              <v-icon>mdi-open-in-new</v-icon>
            </template>
          </v-list-item>

          <v-divider class="my-2"></v-divider>

          <!-- Pagina Facebook -->
          <v-list-item
            href="https://www.facebook.com/ProgettoGuidaEvangelica/about"
            target="_blank"
          >
            <template v-slot:prepend>
              <v-avatar color="blue">
                <v-icon color="white">mdi-facebook</v-icon>
              </v-avatar>
            </template>
            <v-list-item-title class="font-weight-bold">Pagina Facebook</v-list-item-title>
            <v-list-item-subtitle>
              Seguici sui social
            </v-list-item-subtitle>
            <template v-slot:append>
              <v-icon>mdi-open-in-new</v-icon>
            </template>
          </v-list-item>

          <v-divider class="my-2"></v-divider>

          <!-- Instagram -->
          <v-list-item
            href="https://www.instagram.com/missionecristoregna/"
            target="_blank"
          >
            <template v-slot:prepend>
              <v-avatar color="pink">
                <v-icon color="white">mdi-instagram</v-icon>
              </v-avatar>
            </template>
            <v-list-item-title class="font-weight-bold">Instagram</v-list-item-title>
            <v-list-item-subtitle>
              Missione Cristoregna - Foto e Video
            </v-list-item-subtitle>
            <template v-slot:append>
              <v-icon>mdi-open-in-new</v-icon>
            </template>
          </v-list-item>

          <v-divider class="my-2"></v-divider>

          <!-- Cristo Regna -->
          <v-list-item
            href="http://www.cristoregna.org/"
            target="_blank"
          >
            <template v-slot:prepend>
              <v-avatar color="green">
                <v-icon color="white">mdi-web</v-icon>
              </v-avatar>
            </template>
            <v-list-item-title class="font-weight-bold">Cristo Regna</v-list-item-title>
            <v-list-item-subtitle>
              cristoregna.org
            </v-list-item-subtitle>
            <template v-slot:append>
              <v-icon>mdi-open-in-new</v-icon>
            </template>
          </v-list-item>

          <v-divider class="my-2"></v-divider>

          <!-- Privacy Policy -->
          <v-list-item
            href="https://www.laguidaevangelica.it/privacy-policy-e-cookie-policy/"
            target="_blank"
          >
            <template v-slot:prepend>
              <v-avatar color="grey-darken-1">
                <v-icon color="white">mdi-shield-account</v-icon>
              </v-avatar>
            </template>
            <v-list-item-title class="font-weight-bold">Privacy Policy</v-list-item-title>
            <v-list-item-subtitle>
              Informativa sulla privacy
            </v-list-item-subtitle>
            <template v-slot:append>
              <v-icon>mdi-open-in-new</v-icon>
            </template>
          </v-list-item>
        </v-list>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script setup>
// No logic needed for this static page
</script>
