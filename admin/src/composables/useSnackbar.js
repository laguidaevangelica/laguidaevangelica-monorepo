import { ref } from 'vue'

const snackbars = ref([])
let nextId = 0

export function useSnackbar() {
  const show = ({ severity = 'info', summary, detail, life = 3000 }) => {
    const id = nextId++
    const snackbar = {
      id,
      color: severity === 'success' ? 'success' : severity === 'error' ? 'error' : severity === 'warn' ? 'warning' : 'info',
      text: detail || summary || '',
      timeout: life,
    }

    snackbars.value.push(snackbar)

    setTimeout(() => {
      const index = snackbars.value.findIndex(s => s.id === id)
      if (index > -1) {
        snackbars.value.splice(index, 1)
      }
    }, life)
  }

  return {
    add: show,
    snackbars,
  }
}
