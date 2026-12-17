import React from 'react'

export const SUPPORT_STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed']

export const renderSupportStatusPill = (status) => {
  const s = status?.toLowerCase() || ''

  let themeClasses = 'bg-[#64748b]/[0.1] text-[#64748b] border-[#64748b]/[0.2]'

  switch (s) {
    case 'open':
      themeClasses = 'bg-[#e92063]/[0.1] text-[#e92063] border-[#e92063]/[0.2]'
      break
    case 'in progress':
      themeClasses = 'bg-[#3b82f6]/[0.1] text-[#2563eb] border-[#3b82f6]/[0.2]'
      break
    case 'resolved':
      themeClasses = 'bg-[#22c55e]/[0.1] text-[#16a34a] border-[#22c55e]/[0.2]'
      break
    case 'closed':
      themeClasses = 'bg-[#64748b]/[0.1] text-[#64748b] border-[#64748b]/[0.2]'
      break
    default:
      break
  }

  return (
    <span
      className={`inline-flex px-[10px] py-[4px] rounded-full text-[12px] font-[500] border whitespace-nowrap ${themeClasses}`}
    >
      {status || 'Unknown'}
    </span>
  )
}
