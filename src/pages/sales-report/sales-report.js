import React, { useEffect, useState, useMemo } from 'react'
import {
  LuDollarSign,
  LuShoppingCart,
  LuTrendingUp,
  LuBarChart3,
  LuArrowUpRight,
} from 'react-icons/lu'
import { reportsApi } from 'features/reports/api/reportsApi'
import MonthlyComparison from './views/MonthlyComparison'
import TopMakesSection from './views/TopMakesSection'
import SalesByRegionSection from './views/SalesByRegionSection'
import WeeklyTrendSection from './views/WeeklyTrendSection'
import PriceSegmentSection from './views/PriceSegmentSection'
import FilterHeader from '../../components/filter-header/filter-header'
import { exportdData } from './utils/export'
// import DatePicker from 'react-datepicker';
import Select from 'react-select'
import DataTable from 'react-data-table-component'
import * as XLSX from 'xlsx'
import moment from 'moment'
import { columns } from 'features/reports/pages/columns'
import { Icons } from 'ui/Icons'
import { handleRequestError } from 'utils/handleRequestError'

const { FiChevronDown, FaFileExcel } = Icons

const SalesReportsNew = () => {
  const [salesData, setSalesData] = useState([])
  const [loading, setLoading] = useState(true)

  const [startDate, setStartDate] = useState(null)
  const [endDate, setEndDate] = useState(null)

  const [reportStartDate, setReportStartDate] = useState(null)
  const [reportEndDate, setReportEndDate] = useState(null)
  const [dealerships, setDealerships] = useState([])
  const [selectedDealers, setSelectedDealers] = useState([])

  const [reportData, setReportData] = useState([])
  const [reportLoading, setReportLoading] = useState(true)
  const [initialLoading, setInitialLoading] = useState(true)

  useEffect(() => {
    const fetchDealerships = async () => {
      try {
        const response = await reportsApi.dealerships()
        setDealerships(response.data.dealerships)
      } catch (error) {
        handleRequestError(error)
      } finally {
        setInitialLoading(false)
      }
    }
    fetchDealerships()
  }, [])

  const dealerOptions = useMemo(
    () =>
      dealerships.map((dealer) => ({
        value: dealer._id,
        label: dealer.name,
      })),
    [dealerships],
  )

  const handleGenerateReport = async () => {
    setReportLoading(true)
    try {
      const params = new URLSearchParams()
      if (reportStartDate)
        params.append('startDate', reportStartDate.toISOString())
      if (reportEndDate) params.append('endDate', reportEndDate.toISOString())

      if (selectedDealers.length > 0) {
        const dealerIds = selectedDealers.map((d) => d.value).join(',')
        params.append('sellerDealerIds', dealerIds)
      }

      const response = await reportsApi.salesReport(params)
      setReportData(response.data.reportData)
    } catch (error) {
      handleRequestError(error)
      setReportData([])
    } finally {
      setReportLoading(false)
    }
  }

  useEffect(() => {
    if (!initialLoading) {
      handleGenerateReport()
    }
  }, [initialLoading])

  const handleExportXLSX = () => {
    const dataForExport = reportData.map((item) => ({
      'Purchase Date & Time': item.purchase_date
        ? moment(item.purchase_date).format('DD MMMM YYYY, hh:mm A')
        : 'N/A',
      VIN: item.vin,
      Year: item.year,
      Make: item.make,
      Model: item.model,
      'Accepted Offer': `$${item.accepted_offer.toLocaleString()}`,
      'Seller Dealership': item.seller_dealership,
      'Seller Name': `${item.seller_first_name} ${item.seller_last_name}`,
      'Buyer Dealership': item.buyer_dealership,
      'Buyer Name': `${item.buyer_first_name} ${item.buyer_last_name}`,
    }))

    const worksheet = XLSX.utils.json_to_sheet(dataForExport)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sales Report')
    XLSX.writeFile(
      workbook,
      `Sales-Report-${moment().format('YYYY-MM-DD')}.xlsx`,
    )
  }

  const clearFilters = () => {
    setReportStartDate(null)
    setReportEndDate(null)
    setSelectedDealers([])
  }

  const customSelectStyles = {
    control: (provided) => ({
      ...provided,
      borderColor: '#e2e8f0',
      backgroundColor: '#f8fafc',
      borderRadius: '0.375rem',
      minHeight: '40px',
      boxShadow: 'none',
      '&:hover': {
        borderColor: '#e2e8f0',
      },
    }),
  }

  const handleDateChange = (from, to) => {
    setStartDate(from)
    setEndDate(to)
  }

  useEffect(() => {
    const fetchSalesStats = async () => {
      setLoading(true)
      try {
        // Adjust the endpoint to your actual backend route for these 4 specific stats
        const response = await reportsApi.sellerReportSummary()
        if (response.data.success) {
          setSalesData(response.data.data)
        }
      } catch (error) {
        console.error('Error fetching sales summary', error)
      } finally {
        setLoading(false)
      }
    }

    fetchSalesStats()
  }, [])

  // Map backend labels to specific design configurations
  const configMap = {
    'TOTAL REVENUE': {
      icon: <LuDollarSign className='w-[20px] h-[20px]' />,
      color: '#ef4444', // Primary Red
      bgColor: 'rgba(239, 68, 68, 0.1)',
    },
    'VEHICLES SOLD': {
      icon: <LuShoppingCart className='w-[20px] h-[20px]' />,
      color: '#22c55e', // Success Green
      bgColor: 'rgba(34, 197, 94, 0.1)',
    },
    'AVG SALE PRICE': {
      icon: <LuTrendingUp className='w-[20px] h-[20px]' />,
      color: '#3b82f6', // Info Blue
      bgColor: 'rgba(59, 130, 246, 0.1)',
    },
    'THIS MONTH': {
      icon: <LuBarChart3 className='w-[20px] h-[20px]' />,
      color: '#f59e0b', // Warning Amber
      bgColor: 'rgba(245, 158, 11, 0.1)',
    },
  }

  if (loading && salesData.length === 0) {
    return (
      <div className='grid grid-cols-2 lg:grid-cols-4 gap-[16px] mb-[24px]'>
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className='h-[120px] bg-white/50 animate-pulse rounded-[12px] border border-[#e2e8f0]'
          ></div>
        ))}
      </div>
    )
  }

  const handleExport = async (type) => {
    try {
      // Create query params from state
      const start = startDate
        ? encodeURIComponent(startDate.toISOString())
        : 'null'
      const end = endDate ? encodeURIComponent(endDate.toISOString()) : 'null'

      const response = await reportsApi.monthlyReportData(start, end)

      if (response.data.success) {
        const headers = ['Month', 'Sold Count', 'Revenue', 'Avg Sale Price']
        const keys = ['month', 'sold', 'revenue', 'avgPrice']

        exportdData(
          type,
          response.data.data,
          'Sales-Performance-Report',
          headers,
          keys,
          salesData,
        )
      }
    } catch (error) {
      console.error('Export Error:', error)
    }
  }

  return (
    <div>
      <FilterHeader
        title='Sales Reports'
        onDateChange={handleDateChange}
        onExportCSV={() => handleExport('csv')}
        onExportPDF={() => handleExport('pdf')}
      />
      <div className='grid grid-cols-2 lg:grid-cols-4 gap-[16px] mb-[24px]'>
        {salesData.map((item, index) => {
          const config = configMap[item.label] || configMap['TOTAL REVENUE']

          return (
            <div key={index} style={{ opacity: 1, transform: 'none' }}>
              <div className='rounded-[12px] border border-[#e2e8f0] bg-white text-[#0f172a] shadow-sm transition-[box-shadow] duration-[200ms] hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)]'>
                <div className='p-[20px]'>
                  {/* Header: Icon and Trend */}
                  <div className='flex items-center justify-between mb-[12px]'>
                    <div
                      className='w-[40px] h-[40px] rounded-[10px] flex items-center justify-center'
                      style={{
                        backgroundColor: config.bgColor,
                        color: config.color,
                      }}
                    >
                      {config.icon}
                    </div>

                    <span className='text-[11px] font-[600] flex items-center gap-[2px] text-[#22c55e]'>
                      <LuArrowUpRight className='h-[12px] w-[12px]' />
                      {item.trend}
                    </span>
                  </div>

                  {/* Content: Value and Label */}
                  <p className='text-[24px] font-[800] text-[#0f172a] leading-none mb-[2px]'>
                    {item.value}
                  </p>
                  <p className='text-[11px] font-[500] uppercase tracking-wider text-[#64748b]'>
                    {item.label}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div style={{ opacity: 1, transform: 'none' }}>
        <div className='rounded-[12px] border border-[#e2e8f0] bg-white shadow-[0_1px_3px_0_rgba(0,0,0,0.1)] mb-6'>
          <div className='p-5'>
            <div className='grid grid-cols-1 md:grid-cols-4 gap-4 items-end'>
              <div className='space-y-[6px]'>
                <label className='text-[14px] font-semibold text-[#0f172a]'>
                  Start Date
                </label>
                <input
                  type='date'
                  value={
                    reportStartDate
                      ? moment(reportStartDate).format('YYYY-MM-DD')
                      : ''
                  }
                  onChange={(e) => {
                    const val = e.target.value
                    setReportStartDate(val ? new Date(val) : null)
                  }}
                  className='flex w-full rounded-[6px] border border-[#e2e8f0] bg-[#f8fafc] px-3 py-2 text-[14px] placeholder-[#64748b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ef4444] disabled:cursor-not-allowed disabled:opacity-50 h-10'
                />
              </div>

              <div className='space-y-[6px]'>
                <label className='text-[14px] font-semibold text-[#0f172a]'>
                  End Date
                </label>
                <input
                  type='date'
                  value={
                    reportEndDate
                      ? moment(reportEndDate).format('YYYY-MM-DD')
                      : ''
                  }
                  onChange={(e) => {
                    const val = e.target.value
                    setReportEndDate(val ? new Date(val) : null)
                  }}
                  min={
                    reportStartDate
                      ? moment(reportStartDate).format('YYYY-MM-DD')
                      : undefined
                  }
                  className='flex w-full rounded-[6px] border border-[#e2e8f0] bg-[#f8fafc] px-3 py-2 text-[14px] placeholder-[#64748b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ef4444] disabled:cursor-not-allowed disabled:opacity-50 h-10'
                />
              </div>

              <div className='space-y-[6px]'>
                <label className='text-[14px] font-semibold text-[#0f172a]'>
                  Seller Dealership(s)
                </label>
                <Select
                  isMulti
                  options={dealerOptions}
                  value={selectedDealers}
                  onChange={setSelectedDealers}
                  placeholder='All Dealerships'
                  styles={customSelectStyles}
                  className='basic-multi-select'
                  classNamePrefix='select'
                />
              </div>

              <div className='flex gap-2'>
                <button
                  type='button'
                  onClick={clearFilters}
                  className='inline-flex items-center justify-center whitespace-nowrap text-[14px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ef4444] disabled:pointer-events-none disabled:opacity-50 border border-[#e2e8f0] bg-white hover:bg-[#f1f5f9] hover:text-[#0f172a] rounded-[6px] px-3 h-10 gap-1.5'
                >
                  <svg
                    xmlns='http://www.w3.org/2000/svg'
                    width='24'
                    height='24'
                    viewBox='0 0 24 24'
                    fill='none'
                    stroke='currentColor'
                    strokeWidth='2'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    className='lucide lucide-x h-3.5 w-3.5'
                  >
                    <path d='M18 6 6 18'></path>
                    <path d='m6 6 12 12'></path>
                  </svg>
                  Clear
                </button>
                <button
                  type='button'
                  onClick={handleGenerateReport}
                  disabled={reportLoading}
                  className='inline-flex items-center justify-center whitespace-nowrap text-[14px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ef4444] disabled:pointer-events-none disabled:opacity-50 bg-[#e11d48] text-white hover:bg-[#be123c] rounded-[6px] px-3 h-10 gap-1.5'
                >
                  <svg
                    xmlns='http://www.w3.org/2000/svg'
                    width='24'
                    height='24'
                    viewBox='0 0 24 24'
                    fill='none'
                    stroke='currentColor'
                    strokeWidth='2'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    className='lucide lucide-search h-3.5 w-3.5'
                  >
                    <circle cx='11' cy='11' r='8'></circle>
                    <path d='m21 21-4.3-4.3'></path>
                  </svg>
                  {reportLoading ? 'Generating...' : 'Generate'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className='bg-white p-4 rounded-[12px] border border-[#e2e8f0] shadow-sm mb-6'>
        <div className='flex flex-wrap justify-between items-center gap-4 mb-4'>
          <h3 className='text-lg font-semibold text-gray-800'>
            Report Results ({reportData.length} records)
          </h3>
          {reportData.length > 0 && (
            <button
              onClick={handleExportXLSX}
              className='flex items-center gap-2 bg-primary bg-opacity-10 hover:bg-opacity-100 hover:bg-primary text-primary hover:text-white py-2 px-4 rounded-full hover:bg-green-700 transition-colors'
            >
              <FaFileExcel /> Export to XLSX
            </button>
          )}
        </div>
        <DataTable
          columns={columns}
          data={reportData}
          progressPending={reportLoading}
          defaultSortFieldId='purchase_date'
          defaultSortAsc={false}
          pagination
          sortIcon={<FiChevronDown size={10} />}
          noDataComponent={
            <div className='py-8 text-center text-gray-500'>
              No sales records found for the selected filters.
            </div>
          }
        />
      </div>

      <div className='grid grid-cols-1 my-8 lg:grid-cols-2 gap-4'>
        <MonthlyComparison />
        <TopMakesSection />
      </div>
      <SalesByRegionSection />
      <div className='grid grid-cols-1 my-8 lg:grid-cols-2 gap-4'>
        <WeeklyTrendSection />
        <PriceSegmentSection />
      </div>
    </div>
  )
}

export default SalesReportsNew
