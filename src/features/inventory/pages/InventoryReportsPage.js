import React, { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { LuTrendingUp, LuWallet, LuWarehouse } from 'react-icons/lu'

import {
  INVENTORY_BUYERS,
  formatCadCurrency,
  formatSalePrice,
  formatUsdCurrency,
  initialActiveInventory,
  initialConfirmedSales,
  initialPaymentsRelease,
  initialWorkApprovals,
} from '../data/inventoryMockData'
import {
  InventoryKpiCard,
  InventoryPageHeader,
  InventoryPill,
  InventorySegmentedTabs,
} from '../components/InventoryUi'

const REPORT_TABS = [
  'Inventory',
  'Buyers',
  'Margin',
  'Exceptions',
  'Receivables',
]

const CUSTODY_DATA = [
  { name: 'Michigan importer', value: 1, color: '#e92063' },
  { name: 'Halifax', value: 1, color: '#f43f5e' },
  { name: 'In transit', value: 1, color: '#64748b' },
  { name: 'Montreal', value: 1, color: '#16a34a' },
  { name: 'Montreal repair shop', value: 1, color: '#f59e0b' },
]

const AGE_BUCKETS = [
  { bucket: '0–7d', count: 3 },
  { bucket: '8–14d', count: 1 },
  { bucket: '15–30d', count: 1 },
  { bucket: '30d+', count: 0 },
]

const TOOLTIP_STYLE = {
  borderRadius: '10px',
  border: '1px solid #e2e8f0',
  boxShadow: '0 8px 20px rgba(15, 23, 42, 0.08)',
  fontSize: '12px',
}

const InventoryReportsPage = () => {
  const [activeTab, setActiveTab] = useState('Inventory')

  const buyerSummary = useMemo(
    () =>
      INVENTORY_BUYERS.map((buyer) => {
        const units = initialActiveInventory.filter(
          (v) => v.buyerInitials === buyer.initials,
        )
        const totalPurchase = units.reduce(
          (sum, v) => sum + (v.purchasePriceCad || 0),
          0,
        )
        return {
          ...buyer,
          unitsCount: units.length,
          totalPurchase,
          liveCount: units.filter((v) => v.saleStatus === 'Live').length,
        }
      }),
    [],
  )

  const openReceivables = useMemo(
    () =>
      initialPaymentsRelease.filter(
        (item) => (item.saleAmount || 0) - (item.receivedAmount || 0) > 0,
      ),
    [],
  )

  return (
    <div className='space-y-5'>
      <InventoryPageHeader
        title='Management reports'
        subtitle='Inventory, buyers, margins, exceptions and money owed — reconciled, never double-counted.'
      />

      <div>
        <InventorySegmentedTabs
          tabs={REPORT_TABS}
          activeTab={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {activeTab === 'Inventory' && (
        <>
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
            <InventoryKpiCard
              label='Owned inventory'
              value={initialActiveInventory.length}
              subtext='Unsold units'
              icon={LuWarehouse}
            />
            <InventoryKpiCard
              label='Live on marketplace'
              value={
                initialActiveInventory.filter((v) => v.saleStatus === 'Live')
                  .length
              }
              subtext='Available to buyers'
              icon={LuTrendingUp}
            />
            <InventoryKpiCard
              label='Sold receivables'
              value={openReceivables.length}
              subtext='Sold, not fully paid'
              icon={LuWallet}
            />
            <InventoryKpiCard
              label='Capital committed'
              value={formatCadCurrency(198450)}
              subtext='Purchase + costs'
              icon={LuWallet}
            />
          </div>

          <div className='grid grid-cols-1 lg:grid-cols-2 gap-5'>
            <div className='rounded-xl border border-[#e2e8f0] bg-white p-5 shadow-sm'>
              <h2 className='text-[14px] font-semibold text-[#0f172a]'>
                Physical custody
              </h2>
              <div className='h-[240px] w-full mt-2'>
                <ResponsiveContainer width='100%' height='100%'>
                  <PieChart>
                    <Pie
                      data={CUSTODY_DATA}
                      dataKey='value'
                      nameKey='name'
                      cx='50%'
                      cy='50%'
                      innerRadius={56}
                      outerRadius={86}
                      paddingAngle={3}
                      stroke='#ffffff'
                      strokeWidth={2}
                    >
                      {CUSTODY_DATA.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={TOOLTIP_STYLE}
                      formatter={(val, name) => [`${val} unit`, name]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className='rounded-xl border border-[#e2e8f0] bg-white p-5 shadow-sm'>
              <h2 className='text-[14px] font-semibold text-[#0f172a]'>
                Inventory age
              </h2>
              <div className='h-[240px] w-full mt-2'>
                <ResponsiveContainer width='100%' height='100%'>
                  <BarChart
                    data={AGE_BUCKETS}
                    margin={{ top: 14, right: 12, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray='3 3'
                      vertical={false}
                      stroke='#e2e8f0'
                    />
                    <XAxis
                      dataKey='bucket'
                      axisLine={{ stroke: '#cbd5e1' }}
                      tickLine={false}
                      tick={{ fill: '#64748b', fontSize: 11 }}
                    />
                    <YAxis
                      allowDecimals={false}
                      domain={[0, 4]}
                      ticks={[0, 1, 2, 3, 4]}
                      axisLine={{ stroke: '#cbd5e1' }}
                      tickLine={false}
                      tick={{ fill: '#64748b', fontSize: 11 }}
                    />
                    <Tooltip
                      contentStyle={TOOLTIP_STYLE}
                      cursor={{ fill: '#f8fafc' }}
                      formatter={(val) => [`${val} units`, 'Count']}
                    />
                    <Bar
                      dataKey='count'
                      fill='#e92063'
                      radius={[6, 6, 0, 0]}
                      maxBarSize={140}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}

      {activeTab === 'Buyers' && (
        <div className='rounded-xl border border-[#e2e8f0] bg-white shadow-sm overflow-hidden'>
          <div className='px-4 py-3.5 border-b border-[#e2e8f0]'>
            <h2 className='text-[14px] font-semibold text-[#0f172a]'>
              Buyer allocation
            </h2>
          </div>
          <div className='overflow-x-auto'>
            <table className='w-full border-collapse text-left'>
              <thead>
                <tr className='border-b border-[#e2e8f0] bg-[#f8fafc]'>
                  <th className='px-4 py-3 text-[12px] font-medium text-[#64748b]'>
                    Buyer
                  </th>
                  <th className='px-4 py-3 text-[12px] font-medium text-[#64748b]'>
                    Market
                  </th>
                  <th className='px-4 py-3 text-[12px] font-medium text-[#64748b]'>
                    Active units
                  </th>
                  <th className='px-4 py-3 text-[12px] font-medium text-[#64748b]'>
                    Live listings
                  </th>
                  <th className='px-4 py-3 text-[12px] font-medium text-[#64748b]'>
                    Purchase capital
                  </th>
                </tr>
              </thead>
              <tbody className='divide-y divide-[#e2e8f0]'>
                {buyerSummary.map((buyer) => (
                  <tr key={buyer.initials} className='hover:bg-[#f8fafc]'>
                    <td className='px-4 py-3.5 text-[13px] font-semibold text-[#0f172a]'>
                      {buyer.name} ({buyer.initials})
                    </td>
                    <td className='px-4 py-3.5 text-[13px] text-[#0f172a]'>
                      {buyer.market}
                    </td>
                    <td className='px-4 py-3.5 text-[13px] text-[#0f172a]'>
                      {buyer.unitsCount}
                    </td>
                    <td className='px-4 py-3.5 text-[13px] text-[#0f172a]'>
                      {buyer.liveCount}
                    </td>
                    <td className='px-4 py-3.5 text-[13px] font-semibold text-[#0f172a]'>
                      {formatCadCurrency(buyer.totalPurchase)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'Margin' && (
        <div className='rounded-xl border border-[#e2e8f0] bg-white shadow-sm overflow-hidden'>
          <div className='px-4 py-3.5 border-b border-[#e2e8f0]'>
            <h2 className='text-[14px] font-semibold text-[#0f172a]'>
              Confirmed sales by currency (reconciled)
            </h2>
          </div>
          <div className='overflow-x-auto'>
            <table className='w-full border-collapse text-left'>
              <thead>
                <tr className='border-b border-[#e2e8f0] bg-[#f8fafc]'>
                  <th className='px-4 py-3 text-[12px] font-medium text-[#64748b]'>
                    Vehicle
                  </th>
                  <th className='px-4 py-3 text-[12px] font-medium text-[#64748b]'>
                    Channel
                  </th>
                  <th className='px-4 py-3 text-[12px] font-medium text-[#64748b]'>
                    Currency
                  </th>
                  <th className='px-4 py-3 text-[12px] font-medium text-[#64748b]'>
                    Sale price
                  </th>
                  <th className='px-4 py-3 text-[12px] font-medium text-[#64748b]'>
                    Payment
                  </th>
                </tr>
              </thead>
              <tbody className='divide-y divide-[#e2e8f0]'>
                {initialConfirmedSales.map((sale) => (
                  <tr key={sale.id} className='hover:bg-[#f8fafc]'>
                    <td className='px-4 py-3.5'>
                      <p className='text-[13px] font-semibold text-[#0f172a]'>
                        {sale.vehicleName}
                      </p>
                      <p className='text-[11px] text-[#64748b]'>
                        {sale.stockNumber}
                      </p>
                    </td>
                    <td className='px-4 py-3.5 text-[13px] text-[#0f172a]'>
                      {sale.channel}
                    </td>
                    <td className='px-4 py-3.5 text-[13px] text-[#0f172a]'>
                      {sale.currency}
                    </td>
                    <td className='px-4 py-3.5 text-[13px] font-semibold text-[#0f172a]'>
                      {formatSalePrice(sale.salePrice, sale.currency)}
                    </td>
                    <td className='px-4 py-3.5'>
                      <InventoryPill label={sale.paymentStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'Exceptions' && (
        <div className='rounded-xl border border-[#e2e8f0] bg-white shadow-sm overflow-hidden'>
          <div className='px-4 py-3.5 border-b border-[#e2e8f0]'>
            <h2 className='text-[14px] font-semibold text-[#0f172a]'>
              Operational & approval exceptions
            </h2>
          </div>
          <div className='overflow-x-auto'>
            <table className='w-full border-collapse text-left'>
              <thead>
                <tr className='border-b border-[#e2e8f0] bg-[#f8fafc]'>
                  <th className='px-4 py-3 text-[12px] font-medium text-[#64748b]'>
                    Request
                  </th>
                  <th className='px-4 py-3 text-[12px] font-medium text-[#64748b]'>
                    Vehicle
                  </th>
                  <th className='px-4 py-3 text-[12px] font-medium text-[#64748b]'>
                    Flag
                  </th>
                  <th className='px-4 py-3 text-[12px] font-medium text-[#64748b]'>
                    Approver
                  </th>
                  <th className='px-4 py-3 text-[12px] font-medium text-[#64748b]'>
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className='divide-y divide-[#e2e8f0]'>
                {initialWorkApprovals
                  .filter((r) => r.afterNlCutoff || r.isReapproval)
                  .map((req) => (
                    <tr key={req.id} className='hover:bg-[#f8fafc]'>
                      <td className='px-4 py-3.5 text-[13px] font-semibold text-[#0f172a]'>
                        {req.requestCode}
                      </td>
                      <td className='px-4 py-3.5 text-[13px] text-[#0f172a]'>
                        {req.vehicleName} ({req.stockNumber})
                      </td>
                      <td className='px-4 py-3.5 text-[12px] text-[#e92063] font-medium'>
                        {[
                          req.afterNlCutoff && 'After NL cutoff',
                          req.isReapproval && 'Revised — re-approval',
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </td>
                      <td className='px-4 py-3.5 text-[13px] text-[#0f172a]'>
                        {req.approver}
                      </td>
                      <td className='px-4 py-3.5'>
                        <InventoryPill label={req.status} />
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'Receivables' && (
        <div className='space-y-4'>
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
            <InventoryKpiCard
              label='Outstanding (CAD)'
              value={formatCadCurrency(49500)}
              subtext='Direct domestic sales'
              icon={LuWallet}
            />
            <InventoryKpiCard
              label='Outstanding (USD)'
              value={formatUsdCurrency(50000)}
              subtext='Export auction receivables'
              icon={LuWallet}
            />
          </div>
          <div className='rounded-xl border border-[#e2e8f0] bg-white shadow-sm overflow-hidden'>
            <div className='px-4 py-3.5 border-b border-[#e2e8f0]'>
              <h2 className='text-[14px] font-semibold text-[#0f172a]'>
                Open receivables
              </h2>
            </div>
            <div className='overflow-x-auto'>
              <table className='w-full border-collapse text-left'>
                <thead>
                  <tr className='border-b border-[#e2e8f0] bg-[#f8fafc]'>
                    <th className='px-4 py-3 text-[12px] font-medium text-[#64748b]'>
                      Vehicle
                    </th>
                    <th className='px-4 py-3 text-[12px] font-medium text-[#64748b]'>
                      Customer
                    </th>
                    <th className='px-4 py-3 text-[12px] font-medium text-[#64748b]'>
                      Balance
                    </th>
                    <th className='px-4 py-3 text-[12px] font-medium text-[#64748b]'>
                      Payment
                    </th>
                    <th className='px-4 py-3 text-[12px] font-medium text-[#64748b]'>
                      Release
                    </th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-[#e2e8f0]'>
                  {openReceivables.map((item) => (
                    <tr key={item.id} className='hover:bg-[#f8fafc]'>
                      <td className='px-4 py-3.5 text-[13px] font-semibold text-[#0f172a]'>
                        {item.vehicleName} ({item.stockNumber})
                      </td>
                      <td className='px-4 py-3.5 text-[13px] text-[#0f172a]'>
                        {item.customer}
                      </td>
                      <td className='px-4 py-3.5 text-[13px] font-semibold text-[#0f172a]'>
                        {formatSalePrice(
                          item.saleAmount - item.receivedAmount,
                          item.currency,
                        )}
                      </td>
                      <td className='px-4 py-3.5'>
                        <InventoryPill label={item.paymentStatus} />
                      </td>
                      <td className='px-4 py-3.5'>
                        <InventoryPill label={item.releaseStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default InventoryReportsPage
