export const renderStatusPill = (status) => {
  const s = status?.toLowerCase() || ''

  let themeClasses = ''

  // Mapping your specific statuses to themes using arbitrary Tailwind values
  switch (s) {
    case 'live':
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
