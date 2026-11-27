import React from 'react'

import ToolTip from 'ui/ToolTip'
import CopyToClipboard from 'utils/copyVinToClipboard'
import { Link } from 'react-router-dom'
import { FaRegEye } from 'react-icons/fa'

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
          <Link
            to={`/user/view/${user?._id}`}
            className='capitalize'
            onClick={(e) => e.stopPropagation()}
          >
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

      const capitalizedFirstName = firstName
        ? firstName.charAt(0).toUpperCase() + firstName.slice(1)
        : ''
      const capitalizedLastName = lastName
        ? lastName.charAt(0).toUpperCase() + lastName.slice(1)
        : ''
      const capitalizedFullName =
        `${capitalizedFirstName} ${capitalizedLastName}`.trim()

      if (!markedBy?._id) {
        return <span className='capitalize'>{capitalizedFullName}</span>
      }

      return (
        <ToolTip label={`${capitalizedFirstName} ${capitalizedLastName}`}>
          <Link
            to={`/user/view/${user?._id}`}
            className='capitalize'
            onClick={(e) => e.stopPropagation()}
          >
            {capitalizedFirstName} {capitalizedLastName}
          </Link>
        </ToolTip>
      )
    },
  },
  {
    name: 'Actions',
    sortable: false,
    alignRight: true,
    cell: ({ _id }) => (
      <div className='flex items-center justify-end'>
        <ToolTip label='View'>
          <Link
            to={`/vehicle/buy-it-now/view/${_id}`}
            className='w-7 h-7 rounded-md text-[#e92063] hover:bg-[#e92063]/10 flex items-center justify-center transition-colors'
            onClick={(e) => e.stopPropagation()}
          >
            <FaRegEye className='w-3.5 h-3.5' />
          </Link>
        </ToolTip>
      </div>
    ),
  },
]
