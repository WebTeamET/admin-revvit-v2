import React, { useMemo, useState } from 'react'
import { LuClock, LuLock, LuUnlock } from 'react-icons/lu'

import {
  formatCadCurrency,
  formatSalePrice,
  formatUsdCurrency,
  initialPaymentsRelease,
} from '../data/inventoryMockData'
import {
  InventoryKpiCard,
  InventoryNoticeBanner,
  InventoryPageHeader,
  InventoryPill,
} from '../components/InventoryUi'
import ReleaseExceptionModal from '../components/ReleaseExceptionModal'

const PaymentsReleasePage = () => {
  const [items, setItems] = useState(initialPaymentsRelease)
  const [selectedItem, setSelectedItem] = useState(null)

  const kpis = useMemo(() => {
    const cadBalance = items
      .filter((i) => i.currency === 'CAD')
      .reduce(
        (sum, i) =>
          sum + Math.max(0, (i.saleAmount || 0) - (i.receivedAmount || 0)),
        0,
      )
    const usdBalance = items
      .filter((i) => i.currency === 'USD')
      .reduce(
        (sum, i) =>
          sum + Math.max(0, (i.saleAmount || 0) - (i.receivedAmount || 0)),
        0,
      )
    const readyToRelease = items.filter(
      (i) => i.paymentStatus === 'Cleared' && i.releaseStatus !== 'Released',
    ).length
    const onHold = items.filter((i) => i.releaseStatus === 'Blocked').length

    return {
      receivablesCad: formatCadCurrency(cadBalance),
      receivablesUsd: formatUsdCurrency(usdBalance),
      readyToRelease,
      onHold,
    }
  }, [items])

  const handleConfirmException = (id, exceptionNote) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, releaseStatus: 'Released', exceptionNote }
          : item,
      ),
    )
  }

  return (
    <div className='space-y-5'>
      <InventoryPageHeader
        title='Payments & release'
        subtitle='Car and title are released only once agreed terms are met. Exceptions need a named approver and reason.'
      />

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
        <InventoryKpiCard
          label='Receivables (CAD)'
          value={kpis.receivablesCad}
          subtext='Outstanding balance'
          icon={LuClock}
        />
        <InventoryKpiCard
          label='Receivables (USD)'
          value={kpis.receivablesUsd}
          subtext='Never combined with CAD'
          icon={LuClock}
        />
        <InventoryKpiCard
          label='Ready to release'
          value={kpis.readyToRelease}
          subtext='Terms met'
          icon={LuUnlock}
        />
        <InventoryKpiCard
          label='On hold'
          value={kpis.onHold}
          subtext='Awaiting cleared funds'
          icon={LuLock}
        />
      </div>

      <div className='rounded-xl border border-[#e2e8f0] bg-white shadow-sm overflow-hidden'>
        <div className='px-4 py-3.5 border-b border-[#e2e8f0]'>
          <h2 className='text-[14px] font-semibold text-[#0f172a]'>
            Release control
          </h2>
        </div>

        <div className='overflow-x-auto'>
          <table className='w-full border-collapse text-left'>
            <thead>
              <tr className='border-b border-[#e2e8f0] bg-[#f8fafc]'>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Vehicle
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Customer
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Sale
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Received
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Balance
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Payment
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Release
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] text-right whitespace-nowrap'></th>
              </tr>
            </thead>
            <tbody className='divide-y divide-[#e2e8f0]'>
              {items.map((item) => {
                const balance = Math.max(
                  0,
                  (item.saleAmount || 0) - (item.receivedAmount || 0),
                )

                return (
                  <tr
                    key={item.id}
                    className='hover:bg-[#f8fafc] transition-colors'
                  >
                    <td className='px-4 py-3.5 whitespace-nowrap'>
                      <p className='text-[13px] font-semibold text-[#0f172a]'>
                        {item.vehicleName}
                      </p>
                      <p className='text-[11px] text-[#64748b] mt-0.5'>
                        {item.stockNumber} · {item.channel}
                      </p>
                    </td>
                    <td className='px-4 py-3.5 text-[13px] text-[#0f172a] whitespace-nowrap'>
                      {item.customer}
                    </td>
                    <td className='px-4 py-3.5 text-[13px] text-[#0f172a] whitespace-nowrap'>
                      {formatSalePrice(item.saleAmount, item.currency)}
                    </td>
                    <td className='px-4 py-3.5 text-[13px] text-[#0f172a] whitespace-nowrap'>
                      {formatSalePrice(item.receivedAmount, item.currency)}
                    </td>
                    <td className='px-4 py-3.5 text-[13px] font-semibold text-[#0f172a] whitespace-nowrap'>
                      {formatSalePrice(balance, item.currency)}
                    </td>
                    <td className='px-4 py-3.5'>
                      <InventoryPill label={item.paymentStatus} />
                    </td>
                    <td className='px-4 py-3.5'>
                      <div className='flex flex-col items-start gap-1'>
                        <InventoryPill label={item.releaseStatus} />
                        {item.exceptionNote && (
                          <span className='text-[11px] text-[#64748b]'>
                            Exception: {item.exceptionNote.approver}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className='px-4 py-3.5 text-right whitespace-nowrap'>
                      {item.releaseStatus === 'Blocked' && (
                        <button
                          type='button'
                          onClick={() => setSelectedItem(item)}
                          className='h-8 px-3 rounded-lg border border-[#e2e8f0] bg-white text-[12px] font-medium text-[#0f172a] hover:bg-[#f1f5f9] transition-colors'
                        >
                          Exception...
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <InventoryNoticeBanner>
        &quot;Paid&quot; means cleared funds for direct sales. Partial receipts
        reduce the balance; a sold car stays unavailable to other buyers while
        payment is outstanding.
      </InventoryNoticeBanner>

      <ReleaseExceptionModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onConfirm={handleConfirmException}
      />
    </div>
  )
}

export default PaymentsReleasePage
