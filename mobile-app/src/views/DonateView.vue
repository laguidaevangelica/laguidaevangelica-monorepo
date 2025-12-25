<template>
  <v-container fluid class="pa-0">
    <v-card flat class="fill-height" style="overflow-y: auto; max-height: 100vh;">
      <v-card-title class="text-h5 font-weight-bold bg-primary py-3">
        <v-icon class="mr-2">mdi-gift</v-icon>
        Sostieni il Progetto
      </v-card-title>

      <v-divider></v-divider>

      <v-card-text class="pa-4">
        <p class="text-subtitle-1 mb-2 font-weight-medium">
          Aiutaci a mantenere e migliorare questo servizio
        </p>

        <p class="text-body-2 mb-3">
          La Guida Evangelica è un progetto gratuito creato per aiutare le persone a trovare
          comunità evangeliche in tutta Italia. Il tuo sostegno ci aiuta a:
        </p>

        <v-list density="compact" class="mb-3">
          <v-list-item class="px-0 py-1">
            <template v-slot:prepend>
              <v-icon color="success" size="small">mdi-check-circle</v-icon>
            </template>
            <v-list-item-title class="text-body-2">App gratuita per tutti</v-list-item-title>
          </v-list-item>

          <v-list-item class="px-0 py-1">
            <template v-slot:prepend>
              <v-icon color="success" size="small">mdi-check-circle</v-icon>
            </template>
            <v-list-item-title class="text-body-2">Aggiornamenti costanti</v-list-item-title>
          </v-list-item>

          <v-list-item class="px-0 py-1">
            <template v-slot:prepend>
              <v-icon color="success" size="small">mdi-check-circle</v-icon>
            </template>
            <v-list-item-title class="text-body-2">Supporto alla comunità</v-list-item-title>
          </v-list-item>

          <v-list-item class="px-0 py-1">
            <template v-slot:prepend>
              <v-icon color="success" size="small">mdi-check-circle</v-icon>
            </template>
            <v-list-item-title class="text-body-2">Sviluppo di nuove funzionalità</v-list-item-title>
          </v-list-item>
        </v-list>

        <v-divider class="my-3"></v-divider>

        <h3 class="text-subtitle-1 mb-2 font-weight-bold">
          <v-icon class="mr-1" size="small">mdi-bank-transfer</v-icon>
          Metodi di Pagamento
        </h3>

        <!-- Postepay -->
        <v-card variant="outlined" class="mb-2">
          <v-card-text class="pa-3">
            <div class="d-flex align-center mb-1">
              <v-icon color="primary" class="mr-1" size="small">mdi-credit-card</v-icon>
              <span class="text-subtitle-2 font-weight-bold">Postepay</span>
            </div>
            <v-list density="compact" class="pa-0">
              <v-list-item class="px-0 py-1">
                <v-list-item-title class="text-caption">
                  <strong>Numero carta:</strong> 5333 1710 9912 0954
                </v-list-item-title>
              </v-list-item>
              <v-list-item class="px-0 py-1">
                <v-list-item-title class="text-caption">
                  <strong>Intestata a:</strong> Giuseppe Scaringella
                </v-list-item-title>
              </v-list-item>
              <v-list-item class="px-0 py-1">
                <v-list-item-title class="text-caption">
                  <strong>C.F.:</strong> SCRGPP65P21C983F
                </v-list-item-title>
              </v-list-item>
            </v-list>
          </v-card-text>
        </v-card>

        <!-- Bonifico Bancario -->
        <v-card variant="outlined" class="mb-2">
          <v-card-text class="pa-3">
            <div class="d-flex align-center mb-1">
              <v-icon color="primary" class="mr-1" size="small">mdi-bank</v-icon>
              <span class="text-subtitle-2 font-weight-bold">Bonifico Bancario</span>
            </div>
            <v-list density="compact" class="pa-0">
              <v-list-item class="px-0 py-1">
                <v-list-item-title class="text-caption">
                  <strong>IBAN:</strong> IT02C3608105138290641690656
                </v-list-item-title>
                <template v-slot:append>
                  <v-btn
                    size="x-small"
                    variant="text"
                    icon="mdi-content-copy"
                    @click="copyIBAN"
                  />
                </template>
              </v-list-item>
              <v-list-item class="px-0 py-1">
                <v-list-item-title class="text-caption">
                  <strong>Intestato a:</strong> Giuseppe Scaringella
                </v-list-item-title>
              </v-list-item>
              <v-list-item class="px-0 py-1">
                <v-list-item-title class="text-caption">
                  <strong>Causale:</strong> Offerta/Contributo volontario per PGE
                </v-list-item-title>
              </v-list-item>
            </v-list>
          </v-card-text>
        </v-card>

        <!-- PayPal -->
        <v-card variant="outlined" class="mb-3">
          <v-card-text class="pa-3">
            <div class="d-flex align-center mb-2">
              <v-icon color="primary" class="mr-1" size="small">mdi-paypal</v-icon>
              <span class="text-subtitle-2 font-weight-bold">PayPal</span>
            </div>

            <div class="text-center mb-2">
              <v-img
                :src="qrCodeImage"
                alt="QR Code PayPal"
                max-width="180"
                class="mx-auto mb-2"
              />
              <p class="text-caption text-medium-emphasis mb-0">
                Scansiona il QR code per donare
              </p>
            </div>

            <v-btn
              color="primary"
              variant="flat"
              block
              href="http://paypal.me/cristoregna"
              target="_blank"
              prepend-icon="mdi-open-in-new"
              size="small"
            >
              Dona ora con PayPal
            </v-btn>
          </v-card-text>
        </v-card>

        <v-alert
          type="info"
          variant="tonal"
          density="compact"
          class="mb-3"
        >
          <p class="text-caption mb-0">
            <strong>Causale:</strong> Offerta/Contributo volontario per PGE
          </p>
        </v-alert>

        <v-divider class="my-3"></v-divider>

        <div class="text-center pb-2">
          <h3 class="text-subtitle-2 mb-2 font-weight-bold">
            <v-icon class="mr-1" size="small">mdi-web</v-icon>
            Visita il Progetto
          </h3>
          <p class="text-caption mb-2">Scopri di più e scarica l'App:</p>
          <v-btn
            color="primary"
            variant="outlined"
            href="https://www.laguidaevangelica.it"
            target="_blank"
            prepend-icon="mdi-open-in-new"
            size="small"
          >
            www.laguidaevangelica.it
          </v-btn>
        </div>
      </v-card-text>
    </v-card>

    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      :timeout="3000"
    >
      {{ snackbar.text }}
    </v-snackbar>
  </v-container>
</template>

<script setup>
import { ref } from 'vue'
import qrCodePaypal from '@/assets/qrcode.png'

const qrCodeImage = qrCodePaypal

const snackbar = ref({
  show: false,
  text: '',
  color: 'success'
})

function copyIBAN() {
  const iban = 'IT02C3608105138290641690656'

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(iban).then(() => {
      snackbar.value = {
        show: true,
        text: 'IBAN copiato negli appunti',
        color: 'success'
      }
    }).catch(() => {
      snackbar.value = {
        show: true,
        text: 'Errore nella copia dell\'IBAN',
        color: 'error'
      }
    })
  } else {
    // Fallback for older browsers
    snackbar.value = {
      show: true,
      text: 'IBAN: IT02C3608105138290641690656',
      color: 'info'
    }
  }
}
</script>
