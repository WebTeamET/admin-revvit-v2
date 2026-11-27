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
    name: 'Launch Time',
    sortable: true,
    selector: ({ vehicle_auction }) =>
      vehicle_auction?.launch_auction_date || '-',
    cell: ({ vehicle_auction }) => (
      <ToolTip label={vehicle_auction?.launch_auction_date || '-'}>
        <span>{vehicle_auction?.launch_auction_date || '-'}</span>
      </ToolTip>
    ),
    sortFunction: (a, b) => {
      const dateA = new Date(a.vehicle_auction?.launch_auction_date)
      const dateB = new Date(b.vehicle_auction?.launch_auction_date)
      return dateA - dateB
    },
  },
  {
    name: 'Launched By',
    sortable: true,
    selector: ({ vehicle_auction, user }) => {
      const markedBy = vehicle_auction?.launched_by || user
      return markedBy?.first_name && markedBy?.last_name
        ? `${markedBy.first_name} ${markedBy.last_name}`
        : ''
    },
    cell: ({ vehicle_auction, user }) => {
      const markedBy = vehicle_auction?.launched_by || user
      const firstName = markedBy?.first_name || ''
      const lastName = markedBy?.last_name || ''
      const fullName = `${firstName} ${lastName}`.trim()

      return <span className='capitalize'>{fullName}</span>
    },
  },
  {
    name: 'Actions',
    sortable: false,
    alignRight: true,
    selector: ({ action }) => action,
  },
]
