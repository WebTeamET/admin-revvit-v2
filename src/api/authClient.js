import axios from 'axios'
import { handleMockRequest } from './mockServer'

const isStaticMode = import.meta.env.REACT_APP_STATIC_MODE !== 'false'
const adminApiUrl = `${import.meta.env.REACT_APP_API_BASE_URL || ''}/api/v1/admin`

const authInstance = axios.create({
  baseURL: `${adminApiUrl}/auth`,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const axiosAuthInstance = async (url, values) => {
  if (isStaticMode) {
    return handleMockRequest({ method: 'POST', url, data: values })
  }
  //eslint-disable-next-line no-useless-catch
  try {
    const response = await authInstance.post(url, values)
    return response
  } catch (error) {
    throw error
  }
}

export default axiosAuthInstance
