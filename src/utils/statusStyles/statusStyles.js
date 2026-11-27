export const renderStatusPill = (status) => {
  const s = status?.toLowerCase() || ''

  let themeClasses = ''

  // Mapping your specific statuses to themes using arbitrary Tailwind values
  switch (s) {
    case 'live':
    case 'buy it now':
    case 'awarded':
    case 'sold':
      // Success Green Theme
      themeClasses = 'bg-[#22c55e]/[0.1] text-[#22c55e] border-[#22c55e]/[0.2]'
      break

    case 'pending':
    case 'scheduled':
    case 'parking':
      // Warning Amber/Yellow Theme
      themeClasses = 'bg-[#f59e0b]/[0.1] text-[#f59e0b] border-[#f59e0b]/[0.2]'
      break

    case 'closed':
    case 'rejected':
      // Destructive Red Theme
      themeClasses = 'bg-[#ef4444]/[0.1] text-[#ef4444] border-[#ef4444]/[0.2]'
      break

    default:
      // Default Gray for anything else (e.g., Draft)
      themeClasses = 'bg-[#64748b]/[0.1] text-[#64748b] border-[#64748b]/[0.2]'
  }

  return (
    <span
      className={`inline-flex px-[10px] py-[4px] rounded-full text-[12px] font-[500] border capitalize whitespace-nowrap ${themeClasses}`}
    >
      {status || 'Unknown'}
    </span>
  )
}

export const renderUserRolePill = (row) => {
  const isBoth =
    row?.is_buyer_details_completed && row?.is_seller_details_completed
  const role = row?.role

  let label = 'Unknown'
  let theme = 'bg-[#64748b]/[0.1] text-[#64748b] border-[#64748b]/[0.2]'

  if (isBoth) {
    label = 'Buyer-Seller'
    theme = 'bg-[#6366f1]/[0.1] text-[#6366f1] border-[#6366f1]/[0.2]'
  } else if (role === 'seller') {
    label = 'Seller'
    theme = 'bg-[#fce7f3] text-[#e92063] border-[#fbcfe8]'
  } else if (role === 'buyer') {
    label = 'Buyer'
    theme = 'bg-white text-[#0f172a] border-[#e2e8f0]'
  }

  return (
    <span
      className={`inline-flex items-center px-[10px] py-[2px] rounded-full text-[12px] font-[500] border whitespace-nowrap ${theme}`}
    >
      {label}
    </span>
  )
}
