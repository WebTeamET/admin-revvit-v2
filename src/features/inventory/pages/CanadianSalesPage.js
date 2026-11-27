import React, { useMemo, useState } from 'react'
import { LuClock, LuFileCheck, LuMapPin, LuShieldCheck } from 'react-icons/lu'

import {
  formatCadCurrency,
  initialCanadianSales,
  initialCustomerTerms,
} from '../data/inventoryMockData'
import {
  InventoryKpiCard,
  InventoryPageHeader,
  InventoryPill,
} from '../components/InventoryUi'

const CanadianSalesPage = () => {
  const [domesticVehicles] = useState(initialCanadianSales)
  const [customerTerms] = useState(initialCustomerTerms)

  const kpis = useMemo(() => {
    const directSalesOpen = domesticVehicles.filter(
      (v) => v.deliveryStatus === 'Scheduled',
    ).length
    const ownershipHandoffs = domesticVehicles.filter(
      (v) => v.ownershipStatus === 'Transferred',
    ).length

    return {
      domesticUnits: domesticVehicles.length,
      directSalesOpen,
      ownershipHandoffs,
      customerTermsCount: customerTerms.length,
    }
  }, [domesticVehicles, customerTerms])

  return (
    <div className='space-y-5'>
      <InventoryPageHeader
        title='Canadian sales'
        subtitle='Direct sales within Canada and ownership handoff. US import tasks do not apply.'
      />

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
        <InventoryKpiCard
          label='Domestic units'
          value={kpis.domesticUnits}
          subtext='Canada market'
          icon={LuMapPin}
        />
        <InventoryKpiCard
          label='Direct sales open'
          value={kpis.directSalesOpen}
          subtext='Awaiting delivery'
          icon={LuClock}
        />
        <InventoryKpiCard
          label='Ownership handoffs'
          value={kpis.ownershipHandoffs}
          subtext='Completed this month'
          icon={LuFileCheck}
        />
        <InventoryKpiCard
          label='Customer terms'
          value={kpis.customerTermsCount}
          subtext='Configured rules'
          icon={LuShieldCheck}
        />
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-3 gap-5 items-start'>
        <div className='lg:col-span-2 rounded-xl border border-[#e2e8f0] bg-white shadow-sm overflow-hidden'>
          <div className='px-4 py-3.5 border-b border-[#e2e8f0]'>
            <h2 className='text-[14px] font-semibold text-[#0f172a]'>
              Domestic vehicles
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
                    Price
                  </th>
                  <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                    Payment
                  </th>
                  <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                    Delivery
                  </th>
                  <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                    Ownership
                  </th>
                </tr>
              </thead>
              <tbody className='divide-y divide-[#e2e8f0]'>
                {domesticVehicles.map((row) => (
                  <tr
                    key={row.id}
                    className='hover:bg-[#f8fafc] transition-colors'
                  >
                    <td className='px-4 py-3.5'>
                      <p className='text-[13px] font-semibold text-[#0f172a] whitespace-nowrap'>
                        {row.vehicleName}
                      </p>
                      <p className='text-[11px] text-[#64748b] mt-0.5'>
                        {row.stockNumber}
                      </p>
                    </td>
                    <td className='px-4 py-3.5 text-[13px] text-[#0f172a] whitespace-nowrap'>
                      {row.customer}
                    </td>
                    <td className='px-4 py-3.5 text-[13px] font-semibold text-[#0f172a] whitespace-nowrap'>
                      {row.priceCad ? formatCadCurrency(row.priceCad) : '—'}
                    </td>
                    <td className='px-4 py-3.5'>
                      <InventoryPill label={row.paymentStatus} />
                    </td>
                    <td className='px-4 py-3.5'>
                      <InventoryPill label={row.deliveryStatus} />
                    </td>
                    <td className='px-4 py-3.5'>
                      <InventoryPill label={row.ownershipStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className='rounded-xl border border-[#e2e8f0] bg-white shadow-sm overflow-hidden'>
          <div className='px-4 py-3.5 border-b border-[#e2e8f0]'>
            <h2 className='text-[14px] font-semibold text-[#0f172a]'>
              Customer-specific terms
            </h2>
          </div>

          <div className='p-4 space-y-3'>
            {customerTerms.map((term) => (
              <div
                key={term.id}
                className='rounded-lg border border-[#e2e8f0] p-3.5 bg-white'
              >
                <p className='text-[13px] font-semibold text-[#0f172a]'>
                  {term.customerGroup}
                </p>
                <p className='text-[12px] font-medium text-[#e92063] mt-0.5'>
                  {term.rule}
                </p>
                <p className='text-[12px] text-[#64748b] mt-0.5'>
                  {term.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default CanadianSalesPage
