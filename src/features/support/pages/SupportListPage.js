import React, { useCallback, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LuAlertCircle,
  LuFilter,
  LuHeadphones,
  LuRefreshCw,
} from 'react-icons/lu'

import { supportApi } from 'features/support/api/supportApi'
import { useSupportListStore } from 'features/support/store/supportListStore'
import { SUPPORT_STATUSES } from 'features/support/utils/supportStatusStyles'
import { columns } from './columns'

import Title from 'ui/Title'
import CardTable from 'ui/CardTable'
import LoadingSection from 'ui/LoadingSection'
import ToolTip from 'ui/ToolTip'
import { Icons } from 'ui/Icons'
import usePaginatedQuery from 'hooks/usePaginatedQuery'
import { queryKeys } from 'constants/queryKeys'

const { FaRegEye } = Icons

const STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'All Requests' },
  ...SUPPORT_STATUSES.map((s) => ({ value: s, label: s })),
]

const SupportListPage = () => {
  const navigate = useNavigate()
  const [statusFilter, setStatusFilter] = useState('all')
  const [statusCounts, setStatusCounts] = useState({
    all: 0,
    Open: 0,
    'In Progress': 0,
    Resolved: 0,
    Closed: 0,
    unresolved: 0,
  })
  const [fetchError, setFetchError] = useState(null)

  const fetchSupportRequests = useCallback(
    async ({ page, pageSize, search, sortOrder }) => {
      try {
        setFetchError(null)
        const response = await supportApi.list({
          page,
          pageSize,
          search,
          status: statusFilter,
          sortField: 'createdAt',
          sortOrder: sortOrder || 'desc',
        })
        if (response.data?.statusCounts) {
          setStatusCounts(response.data.statusCounts)
        }
        return {
          rows: response.data?.supportRequests || [],
          totalRecords: response.data?.totalRecords || 0,
          totalPages: response.data?.totalPages || 1,
          currentPage: response.data?.currentPage || page,
        }
      } catch (err) {
        setFetchError(
          err?.response?.data?.message ||
            err?.message ||
            'Failed to load support requests.',
        )
        throw err
      }
    },
    [statusFilter],
  )

  const {
    data: supportRequests,
    loading,
    searchLoading,
    searchText,
    setSearchText,
    totalRecords,
    currentPage,
    pageSize,
    handleSearch,
    handlePageChange,
    handlePerPageChange,
    handleServerSort,
    refetch,
    armRestore,
  } = usePaginatedQuery(fetchSupportRequests, {
    queryKey: [...queryKeys.support.all, statusFilter],
    restoreStore: useSupportListStore,
  })

  const handleStatusChange = (nextStatus) => {
    setStatusFilter(nextStatus)
    handlePageChange(1)
  }

  const handleClearFilters = () => {
    setStatusFilter('all')
    setSearchText('')
    handlePageChange(1)
  }

  const handleRowClick = (row) => {
    armRestore(row?._id)
    navigate(`/contact-support/view/${row._id}`)
  }

  const tableData = (supportRequests || []).map((row) => ({
    ...row,
    action: (
      <div className='flex items-center justify-end gap-1' role='group'>
        <ToolTip label='View Support Request'>
          <NavLink
            to={`/contact-support/view/${row._id}`}
            onClick={(e) => {
              e.stopPropagation()
              armRestore(row._id)
            }}
            className='w-7 h-7 rounded-md text-[#e92063] hover:bg-[#e92063]/10 flex items-center justify-center transition-colors'
            aria-label={`View ticket ${row.ticketId || row._id}`}
          >
            <FaRegEye className='w-3.5 h-3.5' />
          </NavLink>
        </ToolTip>
      </div>
    ),
  }))

  const hasActiveFilter = Boolean(searchText.trim()) || statusFilter !== 'all'

  const noDataComponent = (
    <div className='py-12 px-4 text-center'>
      <div className='w-12 h-12 rounded-full bg-muted text-muted-foreground flex items-center justify-center mx-auto mb-3'>
        <LuHeadphones className='w-6 h-6' />
      </div>
      <p className='text-sm font-semibold text-foreground'>
        {hasActiveFilter
          ? 'No matching support requests found'
          : 'No support requests yet'}
      </p>
      <p className='text-xs text-muted-foreground mt-1'>
        {hasActiveFilter
          ? 'Try adjusting your search query or selected status filter.'
          : 'User-submitted support requests will appear here.'}
      </p>
      {hasActiveFilter && (
        <button
          type='button'
          onClick={handleClearFilters}
          className='mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-primary text-white hover:bg-primary/90 transition-colors'
        >
          Clear Filters
        </button>
      )}
    </div>
  )

  return (
    <LoadingSection isLoading={loading}>
      <div className='flex flex-col gap-4'>
        <Title
          Serchbox={{
            searchText,
            setSearchText,
            handleSearch,
            placeholder: 'Search name, email, or ticket ID',
          }}
          customTitle='Contact Support'
          titleClassName='font-bold'
          beforeSearch={
            <div className='flex items-center gap-2'>
              <div className='relative'>
                <LuFilter className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none' />
                <select
                  aria-label='Filter by support status'
                  value={statusFilter}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className='h-[40px] pl-9 pr-8 rounded-[8px] border border-border bg-white text-[14px] text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20'
                >
                  {STATUS_FILTER_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          }
        />

        {/* Status Summary Pills */}
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <div className='flex flex-wrap items-center gap-2'>
            {STATUS_FILTER_OPTIONS.map((opt) => {
              const count = statusCounts[opt.value] ?? 0
              const active = statusFilter === opt.value
              return (
                <button
                  key={opt.value}
                  type='button'
                  onClick={() => handleStatusChange(opt.value)}
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    active
                      ? 'bg-primary text-white border-primary shadow-sm'
                      : 'bg-white text-foreground border-border hover:bg-muted'
                  }`}
                >
                  <span>{opt.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>

          <div className='inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#e92063]/[0.08] border border-[#e92063]/20 text-xs font-medium text-[#e92063]'>
            <span className='w-2 h-2 rounded-full bg-[#e92063]' />
            <span>{statusCounts.unresolved ?? 0} Unresolved / Pending</span>
          </div>
        </div>

        {/* Error State */}
        {fetchError && (
          <div className='rounded-xl border border-[#ef4444]/30 bg-[#ef4444]/[0.06] p-4 flex flex-wrap items-center justify-between gap-3'>
            <div className='flex items-center gap-3 text-sm text-[#b91c1c]'>
              <LuAlertCircle className='w-5 h-5 shrink-0' />
              <span>{fetchError}</span>
            </div>
            <button
              type='button'
              onClick={() => refetch()}
              className='inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-[#ef4444]/30 text-[#b91c1c] hover:bg-[#ef4444]/10 transition-colors'
            >
              <LuRefreshCw className='w-3.5 h-3.5' />
              <span>Retry</span>
            </button>
          </div>
        )}

        <CardTable
          columns={columns}
          data={tableData}
          getRowId={(row) => row._id}
          onRowClick={handleRowClick}
          searchLoading={searchLoading}
          noDataComponent={noDataComponent}
          totalRecords={totalRecords}
          currentPage={currentPage}
          pageSize={pageSize}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePerPageChange}
          sortServer={true}
          serverSortColumnId='createdAt'
          onServerSort={handleServerSort}
        />
      </div>
    </LoadingSection>
  )
}

export default SupportListPage
