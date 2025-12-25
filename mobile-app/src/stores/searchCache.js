import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useSearchCacheStore = defineStore('searchCache', () => {
  const cachedResults = ref([])
  const cachedForm = ref({
    text: '',
    regione: '',
    provincia: '',
    citta: ''
  })
  const hasCache = ref(false)
  const scrollPosition = ref(0)

  /**
   * Save search results and form to cache
   */
  function saveSearch(form, results, scroll = 0) {
    cachedForm.value = { ...form }
    cachedResults.value = [...results]
    scrollPosition.value = scroll
    hasCache.value = true
  }

  /**
   * Get cached search data
   */
  function getCache() {
    return {
      form: { ...cachedForm.value },
      results: [...cachedResults.value],
      scrollPosition: scrollPosition.value
    }
  }

  /**
   * Clear the search cache
   */
  function clearCache() {
    cachedResults.value = []
    cachedForm.value = {
      text: '',
      regione: '',
      provincia: '',
      citta: ''
    }
    scrollPosition.value = 0
    hasCache.value = false
  }

  /**
   * Check if cache exists
   */
  function hasCachedSearch() {
    return hasCache.value && cachedResults.value.length > 0
  }

  return {
    cachedResults,
    cachedForm,
    hasCache,
    scrollPosition,
    saveSearch,
    getCache,
    clearCache,
    hasCachedSearch
  }
})
