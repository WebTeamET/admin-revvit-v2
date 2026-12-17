import { axiosInterceptorInstance } from 'api'

export const supportApi = {
  list: ({
    page = 1,
    pageSize = 10,
    search = '',
    status = 'all',
    sortField = 'createdAt',
    sortOrder = 'desc',
  } = {}) => {
    const qs = new URLSearchParams({
      page: String(page),
      limit: String(pageSize),
      search: String(search || ''),
      status: String(status || 'all'),
      sortField: String(sortField || 'createdAt'),
      sortOrder: String(sortOrder || 'desc'),
    }).toString()
    return axiosInterceptorInstance.get(`/support/list?${qs}`)
  },

  details: (id) => axiosInterceptorInstance.get(`/support/details/${id}`),

  updateStatus: (id, status) =>
    axiosInterceptorInstance.patch(`/support/status/${id}`, { status }),

  reply: (id, message) =>
    axiosInterceptorInstance.post(`/support/reply/${id}`, { message }),

  addNote: (id, note) =>
    axiosInterceptorInstance.post(`/support/notes/${id}`, { note }),
}
