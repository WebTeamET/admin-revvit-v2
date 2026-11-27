import { axiosInterceptorInstance } from 'api'

export const announcementsApi = {
  list: ({ page, pageSize, search }) =>
    axiosInterceptorInstance.get(
      `/announcements/list?limit=${pageSize}&page=${page}&search=${search}`,
    ),

  details: (id) => axiosInterceptorInstance.get(`/announcements/details/${id}`),

  create: (values) =>
    axiosInterceptorInstance.post('/announcements/create', { ...values }),

  update: (id, values) =>
    axiosInterceptorInstance.put(`/announcements/edit/${id}`, { ...values }),

  remove: (id) =>
    axiosInterceptorInstance.delete(`/announcements/delete/${id}`),
}
