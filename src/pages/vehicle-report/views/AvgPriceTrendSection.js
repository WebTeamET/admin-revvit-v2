import React, { useEffect, useState } from 'react'
import DashboardChart from '../../../components/chart/chart'
import { reportsApi } from 'features/reports/api/reportsApi'

const AvgPriceTrendSection = () => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await reportsApi.vehicleAvgPriceTrend()
        if (response.data.success) {
          setData(response.data.data)
        }
      } catch (error) {
        console.error('Error fetching price trend', error)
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

  // Helper to format numbers like 34000 to $34K
  const formatYAxis = (tickItem) => {
    return `$${Math.round(tickItem / 1000)}K`
  }

  return (
    <div className='w-full'>
      <DashboardChart
        type='area'
        title='Average Price Trend'
        data={data}
        dataKeys={['value']}
        colors={['#e92063']} // Primary Revvit Pink/Red
        height={300}
        // If your DashboardChart supports it, pass the formatter
        yAxisFormatter={formatYAxis}
      />
    </div>
  )
}

export default AvgPriceTrendSection
