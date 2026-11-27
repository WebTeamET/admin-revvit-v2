import React, { useState, useEffect, useMemo, useCallback } from 'react'
import DatePicker from 'react-datepicker'
import Select from 'react-select'
import DataTable from 'react-data-table-component'
import { tableStyles } from 'utils/tableStyles/tableStyles'
import * as XLSX from 'xlsx'
import moment from 'moment'

import Title from 'ui/Title'
import LoadingSection from 'ui/LoadingSection'
import { vehiclesApi } from 'features/vehicles'
import { handleRequestError } from 'utils/handleRequestError'
import getCurrencySymbol from 'utils/getCurrencySymbol'
import { columns } from './columns'
import { Icons } from 'ui/Icons'

const { FiChevronDown, FiSearch, FaFileExcel, FiXCircle } = Icons

const SalesReports = () => {
  const [startDate, setStartDate] = useState(null)
  const [endDate, setEndDate] = useState(null)
  const [dealerships, setDealerships] = useState([])
  const [selectedDealers, setSelectedDealers] = useState([])

  const [reportData, setReportData] = useState([])
  const [loading, setLoading] = useState(true)
  const [initialLoading, setInitialLoading] = useState(true)

  useEffect(() => {
    const fetchDealerships = async () => {
      try {
        const response = await vehiclesApi.dealerships()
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

  const handleGenerateReport = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (startDate) params.append('startDate', startDate.toISOString())
      if (endDate) params.append('endDate', endDate.toISOString())

      if (selectedDealers.length > 0) {
        const dealerIds = selectedDealers.map((d) => d.value).join(',')
        params.append('sellerDealerIds', dealerIds)
      }

      const response = await vehiclesApi.salesReport(params)
      setReportData(response.data.reportData)
    } catch (error) {
      handleRequestError(error)
      setReportData([])
    } finally {
      setLoading(false)
    }
  }, [startDate, endDate, selectedDealers])

  useEffect(() => {
    if (!initialLoading) {
      handleGenerateReport()
    }
  }, [initialLoading, handleGenerateReport])

  const handleExportXLSX = () => {
    const dataForExport = reportData.map((item) => ({
      'Purchase Date & Time': item.purchase_date
        ? moment(item.purchase_date).format('DD MMMM YYYY, hh:mm A')
        : 'N/A',
      VIN: item.vin,
      Year: item.year,
      Make: item.make,
      Model: item.model,
      'Accepted Offer':
        item.accepted_offer !== undefined && item.accepted_offer !== null
          ? `${getCurrencySymbol(item.country)} ${item.accepted_offer.toLocaleString()}`
          : 'N/A',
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
    setStartDate(null)
    setEndDate(null)
    setSelectedDealers([])
  }

  const customSelectStyles = {
    control: (provided) => ({
      ...provided,
      borderColor: '#d1d5db',
      minHeight: '42px',
    }),
  }

  return (
    <LoadingSection isLoading={initialLoading}>
      <Title customTitle='Sales Reports' />

      <div className='bg-white p-5 rounded-lg shadow-md mb-6'>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end'>
          <div>
            <label className='block text-sm text-black mb-1'>Start Date</label>
            <DatePicker
              selected={startDate}
              onChange={(date) => setStartDate(date)}
              selectsStart
              startDate={startDate}
              endDate={endDate}
              dateFormat='dd/MM/yyyy'
              className='w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent'
              placeholderText='dd/mm/yyyy'
              isClearable
            />
          </div>
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              End Date
            </label>
            <DatePicker
              selected={endDate}
              onChange={(date) => setEndDate(date)}
              selectsEnd
              startDate={startDate}
              endDate={endDate}
              minDate={startDate}
              dateFormat='dd/MM/yyyy'
              className='w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent'
              placeholderText='dd/mm/yyyy'
              isClearable
            />
          </div>
          <div className='lg:col-span-2'>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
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
        </div>

        <div className='flex items-center justify-end gap-3 mt-4 pt-4 border-t border-gray-200'>
          <button
            onClick={clearFilters}
            className='flex items-center gap-2 bg-gray-200 text-black py-2 px-4 rounded-md hover:bg-gray-300 transition-colors'
          >
            <FiXCircle /> Clear Filters
          </button>
          <button
            onClick={handleGenerateReport}
            disabled={loading}
            className='flex items-center gap-2 bg-primary bg-opacity-10 hover:bg-opacity-100 hover:bg-primary text-primary hover:text-white py-2 px-4 rounded-full hover:bg-primary-dark disabled:bg-gray-400 transition-colors'
          >
            {loading ? (
              'Generating...'
            ) : (
              <>
                <FiSearch /> Generate Report
              </>
            )}
          </button>
        </div>
      </div>

      <div className='bg-white p-4 rounded-lg shadow-md'>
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
          customStyles={tableStyles}
          progressPending={loading}
          defaultSortFieldId='purchase_date'
          defaultSortAsc={false}
          fixedHeader
          fixedHeaderScrollHeight='calc(100vh - 230px)'
          persistTableHead={true}
          pagination
          sortIcon={<FiChevronDown size={10} />}
          noDataComponent={
            <div className='py-8 text-center text-gray-500'>
              No sales records found for the selected filters.
            </div>
          }
        />
      </div>
    </LoadingSection>
  )
}

export default SalesReports
