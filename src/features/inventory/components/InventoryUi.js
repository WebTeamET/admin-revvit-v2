import React from 'react'
import PropTypes from 'prop-types'
import {
  LuChevronsLeft,
  LuChevronLeft,
  LuChevronRight,
  LuChevronsRight,
  LuChevronDown,
} from 'react-icons/lu'

const PILL_TONE_CLASSES = {
  success: 'bg-[#dcfce7] text-[#15803d] border-[#bbf7d0]',
  warning: 'bg-[#fef3c7] text-[#b45309] border-[#fde68a]',
  danger: 'bg-[#fee2e2] text-[#dc2626] border-[#fecaca]',
  pink: 'bg-[#fce7f3] text-[#e92063] border-[#fbcfe8]',
  neutral: 'bg-[#f1f5f9] text-[#64748b] border-[#e2e8f0]',
}

export const resolveInventoryPillTone = (label) => {
  const normalized = String(label || '').toLowerCase()
  if (
    [
      'available',
      'live',
      'verified',
      'cleared',
      'delivered',
      'transferred',
      'done',
      'approved',
      'released',
    ].includes(normalized)
  ) {
    return 'success'
  }
  if (
    [
      'titling',
      'transport',
      'pending',
      'awaiting',
      'partial',
      'scheduled',
      'dispatched',
      'waiting',
    ].includes(normalized)
  ) {
    return 'warning'
  }
  if (
    ['repair hold', 'not received', 'rejected', 'blocked'].includes(normalized)
  ) {
    return 'danger'
  }
  if (['sold'].includes(normalized)) {
    return 'pink'
  }
  return 'neutral'
}

export const InventoryPill = ({ label, tone }) => {
  const resolvedTone = tone || resolveInventoryPillTone(label)
  const toneClasses =
    PILL_TONE_CLASSES[resolvedTone] || PILL_TONE_CLASSES.neutral

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap ${toneClasses}`}
    >
      {label}
    </span>
  )
}

InventoryPill.propTypes = {
  label: PropTypes.string.isRequired,
  tone: PropTypes.oneOf(['success', 'warning', 'danger', 'pink', 'neutral']),
}

export const BuyerAvatarBadge = ({ initials, label }) => (
  <div className='inline-flex items-center gap-2.5'>
    <span className='w-7 h-7 rounded-full bg-[#fce7f3] text-[#e92063] text-[11px] font-semibold inline-flex items-center justify-center shrink-0'>
      {initials}
    </span>
    <span className='text-[13px] text-[#0f172a] font-medium whitespace-nowrap'>
      {label}
    </span>
  </div>
)

BuyerAvatarBadge.propTypes = {
  initials: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
}

export const InventoryPageHeader = ({ title, subtitle, action }) => (
  <div className='flex flex-wrap items-start justify-between gap-4'>
    <div>
      <p className='text-[11px] font-semibold uppercase tracking-wider text-[#e92063]'>
        Inventory Management
      </p>
      <h1 className='text-[24px] font-bold text-[#0f172a] leading-tight mt-0.5'>
        {title}
      </h1>
      {subtitle && (
        <p className='text-[13px] text-[#64748b] mt-1'>{subtitle}</p>
      )}
    </div>
    {action && <div className='shrink-0'>{action}</div>}
  </div>
)

InventoryPageHeader.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  action: PropTypes.node,
}

export const InventoryKpiCard = ({ label, value, subtext, icon: Icon }) => (
  <div className='rounded-xl border border-[#e2e8f0] bg-white px-5 py-4 shadow-sm flex items-start justify-between gap-3'>
    <div className='min-w-0'>
      <p className='text-[12px] font-medium text-[#64748b] truncate'>{label}</p>
      <p className='text-[24px] font-bold text-[#0f172a] leading-tight mt-1.5'>
        {value}
      </p>
      {subtext && (
        <p className='text-[11px] text-[#64748b] mt-1.5 truncate'>{subtext}</p>
      )}
    </div>
    {Icon && (
      <div className='w-9 h-9 rounded-lg bg-[#e92063]/[0.08] text-[#e92063] flex items-center justify-center shrink-0'>
        <Icon className='w-[18px] h-[18px]' />
      </div>
    )}
  </div>
)

InventoryKpiCard.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  subtext: PropTypes.string,
  icon: PropTypes.elementType,
}

export const InventorySelect = ({
  value,
  onChange,
  options,
  ariaLabel,
  className = '',
}) => (
  <div className={`relative ${className}`}>
    <select
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className='h-9 appearance-none rounded-lg border border-[#e2e8f0] bg-white pl-3 pr-8 text-[13px] text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#e92063]/20 focus:border-[#e92063] cursor-pointer'
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
    <LuChevronDown className='pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#64748b]' />
  </div>
)

InventorySelect.propTypes = {
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  onChange: PropTypes.func.isRequired,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
        .isRequired,
      label: PropTypes.string.isRequired,
    }),
  ).isRequired,
  ariaLabel: PropTypes.string,
  className: PropTypes.string,
}

export const InventoryTableFooter = ({
  totalItems,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
}) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1
  const endItem = Math.min(totalItems, safePage * pageSize)

  const navBtnClass =
    'w-7 h-7 rounded-md border border-[#e2e8f0] bg-white text-[#64748b] flex items-center justify-center hover:bg-[#f1f5f9] disabled:opacity-40 disabled:pointer-events-none transition-colors'

  return (
    <div className='px-4 py-3 border-t border-[#e2e8f0] flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#64748b]'>
      <div className='flex items-center gap-2'>
        <span>Rows per page</span>
        <InventorySelect
          ariaLabel='Rows per page'
          value={pageSize}
          onChange={(val) => onPageSizeChange(Number(val))}
          options={[
            { value: 10, label: '10' },
            { value: 25, label: '25' },
            { value: 50, label: '50' },
          ]}
        />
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

InventoryTableFooter.propTypes = {
  totalItems: PropTypes.number.isRequired,
  page: PropTypes.number.isRequired,
  pageSize: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
  onPageSizeChange: PropTypes.func.isRequired,
}

export const InventorySegmentedTabs = ({ tabs, activeTab, onChange }) => (
  <div className='inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#f1f5f9] p-1'>
    {tabs.map((tab) => {
      const value = typeof tab === 'string' ? tab : tab.value
      const label = typeof tab === 'string' ? tab : tab.label
      const isActive = activeTab === value
      return (
        <button
          key={value}
          type='button'
          onClick={() => onChange(value)}
          className={`px-3 py-1 rounded-md text-[12px] font-medium transition-all ${
            isActive
              ? 'bg-white text-[#0f172a] shadow-sm'
              : 'text-[#64748b] hover:text-[#0f172a]'
          }`}
        >
          {label}
        </button>
      )
    })}
  </div>
)

InventorySegmentedTabs.propTypes = {
  tabs: PropTypes.arrayOf(
    PropTypes.oneOfType([
      PropTypes.string,
      PropTypes.shape({
        value: PropTypes.string.isRequired,
        label: PropTypes.string.isRequired,
      }),
    ]),
  ).isRequired,
  activeTab: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
}

export const InventoryNoticeBanner = ({ children }) => (
  <div className='rounded-xl border border-[#fbcfe8] bg-[#fdf2f8] px-4 py-3 text-[12px] text-[#475569]'>
    {children}
  </div>
)

InventoryNoticeBanner.propTypes = {
  children: PropTypes.node.isRequired,
}
