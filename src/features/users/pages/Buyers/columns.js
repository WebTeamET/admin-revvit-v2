import React from 'react'

import ToolTip from 'ui/ToolTip'

export const columns = [
  {
    name: 'Name',
    sortable: true,
    selector: ({ first_name, last_name }) => {
      if (first_name && last_name) {
        return `${first_name} ${last_name}`
      }
      return first_name || last_name || ''
    },
    cell: ({ first_name, last_name }) => {
      const fullName =
        first_name && last_name
          ? `${first_name} ${last_name}`
          : first_name || last_name || ''
      if (!fullName) return null
      return (
        <ToolTip label={fullName}>
          <span title={fullName} className='capitalize'>
            {fullName}
          </span>
        </ToolTip>
      )
    },
  },
  {
    name: 'Email',
    sortable: true,
    selector: ({ email }) => email,
    cell: ({ email }) => (
      <ToolTip label={email}>
        <span title={email}>{email}</span>
      </ToolTip>
    ),
  },
  {
    name: 'Phone Number',
    sortable: true,
    selector: ({ phone }) => phone,
  },
  {
    name: 'Role',
    sortable: true,
    // Selector kept for internal sorting logic
    selector: (row) => {
      if (row.is_buyer_details_completed && row.is_seller_details_completed)
        return 'Buyer-Seller'
      if (row.role === 'buyer') return 'Buyer'
      if (row.role === 'seller') return 'Seller'
      return 'Unknown'
    },
    cell: (row) => {
      const isBoth =
        row.is_buyer_details_completed && row.is_seller_details_completed
      const role = row.role

      let label = 'Unknown'
      let theme = 'bg-[#64748b]/[0.1] text-[#64748b] border-[#64748b]/[0.2]' // Default Gray

      if (isBoth) {
        label = 'Buyer-Seller'
        theme = 'bg-[#6366f1]/[0.1] text-[#6366f1] border-[#6366f1]/[0.2]' // Indigo
      } else if (role === 'seller') {
        label = 'Seller'
        theme = 'bg-[#ef4444]/[0.1] text-[#ef4444] border-[#ef4444]/[0.2]' // Primary Red
      } else if (role === 'buyer') {
        label = 'Buyer'
        theme = 'bg-[#0ea5e9]/[0.1] text-[#0ea5e9] border-[#0ea5e9]/[0.2]' // Blue/Chart-2
      }

      return (
        <span
          className={`inline-flex px-[10px] py-[4px] rounded-full text-[12px] font-[500] border ${theme}`}
        >
          {label}
        </span>
      )
    },
  },

  {
    name: 'Registered At',
    sortable: true,
    selector: ({ created_at }) => created_at,
    format: ({ created_at }) => (
      <ToolTip
        label={new Date(created_at).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })}
      >
        <span>
          {new Date(created_at).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })}
        </span>
      </ToolTip>
    ),
  },
  {
    name: 'Country',
    sortable: true,
    selector: ({ country }) => country || '-',
  },
  {
    name: <span className='whitespace-normal'>Access Market</span>,
    minWidth: '120px',
    selector: ({ access_market }) => access_market,
  },
  {
    name: 'Buyer Fee',
    selector: ({ buying_fee }) => buying_fee,
  },
  {
    name: 'Dual Market',
    selector: ({ dual_market }) => dual_market,
  },
  {
    name: 'Action',
    selector: ({ approve }) => approve,
  },
  {
    name: '',
    sortable: false,
    selector: ({ action }) => action,
  },
]
