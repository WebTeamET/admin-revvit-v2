import React from 'react'
import ToolTip from 'ui/ToolTip'

export const columns = [
  {
    name: 'Name',
    sortable: true,
    selector: ({ user }) => {
      if (user && user.first_name && user.last_name) {
        return `${user.first_name} ${user.last_name}`
      }
      return user?.first_name || user?.last_name || ''
    },
    cell: ({ user }) => {
      const fullName =
        user && user.first_name && user.last_name
          ? `${user.first_name} ${user.last_name}`
          : user?.first_name || user?.last_name || ''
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
    name: 'Dealership Name',
    sortable: true,
    selector: ({ name }) => name || '-',
  },
  {
    name: 'Role',
    sortable: true,
    selector: ({ user: row }) => {
      if (row.role === 'buyer') return 'Buyer'
      if (row.role === 'seller') return 'Seller'
      return row.role
    },
    cell: ({ user: row }) => {
      console.log('rowwww', row)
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
    name: 'Contact Email',
    sortable: true,

    selector: ({ email }) => email || '-',
    cell: ({ email, user }) => (
      <ToolTip label={email}>
        <span title={email} className='lowercase'>
          {email || user?.email}
        </span>
      </ToolTip>
    ),
  },
  {
    name: 'Phone Number',
    sortable: true,
    selector: ({ phone }) => phone || '-',
  },
  {
    name: 'Contact Person',
    sortable: true,
    selector: ({ contact_person }) => contact_person || '-',
  },
  {
    name: 'Action',
    selector: ({ approve }) => approve || '-',
  },
  {
    name: '',
    sortable: false,
    selector: ({ action }) => action || '',
  },
]
