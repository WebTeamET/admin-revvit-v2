import React, { useState } from 'react'
import { LuCheck, LuUpload } from 'react-icons/lu'

import Toast from 'ui/Toast'
import ToggleSwitch from 'ui/ToggleSwitch'
import {
  InventoryNoticeBanner,
  InventoryPageHeader,
  InventorySegmentedTabs,
} from '../components/InventoryUi'

const SETTINGS_TABS = [
  'Operating rules',
  'Roles & access',
  'Spreadsheet migration',
]

const INITIAL_CHANNELS = [
  {
    id: 'revvit',
    name: 'Revvit',
    description: 'Title after cleared funds',
    enabled: true,
  },
  {
    id: 'adesa',
    name: 'ADESA',
    description: 'Title after auction settlement',
    enabled: true,
  },
  {
    id: 'openlane',
    name: 'Openlane',
    description: 'Title after auction settlement',
    enabled: true,
  },
  {
    id: 'direct',
    name: 'Direct',
    description: 'Car & title after cleared funds',
    enabled: true,
  },
]

const ROLE_COLUMNS = [
  'Admin',
  'Buyer',
  'Operations',
  'Accounting',
  'Outside Importer',
]

const PERMISSIONS_MATRIX = [
  {
    permission: 'View costs & profit',
    roles: {
      Admin: true,
      Buyer: true,
      Operations: false,
      Accounting: true,
      'Outside Importer': false,
    },
  },
  {
    permission: 'Add purchase',
    roles: {
      Admin: true,
      Buyer: true,
      Operations: false,
      Accounting: false,
      'Outside Importer': false,
    },
  },
  {
    permission: 'Launch listing',
    roles: {
      Admin: true,
      Buyer: true,
      Operations: true,
      Accounting: false,
      'Outside Importer': false,
    },
  },
  {
    permission: 'Approve repairs',
    roles: {
      Admin: true,
      Buyer: true,
      Operations: false,
      Accounting: false,
      'Outside Importer': false,
    },
  },
  {
    permission: 'Record payment',
    roles: {
      Admin: true,
      Buyer: false,
      Operations: false,
      Accounting: true,
      'Outside Importer': false,
    },
  },
  {
    permission: 'Release title',
    roles: {
      Admin: true,
      Buyer: false,
      Operations: true,
      Accounting: true,
      'Outside Importer': false,
    },
  },
  {
    permission: 'Void sale',
    roles: {
      Admin: true,
      Buyer: false,
      Operations: false,
      Accounting: true,
      'Outside Importer': false,
    },
  },
  {
    permission: 'Edit rules',
    roles: {
      Admin: true,
      Buyer: false,
      Operations: false,
      Accounting: false,
      'Outside Importer': false,
    },
  },
]

const InventorySettingsPage = () => {
  const [activeTab, setActiveTab] = useState('Operating rules')

  const [approvalLimit, setApprovalLimit] = useState('100000')
  const [applyAtLimit, setApplyAtLimit] = useState(true)
  const [exchangeRate, setExchangeRate] = useState('1.38')
  const [repairCutoff, setRepairCutoff] = useState('17:00')
  const [effectiveDate, setEffectiveDate] = useState('2026-12-01')

  const [channelRules, setChannelRules] = useState(INITIAL_CHANNELS)
  const [selectedFile, setSelectedFile] = useState(null)

  const handleToggleChannel = (id) => {
    setChannelRules((prev) =>
      prev.map((ch) => (ch.id === id ? { ...ch, enabled: !ch.enabled } : ch)),
    )
  }

  const handleSaveRules = (e) => {
    e.preventDefault()
    Toast({
      message: 'Inventory operating rules saved successfully.',
      type: 'success',
    })
  }

  const inputClass =
    'w-full h-10 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] px-3 text-[13px] text-[#0f172a] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#e92063]/20 focus:border-[#e92063]'
  const labelClass = 'block text-[12px] font-medium text-[#0f172a] mb-1.5'

  return (
    <div className='space-y-5'>
      <InventoryPageHeader
        title='Inventory settings'
        subtitle='Operating rules, roles and access, and spreadsheet migration.'
      />

      <div>
        <InventorySegmentedTabs
          tabs={SETTINGS_TABS}
          activeTab={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {activeTab === 'Operating rules' && (
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-5 items-start'>
          <form
            onSubmit={handleSaveRules}
            className='rounded-xl border border-[#e2e8f0] bg-white p-5 shadow-sm space-y-4'
          >
            <h2 className='text-[14px] font-semibold text-[#0f172a]'>
              Approval &amp; currency
            </h2>

            <div>
              <label className={labelClass}>Purchase approval limit (C$)</label>
              <input
                type='number'
                min='0'
                value={approvalLimit}
                onChange={(e) => setApprovalLimit(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className='flex items-center justify-between gap-3 py-1'>
              <span className='text-[13px] text-[#0f172a]'>
                Apply at exactly the limit (≥)
              </span>
              <ToggleSwitch checked={applyAtLimit} onChange={setApplyAtLimit} />
            </div>

            <div>
              <label className={labelClass}>
                Planning exchange rate (CAD per USD)
              </label>
              <input
                type='number'
                step='0.01'
                min='0'
                value={exchangeRate}
                onChange={(e) => setExchangeRate(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Repair request cutoff (NL time)
              </label>
              <input
                type='text'
                value={repairCutoff}
                onChange={(e) => setRepairCutoff(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Effective date</label>
              <input
                type='date'
                value={effectiveDate}
                onChange={(e) => setEffectiveDate(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className='pt-1'>
              <button
                type='submit'
                className='h-9 px-4 rounded-lg bg-[#e92063] text-white text-[13px] font-medium hover:bg-[#d41857] transition-colors'
              >
                Save rules
              </button>
            </div>
          </form>

          <div className='rounded-xl border border-[#e2e8f0] bg-white p-5 shadow-sm space-y-4'>
            <h2 className='text-[14px] font-semibold text-[#0f172a]'>
              Release rules by channel
            </h2>

            <div className='space-y-3'>
              {channelRules.map((channel) => (
                <div
                  key={channel.id}
                  className='rounded-lg border border-[#e2e8f0] px-4 py-3 flex items-center justify-between gap-3'
                >
                  <div>
                    <p className='text-[13px] font-semibold text-[#0f172a]'>
                      {channel.name}
                    </p>
                    <p className='text-[12px] text-[#64748b] mt-0.5'>
                      {channel.description}
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={channel.enabled}
                    onChange={() => handleToggleChannel(channel.id)}
                  />
                </div>
              ))}
            </div>

            <div className='flex items-center justify-between gap-3 pt-1'>
              <span className='text-[13px] text-[#0f172a]'>
                Exceptions require named approver &amp; reason
              </span>
              <ToggleSwitch
                checked={true}
                disabled={true}
                onChange={() => {}}
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'Roles & access' && (
        <div className='space-y-4'>
          <div className='rounded-xl border border-[#e2e8f0] bg-white shadow-sm overflow-hidden'>
            <div className='px-4 py-3.5 border-b border-[#e2e8f0]'>
              <h2 className='text-[14px] font-semibold text-[#0f172a]'>
                Permissions matrix
              </h2>
            </div>
            <div className='overflow-x-auto'>
              <table className='w-full border-collapse text-left'>
                <thead>
                  <tr className='border-b border-[#e2e8f0] bg-[#f8fafc]'>
                    <th className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'>
                      Permission
                    </th>
                    {ROLE_COLUMNS.map((role) => (
                      <th
                        key={role}
                        className='px-4 py-3 text-[12px] font-medium text-[#64748b] whitespace-nowrap'
                      >
                        {role}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className='divide-y divide-[#e2e8f0]'>
                  {PERMISSIONS_MATRIX.map((row) => (
                    <tr
                      key={row.permission}
                      className='hover:bg-[#f8fafc] transition-colors'
                    >
                      <td className='px-4 py-3.5 text-[13px] font-medium text-[#0f172a] whitespace-nowrap'>
                        {row.permission}
                      </td>
                      {ROLE_COLUMNS.map((role) => (
                        <td
                          key={role}
                          className='px-4 py-3.5 text-[13px] whitespace-nowrap'
                        >
                          {row.roles[role] ? (
                            <LuCheck
                              aria-label='Allowed'
                              className='w-4 h-4 text-[#16a34a]'
                            />
                          ) : (
                            <span className='text-[#94a3b8]'>—</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <InventoryNoticeBanner>
            Inventory is separate from public listings so buyers can never see
            costs.
          </InventoryNoticeBanner>
        </div>
      )}

      {activeTab === 'Spreadsheet migration' && (
        <div className='rounded-xl border border-[#e2e8f0] bg-white p-6 shadow-sm space-y-4'>
          <div>
            <h2 className='text-[14px] font-semibold text-[#0f172a]'>
              Import legacy inventory spreadsheet
            </h2>
            <p className='text-[13px] text-[#64748b] mt-1'>
              Upload a CSV or Excel workbook to migrate active units, purchase
              costs, and historical sales without duplicate stock numbers.
            </p>
          </div>

          <label className='flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#cbd5e1] bg-[#f8fafc] px-6 py-10 cursor-pointer hover:border-[#e92063] transition-colors'>
            <div className='w-10 h-10 rounded-xl bg-[#e92063]/[0.08] text-[#e92063] flex items-center justify-center mb-3'>
              <LuUpload className='w-5 h-5' />
            </div>
            <p className='text-[13px] font-medium text-[#0f172a]'>
              {selectedFile
                ? selectedFile.name
                : 'Click to select .csv or .xlsx inventory sheet'}
            </p>
            <p className='text-[12px] text-[#64748b] mt-1'>
              Stock numbers are validated against active and sold records.
            </p>
            <input
              type='file'
              accept='.csv,.xlsx,.xls'
              className='hidden'
              onChange={(e) => {
                const file = e.target.files?.[0] || null
                setSelectedFile(file)
                if (file) {
                  Toast({
                    message: `Staged "${file.name}" for migration validation.`,
                    type: 'success',
                  })
                }
              }}
            />
          </label>
        </div>
      )}
    </div>
  )
}

export default InventorySettingsPage
