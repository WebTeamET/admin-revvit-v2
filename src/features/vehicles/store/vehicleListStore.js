import createRestorableListStore from 'utils/createRestorableListStore'

// One store per vehicle-listing page — each remembers its own
// search/pagination/sort/scroll state independently.
export const useAllVehiclesListStore = createRestorableListStore()
export const useLiveVehiclesListStore = createRestorableListStore()
export const usePendingVehiclesListStore = createRestorableListStore()
export const useSoldVehiclesListStore = createRestorableListStore()
export const useBuyItNowVehiclesListStore = createRestorableListStore()
export const useClosedVehiclesListStore = createRestorableListStore()
export const useDraftVehiclesListStore = createRestorableListStore()
export const useParkingVehiclesListStore = createRestorableListStore()
export const useScheduledVehiclesListStore = createRestorableListStore()
