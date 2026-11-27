import createRestorableListStore from 'utils/createRestorableListStore'

// One store per user-listing page — each remembers its own
// search/pagination/sort/scroll state independently.
export const useAllUsersListStore = createRestorableListStore()
export const useBuyersListStore = createRestorableListStore()
export const useSellersListStore = createRestorableListStore()
export const usePendingUsersListStore = createRestorableListStore()
export const useRoleSwitchListStore = createRestorableListStore()
export const useShareInventoryListStore = createRestorableListStore()
