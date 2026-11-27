import React, { useEffect, useState } from 'react'
import DashboardChart from '../../../components/chart/chart'
import { reportsApi } from 'features/reports/api/reportsApi'

const FuelTypeSection = () => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await reportsApi.vehicleFuelType()
        if (response.data.success) {
          setData(response.data.data)
        }
      } catch (error) {
        console.error('Error', error)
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
        type='donut'
        title='Inventory by Fuel Type'
        data={data}
        // Mapping distinct colors to the fuel types
        colors={['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6']}
        height={250}
      />
    </div>
  )
}

export default FuelTypeSection
