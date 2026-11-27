import React, { useEffect, useState } from 'react'
import DashboardChart from '../../../components/chart/chart'
import { reportsApi } from 'features/reports/api/reportsApi'

const PriceSegmentSection = () => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await reportsApi.sellerPriceSegment()
        if (response.data.success) {
          setData(response.data.data)
        }
      } catch (error) {
        console.error('Error fetching price segments', error)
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
        type='bar'
        title='Price Segment Distribution'
        data={data}
        dataKeys={['count']}
        colors={['#8b5cf6']} // Modern Purple/Violet
        height={300}
      />
    </div>
  )
}

export default PriceSegmentSection
