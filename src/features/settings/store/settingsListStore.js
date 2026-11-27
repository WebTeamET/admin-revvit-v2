import createRestorableListStore from 'utils/createRestorableListStore'

// One store per settings-listing page — each remembers its own
// search/pagination/sort/scroll state independently.
export const useOptionsListStore = createRestorableListStore({
  selectedCategory: '',
})
export const useTaxListStore = createRestorableListStore()
export const useTemplatesListStore = createRestorableListStore()
export const useTermsListStore = createRestorableListStore()
