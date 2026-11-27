import React, { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import DashboardChart from '../../../components/chart/chart'
import { reportsApi } from 'features/reports/api/reportsApi'

const MostPurchasedMakesSection = () => {
  const [makesData, setMakesData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchMakes = async () => {
      setLoading(true)
      try {
        const response = await reportsApi.mostPurchasedMake()

        if (response.data.success) {
          setMakesData(response.data.data)
        }
      } catch (error) {
        console.error('Error fetching most purchased makes', error)
      } finally {
        setLoading(false)
      }
    }

    fetchMakes()
  }, [])

  // Render a loading skeleton if the data is being fetched
  if (loading && makesData.length === 0) {
    return (
      <div className='w-full h-[400px] bg-white border border-[#e2e8f0] rounded-[12px] p-[24px] shadow-sm animate-pulse'>
        <div className='h-[24px] w-1/3 bg-[#f1f5f9] rounded mb-8'></div>
        <div className='space-y-4'>
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className='h-[30px] bg-[#f8fafc] rounded w-full'></div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className='w-full'>
      <DashboardChart
        type='horizontalBar'
        title='Most Purchased Makes (Top Buyers)'
        data={makesData}
        dataKeys={['value']}
        colors={['#3b82f6']}
        height={350}
      />
    </div>
  )
}

MostPurchasedMakesSection.propTypes = {
  fromDate: PropTypes.instanceOf(Date),
  toDate: PropTypes.instanceOf(Date),
}

export default MostPurchasedMakesSection
