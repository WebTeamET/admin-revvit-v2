import React, { useState } from 'react'
import TopSellersMonthlySection from './views/TopBuyersMonthlySection'
import RevenueShareSection from './views/RevenueShareSection'
// import AvgDaysToSellSection from './views/AvgDaysToSellSection'
import FilterHeader from '../../components/filter-header/filter-header'
import { exportdData } from './utils/export'
import { reportsApi } from 'features/reports/api/reportsApi'
import TopBuyersHighlight from './views/TopBuyerHighlight'
import BuyerLeaderboard from './views/BuyerLeaderboard'
import MostPurchasedMakesSection from './views/MostPurchasedMakesSection'

function TopBuyers() {
  const [startDate, setStartDate] = useState(null)
  const [endDate, setEndDate] = useState(null)

  const handleDateChange = (from, to) => {
    setStartDate(from)
    setEndDate(to)
  }

  // 3. Handle Export Logic (Calling the backend export API)
  const handleExport = async (type) => {
    try {
      const start = startDate
        ? encodeURIComponent(startDate.toISOString())
        : 'null'
      const end = endDate ? encodeURIComponent(endDate.toISOString()) : 'null'

      const response = await reportsApi.topSellerData(start, end)

      if (response.data.success) {
        // Headers and Keys matching your Leaderboard design
        const headers = [
          'Rank',
          'Seller',
          'Vehicles Sold',
          'Revenue',
          'Avg Price',
          'Rating',
        ]
        const keys = [
          'rank',
          'name',
          'vehicles',
          'revenue',
          'avgPrice',
          'rating',
        ]

        exportdData(
          type,
          response.data.data,
          'Seller-Leaderboard-Report',
          headers,
          keys,
        )
      }
    } catch (error) {
      console.error('Export failed', error)
    }
  }

  return (
    <div>
      <FilterHeader
        title='Top Buyers'
        onDateChange={handleDateChange}
        onExportCSV={() => handleExport('csv')}
        onExportPDF={() => handleExport('pdf')}
      />
      <TopBuyersHighlight />
      <BuyerLeaderboard />

      <div className='grid my-6 grid-cols-1 lg:grid-cols-2 gap-4'>
        <TopSellersMonthlySection />
        <RevenueShareSection />
      </div>

      <MostPurchasedMakesSection />
    </div>
  )
}

export default TopBuyers
