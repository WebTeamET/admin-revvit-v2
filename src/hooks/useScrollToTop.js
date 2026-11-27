import { useEffect } from 'react'

// DefaultLayout's scrollable container persists across route changes (only
// the <Outlet/> content swaps), so a page mounted mid-scroll otherwise stays
// wherever the previous page left it. Call this on pages that should always
// open at the top, e.g. after navigating from a scrolled list.
const useScrollToTop = () => {
  useEffect(() => {
    document
      .querySelector('[data-scroll-container="admin-main"]')
      ?.scrollTo({ top: 0 })
  }, [])
}

export default useScrollToTop
