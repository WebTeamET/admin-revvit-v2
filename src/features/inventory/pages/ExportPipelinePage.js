import React, { useMemo, useState } from 'react'
import { LuFileText, LuFlag, LuShieldCheck, LuTruck } from 'react-icons/lu'

import { initialExportPipeline } from '../data/inventoryMockData'
import {
  InventoryKpiCard,
  InventoryNoticeBanner,
  InventoryPageHeader,
  InventoryPill,
} from '../components/InventoryUi'

const ExportPipelinePage = () => {
  const [pipeline] = useState(initialExportPipeline)

  const kpis = useMemo(() => {
    const atBorder = pipeline.filter((p) => p.borderImport === 'Waiting').length
    const awaitingRelease = pipeline.filter(
      (p) => p.release === 'Waiting',
    ).length
    const titleOutstanding = pipeline.filter(
      (p) => p.title === 'Waiting' || p.title === 'Not started',
    ).length

    return {
      inExportFlow: pipeline.length,
      atBorder,
      awaitingRelease,
      titleOutstanding,
    }
  }, [pipeline])

  return (
    <div className='space-y-5'>
      <InventoryPageHeader
        title='Export pipeline'
        subtitle='Canadian purchases moving through transport, import, release and titling for the US.'
      />

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
        <InventoryKpiCard
          label='In export flow'
          value={kpis.inExportFlow}
          subtext='Includes sold units'
          icon={LuTruck}
        />
        <InventoryKpiCard
          label='At border / import'
          value={kpis.atBorder}
          subtext='Awaiting customs entry'
          icon={LuFlag}
        />
        <InventoryKpiCard
          label='Awaiting release'
          value={kpis.awaitingRelease}
          subtext='Expected v confirmed'
          icon={LuShieldCheck}
        />
        <InventoryKpiCard
          label='Title outstanding'
          value={kpis.titleOutstanding}
          subtext='Not yet transferred'
          icon={LuFileText}
        />
      </div>

      <div className='rounded-xl border border-[#e2e8f0] bg-white shadow-sm overflow-hidden'>
        <div className='px-4 py-3.5 border-b border-[#e2e8f0]'>
          <h2 className='text-[14px] font-semibold text-[#0f172a]'>Pipeline</h2>
        </div>

        <div className='overflow-x-auto'>
          <table className='w-full border-collapse text-left'>
            <thead>
              <tr className='border-b border-[#e2e8f0] bg-[#f8fafc]'>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Vehicle
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Location
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Carrier pickup
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Border / import
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Release
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Title
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Sale
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Expected release
                </th>
              </tr>
            </thead>
            <tbody className='divide-y divide-[#e2e8f0]'>
              {pipeline.map((row) => (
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
                    {row.location}
                  </td>
                  <td className='px-4 py-3.5'>
                    <InventoryPill label={row.carrierPickup} />
                  </td>
                  <td className='px-4 py-3.5'>
                    <InventoryPill label={row.borderImport} />
                  </td>
                  <td className='px-4 py-3.5'>
                    <InventoryPill label={row.release} />
                  </td>
                  <td className='px-4 py-3.5'>
                    <InventoryPill label={row.title} />
                  </td>
                  <td className='px-4 py-3.5'>
                    <InventoryPill label={row.sale} />
                  </td>
                  <td className='px-4 py-3.5 text-[12px] text-[#64748b] whitespace-nowrap'>
                    {row.expectedRelease}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <InventoryNoticeBanner>
        Expected dates never count as confirmed. Sold units stay here until
        documents, payment and delivery are done. Recall and repair holds are
        separate from the sale.
      </InventoryNoticeBanner>
    </div>
  )
}

export default ExportPipelinePage
