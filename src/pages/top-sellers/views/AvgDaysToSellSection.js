import React, { useEffect, useState } from 'react'
import DashboardChart from '../../../components/chart/chart'
import { reportsApi } from 'features/reports/api/reportsApi'

const AvgDaysToSellSection = () => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await reportsApi.averageDaysToSell()
        if (response.data.success) {
          setData(response.data.data.filter((e) => e.value))
        }
      } catch (error) {
        console.error('Error fetching avg days data', error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading)
    return (
      <div className='h-[350px] bg-white animate-pulse rounded-xl border border-[#e2e8f0]' />
    )

  return (
    <div className='w-full'>
      <DashboardChart
        type='horizontalBar'
        title='Average Days to Sell by Seller'
        data={data}
        dataKeys={['value']}
        // Violet color to match your design
        colors={['#8b5cf6']}
        height={350}
      />
    </div>
  )
}

export default AvgDaysToSellSection
