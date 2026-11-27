import React, { useMemo, useState } from 'react'
import { LuBan, LuBanknote, LuCircleDollarSign, LuStore } from 'react-icons/lu'

import {
  formatCadCurrency,
  formatSalePrice,
  formatUsdCurrency,
  initialConfirmedSales,
  initialVoidHistory,
} from '../data/inventoryMockData'
import {
  InventoryKpiCard,
  InventoryNoticeBanner,
  InventoryPageHeader,
  InventoryPill,
  InventorySegmentedTabs,
} from '../components/InventoryUi'

const CHANNEL_TABS = ['All', 'Revvit', 'ADESA', 'Openlane', 'Direct']

const SoldInventoryPage = () => {
  const [sales] = useState(initialConfirmedSales)
  const [voidHistory] = useState(initialVoidHistory)
  const [channelFilter, setChannelFilter] = useState('All')

  const kpis = useMemo(() => {
    const totalCad = sales
      .filter((s) => s.currency === 'CAD')
      .reduce((sum, s) => sum + (Number(s.salePrice) || 0), 0)
    const totalUsd = sales
      .filter((s) => s.currency === 'USD')
      .reduce((sum, s) => sum + (Number(s.salePrice) || 0), 0)
    const unpaidUnits = sales.filter(
      (s) => s.paymentStatus !== 'Cleared',
    ).length

    return {
      salesCad: formatCadCurrency(totalCad),
      salesUsd: formatUsdCurrency(totalUsd),
      unpaidUnits,
      voidedThisMonth: voidHistory.length,
    }
  }, [sales, voidHistory])

  const filteredSales = useMemo(() => {
    if (channelFilter === 'All') return sales
    return sales.filter((s) => s.channel === channelFilter)
  }, [sales, channelFilter])

  return (
    <div className='space-y-5'>
      <InventoryPageHeader
        title='Sold'
        subtitle='Every confirmed sale from every channel. USD and CAD are kept separate and never added together.'
      />

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
        <InventoryKpiCard
          label='Sales (CAD)'
          value={kpis.salesCad}
          subtext='Canadian currency sales'
          icon={LuCircleDollarSign}
        />
        <InventoryKpiCard
          label='Sales (USD)'
          value={kpis.salesUsd}
          subtext='Export currency sales'
          icon={LuCircleDollarSign}
        />
        <InventoryKpiCard
          label='Unpaid sold units'
          value={kpis.unpaidUnits}
          subtext='Unavailable to other buyers'
          icon={LuBanknote}
        />
        <InventoryKpiCard
          label='Voided this month'
          value={kpis.voidedThisMonth}
          subtext='Original sale kept on record'
          icon={LuBan}
        />
      </div>

      <div className='rounded-xl border border-[#e2e8f0] bg-white shadow-sm overflow-hidden'>
        <div className='px-4 py-3.5 border-b border-[#e2e8f0] flex flex-wrap items-center justify-between gap-3'>
          <h2 className='text-[14px] font-semibold text-[#0f172a]'>
            Confirmed sales
          </h2>
          <InventorySegmentedTabs
            tabs={CHANNEL_TABS}
            activeTab={channelFilter}
            onChange={setChannelFilter}
          />
        </div>

        <div className='overflow-x-auto'>
          <table className='w-full border-collapse text-left'>
            <thead>
              <tr className='border-b border-[#e2e8f0] bg-[#f8fafc]'>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Vehicle
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Channel
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Buyer
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Sale price
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Sold date
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Payment
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Delivery
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Title
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Notes
                </th>
              </tr>
            </thead>
            <tbody className='divide-y divide-[#e2e8f0]'>
              {filteredSales.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className='px-4 py-10 text-center text-[13px] text-[#64748b]'
                  >
                    No confirmed sales for this channel.
                  </td>
                </tr>
              ) : (
                filteredSales.map((sale) => (
                  <tr
                    key={sale.id}
                    className='hover:bg-[#f8fafc] transition-colors'
                  >
                    <td className='px-4 py-3.5'>
                      <p className='text-[13px] font-semibold text-[#0f172a] whitespace-nowrap'>
                        {sale.vehicleName}
                      </p>
                      <p className='text-[11px] text-[#64748b] mt-0.5'>
                        {sale.stockNumber}
                      </p>
                    </td>

                    <td className='px-4 py-3.5 whitespace-nowrap'>
                      <span className='inline-flex items-center gap-1.5 text-[13px] text-[#0f172a]'>
                        <LuStore className='w-3.5 h-3.5 text-[#e92063]' />
                        <span>{sale.channel}</span>
                      </span>
                    </td>

                    <td className='px-4 py-3.5 text-[13px] text-[#0f172a] whitespace-nowrap'>
                      {sale.buyer}
                    </td>

                    <td className='px-4 py-3.5 text-[13px] font-semibold text-[#0f172a] whitespace-nowrap'>
                      {formatSalePrice(sale.salePrice, sale.currency)}
                    </td>

                    <td className='px-4 py-3.5 text-[13px] text-[#0f172a] whitespace-nowrap'>
                      {sale.soldDate}
                    </td>

                    <td className='px-4 py-3.5'>
                      <InventoryPill label={sale.paymentStatus} />
                    </td>

                    <td className='px-4 py-3.5'>
                      <InventoryPill label={sale.deliveryStatus} />
                    </td>

                    <td className='px-4 py-3.5'>
                      <InventoryPill label={sale.titleStatus} />
                    </td>

                    <td className='px-4 py-3.5 text-[12px] text-[#64748b] whitespace-nowrap'>
                      {sale.notes}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className='rounded-xl border border-[#e2e8f0] bg-white shadow-sm overflow-hidden'>
        <div className='px-4 py-3.5 border-b border-[#e2e8f0]'>
          <h2 className='text-[14px] font-semibold text-[#0f172a]'>
            Void history
          </h2>
        </div>

        <div className='overflow-x-auto'>
          <table className='w-full border-collapse text-left'>
            <thead>
              <tr className='border-b border-[#e2e8f0] bg-[#f8fafc]'>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Stock
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Vehicle
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Channel
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Reason
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Voided by
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Date
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Result
                </th>
              </tr>
            </thead>
            <tbody className='divide-y divide-[#e2e8f0]'>
              {voidHistory.map((item) => (
                <tr
                  key={item.id}
                  className='hover:bg-[#f8fafc] transition-colors'
                >
                  <td className='px-4 py-3.5 text-[13px] font-medium text-[#0f172a] whitespace-nowrap'>
                    {item.stockNumber}
                  </td>
                  <td className='px-4 py-3.5 text-[13px] text-[#0f172a] whitespace-nowrap'>
                    {item.vehicleName}
                  </td>
                  <td className='px-4 py-3.5 text-[13px] text-[#0f172a] whitespace-nowrap'>
                    {item.channel}
                  </td>
                  <td className='px-4 py-3.5 text-[13px] text-[#0f172a] whitespace-nowrap'>
                    {item.reason}
                  </td>
                  <td className='px-4 py-3.5 text-[13px] text-[#0f172a] whitespace-nowrap'>
                    {item.voidedBy}
                  </td>
                  <td className='px-4 py-3.5 text-[13px] text-[#0f172a] whitespace-nowrap'>
                    {item.date}
                  </td>
                  <td className='px-4 py-3.5'>
                    <InventoryPill label={item.result} tone='neutral' />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <InventoryNoticeBanner>
        Cancelling a sale needs a reason and keeps the original sale on record.
        Nothing is refunded or relisted automatically.
      </InventoryNoticeBanner>
    </div>
  )
}

export default SoldInventoryPage
