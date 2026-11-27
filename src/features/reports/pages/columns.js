import React from 'react'
import moment from 'moment'
import ToolTip from 'ui/ToolTip'
import getCurrencySymbol from 'utils/getCurrencySymbol'

export const columns = [
  {
    id: 'purchase_date',
    name: 'Purchase Date',
    selector: (row) => {
      if (!row.purchase_date) {
        return 0
      }

      return new Date(row.purchase_date).getTime()
    },
    sortable: true,
    cell: (row) =>
      row.purchase_date
        ? moment(row.purchase_date).format('DD MMMM YYYY, hh:mm A')
        : 'N/A',
  },
  {
    name: 'VIN',
    selector: (row) => row.vin,
    sortable: true,
  },
  {
    name: 'Vehicle',
    selector: (row) => `${row.year} ${row.make} ${row.model}`,
    sortable: true,
    cell: (row) => (
      <ToolTip label={`${row.year} ${row.make} ${row.model}`}>
        <span>{`${row.year} ${row.make} ${row.model}`}</span>
      </ToolTip>
    ),
  },
  {
    name: 'Price',
    selector: (row) => row.accepted_offer,
    sortable: true,
    cell: (row) => (
      <div className='flex flex-col'>
        <span>
          {getCurrencySymbol(row.country)}
          {row.accepted_offer.toLocaleString()}
        </span>
      </div>
    ),
  },
  {
    name: 'Seller',
    selector: (row) => row.seller_dealership,
    sortable: true,
    cell: (row) => (
      <div>
        <div className='font-semibold'>{row.seller_dealership}</div>
        <div className='text-xs text-gray-500'>{`${row.seller_first_name} ${row.seller_last_name}`}</div>
      </div>
    ),
  },
  {
    name: 'Buyer',
    selector: (row) => row.buyer_dealership,
    sortable: true,
    cell: (row) => (
      <div>
        <div className='font-semibold'>{row.buyer_dealership}</div>
        <div className='text-xs text-gray-500'>{`${row.buyer_first_name} ${row.buyer_last_name}`}</div>
      </div>
    ),
  },
]
