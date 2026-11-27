import React, { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import { LuClock, LuCheckCircle2, LuAlertTriangle, LuCar } from 'react-icons/lu'
import { reportsApi } from 'features/reports/api/reportsApi'

const CarReport = ({ onKpiLoad }) => {
  const [kpiData, setKpiData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchKPI = async () => {
      setLoading(true)
      try {
        const response = await reportsApi.vehicleReport()
        if (response.data.success) {
          setKpiData(response.data.data)
          if (onKpiLoad) onKpiLoad(response.data.data)
        }
      } catch (error) {
        console.error('Error fetching Car Reports KPI', error)
      } finally {
        setLoading(false)
      }
    }

    fetchKPI()
  }, [])

  // Map the backend labels to specific icons and color themes
  const configMap = {
    'AVG DAYS ON MARKET': {
      icon: <LuClock className='w-[20px] h-[20px]' />,
      color: '#3b82f6', // Info Blue
      bgColor: 'rgba(59, 130, 246, 0.1)',
    },
    'INVENTORY HEALTH': {
      icon: <LuCheckCircle2 className='w-[20px] h-[20px]' />,
      color: '#22c55e', // Success Green
      bgColor: 'rgba(34, 197, 94, 0.1)',
    },
    'PRICE ALERTS': {
      icon: <LuAlertTriangle className='w-[20px] h-[20px]' />,
      color: '#f59e0b', // Warning Amber
      bgColor: 'rgba(245, 158, 11, 0.1)',
    },
    'TOTAL INVENTORY': {
      icon: <LuCar className='w-[20px] h-[20px]' />,
      color: '#ef4444', // Primary Red
      bgColor: 'rgba(239, 68, 68, 0.1)',
    },
  }

  if (loading && kpiData.length === 0) {
    return (
      <div className='grid grid-cols-2 lg:grid-cols-4 gap-[16px] mb-[24px]'>
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className='h-[120px] bg-white animate-pulse rounded-[12px] border border-[#e2e8f0]'
          ></div>
        ))}
      </div>
    )
  }

  return (
    <div className='grid grid-cols-2 lg:grid-cols-4 gap-[16px] mb-[24px]'>
      {kpiData.map((item, index) => {
        const config = configMap[item.label] || configMap['TOTAL INVENTORY']

        return (
          <div key={index} style={{ opacity: 1, transform: 'none' }}>
            <div className='rounded-[12px] border border-[#e2e8f0] bg-white text-[#0f172a] shadow-sm transition-[all] duration-[200ms] hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)]'>
              <div className='p-[20px]'>
                {/* Icon Wrapper */}
                <div
                  className='w-[40px] h-[40px] rounded-[10px] flex items-center justify-center mb-[12px]'
                  style={{
                    backgroundColor: config.bgColor,
                    color: config.color,
                  }}
                >
                  {config.icon}
                </div>

                {/* KPI Value */}
                <p className='text-[24px] font-[800] text-[#0f172a] leading-none mb-[4px]'>
                  {item.value}
                </p>

                {/* KPI Label */}
                <p className='text-[11px] font-[500] uppercase tracking-[0.05em] text-[#64748b]'>
                  {item.label
                    .toLowerCase()
                    .split(' ')
                    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(' ')}
                </p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

CarReport.propTypes = {
  onKpiLoad: PropTypes.func,
}

export default CarReport
