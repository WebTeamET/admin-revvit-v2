import { useEffect, useState, useRef } from 'react'
import {
  useQuery,
  useQueryClient,
  keepPreviousData,
} from '@tanstack/react-query'

import useDebounce from 'hooks/useDebounce'
import { handleRequestError } from 'utils/handleRequestError'
import { isRestoreValid } from 'utils/createRestorableListStore'

// DefaultLayout's scrollable <div> is the ancestor that actually scrolls.
const getScrollContainer = () =>
  document.querySelector('[data-scroll-container="admin-main"]')

const getTableScrollContainer = () =>
  document.querySelector('.rdt_TableBody') ||
  document.querySelector('.rdt_Table')?.parentElement ||
  document.querySelector('.rdt_Table')

// `restoreStore` is optional — a store created by createRestorableListStore.
// When passed, search/pagination/sort/scroll survive a navigate-away-and-back
// (e.g. clicking a row to view details, then going back).
const usePaginatedQuery = (fetcher, { queryKey, restoreStore }) => {
  const queryClient = useQueryClient()
  const restoredAttemptedRef = useRef(false)

  // isRestoreValid: only true if armRestore was called just before leaving.
  const [restored] = useState(() => {
    if (!restoreStore) return null
    const snapshot = restoreStore.getState()
    return isRestoreValid(snapshot) ? snapshot : null
  })

  // Consumed immediately so a later, unrelated remount fetches fresh.
  useEffect(() => {
    restoreStore?.getState().consumeRestore()
  }, [])

  const [searchText, setSearchText] = useState(restored?.searchText ?? '')
  const [currentPage, setCurrentPage] = useState(restored?.currentPage ?? 1)
  const [pageSize, setPageSize] = useState(restored?.pageSize ?? 10)
  const [sortOrder, setSortOrder] = useState(restored?.sortOrder)

  const debouncedSearchText = useDebounce(searchText, 500)
  const filters = {
    page: currentPage,
    pageSize,
    search: debouncedSearchText,
    sortOrder,
  }
  const fullKey = [...queryKey, 'list', filters]

  const query = useQuery({
    queryKey: fullKey,
    queryFn: async () => {
      try {
        return await fetcher(filters)
      } catch (error) {
        handleRequestError(error)
        throw error
      }
    },
    placeholderData: keepPreviousData,
  })

  // Restore scroll positions and scroll to the target record after data is loaded and rendered
  useEffect(() => {
    if (!restored || restoredAttemptedRef.current) return
    if (query.isLoading || query.isFetching) return

    const rows = query.data?.rows || []
    if (rows.length === 0) return

    restoredAttemptedRef.current = true

    const timeoutId = setTimeout(() => {
      // 1. Restore layout scroll position
      if (restored.scrollY) {
        getScrollContainer()?.scrollTo({ top: restored.scrollY })
      }

      // 2. Restore table internal scroll position
      const tableContainer = getTableScrollContainer()
      if (tableContainer) {
        if (restored.tableScrollY) {
          tableContainer.scrollTop = restored.tableScrollY
        }
        if (restored.tableScrollX) {
          tableContainer.scrollLeft = restored.tableScrollX
        }
      }

      // 3. Scroll to specific target record and highlight it
      if (restored.targetRecordId) {
        const id = String(restored.targetRecordId)
        let rowEl =
          document.getElementById(`row-${id}`) ||
          document.querySelector(`[data-row-id="${id}"]`)

        if (!rowEl) {
          const anchor = document.querySelector(`[href*="${id}"]`)
          if (anchor) {
            rowEl = anchor.closest('.rdt_TableRow')
          }
        }

        if (rowEl) {
          rowEl.scrollIntoView({
            block: 'center',
            behavior: 'smooth',
            inline: 'start',
          })
          rowEl.classList.add('table-row-highlight')
          setTimeout(() => {
            rowEl?.classList.remove('table-row-highlight')
          }, 3000)
        }
      }
    }, 150)

    return () => clearTimeout(timeoutId)
  }, [restored, query.isLoading, query.isFetching, query.data])

  useEffect(() => {
    restoreStore?.getState().syncListState({
      searchText,
      currentPage,
      pageSize,
      sortOrder,
    })
  }, [restoreStore, searchText, currentPage, pageSize, sortOrder])

  const result = query.data || {}

  const setData = (updater) => {
    queryClient.setQueryData(fullKey, (prev) => {
      const prevRows = prev?.rows || []
      const nextRows =
        typeof updater === 'function' ? updater(prevRows) : updater
      return { ...(prev || {}), rows: nextRows }
    })
  }

  const handleSearch = () => query.refetch()
  const handlePageChange = (page) => setCurrentPage(page)
  const handlePerPageChange = (newPerPage, page) => {
    setPageSize(newPerPage)
    setCurrentPage(page)
  }
  const handleServerSort = (direction) => {
    setSortOrder(direction)
    setCurrentPage(1)
  }

  // Call right before navigating away to view/edit a row.
  const armRestore = (targetRecordId = null) => {
    const pageScroll = getScrollContainer()?.scrollTop ?? 0
    const tableContainer = getTableScrollContainer()
    const tableScrollY = tableContainer?.scrollTop ?? 0
    const tableScrollX = tableContainer?.scrollLeft ?? 0

    restoreStore?.getState().armRestore({
      scrollY: pageScroll,
      tableScrollY,
      tableScrollX,
      targetRecordId: targetRecordId || null,
    })
  }

  return {
    data: result.rows || [],
    setData,
    loading: query.isLoading,
    searchLoading: query.isFetching,
    searchText,
    setSearchText,
    totalRecords: result.totalRecords || 0,
    totalPages: result.totalPages || 1,
    currentPage,
    pageSize,
    sortOrder,
    handleSearch,
    handlePageChange,
    handlePerPageChange,
    handleServerSort,
    refetch: query.refetch,
    armRestore,
  }
}

export default usePaginatedQuery
