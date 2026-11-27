import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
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
} from 'recharts'
import {
  FiArrowLeft,
  FiCalendar,
  FiDollarSign,
  FiTrendingUp,
  FiCheckCircle,
  FiArrowUpRight,
  FiCreditCard,
  FiDownload,
} from 'react-icons/fi'
import { FaWallet, FaReceipt } from 'react-icons/fa'
import PropTypes from 'prop-types'

import LoadingSection from 'ui/LoadingSection'
import { usersApi } from 'features/users/api/usersApi'
import { handleRequestError } from 'utils/handleRequestError'

const TablePagination = ({
  currentPage,
  totalItems,
  itemsPerPage,
  onPageChange,
}) => {
  const totalPages = Math.ceil(totalItems / itemsPerPage)
  if (totalPages <= 1) return null
  return (
    <div className='flex flex-row items-center justify-between px-[24px] py-[12px] border-t border-[#e2e8f0]/[0.6] bg-[#f1f5f9]/[0.4]'>
      <div className='text-[12px] text-[#64748b]'>
        Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
        {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems}{' '}
        entries
      </div>
      <div className='flex gap-[8px]'>
        <button
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          className='px-[12px] py-[4px] text-[12px] border border-[#e2e8f0] rounded-[8px] hover:bg-[#f1f5f9] disabled:opacity-[0.5] disabled:pointer-events-none transition-[color,background-color,border-color] duration-[150ms]'
        >
          Previous
        </button>
        <button
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className='px-[12px] py-[4px] text-[12px] border border-[#e2e8f0] rounded-[8px] hover:bg-[#f1f5f9] disabled:opacity-[0.5] disabled:pointer-events-none transition-[color,background-color,border-color] duration-[150ms]'
        >
          Next
        </button>
      </div>
    </div>
  )
}

TablePagination.propTypes = {
  currentPage: PropTypes.number.isRequired,
  totalItems: PropTypes.number.isRequired,
  itemsPerPage: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
}

const UserFinancials = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(true)
  const [stripeData, setStripeData] = useState({
    userDetails: null,
    financialDetails: null,
    invoices: [],
    paymentIntents: [],
    charges: [],
    paymentMethods: [],
  })

  // Pagination states
  const [chargesPage, setChargesPage] = useState(1)
  const [methodsPage, setMethodsPage] = useState(1)
  const [invoicesPage, setInvoicesPage] = useState(1)

  const itemsPerPage = 5

  const fetchData = async () => {
    try {
      const response = await usersApi.stripeFinancials(id)
      if (response.data.success) {
        setStripeData(response.data.data)
      }
    } catch (error) {
      handleRequestError(error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  // Calculations for KPIs
  const charges = stripeData.charges || []
  console.log('chargesss', charges)
  const successfulCharges = charges.filter((c) => c.status === 'succeeded')
  const totalRevenue =
    successfulCharges.reduce((acc, curr) => acc + curr.amount, 0) / 100
  const avgTransaction =
    successfulCharges.length > 0 ? totalRevenue / successfulCharges.length : 0

  const totalChargesCount = charges.length || 1
  const successRate = (successfulCharges.length / totalChargesCount) * 100

  const invoices = stripeData.invoices || []
  const outstanding =
    invoices
      .filter((i) => i.status === 'open' || i.status === 'uncollectible')
      .reduce((acc, curr) => acc + curr.amount_due, 0) / 100

  // Month bucketing for charts
  const monthlyRevenue = {}
  const monthlyVolume = {}
  successfulCharges.forEach((charge) => {
    const date = new Date(charge.created * 1000)
    const month = date.toLocaleString('default', { month: 'short' })
    if (!monthlyRevenue[month]) monthlyRevenue[month] = 0
    if (!monthlyVolume[month]) monthlyVolume[month] = 0

    monthlyRevenue[month] += charge.amount / 100
    monthlyVolume[month] += 1
  })

  const monthsOrder = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ]
  const sortedMonths = Object.keys(monthlyRevenue).sort(
    (a, b) => monthsOrder.indexOf(a) - monthsOrder.indexOf(b),
  )

  const revenueTrendData = sortedMonths.map((month) => ({
    name: month,
    value: monthlyRevenue[month],
  }))

  const monthlyVolumeData = sortedMonths.map((month) => ({
    name: month,
    value: monthlyVolume[month],
  }))

  // Payment Breakdown
  const methodCounts = {}
  successfulCharges.forEach((charge) => {
    const type = charge.payment_method_details?.type || 'unknown'
    if (!methodCounts[type]) methodCounts[type] = 0
    methodCounts[type] += charge.amount / 100
  })

  const breakdownData = Object.keys(methodCounts).map((type) => ({
    name: type.replace('_', ' ').toUpperCase(),
    value: methodCounts[type],
  }))

  // Paginated Slices
  const paginatedCharges = charges.slice(
    (chargesPage - 1) * itemsPerPage,
    chargesPage * itemsPerPage,
  )
  const paginatedMethods = (stripeData.paymentMethods || []).slice(
    (methodsPage - 1) * itemsPerPage,
    methodsPage * itemsPerPage,
  )
  const paginatedInvoices = invoices.slice(
    (invoicesPage - 1) * itemsPerPage,
    invoicesPage * itemsPerPage,
  )

  return (
    <LoadingSection isLoading={isLoading}>
      <div className='p-[24px] lg:p-[32px] space-y-[24px] max-w-[1600px] mx-auto w-full'>
        {/* Header */}
        <div className='flex flex-row items-center justify-between gap-[16px]'>
          <div>
            <div className='flex flex-row items-center gap-[8px] text-[12px] text-[#64748b] mb-[6px]'>
              <button
                onClick={() => navigate('/user/all')}
                className='hover:text-[#ef4444] transition-[color] duration-[150ms]'
              >
                Users
              </button>
              <span>/</span>
              <span className='text-[#0f172a] font-[500]'>Financials</span>
            </div>
            <h1 className='text-[24px] font-[700] text-[#0f172a]'>
              User Financials
            </h1>
          </div>
          <button
            onClick={() => navigate(-1)}
            className='inline-flex items-center justify-center whitespace-nowrap text-[14px] font-[500] border border-[#e2e8f0] bg-[#ffffff] hover:bg-[#f1f5f9] hover:text-[#0f172a] h-[40px] px-[16px] py-[8px] gap-[8px] rounded-[12px] transition-[color,background-color,border-color] duration-[150ms]'
          >
            <FiArrowLeft className='h-[16px] w-[16px]' />
            Go Back
          </button>
        </div>

        {/* User Profile Card */}
        {stripeData.userDetails && (
          <div className='border bg-[#ffffff] text-[#0f172a] shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] rounded-[16px] border-[#ef4444]/[0.2] bg-gradient-to-br from-[#ef4444]/[0.05] via-[#ffffff] to-[#ffffff] overflow-hidden'>
            <div className='p-[24px]'>
              <div className='flex flex-col md:flex-row md:items-center gap-[24px]'>
                <div className='h-[80px] w-[80px] rounded-[16px] bg-[#ef4444]/[0.15] flex items-center justify-center shrink-[0] ring-4 ring-[#ef4444]/[0.1] overflow-hidden'>
                  {stripeData.userDetails.profile_picture ? (
                    <img
                      src={stripeData.userDetails.profile_picture}
                      alt='Profile'
                      className='w-full h-full object-cover'
                    />
                  ) : (
                    <span className='text-[24px] font-[700] text-[#ef4444]'>
                      {stripeData.userDetails.first_name?.charAt(0)}
                      {stripeData.userDetails.last_name?.charAt(0)}
                    </span>
                  )}
                </div>
                <div className='grid grid-cols-[repeat(2,minmax(0,1fr))] md:grid-cols-[repeat(4,minmax(0,1fr))] gap-x-[32px] gap-y-[12px] flex-1'>
                  <div>
                    <p className='text-[11px] font-[600] text-[#64748b] uppercase tracking-wider'>
                      Name
                    </p>
                    <p className='mt-[2px] text-[14px] font-[600] text-[#0f172a] truncate'>
                      {stripeData.userDetails.first_name}{' '}
                      {stripeData.userDetails.last_name}
                    </p>
                  </div>
                  <div>
                    <p className='text-[11px] font-[600] text-[#64748b] uppercase tracking-wider'>
                      Email
                    </p>
                    <p className='mt-[2px] text-[14px] font-[600] text-[#0f172a] truncate'>
                      {stripeData.userDetails.email}
                    </p>
                  </div>
                  <div>
                    <p className='text-[11px] font-[600] text-[#64748b] uppercase tracking-wider'>
                      Phone
                    </p>
                    <p className='mt-[2px] text-[14px] font-[600] text-[#0f172a] truncate'>
                      {stripeData.userDetails.phone || '-'}
                    </p>
                  </div>
                  <div>
                    <p className='text-[11px] font-[600] text-[#64748b] uppercase tracking-wider'>
                      Role
                    </p>
                    <p className='mt-[2px] text-[14px] font-[600] text-[#0f172a] truncate capitalize'>
                      {stripeData.userDetails.role || '-'}
                    </p>
                  </div>
                </div>
                <div className='flex flex-row items-center gap-[8px] text-[12px] text-[#64748b] border-l border-[#e2e8f0]/[0.6] pl-[24px]'>
                  <FiCalendar className='h-[16px] w-[16px]' />
                  <div>
                    <p className='text-[11px] uppercase font-[600] tracking-wider'>
                      Member since
                    </p>
                    <p className='text-[14px] font-[600] text-[#0f172a]'>
                      {new Date(
                        stripeData.userDetails.created_at,
                      ).toLocaleDateString('en-US', {
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* KPI Cards */}
        <div className='grid grid-cols-1 sm:grid-cols-[repeat(2,minmax(0,1fr))] lg:grid-cols-[repeat(4,minmax(0,1fr))] gap-[16px]'>
          <div className='border bg-[#ffffff] text-[#0f172a] rounded-[16px] border-[#e2e8f0]/[0.6] shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] hover:shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),_0_2px_4px_-2px_rgba(0,0,0,0.1)] transition-[box-shadow] duration-[150ms]'>
            <div className='p-[20px]'>
              <div className='flex flex-row items-start justify-between gap-[12px]'>
                <div className='h-[44px] w-[44px] rounded-[12px] flex items-center justify-center bg-[#ef4444]/[0.1] text-[#ef4444]'>
                  <FiDollarSign className='h-[20px] w-[20px]' />
                </div>
                <span className='inline-flex items-center gap-[4px] text-[11px] font-[600] text-[#22c55e] bg-[#22c55e]/[0.1] px-[8px] py-[2px] rounded-[9999px]'>
                  <FiArrowUpRight className='h-[12px] w-[12px]' />
                  +18%
                </span>
              </div>
              <p className='mt-[16px] text-[12px] font-[500] text-[#64748b] uppercase tracking-wide'>
                Total Revenue
              </p>
              <p className='mt-[4px] text-[24px] font-[700] text-[#0f172a] tabular-nums'>
                $
                {totalRevenue.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                })}
              </p>
            </div>
          </div>

          <div className='border bg-[#ffffff] text-[#0f172a] rounded-[16px] border-[#e2e8f0]/[0.6] shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] hover:shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),_0_2px_4px_-2px_rgba(0,0,0,0.1)] transition-[box-shadow] duration-[150ms]'>
            <div className='p-[20px]'>
              <div className='flex flex-row items-start justify-between gap-[12px]'>
                <div className='h-[44px] w-[44px] rounded-[12px] flex items-center justify-center bg-[#3b82f6]/[0.1] text-[#3b82f6]'>
                  <FiTrendingUp className='h-[20px] w-[20px]' />
                </div>
                <span className='inline-flex items-center gap-[4px] text-[11px] font-[600] text-[#22c55e] bg-[#22c55e]/[0.1] px-[8px] py-[2px] rounded-[9999px]'>
                  <FiArrowUpRight className='h-[12px] w-[12px]' />
                  +4%
                </span>
              </div>
              <p className='mt-[16px] text-[12px] font-[500] text-[#64748b] uppercase tracking-wide'>
                Avg Transaction
              </p>
              <p className='mt-[4px] text-[24px] font-[700] text-[#0f172a] tabular-nums'>
                $
                {avgTransaction.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>
          </div>

          <div className='border bg-[#ffffff] text-[#0f172a] rounded-[16px] border-[#e2e8f0]/[0.6] shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] hover:shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),_0_2px_4px_-2px_rgba(0,0,0,0.1)] transition-[box-shadow] duration-[150ms]'>
            <div className='p-[20px]'>
              <div className='flex flex-row items-start justify-between gap-[12px]'>
                <div className='h-[44px] w-[44px] rounded-[12px] flex items-center justify-center bg-[#22c55e]/[0.1] text-[#22c55e]'>
                  <FiCheckCircle className='h-[20px] w-[20px]' />
                </div>
                <span className='inline-flex items-center gap-[4px] text-[11px] font-[600] text-[#22c55e] bg-[#22c55e]/[0.1] px-[8px] py-[2px] rounded-[9999px]'>
                  <FiArrowUpRight className='h-[12px] w-[12px]' />
                  +0.5%
                </span>
              </div>
              <p className='mt-[16px] text-[12px] font-[500] text-[#64748b] uppercase tracking-wide'>
                Success Rate
              </p>
              <p className='mt-[4px] text-[24px] font-[700] text-[#0f172a] tabular-nums'>
                {successRate.toFixed(1)}%
              </p>
            </div>
          </div>

          <div className='border bg-[#ffffff] text-[#0f172a] rounded-[16px] border-[#e2e8f0]/[0.6] shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] hover:shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),_0_2px_4px_-2px_rgba(0,0,0,0.1)] transition-[box-shadow] duration-[150ms]'>
            <div className='p-[20px]'>
              <div className='flex flex-row items-start justify-between gap-[12px]'>
                <div className='h-[44px] w-[44px] rounded-[12px] flex items-center justify-center bg-[#f59e0b]/[0.1] text-[#f59e0b]'>
                  <FaWallet className='h-[20px] w-[20px]' />
                </div>
              </div>
              <p className='mt-[16px] text-[12px] font-[500] text-[#64748b] uppercase tracking-wide'>
                Outstanding
              </p>
              <p className='mt-[4px] text-[24px] font-[700] text-[#0f172a] tabular-nums'>
                $
                {outstanding.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                })}
              </p>
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className='grid grid-cols-1 lg:grid-cols-[repeat(3,minmax(0,1fr))] gap-[16px]'>
          <div className='lg:col-[span_2_/_span_2]'>
            <div className='border bg-[#ffffff] text-[#0f172a] rounded-[16px] border-[#e2e8f0]/[0.6] shadow-[0_1px_2px_0_rgba(0,0,0,0.05)]'>
              <div className='p-[24px]'>
                <div className='flex flex-row items-center justify-between mb-[16px]'>
                  <div>
                    <h3 className='text-[16px] font-[700] text-[#0f172a]'>
                      Revenue Trend
                    </h3>
                    <p className='text-[12px] text-[#64748b]'>Last 6 months</p>
                  </div>
                  <span className='text-[12px] font-[500] text-[#22c55e] bg-[#22c55e]/[0.1] px-[10px] py-[4px] rounded-[9999px]'>
                    +24% MoM
                  </span>
                </div>
                <div className='h-[220px]'>
                  {revenueTrendData.length > 0 ? (
                    <ResponsiveContainer width='100%' height='100%'>
                      <AreaChart
                        data={revenueTrendData}
                        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id='rev' x1='0' y1='0' x2='0' y2='1'>
                            <stop
                              offset='0%'
                              stopColor='#ef4444'
                              stopOpacity={0.35}
                            />
                            <stop
                              offset='100%'
                              stopColor='#ef4444'
                              stopOpacity={0}
                            />
                          </linearGradient>
                        </defs>
                        <CartesianGrid
                          strokeDasharray='3 3'
                          vertical={false}
                          stroke='#e2e8f0'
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
                            background: '#ffffff',
                            border: '1px solid #e2e8f0',
                            borderRadius: '12px',
                          }}
                        />
                        <Area
                          type='monotone'
                          dataKey='value'
                          stroke='#ef4444'
                          strokeWidth={2.5}
                          fill='url(#rev)'
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className='flex items-center justify-center h-full text-sm text-[#64748b]'>
                      No data available
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className='border bg-[#ffffff] text-[#0f172a] rounded-[16px] border-[#e2e8f0]/[0.6] shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] h-full flex flex-col justify-between'>
              <div className='p-[24px] flex-1 flex flex-col justify-between'>
                <div>
                  <h3 className='text-[16px] font-[700] text-[#0f172a] mb-[4px]'>
                    Payment Breakdown
                  </h3>
                  <p className='text-[12px] text-[#64748b] mb-[16px]'>
                    By source
                  </p>
                </div>
                <div className='h-[180px]'>
                  {breakdownData.length > 0 ? (
                    <ResponsiveContainer width='100%' height='100%'>
                      <PieChart>
                        <Pie
                          data={breakdownData}
                          innerRadius='65%'
                          outerRadius='90%'
                          paddingAngle={5}
                          dataKey='value'
                        >
                          {breakdownData.map((entry, index) => {
                            const colors = [
                              '#ef4444',
                              '#3b82f6',
                              '#22c55e',
                              '#f59e0b',
                            ]
                            return (
                              <Cell
                                key={`cell-${index}`}
                                fill={colors[index % colors.length]}
                                stroke='none'
                              />
                            )
                          })}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className='flex items-center justify-center h-full text-sm text-[#64748b]'>
                      No data available
                    </div>
                  )}
                </div>
                <div className='space-y-[6px] mt-[8px]'>
                  {breakdownData.map((item, index) => {
                    const colors = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b']
                    return (
                      <div
                        key={index}
                        className='flex flex-row items-center justify-between text-[12px]'
                      >
                        <div className='flex flex-row items-center gap-[8px]'>
                          <span
                            className='h-[10px] w-[10px] rounded-[9999px]'
                            style={{
                              background: colors[index % colors.length],
                            }}
                          ></span>
                          <span className='text-[#64748b] capitalize'>
                            {item.name.toLowerCase()}
                          </span>
                        </div>
                        <span className='font-[600] text-[#0f172a]'>
                          $
                          {item.value.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bank Details */}
        {stripeData.financialDetails && (
          <div className='border bg-[#ffffff] text-[#0f172a] rounded-[16px] border-[#e2e8f0]/[0.6] shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] overflow-hidden'>
            <div className='flex flex-row items-center justify-between px-[24px] py-[16px] border-b border-[#e2e8f0]/[0.6]'>
              <h3 className='text-[16px] font-[700] text-[#0f172a]'>
                Bank Details
              </h3>
            </div>
            <div className='p-[24px] grid grid-cols-[repeat(2,minmax(0,1fr))] md:grid-cols-[repeat(3,minmax(0,1fr))] lg:grid-cols-[repeat(7,minmax(0,1fr))] gap-x-[24px] gap-y-[16px]'>
              {Object.entries(stripeData.financialDetails)
                .filter(
                  ([key, value]) =>
                    value &&
                    ![
                      '_id',
                      'user_id',
                      'created_at',
                      'updated_at',
                      'deletedAt',
                      'is_live_payment_bank_details',
                    ].includes(key),
                )
                .map(([key, value]) => (
                  <div key={key}>
                    <p className='text-[11px] font-[600] text-[#ef4444] uppercase tracking-wider'>
                      {key.replace(/_/g, ' ')}
                    </p>
                    <p className='mt-[4px] text-[14px] font-[600] text-[#0f172a]'>
                      {value.toString()}
                    </p>
                  </div>
                ))}

              {Object.keys(stripeData.financialDetails).filter(
                (key) =>
                  stripeData.financialDetails[key] &&
                  ![
                    '_id',
                    'user_id',
                    'created_at',
                    'updated_at',
                    'deletedAt',
                    'is_live_payment_bank_details',
                  ].includes(key),
              ).length === 0 && (
                <div className='col-span-full'>
                  <p className='text-[#64748b] text-[14px]'>
                    No bank details provided.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Charges Table */}
        <div className='border bg-[#ffffff] text-[#0f172a] rounded-[16px] border-[#e2e8f0]/[0.6] shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] overflow-hidden'>
          <div className='flex flex-row items-center justify-between px-[24px] py-[16px] border-b border-[#e2e8f0]/[0.6]'>
            <h3 className='text-[16px] font-[700] text-[#0f172a]'>
              Charges &amp; Transactions
            </h3>
          </div>
          <div className='relative w-full overflow-auto'>
            <table className='w-full caption-bottom text-[14px]'>
              <thead className='[&_tr]:border-b [&_tr]:border-[#e2e8f0]/[0.6]'>
                <tr className='border-b border-[#e2e8f0]/[0.6] transition-[color,background-color] duration-[150ms] bg-[#f1f5f9]/[0.4] hover:bg-[#f1f5f9]/[0.5]'>
                  <th className='h-[48px] px-[16px] text-left align-middle font-[500] text-[#64748b]'>
                    Charge ID
                  </th>
                  <th className='h-[48px] px-[16px] text-left align-middle font-[500] text-[#64748b]'>
                    Amount
                  </th>
                  <th className='h-[48px] px-[16px] text-left align-middle font-[500] text-[#64748b]'>
                    Status
                  </th>
                  <th className='h-[48px] px-[16px] text-left align-middle font-[500] text-[#64748b]'>
                    Date
                  </th>
                  <th className='h-[48px] px-[16px] align-middle font-[500] text-[#64748b] text-right'>
                    Receipt
                  </th>
                </tr>
              </thead>
              <tbody className='[&_tr:last-child]:border-0'>
                {paginatedCharges.map((row) => (
                  <tr
                    key={row.id}
                    className='border-b border-[#e2e8f0]/[0.6] transition-[color,background-color] duration-[150ms] hover:bg-[#f1f5f9]/[0.5]'
                  >
                    <td className='p-[16px] align-middle font-mono text-[12px]'>
                      {row.id}
                    </td>
                    <td className='p-[16px] align-middle font-[600] tabular-nums'>
                      ${(row.amount / 100).toFixed(2)}
                    </td>
                    <td className='p-[16px] align-middle'>
                      <span
                        className={`inline-flex items-center gap-[6px] px-[10px] py-[4px] rounded-[9999px] text-[12px] font-[500] border ${row.status === 'succeeded' ? 'bg-[#22c55e]/[0.1] text-[#22c55e] border-[#22c55e]/[0.2]' : 'bg-[#f1f5f9] text-[#64748b] border-[#e2e8f0]'}`}
                      >
                        {row.status === 'succeeded' && (
                          <FiCheckCircle className='h-[12px] w-[12px]' />
                        )}
                        <span className='capitalize'>{row.status}</span>
                      </span>
                    </td>
                    <td className='p-[16px] align-middle text-[14px]'>
                      {new Date(row.created * 1000).toLocaleDateString()}
                    </td>
                    <td className='p-[16px] align-middle text-right'>
                      {row.receipt_url ? (
                        <a
                          href={row.receipt_url}
                          target='_blank'
                          rel='noreferrer'
                          className='inline-flex items-center gap-[4px] text-[#ef4444] text-[14px] font-[500] hover:underline'
                        >
                          <FaReceipt className='h-[14px] w-[14px]' />
                          Receipt
                        </a>
                      ) : (
                        '-'
                      )}
                    </td>
                  </tr>
                ))}
                {charges.length === 0 && (
                  <tr>
                    <td
                      colSpan='5'
                      className='p-[32px] text-center text-[#64748b]'
                    >
                      No charges found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <TablePagination
            currentPage={chargesPage}
            totalItems={charges.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setChargesPage}
          />
        </div>

        {/* Payment Intents Table */}
        {/* <div className="border bg-[#ffffff] text-[#0f172a] rounded-[16px] border-[#e2e8f0]/[0.6] shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] overflow-hidden">
          <div className="flex flex-row items-center justify-between px-[24px] py-[16px] border-b border-[#e2e8f0]/[0.6]">
            <h3 className="text-[16px] font-[700] text-[#0f172a]">Payment Intents</h3>
          </div>
          <div className="relative w-full overflow-auto">
            <table className="w-full caption-bottom text-[14px]">
              <thead className="[&_tr]:border-b [&_tr]:border-[#e2e8f0]/[0.6]">
                <tr className="border-b border-[#e2e8f0]/[0.6] transition-[color,background-color] duration-[150ms] bg-[#f1f5f9]/[0.4] hover:bg-[#f1f5f9]/[0.5]">
                  <th className="h-[48px] px-[16px] text-left align-middle font-[500] text-[#64748b]">Intent ID</th>
                  <th className="h-[48px] px-[16px] text-left align-middle font-[500] text-[#64748b]">Amount</th>
                  <th className="h-[48px] px-[16px] text-left align-middle font-[500] text-[#64748b]">Status</th>
                  <th className="h-[48px] px-[16px] text-left align-middle font-[500] text-[#64748b]">Date</th>
                </tr>
              </thead>
              <tbody className="[&_tr:last-child]:border-0">
                {paginatedIntents.map((row) => (
                  <tr key={row.id} className="border-b border-[#e2e8f0]/[0.6] transition-[color,background-color] duration-[150ms] hover:bg-[#f1f5f9]/[0.5]">
                    <td className="p-[16px] align-middle font-mono text-[12px]">{row.id}</td>
                    <td className="p-[16px] align-middle font-[600] tabular-nums">${(row.amount / 100).toFixed(2)}</td>
                    <td className="p-[16px] align-middle">
                      <span className={`inline-flex items-center gap-[6px] px-[10px] py-[4px] rounded-[9999px] text-[12px] font-[500] border ${row.status === 'succeeded' ? 'bg-[#22c55e]/[0.1] text-[#22c55e] border-[#22c55e]/[0.2]' : 'bg-[#f1f5f9] text-[#64748b] border-[#e2e8f0]'}`}>
                        {row.status === 'succeeded' && <FiCheckCircle className="h-[12px] w-[12px]" />}
                        <span className="capitalize">{row.status.replace(/_/g, ' ')}</span>
                      </span>
                    </td>
                    <td className="p-[16px] align-middle text-[14px]">{new Date(row.created * 1000).toLocaleDateString()}</td>
                  </tr>
                ))}
                {(stripeData.paymentIntents || []).length === 0 && (
                  <tr>
                    <td colSpan="4" className="p-[32px] text-center text-[#64748b]">No intents found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <TablePagination
            currentPage={intentsPage}
            totalItems={(stripeData.paymentIntents || []).length}
            itemsPerPage={itemsPerPage}
            onPageChange={setIntentsPage}
          />
        </div> */}

        {/* Bottom Row: Methods & Monthly Volume */}
        <div className='grid grid-cols-1 lg:grid-cols-[repeat(3,minmax(0,1fr))] gap-[16px]'>
          <div className='lg:col-[span_2_/_span_2]'>
            <div className='border bg-[#ffffff] text-[#0f172a] rounded-[16px] border-[#e2e8f0]/[0.6] shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] overflow-hidden h-full flex flex-col justify-between'>
              <div>
                <div className='flex flex-row items-center justify-between px-[24px] py-[16px] border-b border-[#e2e8f0]/[0.6]'>
                  <h3 className='text-[16px] font-[700] text-[#0f172a]'>
                    Payment Methods
                  </h3>
                </div>
                <div className='relative w-full overflow-auto'>
                  <table className='w-full caption-bottom text-[14px]'>
                    <thead className='[&_tr]:border-b [&_tr]:border-[#e2e8f0]/[0.6]'>
                      <tr className='border-b border-[#e2e8f0]/[0.6] transition-[color,background-color] duration-[150ms] bg-[#f1f5f9]/[0.4] hover:bg-[#f1f5f9]/[0.5]'>
                        <th className='h-[48px] px-[16px] text-left align-middle font-[500] text-[#64748b]'>
                          Type
                        </th>
                        <th className='h-[48px] px-[16px] text-left align-middle font-[500] text-[#64748b]'>
                          Last 4
                        </th>
                        <th className='h-[48px] px-[16px] text-left align-middle font-[500] text-[#64748b]'>
                          Exp Date
                        </th>
                        <th className='h-[48px] px-[16px] text-left align-middle font-[500] text-[#64748b]'>
                          Brand / Bank
                        </th>
                      </tr>
                    </thead>
                    <tbody className='[&_tr:last-child]:border-0'>
                      {paginatedMethods.map((row) => (
                        <tr
                          key={row.id}
                          className='border-b border-[#e2e8f0]/[0.6] transition-[color,background-color] duration-[150ms] hover:bg-[#f1f5f9]/[0.5]'
                        >
                          <td className='p-[16px] align-middle'>
                            <span className='inline-flex items-center gap-[8px] text-[14px] font-[500]'>
                              <FiCreditCard className='h-[16px] w-[16px] text-[#ef4444]' />
                              <span className='capitalize'>{row.type}</span>
                            </span>
                          </td>
                          <td className='p-[16px] align-middle font-mono'>
                            •••• {row[row.type]?.last4 || '-'}
                          </td>
                          <td className='p-[16px] align-middle'>
                            {row[row.type]?.exp_month
                              ? `${row[row.type].exp_month}/${row[row.type].exp_year}`
                              : '-'}
                          </td>
                          <td className='p-[16px] align-middle'>
                            <span className='font-[600] capitalize'>
                              {row[row.type]?.brand ||
                                row[row.type]?.bank_name ||
                                '-'}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {(stripeData.paymentMethods || []).length === 0 && (
                        <tr>
                          <td
                            colSpan='4'
                            className='p-[32px] text-center text-[#64748b]'
                          >
                            No payment methods found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              <TablePagination
                currentPage={methodsPage}
                totalItems={(stripeData.paymentMethods || []).length}
                itemsPerPage={itemsPerPage}
                onPageChange={setMethodsPage}
              />
            </div>
          </div>

          <div>
            <div className='border bg-[#ffffff] text-[#0f172a] rounded-[16px] border-[#e2e8f0]/[0.6] shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] h-full flex flex-col justify-between'>
              <div className='p-[24px] flex-1 flex flex-col justify-between'>
                <div>
                  <h3 className='text-[16px] font-[700] text-[#0f172a] mb-[4px]'>
                    Monthly Volume
                  </h3>
                  <p className='text-[12px] text-[#64748b] mb-[16px]'>
                    Transactions / month
                  </p>
                </div>
                <div className='h-[200px]'>
                  {monthlyVolumeData.length > 0 ? (
                    <ResponsiveContainer width='100%' height='100%'>
                      <BarChart
                        data={monthlyVolumeData}
                        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray='3 3'
                          vertical={false}
                          stroke='#e2e8f0'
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
                            background: '#ffffff',
                            border: '1px solid #e2e8f0',
                            borderRadius: '12px',
                          }}
                        />
                        <Bar
                          dataKey='value'
                          fill='#ef4444'
                          radius={[8, 8, 0, 0]}
                          barSize={30}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className='flex items-center justify-center h-full text-sm text-[#64748b]'>
                      No data available
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Invoices Table */}
        <div className='border bg-[#ffffff] text-[#0f172a] rounded-[16px] border-[#e2e8f0]/[0.6] shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] overflow-hidden'>
          <div className='flex flex-row items-center justify-between px-[24px] py-[16px] border-b border-[#e2e8f0]/[0.6]'>
            <h3 className='text-[16px] font-[700] text-[#0f172a]'>Invoices</h3>
            <button className='inline-flex items-center justify-center whitespace-nowrap text-[14px] font-[500] border border-[#e2e8f0] bg-[#ffffff] hover:bg-[#f1f5f9] hover:text-[#0f172a] h-[36px] px-[12px] gap-[8px] rounded-[8px] transition-[color,background-color,border-color] duration-[150ms]'>
              <FiDownload className='h-[14px] w-[14px]' />
              Export All
            </button>
          </div>
          <div className='relative w-full overflow-auto'>
            <table className='w-full caption-bottom text-[14px]'>
              <thead className='[&_tr]:border-b [&_tr]:border-[#e2e8f0]/[0.6]'>
                <tr className='border-b border-[#e2e8f0]/[0.6] transition-[color,background-color] duration-[150ms] bg-[#f1f5f9]/[0.4] hover:bg-[#f1f5f9]/[0.5]'>
                  <th className='h-[48px] px-[16px] text-left align-middle font-[500] text-[#64748b]'>
                    Invoice ID
                  </th>
                  <th className='h-[48px] px-[16px] text-left align-middle font-[500] text-[#64748b]'>
                    Amount
                  </th>
                  <th className='h-[48px] px-[16px] text-left align-middle font-[500] text-[#64748b]'>
                    Status
                  </th>
                  <th className='h-[48px] px-[16px] text-left align-middle font-[500] text-[#64748b]'>
                    Date
                  </th>
                  <th className='h-[48px] px-[16px] align-middle font-[500] text-[#64748b] text-right'>
                    PDF
                  </th>
                </tr>
              </thead>
              <tbody className='[&_tr:last-child]:border-0'>
                {paginatedInvoices.map((row) => (
                  <tr
                    key={row.id}
                    className='border-b border-[#e2e8f0]/[0.6] transition-[color,background-color] duration-[150ms] hover:bg-[#f1f5f9]/[0.5]'
                  >
                    <td className='p-[16px] align-middle font-mono text-[12px]'>
                      {row.id}
                    </td>
                    <td className='p-[16px] align-middle font-[600] tabular-nums'>
                      ${(row.amount_due / 100).toFixed(2)}
                    </td>
                    <td className='p-[16px] align-middle'>
                      <span
                        className={`inline-flex px-[10px] py-[4px] rounded-[9999px] text-[12px] font-[500] border ${row.status === 'paid' ? 'bg-[#22c55e]/[0.1] text-[#22c55e] border-[#22c55e]/[0.2]' : 'bg-[#f1f5f9] text-[#64748b] border-[#e2e8f0]'}`}
                      >
                        <span className='capitalize'>{row.status}</span>
                      </span>
                    </td>
                    <td className='p-[16px] align-middle text-[14px]'>
                      {new Date(row.created * 1000).toLocaleDateString()}
                    </td>
                    <td className='p-[16px] align-middle text-right'>
                      {row.invoice_pdf ? (
                        <a
                          href={row.invoice_pdf}
                          target='_blank'
                          rel='noreferrer'
                          className='inline-flex items-center gap-[4px] text-[#ef4444] text-[14px] font-[500] hover:underline'
                        >
                          <FiDownload className='h-[14px] w-[14px]' />
                          Download
                        </a>
                      ) : (
                        '-'
                      )}
                    </td>
                  </tr>
                ))}
                {invoices.length === 0 && (
                  <tr>
                    <td
                      colSpan='5'
                      className='p-[32px] text-center text-[#64748b]'
                    >
                      No invoices found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <TablePagination
            currentPage={invoicesPage}
            totalItems={invoices.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setInvoicesPage}
          />
        </div>
      </div>
    </LoadingSection>
  )
}

export default UserFinancials
