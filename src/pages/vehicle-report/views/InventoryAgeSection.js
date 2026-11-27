import React, { useEffect, useState } from 'react'
import DashboardChart from '../../../components/chart/chart'
import { reportsApi } from 'features/reports/api/reportsApi'

const InventoryAgeSection = () => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await reportsApi.vehicleInventoryDistribution()
        if (response.data.success) {
          setData(response.data.data)
        }
      } catch (error) {
        console.error('Error fetching inventory age data', error)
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
        title='Inventory Age (Days Listed)'
        data={data}
        dataKeys={['count']}
        // Orange/Amber color to match your design
        colors={['#f59e0b']}
        height={300}
      />
    </div>
  )
}

export default InventoryAgeSection
