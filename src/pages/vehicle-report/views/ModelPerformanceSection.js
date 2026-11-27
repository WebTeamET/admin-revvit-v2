import React, { useEffect, useState } from 'react'
import DashboardChart from '../../../components/chart/chart'
import { reportsApi } from 'features/reports/api/reportsApi'

const ModelPerformanceSection = () => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await reportsApi.vehicleModelPerformance()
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
    return <div className='h-[350px] bg-white animate-pulse rounded-xl' />

  return (
    <div className='w-full'>
      <DashboardChart
        type='radar'
        title='Model Performance (Views → Offers → Sold)'
        data={data}
        // These keys must match the formattedData from backend
        dataKeys={['views', 'offers', 'sold']}
        colors={['#ef4444', '#3b82f6', '#22c55e']}
        height={350}
      />
    </div>
  )
}

export default ModelPerformanceSection
