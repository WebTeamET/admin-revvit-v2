import React, { useEffect, useState } from 'react'
import DashboardChart from '../../../components/chart/chart'
import { reportsApi } from 'features/reports/api/reportsApi'

const SalesByRegionSection = () => {
  const [regionData, setRegionData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchRegionStats = async () => {
      try {
        const response = await reportsApi.sellerSalesByRegion()
        if (response.data.success) {
          setRegionData(response.data.data)
        }
      } catch (error) {
        console.error('Error fetching region stats', error)
      } finally {
        setLoading(false)
      }
    }
    fetchRegionStats()
  }, [])

  if (loading)
    return <div className='h-[300px] bg-white animate-pulse rounded-xl' />

  return (
    <div className='w-full'>
      <DashboardChart
        type='donut'
        title='Sales by Region'
        data={regionData}
        // Colors matching the image: Ontario (Pink), BC (Blue), Alberta (Green), Quebec (Orange)
        colors={['#e92063', '#3b82f6', '#22c55e', '#f59e0b', '#6366f1']}
        height={250}
      />
    </div>
  )
}

export default SalesByRegionSection
