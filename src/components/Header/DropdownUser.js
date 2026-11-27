import React, { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from 'features/auth/store/authStore'

import { authApi } from 'features/auth/api/authApi'
import { notificationsApi } from 'features/notifications/api/notificationsApi'
import { removeToken } from 'utils/cookies'
import { getDeviceId } from 'utils/deviceId'
import { disconnectSocket } from 'lib/socket'
import { handleRequestError } from 'utils/handleRequestError'

// Icons (Mixing your existing ones with Lu icons for the specific design)
import { LuLogOut } from 'react-icons/lu'

const DropdownUser = () => {
  const signOut = useAuthStore((state) => state.signOut)
  const navigate = useNavigate()
  const trigger = useRef(null)
  const dropdown = useRef(null)

  const [dropdownOpen, setDropdownOpen] = useState(false)

  useEffect(() => {
    const clickHandler = ({ target }) => {
      if (!dropdown.current) return
      if (
        !dropdownOpen ||
        dropdown.current.contains(target) ||
        trigger.current.contains(target)
      )
        return
      setDropdownOpen(false)
    }
    document.addEventListener('click', clickHandler)
    return () => document.removeEventListener('click', clickHandler)
  }, [dropdownOpen])

  useEffect(() => {
    const keyHandler = ({ keyCode }) => {
      if (!dropdownOpen || keyCode !== 27) return
      setDropdownOpen(false)
    }
    document.addEventListener('keydown', keyHandler)
    return () => document.removeEventListener('keydown', keyHandler)
  }, [dropdownOpen])

  const handleLogout = async () => {
    // Stop pushes to this browser only; the admin's other devices keep
    // them. Done before logout while the session is still valid, and never
    // blocks logout.
    const deviceId = getDeviceId()
    if (deviceId) {
      await notificationsApi
        .unregisterDevice(deviceId)
        .catch((error) => console.warn('Device unregister failed:', error))
    }

    try {
      await authApi.logout()
      signOut()

      disconnectSocket()
      removeToken()
      navigate('/login')
    } catch (error) {
      handleRequestError(error)
    }
  }

  // Common styling classes for items
  const itemBaseClass =
    'relative flex cursor-default select-none items-center rounded-[4px] px-[8px] py-[6px] text-[14px] font-[500] outline-none transition-[all] duration-[200ms] ease-[ease-in-out]'
  const normalItemClass = `${itemBaseClass} text-[#0f172a] hover:bg-[#f1f5f9]`
  const destructiveItemClass = `${itemBaseClass} text-[#ef4444] hover:bg-[#fee2e2]`

  return (
    <div className='relative'>
      {/* Trigger Button */}
      <button
        ref={trigger}
        onClick={() => setDropdownOpen(!dropdownOpen)}
        className='flex items-center justify-center p-[4px] rounded-[12px] hover:bg-[#f1f5f9] transition-[all] duration-[200ms]'
        type='button'
      >
        <div className='w-[32px] h-[32px] rounded-full bg-primary flex items-center justify-center text-white shadow-[0_4px_6px_-1px_rgba(239,68,68,0.2)]'>
          {/* You can replace "AD" with actual user initials logic */}
          <span className='text-[12px] font-[700]'>AD</span>
        </div>
      </button>

      {/* Dropdown Menu */}
      <div
        ref={dropdown}
        className={`absolute right-0 top-full mt-[8px] z-[50] w-[192px] overflow-hidden rounded-[6px] border border-[#e2e8f0] bg-white p-[4px] shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1)] transition-[all] duration-[200ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${
          dropdownOpen
            ? 'opacity-100 visible translate-y-0'
            : 'opacity-0 invisible translate-y-[-10px]'
        }`}
      >
        <div role='menu' className='flex flex-col gap-[2px]'>
          <Link
            to='/admin/profile'
            className={normalItemClass}
            onClick={() => setDropdownOpen(false)}
          >
            Profile
          </Link>

          {/* Separator */}
          <div className='my-[4px] h-[1px] bg-[#f1f5f9] mx-[-4px]'></div>

          <button
            onClick={(e) => {
              e.preventDefault()
              handleLogout()
            }}
            className={`w-full text-left ${destructiveItemClass}`}
          >
            <LuLogOut className='mr-[8px] w-[16px] h-[16px]' />
            Logout
          </button>
        </div>
      </div>
    </div>
  )
}

export default DropdownUser
