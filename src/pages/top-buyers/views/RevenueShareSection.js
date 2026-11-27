import React, { useEffect, useState } from 'react'
import DashboardChart from '../../../components/chart/chart'
import { reportsApi } from 'features/reports/api/reportsApi'

const RevenueShareSection = () => {
  const [shareData, setShareData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchShareData = async () => {
      try {
        const response = await reportsApi.buyerSpendingShare()
        if (response.data.success) {
          setShareData(response.data.data)
        }
      } catch (error) {
        console.error('Error fetching share data', error)
      } finally {
        setLoading(false)
      }
    }
    fetchShareData()
  }, [])

  if (loading)
    return <div className='h-[300px] bg-white animate-pulse rounded-xl' />

  return (
    <div className='w-full'>
      <DashboardChart
        type='donut'
        title='Spend Share by Buyer'
        data={shareData}
        // Matching colors: [Top 1, Top 2, Top 3, Top 4, Others]
        colors={['#e92063', '#3b82f6', '#22c55e', '#f59e0b', '#cbd5e1']}
        height={250}
      />
    </div>
  )
}

export default RevenueShareSection
