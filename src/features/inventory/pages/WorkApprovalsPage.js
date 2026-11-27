import React, { useMemo, useState } from 'react'
import {
  LuCheckCircle2,
  LuClock,
  LuFlag,
  LuWrench,
  LuXCircle,
} from 'react-icons/lu'

import {
  formatCadCurrency,
  initialWorkApprovals,
} from '../data/inventoryMockData'
import {
  InventoryKpiCard,
  InventoryPageHeader,
  InventoryPill,
} from '../components/InventoryUi'

const WorkApprovalsPage = () => {
  const [requests, setRequests] = useState(initialWorkApprovals)

  const kpis = useMemo(() => {
    const awaitingDecision = requests.filter(
      (r) => r.status === 'Pending',
    ).length
    const approvedThisWeek = requests.filter(
      (r) => r.status === 'Approved',
    ).length
    const reapprovalNeeded = requests.filter(
      (r) => r.status === 'Pending' && r.isReapproval,
    ).length
    const afterCutoff = requests.filter(
      (r) => r.status === 'Pending' && r.afterNlCutoff,
    ).length

    return {
      awaitingDecision,
      approvedThisWeek,
      reapprovalNeeded,
      afterCutoff,
    }
  }, [requests])

  const handleDecision = (id, nextStatus) => {
    setRequests((prev) =>
      prev.map((req) => (req.id === id ? { ...req, status: nextStatus } : req)),
    )
  }

  return (
    <div className='space-y-5'>
      <InventoryPageHeader
        title='Work approvals'
        subtitle='The buyer who bought the car approves repairs, and again if the cost or scope changes.'
      />

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
        <InventoryKpiCard
          label='Awaiting decision'
          value={kpis.awaitingDecision}
          subtext='Routed to purchasing buyer'
          icon={LuClock}
        />
        <InventoryKpiCard
          label='Approved this week'
          value={kpis.approvedThisWeek}
          subtext='Operations to arrange'
          icon={LuCheckCircle2}
        />
        <InventoryKpiCard
          label='Re-approval needed'
          value={kpis.reapprovalNeeded}
          subtext='Cost or scope changed'
          icon={LuWrench}
        />
        <InventoryKpiCard
          label='After 17:00 NL'
          value={kpis.afterCutoff}
          subtext='Needs Michigan cover'
          icon={LuFlag}
        />
      </div>

      <div className='rounded-xl border border-[#e2e8f0] bg-white shadow-sm overflow-hidden'>
        <div className='px-4 py-3.5 border-b border-[#e2e8f0]'>
          <h2 className='text-[14px] font-semibold text-[#0f172a]'>
            Repair requests
          </h2>
        </div>

        <div className='overflow-x-auto'>
          <table className='w-full border-collapse text-left'>
            <thead>
              <tr className='border-b border-[#e2e8f0] bg-[#f8fafc]'>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Request
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Vehicle
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Work
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Est. cost
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Approver
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                  Status
                </th>
                <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] text-right whitespace-nowrap'></th>
              </tr>
            </thead>
            <tbody className='divide-y divide-[#e2e8f0]'>
              {requests.map((req) => (
                <tr
                  key={req.id}
                  className='hover:bg-[#f8fafc] transition-colors'
                >
                  <td className='px-4 py-3.5 whitespace-nowrap'>
                    <p className='text-[13px] font-semibold text-[#0f172a]'>
                      {req.requestCode}
                    </p>
                    {req.afterNlCutoff && (
                      <p className='text-[11px] font-medium text-[#d97706] mt-0.5'>
                        After NL cutoff
                      </p>
                    )}
                  </td>

                  <td className='px-4 py-3.5 whitespace-nowrap'>
                    <p className='text-[13px] text-[#0f172a]'>
                      {req.vehicleName}
                    </p>
                    <p className='text-[11px] text-[#64748b] mt-0.5'>
                      {req.stockNumber}
                    </p>
                  </td>

                  <td className='px-4 py-3.5'>
                    <p className='text-[13px] text-[#0f172a]'>
                      {req.workDescription}
                    </p>
                    {req.isReapproval && (
                      <p className='text-[11px] font-medium text-[#e92063] mt-0.5'>
                        Revised — re-approval
                      </p>
                    )}
                  </td>

                  <td className='px-4 py-3.5 text-[13px] font-semibold text-[#0f172a] whitespace-nowrap'>
                    {formatCadCurrency(req.estCostCad)}
                  </td>

                  <td className='px-4 py-3.5 text-[13px] text-[#0f172a] whitespace-nowrap'>
                    {req.approver}
                  </td>

                  <td className='px-4 py-3.5'>
                    <InventoryPill label={req.status} />
                  </td>

                  <td className='px-4 py-3.5 text-right whitespace-nowrap'>
                    {req.status === 'Pending' && (
                      <div className='inline-flex items-center gap-2'>
                        <button
                          type='button'
                          onClick={() => handleDecision(req.id, 'Approved')}
                          className='inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#e92063] text-white text-[12px] font-medium hover:bg-[#d41857] transition-colors'
                        >
                          <LuCheckCircle2 className='w-3.5 h-3.5' />
                          <span>Approve</span>
                        </button>
                        <button
                          type='button'
                          onClick={() => handleDecision(req.id, 'Rejected')}
                          className='inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#e2e8f0] bg-white text-[#0f172a] text-[12px] font-medium hover:bg-[#f1f5f9] transition-colors'
                        >
                          <LuXCircle className='w-3.5 h-3.5' />
                          <span>Reject</span>
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default WorkApprovalsPage
