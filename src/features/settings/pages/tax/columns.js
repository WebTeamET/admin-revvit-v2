import React from 'react'

import ToolTip from 'ui/ToolTip'

export const columns = [
  {
    name: 'Country Code',
    sortable: true,
    selector: ({ country_code }) => country_code,
  },
  {
    name: 'State Code',
    sortable: true,
    selector: ({ state_code }) => state_code,
  },

  {
    name: 'Rate',
    sortable: true,
    selector: ({ rate }) => rate,
    format: ({ rate }) => `${rate}%`,
  },
  {
    name: 'Tax Name',
    sortable: true,
    selector: ({ tax_name }) => tax_name,
    cell: ({ tax_name }) => {
      const t = tax_name?.toUpperCase()

      let theme = ''
      if (t === 'PST') {
        // Red/Pink Theme
        theme = 'bg-[#ef4444]/[0.1] text-[#ef4444] border-[#ef4444]/[0.2]'
      } else if (t === 'GST') {
        // Blue Theme
        theme = 'bg-[#0ea5e9]/[0.1] text-[#0ea5e9] border-[#0ea5e9]/[0.2]'
      } else if (t === 'HST') {
        // Indigo Theme
        theme = 'bg-[#6366f1]/[0.1] text-[#6366f1] border-[#6366f1]/[0.2]'
      } else {
        // Default Gray
        theme = 'bg-[#64748b]/[0.1] text-[#64748b] border-[#64748b]/[0.2]'
      }

      return (
        <span
          className={`inline-flex px-[10px] py-[4px] rounded-full text-[12px] font-[600] border ${theme}`}
        >
          {t}
        </span>
      )
    },
  },
  {
    name: 'Priority',
    sortable: true,
    selector: ({ priority }) => priority,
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
    name: 'Actions',
    sortable: false,
    selector: ({ action }) => action,
  },
]
