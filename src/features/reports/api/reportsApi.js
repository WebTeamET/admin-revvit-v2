import { axiosInterceptorInstance } from 'api'

export const reportsApi = {
  dealerships: () => axiosInterceptorInstance.get('/vehicle/dealerships'),

  salesReport: (params) =>
    axiosInterceptorInstance.get(`/vehicle/reports/sales?${params.toString()}`),

  sellerReportSummary: () =>
    axiosInterceptorInstance.get('/vehicle/seller-report/summary'),

  monthlyReportData: (start, end) =>
    axiosInterceptorInstance.get(
      `/vehicle/monthly-report-data?startDate=${start}&endDate=${end}`,
    ),

  sellerMonthlySales: () =>
    axiosInterceptorInstance.get('/vehicle/seller-report/monthly-sales'),

  sellerTopMakes: () =>
    axiosInterceptorInstance.get('/vehicle/seller-report/top-makes'),

  sellerWeeklyTrends: () =>
    axiosInterceptorInstance.get('/vehicle/seller-report/weekly-trends'),

  sellerSalesByRegion: () =>
    axiosInterceptorInstance.get('/vehicle/seller-report/sales-by-region'),

  sellerPriceSegment: () =>
    axiosInterceptorInstance.get('/vehicle/seller-report/price-segment'),

  topSellerData: (start, end) =>
    axiosInterceptorInstance.get(
      `/vehicle/top-seller-data?startDate=${start}&endDate=${end}`,
    ),

  topSellerHighlight: () => axiosInterceptorInstance.get('/vehicle/top-seller'),

  averageDaysToSell: () =>
    axiosInterceptorInstance.get('/vehicle/average-days-to-sell'),

  sellerRevenueShare: () =>
    axiosInterceptorInstance.get('vehicle/seller-revenue-share'),

  sellerDashboard: () =>
    axiosInterceptorInstance.get('/vehicle/seller-dashboard'),

  topSellerMonthlyTrend: () =>
    axiosInterceptorInstance.get('/vehicle/top-seller-monthly-trend'),

  buyerDashboard: () =>
    axiosInterceptorInstance.get('/vehicle/buyer-dashboard'),

  buyerSpendingShare: () =>
    axiosInterceptorInstance.get('vehicle/buyer-spending-share'),

  topBuyerMonthlyTrend: () =>
    axiosInterceptorInstance.get('/vehicle/top-buyer-monthly-trend'),

  topBuyers: () => axiosInterceptorInstance.get('/vehicle/top-buyers'),

  mostPurchasedMake: () =>
    axiosInterceptorInstance.get('/vehicle/most-purchased-make'),

  vehicleReportDetails: (start, end) =>
    axiosInterceptorInstance.get(
      `/vehicle/vehicle-report-details?startDate=${start}&endDate=${end}`,
    ),

  vehicleMileageDistribution: () =>
    axiosInterceptorInstance.get('/vehicle/vehicle-milage-distribution'),

  vehiclesByYear: () =>
    axiosInterceptorInstance.get('/vehicle/vehicle-by-year'),

  vehicleModelPerformance: () =>
    axiosInterceptorInstance.get('/vehicle/vehicle-model-performance-radar'),

  vehicleAvgPriceTrend: () =>
    axiosInterceptorInstance.get('/vehicle/vehicle-avg-price-trend'),

  vehicleFuelType: () =>
    axiosInterceptorInstance.get('/vehicle/vehicle-fuel-type'),

  vehicleInventoryDistribution: () =>
    axiosInterceptorInstance.get('/vehicle/vehicle-inventory-distribution'),

  vehicleReport: () =>
    axiosInterceptorInstance.get('/vehicle/vehicle-report?startDate'),
}
