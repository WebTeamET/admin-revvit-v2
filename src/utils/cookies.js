import Cookies from 'js-cookie'

const isStaticMode = import.meta.env.REACT_APP_STATIC_MODE !== 'false'
const LOGOUT_FLAG = 'revvit_demo_logged_out'

export const getToken = () => {
  const token = Cookies.get('Admintoken')
  if (token) return token

  if (isStaticMode && sessionStorage.getItem(LOGOUT_FLAG) !== 'true') {
    const demoToken = 'demo-static-admin-token'
    Cookies.set('Admintoken', demoToken)
    return demoToken
  }

  return undefined
}

export const setToken = (token) => {
  sessionStorage.removeItem(LOGOUT_FLAG)
  Cookies.set('Admintoken', token)
}

export const removeToken = () => {
  if (isStaticMode) {
    sessionStorage.setItem(LOGOUT_FLAG, 'true')
  }
  Cookies.remove('Admintoken')
}
