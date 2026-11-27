import createRestorableListStore from 'utils/createRestorableListStore'

// Remembers the announcement list's search/pagination/sort/scroll state
// across a navigate-away-and-back (e.g. viewing or editing an announcement).
export const useAnnouncementListStore = createRestorableListStore()
