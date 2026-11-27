const getCurrencySymbol = (country) => {
  switch (country) {
    case 'Canada':
      return 'CAD $'
    case 'USA':
      return 'USD $'
    default:
      return 'CAD $'
  }
}

export default getCurrencySymbol
