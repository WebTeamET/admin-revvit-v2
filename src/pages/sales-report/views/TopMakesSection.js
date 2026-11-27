import React, { useEffect, useState } from 'react'
import DashboardChart from '../../../components/chart/chart'
import { reportsApi } from 'features/reports/api/reportsApi'

const TopMakesSection = () => {
  const [makesData, setMakesData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchMakes = async () => {
      try {
        const response = await reportsApi.sellerTopMakes()
        if (response.data.success) {
          setMakesData(response.data.data)
        }
      } catch (error) {
        console.error('Error fetching makes', error)
      } finally {
        setLoading(false)
      }
    }
    fetchMakes()
  }, [])

  if (loading)
    return <div className='h-[350px] bg-white animate-pulse rounded-xl' />

  return (
    <div className='w-full'>
      <DashboardChart
        type='horizontalBar'
        title='Top Makes Sold'
        data={makesData}
        dataKeys={['value']}
        colors={['#e92063']} // Your primary brand pink/red
        height={350}
      />
    </div>
  )
}

export default TopMakesSection
