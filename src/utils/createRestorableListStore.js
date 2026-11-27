import { create } from 'zustand'

// In-memory only — outlives a list page's own mount/unmount.
const RESTORE_TTL_MS = 1000 * 60 * 30

const DEFAULT_STATE = {
  searchText: '',
  currentPage: 1,
  pageSize: 10,
  sortOrder: undefined,
  hasRestorableState: false,
  armedAt: null,
  scrollY: 0,
  tableScrollY: 0,
  tableScrollX: 0,
  targetRecordId: null,
}

// Pure — safe to call during render, does not mutate the store.
export const isRestoreValid = (state) =>
  !!state?.hasRestorableState &&
  !!state?.armedAt &&
  Date.now() - state.armedAt < RESTORE_TTL_MS

// Creates a standalone Zustand store that remembers one list's
// search/pagination/sort/scroll state across a navigate-away-and-back.
const createRestorableListStore = (extraDefaults = {}) =>
  create((set) => ({
    ...DEFAULT_STATE,
    ...extraDefaults,

    // Keeps the snapshot fresh; does not arm restoring on its own.
    syncListState: (patch) => set((state) => ({ ...state, ...patch })),

    // Call right before navigating away to view/edit a row.
    armRestore: ({
      scrollY = 0,
      tableScrollY = 0,
      tableScrollX = 0,
      targetRecordId = null,
    } = {}) =>
      set({
        hasRestorableState: true,
        armedAt: Date.now(),
        scrollY,
        tableScrollY,
        tableScrollX,
        targetRecordId,
      }),

    // Clears the arm so a later, unrelated mount fetches fresh.
    consumeRestore: () => set({ hasRestorableState: false, armedAt: null }),
  }))

export default createRestorableListStore
