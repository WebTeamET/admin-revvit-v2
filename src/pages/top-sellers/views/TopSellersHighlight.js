import React, { useEffect, useState } from 'react'
import { LuTrophy, LuMedal, LuAward } from 'react-icons/lu'
import { reportsApi } from 'features/reports/api/reportsApi'

const TopSellersHighlight = () => {
  const [sellers, setSellers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchTopSellers = async () => {
      try {
        const response = await reportsApi.topSellerHighlight()
        if (response.data.success) {
          setSellers(response.data.data.slice(0, 3))
        }
      } catch (error) {
        console.error('Error fetching top sellers', error)
      } finally {
        setLoading(false)
      }
    }
    fetchTopSellers()
  }, [])

  const getInitials = (name) => {
    if (!name) return '??'
    const parts = name.split(' ')
    return parts
      .map((p) => p[0])
      .join('')
      .toUpperCase()
      .substring(0, 2)
  }

  const getRankIcon = (rank) => {
    if (rank === 1)
      return <LuTrophy className='h-[20px] w-[20px] text-[#f59e0b]' />
    if (rank === 2)
      return <LuMedal className='h-[20px] w-[20px] text-[#64748b]' />
    return <LuAward className='h-[20px] w-[20px] text-[#f59e0b]/[0.6]' />
  }

  if (loading)
    return (
      <div className='grid grid-cols-3 gap-4 h-[300px] animate-pulse bg-white/20 rounded-xl' />
    )

  return (
    <div className='grid grid-cols-1 md:grid-cols-3 gap-[16px] mb-[24px]'>
      {sellers.map((seller, index) => (
        <div
          key={index}
          className={`rounded-[12px] border border-[#e2e8f0] bg-white text-[#0f172a] shadow-sm transition-[all] duration-[300ms] overflow-hidden ${
            seller.rank === 1 ? 'ring-[2px] ring-[#ef4444]/[0.3]' : ''
          }`}
        >
          <div className='p-[24px] text-center'>
            <div className='flex justify-center mb-[12px]'>
              <div
                className={`w-[64px] h-[64px] rounded-[16px] flex items-center justify-center ${
                  seller.rank === 1
                    ? 'bg-gradient-to-br from-[#f59e0b]/[0.2] to-[#f59e0b]/[0.05]'
                    : 'bg-[#f1f5f9]'
                }`}
              >
                {getRankIcon(seller.rank)}
              </div>
            </div>

            <span className='relative flex shrink-0 overflow-hidden rounded-full w-[48px] h-[48px] mx-auto mb-[8px]'>
              <span className='flex h-full w-full items-center justify-center rounded-full bg-primary/[0.1] text-primary  text-[14px]'>
                {getInitials(seller.name)}
              </span>
            </span>

            <h3 className='text-[16px] font-[700] text-[#0f172a]'>
              {seller.name}
            </h3>

            <div className='grid grid-cols-2 gap-[12px] mt-[16px]'>
              <div className='bg-[#f1f5f9]/[0.4] rounded-[12px] p-[12px]'>
                <p className='text-[18px] font-[500] text-[#0f172a]'>
                  {seller.count}
                </p>
                <p className='text-[10px]  text-[#64748b] uppercase tracking-wider'>
                  Sold
                </p>
              </div>
              <div className='bg-[#f1f5f9]/[0.4] rounded-[12px] p-[12px]'>
                <p className='text-[18px]  text-primary'>{seller.revenue}</p>
                <p className='text-[10px]  text-[#64748b] uppercase tracking-wider'>
                  Revenue
                </p>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default TopSellersHighlight
