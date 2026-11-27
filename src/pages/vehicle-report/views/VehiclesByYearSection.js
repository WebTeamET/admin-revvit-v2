import React, { useEffect, useState } from 'react'
import DashboardChart from '../../../components/chart/chart'
import { reportsApi } from 'features/reports/api/reportsApi'

const VehiclesByYearSection = () => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await reportsApi.vehiclesByYear()
        if (response.data.success) {
          setData(response.data.data)
        }
      } catch (error) {
        console.error('Error fetching vehicle year data', error)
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
        type='bar'
        title='Vehicles by Year'
        data={data}
        dataKeys={['count']}
        // Blue color to match your design
        colors={['#3b82f6']}
        height={300}
      />
    </div>
  )
}

export default VehiclesByYearSection
