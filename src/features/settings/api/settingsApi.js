import { axiosInterceptorInstance } from 'api'

const multipartHeaders = {
  headers: { 'Content-Type': 'multipart/form-data' },
}

export const settingsApi = {
  taxList: ({ page, pageSize, search }) =>
    axiosInterceptorInstance.get(
      `/tax/list?limit=${pageSize}&page=${page}&search=${search}`,
    ),
  taxDetails: (id) => axiosInterceptorInstance.get(`/tax/details/${id}`),
  createTax: (values) =>
    axiosInterceptorInstance.post('/tax/create', { ...values }),
  updateTax: (id, values) =>
    axiosInterceptorInstance.put(`/tax/edit/${id}`, values),
  removeTax: (id) => axiosInterceptorInstance.delete(`/tax/delete/${id}`),

  termsList: ({ page, pageSize, search }) =>
    axiosInterceptorInstance.get(
      `/terms/list?limit=${pageSize}&page=${page}&search=${search}`,
    ),
  termsDetails: (id) => axiosInterceptorInstance.get(`/terms/details/${id}`),
  createTerms: (values) =>
    axiosInterceptorInstance.post('/terms/create', { ...values }),
  updateTerms: (id, values) =>
    axiosInterceptorInstance.put(`/terms/update/${id}`, values),
  removeTerms: (id) => axiosInterceptorInstance.delete(`/terms/delete/${id}`),

  templateList: ({ page, pageSize, search }) =>
    axiosInterceptorInstance.get(
      `/template/list?limit=${pageSize}&page=${page}&search=${search}`,
    ),
  templateDetails: (id) =>
    axiosInterceptorInstance.get(`/template/details/${id}`),
  createTemplate: (values) =>
    axiosInterceptorInstance.post('/template/create', { ...values }),
  updateTemplate: (id, values) =>
    axiosInterceptorInstance.put(`/template/edit/${id}`, { ...values }),
  removeTemplate: (id) =>
    axiosInterceptorInstance.delete(`/template/delete/${id}`),

  offerTimeframe: () =>
    axiosInterceptorInstance.get('/setting/offer/timeframe'),
  saveOfferTimeframe: (values) =>
    axiosInterceptorInstance.post('/setting/offer/timeframe', values),
  launchToBuyTimeframe: () =>
    axiosInterceptorInstance.get('/setting/launch-to-buy/timeframe'),
  saveLaunchToBuyTimeframe: (values) =>
    axiosInterceptorInstance.post('/setting/launch-to-buy/timeframe', values),

  defaultBuyerFees: () =>
    axiosInterceptorInstance.get('/setting/default-buyer-fees'),
  saveDefaultBuyerFees: (values) =>
    axiosInterceptorInstance.post('/setting/default-buyer-fees', values),
  changeBuyerFees: (userId, buyingFee) =>
    axiosInterceptorInstance.post(`/setting/change-buyer-fees`, {
      user_id: userId,
      buying_fee: buyingFee,
    }),

  appVersion: () => axiosInterceptorInstance.get('/app-version/get'),
  toggleAppVersionStatus: (isActive) =>
    axiosInterceptorInstance.patch('/app-version/toggle-status', { isActive }),
  updateAppVersion: (formData) =>
    axiosInterceptorInstance.put(
      '/app-version/update',
      formData,
      multipartHeaders,
    ),

  maintenanceConfig: () => axiosInterceptorInstance.get('/maintenance/config'),
  toggleMaintenanceStatus: (isActive) =>
    axiosInterceptorInstance.patch('/maintenance/toggle-status', { isActive }),
  updateMaintenance: (formData) =>
    axiosInterceptorInstance.put(
      '/maintenance/update',
      formData,
      multipartHeaders,
    ),

  optionsGrouped: () => axiosInterceptorInstance.get('/options/grouped'),
  optionCategories: () => axiosInterceptorInstance.get('/options/categories'),
  optionsList: ({ page, pageSize, search, category }) => {
    let url = `/options?limit=${pageSize}&page=${page}`
    if (search) url += `&search=${search}`
    if (category) url += `&category=${category}`
    return axiosInterceptorInstance.get(url)
  },
  optionDetails: (id) => axiosInterceptorInstance.get(`/options/${id}`),
  createOption: (values) =>
    axiosInterceptorInstance.post('/options', { ...values }),
  updateOption: (id, values) =>
    axiosInterceptorInstance.patch(`/options/${id}`, { ...values }),
  removeOption: (id) => axiosInterceptorInstance.delete(`/options/${id}`),
  reorderOptions: (category, order) =>
    axiosInterceptorInstance.patch('/options/reorder', { category, order }),

  getFeatureFlags: () => axiosInterceptorInstance.get('/feature-flags'),
  toggleFeatureFlag: (key, data) =>
    axiosInterceptorInstance.patch(`/feature-flags/${key}`, data),
}
