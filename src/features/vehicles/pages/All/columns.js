import React from 'react'

import ToolTip from 'ui/ToolTip'
import CopyToClipboard from 'utils/copyVinToClipboard'
import { renderStatusPill } from 'utils/statusStyles/statusStyles'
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
          {user?._id && (
            <Link
              to={`/user/view/${user?._id}`}
              className='capitalize'
              onClick={(e) => e.stopPropagation()}
            >
              {capitalizedFirstName} {capitalizedLastName}
            </Link>
          )}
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
    selector: (row) => {
      if (row.status === 'live' && row.launchToBuy) {
        return 'Buy it now'
      }
      return row.status
    },
    cell: (row) => {
      const isBuyItNow = row.status === 'live' && row.launchToBuy
      return renderStatusPill(isBuyItNow ? 'Buy it now' : row.status)
    },
  },
  {
    name: 'Actions',
    sortable: false,
    alignRight: true,
    selector: ({ action }) => action,
  },
]
