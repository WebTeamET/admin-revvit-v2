import io from 'socket.io-client'

import { getToken } from 'utils/cookies'
import { registerMockSocketEmitter } from 'api/mockServer'

const isStaticMode = import.meta.env.REACT_APP_STATIC_MODE !== 'false'

let socket = null
let unsubscribeEmitter = null

const createMockSocket = () => {
  const listeners = new Map()
  unsubscribeEmitter = registerMockSocketEmitter((event, payload) => {
    const handlers = listeners.get(event)
    if (handlers) {
      handlers.forEach((cb) => cb(payload))
    }
  })

  return {
    on: (event, cb) => {
      if (!listeners.has(event)) listeners.set(event, new Set())
      listeners.get(event).add(cb)
    },
    off: (event, cb) => {
      if (!cb) {
        listeners.delete(event)
      } else {
        listeners.get(event)?.delete(cb)
      }
    },
    emit: () => {},
    disconnect: () => {
      listeners.clear()
      unsubscribeEmitter?.()
      unsubscribeEmitter = null
    },
  }
}

const createSocket = () => {
  if (socket) return socket

  if (isStaticMode) {
    socket = createMockSocket()
    return socket
  }

  socket = io(import.meta.env.REACT_APP_API_BASE_URL, {
    auth: (cb) => cb({ token: getToken() }),
  })

  return socket
}

export const disconnectSocket = () => {
  if (!socket) return

  socket.disconnect()
  socket = null
}

export default createSocket
