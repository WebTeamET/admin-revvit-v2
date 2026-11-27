import React from 'react'

import ToolTip from 'ui/ToolTip'

export const columns = [
  {
    name: 'From Name',
    sortable: true,
    selector: ({ from_name }) => from_name,
  },
  {
    name: 'From Email',
    sortable: true,
    selector: ({ from_email }) => from_email,
    cell: ({ from_email }) => (
      <ToolTip label={from_email}>
        <span title={from_email}>{from_email}</span>
      </ToolTip>
    ),
  },

  {
    name: 'Type',
    sortable: true,
    selector: ({ type }) => type,
    cell: ({ type }) => (
      <ToolTip label={type}>
        <span title={type}>{type}</span>
      </ToolTip>
    ),
  },
  {
    name: 'Subject',
    sortable: true,
    selector: ({ subject }) => subject,
  },

  {
    name: 'Created At',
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
    name: '',
    sortable: false,
    selector: ({ action }) => action,
  },
]
