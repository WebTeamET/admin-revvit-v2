import React, { useEffect, useState } from 'react'
import DashboardChart from '../../../components/chart/chart'
import { reportsApi } from 'features/reports/api/reportsApi'

const WeeklyTrendSection = () => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await reportsApi.sellerWeeklyTrends()
        if (response.data.success) {
          setData(response.data.data)
        }
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading)
    return <div className='h-[300px] bg-white animate-pulse rounded-xl' />

  return (
    <div className='w-full'>
      {/* We use 'area' type but with two data keys for the comparison */}
      <DashboardChart
        type='area'
        title='Weekly New Listings vs Sold'
        data={data}
        dataKeys={['listings', 'sold']}
        // Pink for Listings, Green for Sold
        colors={['#e92063', '#22c55e']}
        height={300}
      />
    </div>
  )
}

export default WeeklyTrendSection
