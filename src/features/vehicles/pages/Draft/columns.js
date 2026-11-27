import React from 'react'

import ToolTip from 'ui/ToolTip'
import CopyToClipboard from 'utils/copyVinToClipboard'
import { Link } from 'react-router-dom'

export const columns = [
  {
    name: 'VIN',
    sortable: true,
    selector: ({ vin_number }) => vin_number,
    cell: ({ vin_number }) => (
      <ToolTip label={vin_number}>
        <CopyToClipboard>
          <span>{vin_number}</span>
        </CopyToClipboard>
      </ToolTip>
    ),
  },
  {
    name: 'Added By',
    sortable: true,
    selector: ({ user }) => {
      if (user && user.first_name && user.last_name) {
        return `${user.first_name} ${user.last_name}`
      } else if (user && user.first_name) {
        return user.first_name
      } else {
        return 'Unknown'
      }
    },
    cell: ({ user }) => {
      const capitalizedFirstName = user?.first_name
        ? user.first_name.charAt(0).toUpperCase() + user.first_name.slice(1)
        : ''
      const capitalizedLastName = user?.last_name
        ? user.last_name.charAt(0).toUpperCase() + user.last_name.slice(1)
        : ''

      return (
        <ToolTip label={`${capitalizedFirstName} ${capitalizedLastName}`}>
          <Link to={`/user/view/${user?._id}`} className='capitalize'>
            {capitalizedFirstName} {capitalizedLastName}
          </Link>
        </ToolTip>
      )
    },
  },

  {
    name: 'Make',
    sortable: true,
    selector: ({ make }) => make,
  },
  {
    name: 'Model',
    sortable: true,
    selector: ({ model }) => model,
  },
  {
    name: 'Year',
    sortable: true,
    selector: ({ year }) => year,
  },
  {
    name: 'Status',
    sortable: true,
    selector: ({ status }) => status,
    cell: ({ status }) => {
      const s = status?.toLowerCase()

      let themeClasses = ''

      switch (s) {
        case 'live':
        case 'awarded':
        case 'sold':
          themeClasses =
            'bg-[#22c55e]/[0.1] text-[#22c55e] border-[#22c55e]/[0.2]'
          break

        case 'pending':
        case 'scheduled':
        case 'parking':
          themeClasses =
            'bg-[#f59e0b]/[0.1] text-[#f59e0b] border-[#f59e0b]/[0.2]'
          break

        default:
          themeClasses =
            'bg-[#64748b]/[0.1] text-[#64748b] border-[#64748b]/[0.2]'
      }

      return (
        <span
          className={`inline-flex px-[10px] py-[4px] rounded-full text-[12px] font-[500] border capitalize ${themeClasses}`}
        >
          {status}
        </span>
      )
    },
  },
  {
    name: 'Actions',
    sortable: false,
    alignRight: true,
    selector: ({ action }) => action,
  },
]
