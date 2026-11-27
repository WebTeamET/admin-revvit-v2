import React from 'react'

import ToolTip from 'ui/ToolTip'
import { renderUserRolePill } from 'utils/statusStyles/statusStyles'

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
    cell: (row) => renderUserRolePill(row),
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
    name: 'Actions',
    sortable: false,
    alignRight: true,
    selector: ({ action }) => action,
  },
]
