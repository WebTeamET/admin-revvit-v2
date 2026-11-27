import React, { useState } from 'react'
import PropTypes from 'prop-types'
import {
  LuArrowDown,
  LuArrowUp,
  LuArrowUpDown,
  LuChevronDown,
} from 'react-icons/lu'

import TablePagination from 'ui/TablePagination'

const compareValues = (a, b) => {
  if (a === b) return 0
  if (a === null || a === undefined) return -1
  if (b === null || b === undefined) return 1
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a).localeCompare(String(b), undefined, {
    numeric: true,
    sensitivity: 'base',
  })
}

const CardTable = ({
  columns,
  data = [],
  getRowId = (row) => row._id,
  onRowClick,
  searchLoading = false,
  noDataComponent = null,
  totalRecords = 0,
  currentPage = 1,
  pageSize = 10,
  rowsPerPageOptions = [10, 20, 30, 40, 60, 80, 100],
  onPageChange,
  onPageSizeChange,
  sortServer = false,
  serverSortColumnId,
  onServerSort,
}) => {
  const [localSort, setLocalSort] = useState({ column: null, direction: 'asc' })
  const [serverSortDir, setServerSortDir] = useState(null)

  const handleHeaderClick = (column) => {
    if (!column.sortable) return

    if (sortServer && column.id === serverSortColumnId) {
      const nextDir = serverSortDir === 'asc' ? 'desc' : 'asc'
      setLocalSort({ column: null, direction: 'asc' })
      setServerSortDir(nextDir)
      onServerSort?.(nextDir)
      return
    }

    const isSameCol = localSort.column?.name === column.name
    const nextDir = isSameCol && localSort.direction === 'asc' ? 'desc' : 'asc'
    setServerSortDir(null)
    setLocalSort({ column, direction: nextDir })
  }

  let sortedData = data
  if (localSort.column) {
    if (localSort.column.sortFunction) {
      sortedData = [...data].sort((a, b) => localSort.column.sortFunction(a, b))
    } else if (localSort.column.selector) {
      const selector = localSort.column.selector
      sortedData = [...data].sort((a, b) =>
        compareValues(selector(a), selector(b)),
      )
    }
    if (localSort.direction === 'desc') sortedData.reverse()
  }

  return (
    <div className='rounded-xl border border-[#e2e8f0] bg-white shadow-sm overflow-hidden relative'>
      {searchLoading && (
        <div className='absolute inset-0 z-10 bg-white/70 flex items-center justify-center'>
          <div className='w-10 h-10 border-4 border-solid rounded-full animate-spin border-primary border-t-transparent'></div>
        </div>
      )}

      <div className='overflow-x-auto'>
        <table className='w-full border-collapse text-left'>
          <thead>
            <tr className='border-b border-[#e2e8f0] bg-[#f8fafc]'>
              {columns.map((col, idx) => {
                const isServerSorted =
                  sortServer &&
                  col.id === serverSortColumnId &&
                  Boolean(serverSortDir)
                const isSorted =
                  isServerSorted || localSort.column?.name === col.name
                const sortDir = isServerSorted
                  ? serverSortDir
                  : localSort.direction
                const isActions = col.name === 'Actions'

                return (
                  <th
                    key={typeof col.name === 'string' ? col.name : idx}
                    style={
                      col.minWidth ? { minWidth: col.minWidth } : undefined
                    }
                    className={`px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap ${
                      col.alignRight ? 'text-right' : 'text-left'
                    }`}
                  >
                    {col.sortable ? (
                      <button
                        type='button'
                        onClick={() => handleHeaderClick(col)}
                        className='inline-flex items-center gap-1.5 hover:text-[#0f172a] transition-colors'
                      >
                        <span>{col.name}</span>
                        {isSorted ? (
                          sortDir === 'asc' ? (
                            <LuArrowUp className='w-3 h-3 text-[#e92063]' />
                          ) : (
                            <LuArrowDown className='w-3 h-3 text-[#e92063]' />
                          )
                        ) : (
                          <LuArrowUpDown className='w-3 h-3 text-[#94a3b8]' />
                        )}
                      </button>
                    ) : isActions ? (
                      <span className='inline-flex items-center justify-end gap-1'>
                        <span>{col.name}</span>
                        <LuChevronDown className='w-3 h-3 text-[#e92063]' />
                      </span>
                    ) : (
                      <span>{col.name}</span>
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>

          <tbody className='divide-y divide-[#e2e8f0]'>
            {sortedData?.length > 0 ? (
              sortedData.map((row, rowIndex) => {
                const rowId = getRowId(row) ?? rowIndex
                return (
                  <tr
                    key={row._id || rowId}
                    id={`row-${rowId}`}
                    data-row-id={rowId}
                    onClick={() => onRowClick?.(row)}
                    className='bg-white hover:bg-[#f8fafc] transition-colors cursor-pointer'
                  >
                    {columns.map((col, idx) => (
                      <td
                        key={typeof col.name === 'string' ? col.name : idx}
                        className={`px-4 py-3.5 text-[13px] text-[#0f172a] whitespace-nowrap ${
                          col.alignRight ? 'text-right' : 'text-left'
                        }`}
                      >
                        {col.cell
                          ? col.cell(row)
                          : col.format
                            ? col.format(row)
                            : col.selector?.(row)}
                      </td>
                    ))}
                  </tr>
                )
              })
            ) : (
              <tr>
                <td colSpan={columns.length}>{noDataComponent}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <TablePagination
        totalItems={totalRecords}
        page={currentPage}
        pageSize={pageSize}
        rowsPerPageOptions={rowsPerPageOptions}
        onPageChange={onPageChange}
        onPageSizeChange={(newSize) => onPageSizeChange(newSize, 1)}
      />
    </div>
  )
}

CardTable.propTypes = {
  columns: PropTypes.array.isRequired,
  data: PropTypes.array,
  getRowId: PropTypes.func,
  onRowClick: PropTypes.func,
  searchLoading: PropTypes.bool,
  noDataComponent: PropTypes.node,
  totalRecords: PropTypes.number,
  currentPage: PropTypes.number,
  pageSize: PropTypes.number,
  rowsPerPageOptions: PropTypes.arrayOf(PropTypes.number),
  onPageChange: PropTypes.func.isRequired,
  onPageSizeChange: PropTypes.func.isRequired,
  sortServer: PropTypes.bool,
  serverSortColumnId: PropTypes.string,
  onServerSort: PropTypes.func,
}

export default CardTable
