import React, { useEffect, useState } from 'react'
import DashboardChart from '../../../components/chart/chart'
import { reportsApi } from 'features/reports/api/reportsApi'

const TopSellersMonthlySection = () => {
  const [chartData, setChartData] = useState([])
  const [keys, setKeys] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await reportsApi.topSellerMonthlyTrend()
        if (response.data.success) {
          setChartData(response.data.data)
          setKeys(response.data.sellerNames)
        }
      } catch (error) {
        console.error('Error fetching trend', error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading)
    return (
      <div className='h-[300px] bg-white animate-pulse rounded-xl border border-[#e2e8f0]' />
    )

  return (
    <div className='w-full'>
      <DashboardChart
        type='area'
        title='Monthly Sales (Top 3)'
        data={chartData}
        dataKeys={keys} // ['Andrew Riggs', 'Ryan D\'Amelio', 'Jared Pelley']
        // Colors: Pink, Blue, Green as seen in your image
        colors={['#e92063', '#3b82f6', '#22c55e']}
        height={300}
      />
    </div>
  )
}

export default TopSellersMonthlySection
