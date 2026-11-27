import React from 'react'
import PropTypes from 'prop-types'
import {
  LuChevronDown,
  LuChevronLeft,
  LuChevronRight,
  LuChevronsLeft,
  LuChevronsRight,
} from 'react-icons/lu'

const TablePagination = ({
  totalItems,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  rowsPerPageOptions = [10, 25, 50],
}) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const safePage = Math.min(Math.max(1, page || 1), totalPages)
  const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1
  const endItem = Math.min(totalItems, safePage * pageSize)

  const navBtnClass =
    'w-7 h-7 rounded-md border border-[#e2e8f0] bg-white text-[#64748b] flex items-center justify-center hover:bg-[#f1f5f9] disabled:opacity-40 disabled:pointer-events-none transition-colors'

  return (
    <div className='px-4 py-3 border-t border-[#e2e8f0] flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#64748b] bg-white'>
      <div className='flex items-center gap-2'>
        <span>Rows per page</span>
        <div className='relative'>
          <select
            aria-label='Rows per page'
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className='h-8 appearance-none rounded-lg border border-[#e2e8f0] bg-white pl-3 pr-8 text-[12px] text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#e92063]/20 focus:border-[#e92063] cursor-pointer'
          >
            {rowsPerPageOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          <LuChevronDown className='pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#64748b]' />
        </div>
      </div>

      <div className='flex items-center gap-2'>
        <span>
          {startItem}–{endItem} of {totalItems}
        </span>
        <div className='flex items-center gap-1'>
          <button
            type='button'
            aria-label='First page'
            disabled={safePage <= 1}
            onClick={() => onPageChange(1)}
            className={navBtnClass}
          >
            <LuChevronsLeft className='w-3.5 h-3.5' />
          </button>
          <button
            type='button'
            aria-label='Previous page'
            disabled={safePage <= 1}
            onClick={() => onPageChange(safePage - 1)}
            className={navBtnClass}
          >
            <LuChevronLeft className='w-3.5 h-3.5' />
          </button>
          <span className='px-2 text-[12px] font-medium text-[#0f172a]'>
            Page {safePage} of {totalPages}
          </span>
          <button
            type='button'
            aria-label='Next page'
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(safePage + 1)}
            className={navBtnClass}
          >
            <LuChevronRight className='w-3.5 h-3.5' />
          </button>
          <button
            type='button'
            aria-label='Last page'
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(totalPages)}
            className={navBtnClass}
          >
            <LuChevronsRight className='w-3.5 h-3.5' />
          </button>
        </div>
      </div>
    </div>
  )
}

TablePagination.propTypes = {
  totalItems: PropTypes.number.isRequired,
  page: PropTypes.number,
  pageSize: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
  onPageSizeChange: PropTypes.func.isRequired,
  rowsPerPageOptions: PropTypes.arrayOf(PropTypes.number),
}

export default TablePagination
