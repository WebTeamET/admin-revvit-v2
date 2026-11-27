import React from 'react'
import ToolTip from 'ui/ToolTip'
import { renderUserRolePill } from 'utils/statusStyles/statusStyles'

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
    cell: ({ user: row }) => renderUserRolePill(row),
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
    name: 'Actions',
    sortable: false,
    alignRight: true,
    selector: ({ action }) => action || '',
  },
]
