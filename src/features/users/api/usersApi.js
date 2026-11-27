import { axiosInterceptorInstance } from 'api'

const multipartHeaders = {
  headers: {
    'Content-Type': 'multipart/form-data',
  },
}

export const usersApi = {
  list: ({ page, pageSize, search }) =>
    axiosInterceptorInstance.get(
      `/user/list?limit=${pageSize}&page=${page}&search=${search}`,
    ),

  pendingList: ({ page, pageSize, search }) =>
    axiosInterceptorInstance.get(
      `/user/pending/list?limit=${pageSize}&page=${page}&search=${search}`,
    ),

  buyers: ({ page, pageSize, search }) =>
    axiosInterceptorInstance.get(
      `/user/buyers?limit=${pageSize}&page=${page}&search=${search}`,
    ),

  sellers: ({ page, pageSize, search }) =>
    axiosInterceptorInstance.get(
      `/user/sellers?limit=${pageSize}&page=${page}&search=${search}`,
    ),

  roleSwitchRequests: ({ page, pageSize, search }) =>
    axiosInterceptorInstance.get(
      `/user/role-change-requests?limit=${pageSize}&page=${page}&search=${search}`,
    ),

  shareInventoryRequests: ({ page, pageSize, search }) =>
    axiosInterceptorInstance.get(
      `/user/share-inventory-requests?limit=${pageSize}&page=${page}&search=${search}`,
    ),

  listSellers: () => axiosInterceptorInstance.get(`/user/list/sellers`),

  detail: (id) => axiosInterceptorInstance.get(`/user/detail/${id}`),

  count: (fromDate, toDate) =>
    axiosInterceptorInstance.get(
      `/user/count?startDate=${fromDate}&endDate=${toDate}`,
    ),

  financialRevenue: () =>
    axiosInterceptorInstance.get('/user/financial/revenue'),

  latest: () => axiosInterceptorInstance.get('/user/latest'),

  remove: (id) => axiosInterceptorInstance.delete(`/user/delete/${id}`),

  updateVerification: (id) =>
    axiosInterceptorInstance.put(`/user/update/${id}`),

  approveRoleSwitch: (id) =>
    axiosInterceptorInstance.put(`/user/switch-role/${id}`),

  approveInventoryShare: (id) =>
    axiosInterceptorInstance.put(`/user/toggle-inventory-share/${id}`),

  toggleDualMarket: (id) =>
    axiosInterceptorInstance.put(`/user/toggle-dual-market/${id}`),

  createPersonal: (formData) =>
    axiosInterceptorInstance.post(
      `/user/personal/create`,
      formData,
      multipartHeaders,
    ),

  updatePersonal: (id, formData) =>
    axiosInterceptorInstance.put(
      `/user/personal/update/${id}`,
      formData,
      multipartHeaders,
    ),

  createDealer: (userId, formData) =>
    axiosInterceptorInstance.post(
      `/user/dealer/create/${userId}`,
      formData,
      multipartHeaders,
    ),

  updateDealer: (id, formData) =>
    axiosInterceptorInstance.put(
      `/user/dealer/update/${id}`,
      formData,
      multipartHeaders,
    ),

  createBuyerFinancial: (userId, values) =>
    axiosInterceptorInstance.post(`/user/financial/create/buyer/${userId}`, {
      ...values,
    }),

  createSellerFinancial: (userId, values) =>
    axiosInterceptorInstance.post(`/user/financial/create/seller/${userId}`, {
      ...values,
    }),

  updateBuyerFinancial: (id, values) =>
    axiosInterceptorInstance.put(`/user/financial/update/buyer/${id}`, {
      ...values,
    }),

  updateSellerFinancial: (id, values) =>
    axiosInterceptorInstance.put(`/user/financial/update/seller/${id}`, {
      ...values,
    }),

  updatePaymentContact: (userId, values) =>
    axiosInterceptorInstance.put(`/user/payment-contact/${userId}`, {
      ...values,
    }),

  dealersGroupedByCode: () =>
    axiosInterceptorInstance.get('/user/dealer/dealer-grouped-by-code'),

  stripeFinancials: (id) =>
    axiosInterceptorInstance.get(`/user/financial/stripe/${id}`),
}
