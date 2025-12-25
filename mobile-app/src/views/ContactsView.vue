<template>
  <v-container class="fill-height pa-0">
    <v-card class="d-flex flex-column" style="height: 100%; width: 100%;">
      <v-card-title class="text-h5 font-weight-bold bg-primary flex-shrink-0">
        <v-icon class="mr-2">mdi-email</v-icon>
        Contatti
      </v-card-title>

      <v-divider></v-divider>

      <v-card-text class="pa-6 overflow-y-auto flex-grow-1">
        <!-- Informazioni App Section -->
        <div class="text-center mb-6">
          <v-chip color="primary" size="large" class="mb-4">
            Informazioni App
          </v-chip>
        </div>

        <v-list class="mb-6">
          <!-- Telefono -->
          <v-list-item
            href="tel:+393473545895"
            class="mb-2"
          >
            <template v-slot:prepend>
              <v-avatar color="blue">
                <v-icon color="white">mdi-phone</v-icon>
              </v-avatar>
            </template>
            <v-list-item-title class="font-weight-bold">Telefono</v-list-item-title>
            <v-list-item-subtitle>
              +39 347 354 5895
            </v-list-item-subtitle>
            <template v-slot:append>
              <v-icon>mdi-chevron-right</v-icon>
            </template>
          </v-list-item>

          <v-divider class="my-3"></v-divider>

          <!-- Email -->
          <v-list-item
            href="mailto:info@laguidaevangelica.it"
            class="mb-2"
          >
            <template v-slot:prepend>
              <v-avatar color="red">
                <v-icon color="white">mdi-email</v-icon>
              </v-avatar>
            </template>
            <v-list-item-title class="font-weight-bold">Email</v-list-item-title>
            <v-list-item-subtitle>
              info@laguidaevangelica.it
            </v-list-item-subtitle>
            <template v-slot:append>
              <v-icon>mdi-chevron-right</v-icon>
            </template>
          </v-list-item>

          <v-divider class="my-3"></v-divider>

          <!-- Indirizzo -->
          <v-list-item
            href="https://maps.google.com/?q=Viale+Santa+Panagia+183,+96100+Siracusa"
            target="_blank"
            class="mb-2"
          >
            <template v-slot:prepend>
              <v-avatar color="green">
                <v-icon color="white">mdi-map-marker</v-icon>
              </v-avatar>
            </template>
            <v-list-item-title class="font-weight-bold">Indirizzo</v-list-item-title>
            <v-list-item-subtitle>
              Viale Santa Panagia 183<br>
              96100 Siracusa
            </v-list-item-subtitle>
            <template v-slot:append>
              <v-icon>mdi-chevron-right</v-icon>
            </template>
          </v-list-item>
        </v-list>

        <v-divider class="my-6"></v-divider>

        <!-- Assistenza App Section -->
        <div class="text-center mb-6">
          <v-chip color="secondary" size="large" class="mb-4">
            Assistenza App
          </v-chip>
        </div>

        <v-list class="mb-6">
          <!-- Supporto Tecnico -->
          <v-list-item
            href="mailto:scarioti@gmail.com"
            class="mb-2"
          >
            <template v-slot:prepend>
              <v-avatar color="purple">
                <v-icon color="white">mdi-email</v-icon>
              </v-avatar>
            </template>
            <v-list-item-title class="font-weight-bold">Supporto Tecnico</v-list-item-title>
            <v-list-item-subtitle>
              scarioti@gmail.com
            </v-list-item-subtitle>
            <template v-slot:append>
              <v-icon>mdi-chevron-right</v-icon>
            </template>
          </v-list-item>
        </v-list>

        <v-alert
          type="info"
          variant="tonal"
          class="mb-4"
        >
          <p class="text-body-2 mb-2">
            <strong>Per informazioni, segnalazioni o richieste di assistenza</strong>,
            utilizza uno dei canali di contatto sopra indicati.
          </p>
          <p class="text-body-2 mb-0">
            Ti risponderemo il prima possibile!
          </p>
        </v-alert>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script setup>
// No additional logic needed for this static contact page
</script>
