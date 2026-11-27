import { authApi } from 'features/auth'
import { handleRequestError } from 'utils/handleRequestError'
import { getToken } from 'utils/cookies'
import Toast from 'ui/Toast'

const isStaticMode = import.meta.env.REACT_APP_STATIC_MODE !== 'false'

export const loginAsUser = async (id) => {
  try {
    const response = await authApi.loginAsUser(id)
    if (response.data.success) {
      if (isStaticMode) {
        const user = response.data.user
        Toast({
          message: `Static Demo Mode: Impersonation preview for ${user?.first_name || 'User'} (${response.data.role})`,
          type: 'info',
        })
        return
      }
      if (!response.data.is_admin_verified) {
        const token = response.data.token
        const role = response.data.role
        const adminToken = getToken()

        const url = `${import.meta.env.REACT_APP_APP_URL}/login?adminToken=${adminToken}&token=${token}&role=${role}`
        window.open(url, '_blank', 'noopener,noreferrer')
      }
    }
  } catch (error) {
    handleRequestError(error)
  }
}
