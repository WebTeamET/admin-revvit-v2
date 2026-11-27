import React, { useState } from 'react'
import CarReport from './views/CarReports'
import VehiclesByYearSection from './views/VehiclesByYearSection'
import MileageDistributionSection from './views/MileageDistributionSection'
import InventoryAgeSection from './views/InventoryAgeSection'
import AvgPriceTrendSection from './views/AvgPriceTrendSection'
import ModelPerformanceSection from './views/ModelPerformanceSection'
import FuelTypeSection from './views/FuelTypeSection'
import FilterHeader from '../../components/filter-header/filter-header'

// Utils
import { reportsApi } from 'features/reports/api/reportsApi'
import { exportdData } from './utils/export'

function VehicleReport() {
  // 1. State Management for Filters
  const [startDate, setStartDate] = useState(null)
  const [endDate, setEndDate] = useState(null)
  const [kpiData, setKpiData] = useState([])

  // 2. Handle Date Changes from the FilterHeader
  const handleDateChange = (from, to) => {
    setStartDate(from)
    setEndDate(to)
  }

  // 3. Handle CSV/PDF Exports
  const handleExport = async (type) => {
    try {
      const start = startDate
        ? encodeURIComponent(startDate.toISOString())
        : 'null'
      const end = endDate ? encodeURIComponent(endDate.toISOString()) : 'null'

      // Calling a backend endpoint specifically designed for a full vehicle breakdown
      const response = await reportsApi.vehicleReportDetails(start, end)

      if (response.data.success) {
        // Define headers matching your inventory data
        const headers = [
          'VIN',
          'Make',
          'Model',
          'Year',
          'Odometer',
          'Fuel Type',
          'Status',
        ]
        const keys = [
          'vin_number',
          'make',
          'model',
          'year',
          'odometer',
          'fuel_type',
          'status',
        ]

        exportdData(
          type,
          response.data.data,
          'Vehicle-Inventory-Report',
          headers,
          keys,
          kpiData,
        )
      }
    } catch (error) {
      console.error('Export Error:', error)
    }
  }

  return (
    <div className='p-[10px] md:p-[20px]'>
      {/* Dashboard Header with functionality */}
      <FilterHeader
        title='Vehicle Reports'
        onDateChange={handleDateChange}
        onExportCSV={() => handleExport('csv')}
        onExportPDF={() => handleExport('pdf')}
      />

      {/* KPI Cards Section */}
      <div className='mb-[24px]'>
        <CarReport
          fromDate={startDate}
          toDate={endDate}
          onKpiLoad={setKpiData}
        />
      </div>

      {/* Main Charts Grid */}
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-[24px]'>
        {/* Row 1: Fuel Type & Year Distribution */}
        <FuelTypeSection fromDate={startDate} toDate={endDate} />
        <VehiclesByYearSection fromDate={startDate} toDate={endDate} />

        {/* Row 2: Mileage & Inventory Age */}
        <MileageDistributionSection fromDate={startDate} toDate={endDate} />
        <InventoryAgeSection fromDate={startDate} toDate={endDate} />

        {/* Row 3: Advanced Performance & Pricing Trends */}
        <ModelPerformanceSection fromDate={startDate} toDate={endDate} />
        <AvgPriceTrendSection fromDate={startDate} toDate={endDate} />
      </div>
    </div>
  )
}

export default VehicleReport
