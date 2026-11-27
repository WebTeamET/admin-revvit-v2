import React from 'react'
import ToolTip from 'ui/ToolTip'

export const columns = [
  {
    name: 'Version',
    sortable: true,
    selector: ({ version }) => version,
  },
  {
    name: 'Status',
    sortable: true,
    selector: ({ isActive }) => isActive,
    format: ({ isActive }) => (
      <span
        className={`px-2 py-1 rounded-full text-xs font-medium ${
          isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
        }`}
      >
        {isActive ? 'Active' : 'Inactive'}
      </span>
    ),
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
