<template>
  <div>
    <v-row class="mb-4">
      <v-col>
        <div>
          <h1 class="text-h4 mb-2">Dona</h1>
          <p class="text-medium-emphasis">Sostieni il Progetto Guida Evangelica</p>
        </div>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12" md="8">
        <v-card class="mb-4">
          <v-card-title class="bg-primary">
            <v-icon class="mr-2">mdi-heart</v-icon>
            Sostieni il nostro progetto
          </v-card-title>
          <v-card-text class="pa-6">
            <p class="text-body-1 mb-4">
              Il tuo contributo è fondamentale per mantenere e sviluppare La Guida Evangelica.
              Grazie al tuo sostegno, possiamo continuare a offrire questo servizio gratuito
              alla comunità.
            </p>

            <v-divider class="my-4" />

            <h3 class="text-h6 mb-3">
              <v-icon class="mr-2">mdi-bank-transfer</v-icon>
              Metodi di Pagamento
            </h3>

            <v-list>
              <v-list-item>
                <template v-slot:prepend>
                  <v-icon color="primary">mdi-credit-card</v-icon>
                </template>
                <v-list-item-title class="font-weight-bold">Postepay</v-list-item-title>
                <v-list-item-subtitle>
                  <div class="mt-2">
                    <div><strong>Numero carta:</strong> 5333 1710 9912 0954</div>
                    <div><strong>Intestata a:</strong> Giuseppe Scaringella</div>
                    <div><strong>C.F.:</strong> SCRGPP65P21C983F</div>
                  </div>
                </v-list-item-subtitle>
              </v-list-item>

              <v-divider class="my-3" />

              <v-list-item>
                <template v-slot:prepend>
                  <v-icon color="primary">mdi-bank</v-icon>
                </template>
                <v-list-item-title class="font-weight-bold">Bonifico Bancario</v-list-item-title>
                <v-list-item-subtitle>
                  <div class="mt-2">
                    <div><strong>IBAN:</strong> IT02C3608105138290641690656</div>
                    <div><strong>Intestato a:</strong> Giuseppe Scaringella</div>
                    <div><strong>Causale:</strong> Offerta/Contributo volontario per PGE</div>
                  </div>
                </v-list-item-subtitle>
                <template v-slot:append>
                  <v-btn
                    size="small"
                    variant="text"
                    icon="mdi-content-copy"
                    @click="copyIBAN"
                  />
                </template>
              </v-list-item>

              <v-divider class="my-3" />

              <v-list-item>
                <template v-slot:prepend>
                  <v-icon color="primary">mdi-paypal</v-icon>
                </template>
                <v-list-item-title class="font-weight-bold">PayPal</v-list-item-title>
                <v-list-item-subtitle class="mt-2">
                  Dona velocemente tramite PayPal
                </v-list-item-subtitle>
                <template v-slot:append>
                  <v-btn
                    color="primary"
                    variant="elevated"
                    href="http://paypal.me/cristoregna"
                    target="_blank"
                    prepend-icon="mdi-open-in-new"
                  >
                    Dona ora
                  </v-btn>
                </template>
              </v-list-item>
            </v-list>

            <v-alert
              type="info"
              variant="tonal"
              class="mt-4"
              icon="mdi-information"
            >
              <strong>Causale:</strong> Offerta/Contributo volontario per PGE
            </v-alert>
          </v-card-text>
        </v-card>

        <v-card>
          <v-card-title>
            <v-icon class="mr-2">mdi-web</v-icon>
            Visita il Progetto
          </v-card-title>
          <v-card-text>
            <p class="mb-3">Scopri di più e scarica l'App:</p>
            <v-btn
              color="primary"
              variant="outlined"
              href="https://www.laguidaevangelica.it"
              target="_blank"
              prepend-icon="mdi-open-in-new"
            >
              www.laguidaevangelica.it
            </v-btn>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" md="4">
        <v-card>
          <v-card-title class="bg-secondary">
            <v-icon class="mr-2">mdi-qrcode</v-icon>
            QR Code PayPal
          </v-card-title>
          <v-card-text class="text-center pa-6">
            <v-img
              :src="qrCodeImage"
              alt="QR Code PayPal"
              max-width="300"
              class="mx-auto mb-3"
            />
            <p class="text-body-2 text-medium-emphasis">
              Scansiona il QR code per donare tramite PayPal
            </p>
          </v-card-text>
        </v-card>

        <v-card class="mt-4">
          <v-card-title>
            <v-icon class="mr-2">mdi-information</v-icon>
            Perché donare?
          </v-card-title>
          <v-card-text>
            <v-list density="compact">
              <v-list-item>
                <template v-slot:prepend>
                  <v-icon color="success" size="small">mdi-check-circle</v-icon>
                </template>
                <v-list-item-title class="text-body-2">
                  App gratuita per tutti
                </v-list-item-title>
              </v-list-item>
              <v-list-item>
                <template v-slot:prepend>
                  <v-icon color="success" size="small">mdi-check-circle</v-icon>
                </template>
                <v-list-item-title class="text-body-2">
                  Aggiornamenti costanti
                </v-list-item-title>
              </v-list-item>
              <v-list-item>
                <template v-slot:prepend>
                  <v-icon color="success" size="small">mdi-check-circle</v-icon>
                </template>
                <v-list-item-title class="text-body-2">
                  Supporto alla comunità
                </v-list-item-title>
              </v-list-item>
              <v-list-item>
                <template v-slot:prepend>
                  <v-icon color="success" size="small">mdi-check-circle</v-icon>
                </template>
                <v-list-item-title class="text-body-2">
                  Sviluppo di nuove funzionalità
                </v-list-item-title>
              </v-list-item>
            </v-list>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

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
}
</script>
