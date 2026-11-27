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
    name: 'Current Role',
    sortable: true,
    selector: ({ role }) => role,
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
