import React, { useMemo, useState } from 'react'
import {
  LuArrowDown,
  LuArrowUp,
  LuArrowUpDown,
  LuCamera,
  LuCar,
  LuClock,
  LuDollarSign,
  LuPlus,
  LuSearch,
} from 'react-icons/lu'

import {
  INVENTORY_BUYERS,
  SOLD_AWAITING_PAYMENT_COUNT,
  formatCadCurrency,
  initialActiveInventory,
} from '../data/inventoryMockData'
import {
  BuyerAvatarBadge,
  InventoryKpiCard,
  InventoryPageHeader,
  InventoryPill,
  InventorySelect,
  InventoryTableFooter,
} from '../components/InventoryUi'
import AddPurchaseModal from '../components/AddPurchaseModal'

const COLUMNS = [
  { key: 'vehicle', label: 'Vehicle', sortable: true },
  { key: 'market', label: 'Buyer / market', sortable: true },
  { key: 'location', label: 'Location', sortable: true },
  { key: 'operations', label: 'Operations', sortable: true },
  { key: 'sale', label: 'Sale', sortable: true },
  { key: 'paymentTitle', label: 'Payment · Title', sortable: false },
  { key: 'age', label: 'Age', sortable: true },
]

const getSortValue = (item, key) => {
  switch (key) {
    case 'vehicle':
      return `${item.year} ${item.make} ${item.model} ${item.trim}`.toLowerCase()
    case 'market':
      return `${item.market} ${item.buyerInitials}`.toLowerCase()
    case 'location':
      return item.location.toLowerCase()
    case 'operations':
      return item.operationsStatus.toLowerCase()
    case 'sale':
      return item.saleStatus.toLowerCase()
    case 'age':
      return item.ageDays
    default:
      return ''
  }
}

const ActiveInventoryPage = () => {
  const [vehicles, setVehicles] = useState(initialActiveInventory)
  const [search, setSearch] = useState('')
  const [marketFilter, setMarketFilter] = useState('all')
  const [buyerFilter, setBuyerFilter] = useState('all')
  const [saleFilter, setSaleFilter] = useState('all')
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return {
          key,
          direction: prev.direction === 'asc' ? 'desc' : 'asc',
        }
      }
      return { key, direction: 'asc' }
    })
  }

  const kpis = useMemo(() => {
    const totalPurchaseValue = vehicles.reduce(
      (sum, v) => sum + (Number(v.purchasePriceCad) || 0),
      0,
    )
    const readyToLaunchCount = vehicles.filter(
      (v) => v.saleStatus === 'Draft' && v.photosCount === 0,
    ).length

    return {
      activeCount: vehicles.length,
      purchaseValue: formatCadCurrency(totalPurchaseValue),
      soldAwaitingPayment: SOLD_AWAITING_PAYMENT_COUNT,
      readyToLaunch: readyToLaunchCount,
    }
  }, [vehicles])

  const filteredVehicles = useMemo(() => {
    const q = search.trim().toLowerCase()

    const filtered = vehicles.filter((item) => {
      if (marketFilter !== 'all' && item.market !== marketFilter) return false
      if (buyerFilter !== 'all' && item.buyerInitials !== buyerFilter)
        return false
      if (saleFilter !== 'all' && item.saleStatus !== saleFilter) return false

      if (!q) return true
      const fullName =
        `${item.year} ${item.make} ${item.model} ${item.trim}`.toLowerCase()
      return (
        fullName.includes(q) ||
        item.stockNumber.toLowerCase().includes(q) ||
        item.vin.toLowerCase().includes(q) ||
        item.seller.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q)
      )
    })

    if (!sortConfig.key) return filtered

    return [...filtered].sort((a, b) => {
      const aVal = getSortValue(a, sortConfig.key)
      const bVal = getSortValue(b, sortConfig.key)
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1
      return 0
    })
  }, [vehicles, search, marketFilter, buyerFilter, saleFilter, sortConfig])

  const paginatedVehicles = useMemo(() => {
    const totalPages = Math.max(
      1,
      Math.ceil(filteredVehicles.length / pageSize),
    )
    const safePage = Math.min(page, totalPages)
    const start = (safePage - 1) * pageSize
    return filteredVehicles.slice(start, start + pageSize)
  }, [filteredVehicles, page, pageSize])

  const nextStockNumber = useMemo(() => {
    const maxNum = vehicles.reduce((max, item) => {
      const parsed = parseInt(item.stockNumber.replace(/\D/g, ''), 10)
      return Number.isNaN(parsed) ? max : Math.max(max, parsed)
    }, 1046)
    return `RV-${maxNum + 1}`
  }, [vehicles])

  const handleAddPurchase = (newVehicle) => {
    setVehicles((prev) => [newVehicle, ...prev])
    setPage(1)
  }

  const renderSortIcon = (colKey) => {
    if (sortConfig.key !== colKey) {
      return <LuArrowUpDown className='w-3 h-3 text-[#94a3b8]' />
    }
    return sortConfig.direction === 'asc' ? (
      <LuArrowUp className='w-3 h-3 text-[#e92063]' />
    ) : (
      <LuArrowDown className='w-3 h-3 text-[#e92063]' />
    )
  }

  return (
    <div className='space-y-5'>
      <InventoryPageHeader
        title='Active inventory'
        subtitle='Purchased, live, pending and unsold vehicles. Confirmed sales move to Sold.'
        action={
          <button
            type='button'
            onClick={() => setIsAddModalOpen(true)}
            className='inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-[#e92063] text-white text-[13px] font-medium hover:bg-[#d41857] shadow-sm transition-colors'
          >
            <LuPlus className='w-4 h-4' />
            <span>Add purchase</span>
          </button>
        }
      />

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
        <InventoryKpiCard
          label='Active vehicles'
          value={kpis.activeCount}
          subtext='Excludes confirmed sales'
          icon={LuCar}
        />
        <InventoryKpiCard
          label='Purchase value'
          value={kpis.purchaseValue}
          subtext='Before tax and operating costs'
          icon={LuDollarSign}
        />
        <InventoryKpiCard
          label='Sold awaiting payment'
          value={kpis.soldAwaitingPayment}
          subtext='Still tracked through delivery'
          icon={LuClock}
        />
        <InventoryKpiCard
          label='Ready to launch'
          value={kpis.readyToLaunch}
          subtext='Drafts needing photos'
          icon={LuCamera}
        />
      </div>

      <div className='rounded-xl border border-[#e2e8f0] bg-white shadow-sm overflow-hidden'>
        <div className='p-4 border-b border-[#e2e8f0] flex flex-wrap items-center gap-3'>
          <div className='relative flex-1 min-w-[240px]'>
            <LuSearch className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748b]' />
            <input
              type='text'
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder='Search vehicle, stock #, VIN or seller'
              className='w-full h-9 rounded-lg border border-[#e2e8f0] bg-white pl-9 pr-3 text-[13px] text-[#0f172a] placeholder:text-[#94a3b8] focus:outline-none focus:ring-2 focus:ring-[#e92063]/20 focus:border-[#e92063]'
            />
          </div>

          <div className='flex flex-wrap items-center gap-2.5'>
            <InventorySelect
              ariaLabel='Filter by market'
              value={marketFilter}
              onChange={(val) => {
                setMarketFilter(val)
                setPage(1)
              }}
              options={[
                { value: 'all', label: 'All markets' },
                { value: 'USA', label: 'USA' },
                { value: 'Canada', label: 'Canada' },
              ]}
            />

            <InventorySelect
              ariaLabel='Filter by buyer'
              value={buyerFilter}
              onChange={(val) => {
                setBuyerFilter(val)
                setPage(1)
              }}
              options={[
                { value: 'all', label: 'All buyers' },
                ...INVENTORY_BUYERS.map((b) => ({
                  value: b.initials,
                  label: `${b.initials} — ${b.name}`,
                })),
              ]}
            />

            <InventorySelect
              ariaLabel='Filter by sale status'
              value={saleFilter}
              onChange={(val) => {
                setSaleFilter(val)
                setPage(1)
              }}
              options={[
                { value: 'all', label: 'All sales' },
                { value: 'Draft', label: 'Draft' },
                { value: 'Live', label: 'Live' },
                { value: 'Pending', label: 'Pending' },
              ]}
            />
          </div>
        </div>

        <div className='overflow-x-auto'>
          <table className='w-full border-collapse text-left'>
            <thead>
              <tr className='border-b border-[#e2e8f0] bg-[#f8fafc]'>
                {COLUMNS.map((col) => (
                  <th
                    key={col.key}
                    className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'
                  >
                    {col.sortable ? (
                      <button
                        type='button'
                        onClick={() => handleSort(col.key)}
                        className='inline-flex items-center gap-1.5 hover:text-[#0f172a] transition-colors'
                      >
                        <span>{col.label}</span>
                        {renderSortIcon(col.key)}
                      </button>
                    ) : (
                      <span>{col.label}</span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className='divide-y divide-[#e2e8f0]'>
              {paginatedVehicles.length === 0 ? (
                <tr>
                  <td
                    colSpan={COLUMNS.length}
                    className='px-4 py-10 text-center text-[13px] text-[#64748b]'
                  >
                    No active inventory vehicles match the current filters.
                  </td>
                </tr>
              ) : (
                paginatedVehicles.map((item) => (
                  <tr
                    key={item.id}
                    className='hover:bg-[#f8fafc] transition-colors'
                  >
                    <td className='px-4 py-3.5'>
                      <p className='text-[13px] font-semibold text-[#0f172a]'>
                        {item.year} {item.make} {item.model} {item.trim}
                      </p>
                      <p className='text-[11px] text-[#64748b] mt-0.5'>
                        {item.stockNumber} ·{' '}
                        {Number(item.mileageKm).toLocaleString('en-CA')} km ·{' '}
                        {item.photosCount}{' '}
                        {item.photosCount === 1 ? 'photo' : 'photos'}
                      </p>
                    </td>

                    <td className='px-4 py-3.5'>
                      <BuyerAvatarBadge
                        initials={item.buyerInitials}
                        label={item.market}
                      />
                    </td>

                    <td className='px-4 py-3.5 text-[13px] text-[#0f172a] whitespace-nowrap'>
                      {item.location}
                    </td>

                    <td className='px-4 py-3.5'>
                      <InventoryPill label={item.operationsStatus} />
                    </td>

                    <td className='px-4 py-3.5'>
                      <div className='flex flex-col items-start gap-1'>
                        <InventoryPill label={item.saleStatus} />
                        <span className='text-[11px] text-[#64748b]'>
                          {item.saleCaption}
                        </span>
                      </div>
                    </td>

                    <td className='px-4 py-3.5'>
                      <div className='flex items-center gap-1.5 flex-wrap'>
                        <InventoryPill label={item.paymentStatus} />
                        <InventoryPill label={item.titleStatus} />
                      </div>
                    </td>

                    <td className='px-4 py-3.5 text-[13px] text-[#0f172a] whitespace-nowrap'>
                      {item.ageDays} days
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <InventoryTableFooter
          totalItems={filteredVehicles.length}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={(newSize) => {
            setPageSize(newSize)
            setPage(1)
          }}
        />
      </div>

      <AddPurchaseModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddPurchase}
        nextStockNumber={nextStockNumber}
      />
    </div>
  )
}

export default ActiveInventoryPage
