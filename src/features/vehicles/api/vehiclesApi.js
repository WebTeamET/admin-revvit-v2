import { axiosInterceptorInstance } from 'api'

const jsonHeaders = {
  headers: {
    'Content-Type': 'application/json',
  },
}

const multipartHeaders = {
  headers: {
    'Content-Type': 'multipart/form-data',
  },
}

export const vehiclesApi = {
  list: ({ page, pageSize, search }) =>
    axiosInterceptorInstance.get(
      `/vehicle/list?limit=${pageSize}&page=${page}&search=${search}`,
    ),

  listByStatus: ({ status, page, pageSize, search, launchToBuy, sortOrder }) =>
    axiosInterceptorInstance.get(
      `/vehicle/list-by-status?limit=${pageSize}&page=${page}&status=${status}${
        launchToBuy ? '&launchToBuy=true' : ''
      }${sortOrder ? `&sortOrder=${sortOrder}` : ''}&search=${search}`,
    ),

  details: (id) => axiosInterceptorInstance.get(`/vehicle/details/${id}`),

  latest: () => axiosInterceptorInstance.get('/vehicle/latest'),

  dashboardDetails: (fromDate, toDate) =>
    axiosInterceptorInstance.get(
      `/vehicle/details/deskbord?startDate=${fromDate}&endDate=${toDate}`,
    ),

  statusStats: (fromDate, toDate) =>
    axiosInterceptorInstance.get(
      `/vehicle/status-stat?startDate=${fromDate}&endDate=${toDate}`,
    ),

  weeklyCompare: () => axiosInterceptorInstance.get('/vehicle/weekly-compare'),

  revenue: (fromDate, toDate) =>
    axiosInterceptorInstance.get(
      `/vehicle/revenue?startDate=${fromDate}&endDate=${toDate}`,
    ),

  topSeller: (fromDate, toDate) =>
    axiosInterceptorInstance.get(
      `/vehicle/top-seller?startDate=${fromDate}&endDate=${toDate}`,
    ),

  dealerships: () => axiosInterceptorInstance.get('/vehicle/dealerships'),

  salesReport: (params) =>
    axiosInterceptorInstance.get(`/vehicle/reports/sales?${params.toString()}`),

  buyItNowDetails: (id) =>
    axiosInterceptorInstance.get(`/vehicle/buy-it-now/details/${id}`),

  remove: (id) =>
    axiosInterceptorInstance.delete(
      `/vehicle/seller/vehicle-details/delete/${id}`,
    ),

  decodeVin: (vinNumber) =>
    axiosInterceptorInstance.get(
      `/vehicle/seller/vehicle-details/vin/details/${vinNumber}`,
    ),

  checkVin: (vinNumber) =>
    axiosInterceptorInstance.get(
      `/vehicle/seller/vehicle-details/vin/check/${vinNumber}`,
    ),

  sellerVehicleDetails: (id) =>
    axiosInterceptorInstance.get(
      `/vehicle/seller/vehicle-details/details/${id}`,
    ),

  createSellerVehicle: (sellerId, values) =>
    axiosInterceptorInstance.post(
      `/vehicle/seller/vehicle-details/create/${sellerId}`,
      values,
      jsonHeaders,
    ),

  updateSellerVehicle: (id, values) =>
    axiosInterceptorInstance.put(
      `/vehicle/seller/vehicle-details/update/${id}`,
      values,
      jsonHeaders,
    ),

  vehicleImages: (id) =>
    axiosInterceptorInstance.get(
      `/vehicle/seller/vehicle-images/details/${id}`,
    ),

  finalizeVehicleImages: (id) =>
    axiosInterceptorInstance.post(
      `/vehicle/seller/vehicle-images/create/${id}`,
      {},
      multipartHeaders,
    ),

  uploadVehicleImage: (id, formData) =>
    axiosInterceptorInstance.post(
      `/vehicle/seller/vehicle-images/upload/${id}`,
      formData,
      multipartHeaders,
    ),

  deleteVehicleImage: (id, ImageType) =>
    axiosInterceptorInstance.post(
      `/vehicle/seller/vehicle-images/delete/${id}`,
      { ImageType },
    ),
}
