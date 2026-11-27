import React from 'react'
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ComposedChart,
  Line,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from 'recharts'
import { LuArrowUpRight } from 'react-icons/lu'
import PropTypes from 'prop-types'

const DashboardChart = ({
  type,
  title,
  data = [],
  dataKeys, // Array for Bar/Area (e.g. ['revenue', 'sales'])
  colors, // Array of colors
  trend, // e.g., "+18.2%"
  height = 270,
}) => {
  // 1. Helper to render the specific Recharts component
  const renderChart = () => {
    switch (type) {
      case 'area':
        return (
          <AreaChart
            data={data}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <defs>
              {dataKeys.map((key, i) => (
                <linearGradient
                  key={key}
                  id={`gradient-${key}`}
                  x1='0'
                  y1='0'
                  x2='0'
                  y2='1'
                >
                  <stop offset='5%' stopColor={colors[i]} stopOpacity={0.15} />
                  <stop offset='95%' stopColor={colors[i]} stopOpacity={0.01} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid
              strokeDasharray='3 3'
              vertical={false}
              stroke='#f1f5f9'
            />
            <XAxis
              dataKey='name'
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 11 }}
              dy={10}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 11 }}
            />
            <Tooltip
              contentStyle={{
                borderRadius: '12px',
                border: 'none',
                boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
              }}
            />
            {dataKeys.map((key, i) => (
              <Area
                key={key}
                type='monotone'
                dataKey={key}
                stroke={colors[i]}
                strokeWidth={2.5}
                fill={`url(#gradient-${key})`}
              />
            ))}
          </AreaChart>
        )

      case 'bar':
        return (
          <BarChart
            data={data}
            barGap={8}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray='3 3'
              vertical={false}
              stroke='#f1f5f9'
            />
            <XAxis
              dataKey='name'
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 11 }}
              dy={10}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 11 }}
            />
            <Tooltip
              cursor={{ fill: '#f1f5f9' }}
              contentStyle={{
                borderRadius: '12px',
                border: 'none',
                boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
              }}
            />
            {dataKeys.map((key, i) => (
              <Bar
                key={key}
                dataKey={key}
                fill={colors[i]}
                radius={[4, 4, 0, 0]}
                barSize={20}
              />
            ))}
          </BarChart>
        )

      case 'donut':
        return (
          <PieChart>
            <Pie
              data={data}
              innerRadius='65%'
              outerRadius='90%'
              paddingAngle={5}
              dataKey='value'
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={colors[index % colors.length]}
                  stroke='none'
                />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        )

      case 'composed':
        return (
          <ComposedChart
            data={data}
            margin={{ top: 10, right: -20, left: -20, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray='3 3'
              vertical={false}
              stroke='#f1f5f9'
            />
            <XAxis
              dataKey='name'
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 11 }}
              dy={10}
            />

            {/* Left Y-Axis for Sold Count */}
            <YAxis
              yAxisId='left'
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 11 }}
            />

            {/* Right Y-Axis for Revenue */}
            <YAxis
              yAxisId='right'
              orientation='right'
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 11 }}
              tickFormatter={(value) => `$${(value / 1000000).toFixed(1)}M`}
            />

            <Tooltip
              contentStyle={{
                borderRadius: '12px',
                border: 'none',
                boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
              }}
            />

            {/* Bar for Sold Count (Red) */}
            <Bar
              yAxisId='left'
              dataKey='soldCount'
              fill={colors[0]}
              radius={[6, 6, 0, 0]}
              barSize={20}
            />

            {/* Line for Revenue (Blue) */}
            <Line
              yAxisId='right'
              type='monotone'
              dataKey='revenue'
              stroke={colors[1]}
              strokeWidth={2}
              dot={{ r: 4, fill: colors[1], strokeWidth: 2, stroke: '#fff' }}
              activeDot={{ r: 6 }}
            />
          </ComposedChart>
        )

      case 'horizontalBar':
        return (
          <BarChart
            layout='vertical' // Key for horizontal bars
            data={data}
            margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray='3 3'
              horizontal={false}
              stroke='#f1f5f9'
            />

            {/* X-Axis becomes the number scale */}
            <XAxis
              type='number'
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 11 }}
            />

            {/* Y-Axis becomes the category labels (Makes) */}
            <YAxis
              dataKey='name'
              type='category'
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 11 }}
              width={80}
            />

            <Tooltip
              cursor={{ fill: '#f1f5f9' }}
              contentStyle={{ borderRadius: '12px', border: 'none' }}
            />

            <Bar
              dataKey='value'
              fill={colors[0]}
              radius={[0, 10, 10, 0]} // Rounded on the right side only
              barSize={20}
            />
          </BarChart>
        )

      case 'radar':
        return (
          <RadarChart cx='50%' cy='50%' outerRadius='80%' data={data}>
            <PolarGrid stroke='#e2e8f0' />
            <PolarAngleAxis
              dataKey='subject'
              tick={{ fill: '#64748b', fontSize: 11 }}
            />
            <PolarRadiusAxis
              angle={30}
              domain={[0, 'auto']}
              tick={false}
              axisLine={false}
            />

            {/* Views - Red */}
            <Radar
              name='Views'
              dataKey='views'
              stroke='#ef4444'
              fill='#ef4444'
              fillOpacity={0.1}
            />
            {/* Offers - Blue */}
            <Radar
              name='Offers'
              dataKey='offers'
              stroke='#3b82f6'
              fill='#3b82f6'
              fillOpacity={0.1}
            />
            {/* Sold - Green */}
            <Radar
              name='Sold'
              dataKey='sold'
              stroke='#22c55e'
              fill='#22c55e'
              fillOpacity={0.3}
            />
            <Tooltip
              contentStyle={{
                borderRadius: '12px',
                border: 'none',
                boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
              }}
            />
          </RadarChart>
        )

      default:
        return null
    }
  }

  return (
    <div className='rounded-[12px] border border-[#e2e8f0] bg-white text-[#0f172a] shadow-sm flex flex-col h-full'>
      {/* Card Header */}
      <div className='flex flex-row items-center justify-between p-[24px] pb-[4px] space-y-0'>
        <h3 className='text-lg font-[600] leading-none tracking-tight'>
          {title}
        </h3>
        {trend && (
          <span className='text-[12px] font-[600] text-[#22c55e] flex items-center gap-[4px]'>
            <LuArrowUpRight className='h-[14px] w-[14px]' /> {trend} vs last
            quarter
          </span>
        )}
      </div>

      {/* Chart Body */}
      <div className='p-[24px] pt-0 flex-1'>
        <div className='w-full' style={{ height: `${height}px` }}>
          <ResponsiveContainer width='100%' height='100%'>
            {renderChart()}
          </ResponsiveContainer>
        </div>

        {/* Dynamic Legend */}
        <div className='flex flex-wrap justify-center gap-x-[20px] gap-y-[6px] mt-[8px]'>
          {type === 'donut'
            ? data.map((item, i) => (
                <div
                  key={i}
                  className='flex items-center gap-[6px] text-[11px] font-[500] text-[#64748b]'
                >
                  <span
                    className='w-[10px] h-[10px] rounded-full'
                    style={{ background: colors[i] }}
                  ></span>
                  {item.name} ({item.value})
                </div>
              ))
            : dataKeys.map((key, i) => (
                <div
                  key={key}
                  className='flex items-center gap-[8px] text-[11px] font-[500] text-[#64748b] capitalize'
                >
                  <span
                    className='w-[10px] h-[10px] rounded-full'
                    style={{ background: colors[i] }}
                  ></span>
                  {key.replace('_', ' ')}
                </div>
              ))}
        </div>
      </div>
    </div>
  )
}

export default DashboardChart

DashboardChart.propTypes = {
  type: PropTypes.oneOf(['area', 'bar', 'donut']).isRequired,
  title: PropTypes.string.isRequired,
  data: PropTypes.arrayOf(PropTypes.object).isRequired,
  dataKeys: PropTypes.arrayOf(PropTypes.string),
  colors: PropTypes.arrayOf(PropTypes.string).isRequired,
  trend: PropTypes.string,
  height: PropTypes.number,
}
