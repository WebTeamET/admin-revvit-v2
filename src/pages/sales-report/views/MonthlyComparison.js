import React, { useEffect, useState } from 'react'
import DashboardChart from '../../../components/chart/chart'
import { reportsApi } from 'features/reports/api/reportsApi'

const MonthlyComparison = () => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await reportsApi.sellerMonthlySales()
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
      <DashboardChart
        type='composed'
        title='Monthly Vehicles Sold & Revenue'
        data={data}
        colors={['#ef4444', '#3b82f6']}
        dataKeys={['soldCount', 'revenue']}
        height={320}
      />
    </div>
  )
}

export default MonthlyComparison
