import React from 'react'
import moment from 'moment'

import { renderSupportStatusPill } from '../utils/supportStatusStyles'

export const columns = [
  {
    id: 'ticketId',
    name: 'Ticket ID',
    sortable: true,
    selector: (row) => row.ticketId || row._id,
    cell: (row) => (
      <span className='font-mono text-xs font-semibold text-foreground bg-muted px-2 py-1 rounded'>
        {row.ticketId || row._id}
      </span>
    ),
  },
  {
    id: 'requesterName',
    name: 'User Name',
    sortable: true,
    selector: (row) => row.requesterName || 'N/A',
    cell: (row) => (
      <div className='max-w-[160px]'>
        <p className='text-[13px] font-medium text-foreground truncate'>
          {row.requesterName || 'N/A'}
        </p>
        {row.dealershipName && (
          <p className='text-[11px] text-muted-foreground truncate'>
            {row.dealershipName}
          </p>
        )}
      </div>
    ),
  },
  {
    id: 'requesterEmail',
    name: 'Email',
    sortable: true,
    selector: (row) => row.requesterEmail || 'N/A',
    cell: (row) => (
      <span
        title={row.requesterEmail || ''}
        className='block max-w-[200px] truncate text-[13px] text-muted-foreground'
      >
        {row.requesterEmail || 'N/A'}
      </span>
    ),
  },
  {
    id: 'subject',
    name: 'Subject / Category',
    sortable: true,
    selector: (row) => row.subject || '',
    cell: (row) => (
      <div className='max-w-[240px]'>
        <p
          title={row.subject || ''}
          className='text-[13px] font-medium text-foreground truncate'
        >
          {row.subject || 'No subject'}
        </p>
        <p className='text-[11px] text-muted-foreground truncate'>
          {row.category || 'General Support'}
        </p>
      </div>
    ),
  },
  {
    id: 'description',
    name: 'Message',
    sortable: false,
    selector: (row) => row.description || '',
    cell: (row) => (
      <p
        title={row.description || ''}
        className='max-w-[260px] truncate text-[13px] text-muted-foreground'
      >
        {row.description || '-'}
      </p>
    ),
  },
  {
    id: 'createdAt',
    name: 'Submitted Date',
    sortable: true,
    selector: (row) => row.createdAt,
    cell: (row) => (
      <span
        title={
          row.createdAt
            ? moment(row.createdAt).format('MMM D, YYYY · h:mm A')
            : ''
        }
        className='text-[13px] text-muted-foreground'
      >
        {row.createdAt ? moment(row.createdAt).format('MMM D, YYYY') : '-'}
      </span>
    ),
  },
  {
    id: 'status',
    name: 'Status',
    sortable: true,
    selector: (row) => row.status,
    cell: (row) => renderSupportStatusPill(row.status),
  },
  {
    id: 'actions',
    name: 'Actions',
    sortable: false,
    alignRight: true,
    selector: (row) => row.action,
  },
]
