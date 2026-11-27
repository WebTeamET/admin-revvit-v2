import React, { useEffect, useRef, useState } from 'react'
import moment from 'moment'
import createSocket from 'lib/socket'

import { NavLink, useNavigate } from 'react-router-dom'
import { handleRequestError } from 'utils/handleRequestError'

import { notificationsApi } from 'features/notifications/api/notificationsApi'
import InvitationNotificationYear from 'utils/invitationNotificationYear'

import { Icons } from 'ui/Icons'
import { LuBell, LuCheckCheck, LuChevronRight } from 'react-icons/lu'

const { MdChat, FaCar, FaUser, IoDocumentTextSharp } = Icons

const DropdownNotification = () => {
  const socket = createSocket()

  const navigate = useNavigate()
  const [dropdownOpen, setDropdownOpen] = useState(false)

  const trigger = useRef(null)
  const dropdown = useRef(null)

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
  })

  useEffect(() => {
    const keyHandler = ({ keyCode }) => {
      if (!dropdownOpen || keyCode !== 27) return
      setDropdownOpen(false)
    }
    document.addEventListener('keydown', keyHandler)
    return () => document.removeEventListener('keydown', keyHandler)
  })

  const [isNotificatinLoading, setIsNotificatinLoading] = useState(true)
  const [notificationList, setNotificationList] = useState([])

  console.log(isNotificatinLoading)

  const fetchNotificationList = async () => {
    try {
      const response = await notificationsApi.latestList()
      if (response.data.success) {
        setNotificationList(response.data.notifications)
        setIsNotificatinLoading(false)
      }
    } catch (error) {
      setIsNotificatinLoading(false)
      handleRequestError(error)
    }
  }

  useEffect(() => {
    fetchNotificationList()
  }, [])

  useEffect(() => {
    const handleNotificationReceived = () => {
      fetchNotificationList()
    }

    socket.on('notification_received', handleNotificationReceived)

    return () => {
      socket.off('notification_received', handleNotificationReceived)
    }
  }, [])

  useEffect(() => {
    const handleAllNotificationsRead = () => {
      fetchNotificationList()
    }

    socket.on('admin_all_notifications_read', handleAllNotificationsRead)

    return () => {
      socket.off('admin_all_notifications_read', handleAllNotificationsRead)
    }
  }, [])

  useEffect(() => {
    const handleSingleNotificationRead = () => {
      fetchNotificationList()
    }

    socket.on('admin_single_notifications_read', handleSingleNotificationRead)

    return () => {
      socket.off(
        'admin_single_notifications_read',
        handleSingleNotificationRead,
      )
    }
  }, [])

  const makeAllNotificationAsRead = async () => {
    try {
      await notificationsApi.markAllRead()
    } catch (error) {
      handleRequestError(error)
    }
  }

  const handleOpenNotification = async (item) => {
    try {
      const response = await notificationsApi.markRead(item._id)
      if (response.data.success) {
        setDropdownOpen(false)
        if (item.type === 'user') navigate(`/user/view/${item?.user_id?._id}`)
        if (item.type === 'vehicle')
          navigate(`/vehicle/view/${item?.vehicle_id?._id}`)
      }
    } catch (error) {
      handleRequestError(error)
    }
  }

  const unreadCount = notificationList.filter((n) => !n.is_admin_read).length

  return (
    <div className='relative'>
      {/* Trigger Button */}
      <button
        ref={trigger}
        onClick={() => setDropdownOpen(!dropdownOpen)}
        className={`relative p-2.5 rounded-xl transition-all duration-200 ${
          dropdownOpen
            ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20'
            : 'text-muted-foreground hover:bg-muted hover:text-foreground'
        }`}
      >
        <LuBell className='h-[18px] w-[18px]' />
        {unreadCount > 0 && (
          <span className='absolute top-2 right-2 w-2 h-2 bg-primary rounded-full ring-2 ring-background animate-pulse'></span>
        )}
      </button>

      {/* Dropdown Panel */}
      <div
        ref={dropdown}
        className={`absolute right-0 mt-3 w-80 sm:w-[420px] bg-card border border-border rounded-2xl shadow-2xl z-[999] overflow-hidden transition-all duration-200 origin-top-right ${
          dropdownOpen
            ? 'opacity-100 scale-100 translate-y-0'
            : 'opacity-0 scale-95 -translate-y-2 pointer-events-none'
        }`}
      >
        {/* Header */}
        <div className='px-5 py-4 border-b border-border bg-muted/20 flex items-center justify-between'>
          <div>
            <h5 className='text-sm font-bold text-foreground'>Notifications</h5>
            <p className='text-[10px] text-muted-foreground font-medium uppercase tracking-widest mt-0.5'>
              You have {unreadCount} unread alerts
            </p>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                makeAllNotificationAsRead()
              }}
              className='flex items-center gap-1.5 text-[11px] font-bold text-primary hover:bg-primary/10 px-2 py-1 rounded-lg transition-colors'
            >
              <LuCheckCheck size={14} />
              Mark all read
            </button>
          )}
        </div>

        {/* List Content */}
        <div className='max-h-[380px] overflow-y-auto scrollbar-thin'>
          {notificationList.length > 0 ? (
            <div className='divide-y divide-border/50'>
              {notificationList.map((item, key) => (
                <div
                  key={key}
                  onClick={() => handleOpenNotification(item)}
                  className={`flex items-start gap-4 px-5 py-4 cursor-pointer transition-colors relative group ${
                    !item.is_admin_read
                      ? 'bg-primary/5 hover:bg-primary/[0.08]'
                      : 'hover:bg-muted/50'
                  }`}
                >
                  {/* Unread Indicator */}
                  {!item.is_admin_read && (
                    <div className='absolute left-1 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full' />
                  )}

                  {/* Icon Box */}
                  <div
                    className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 ${
                      !item.is_admin_read
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {item.type === 'vehicle' && <FaCar size={16} />}
                    {item.type === 'user' && <FaUser size={16} />}
                    {item.type === 'document' && (
                      <IoDocumentTextSharp size={16} />
                    )}
                    {item.type === 'chat' && <MdChat size={16} />}
                    {item.type === 'vehicle_invite' && <FaUser size={16} />}
                  </div>

                  {/* Text Content */}
                  <div className='flex-1 min-w-0'>
                    <div className='text-[13px] leading-snug text-foreground font-semibold group-hover:text-primary transition-colors'>
                      <InvitationNotificationYear message={item.message} />
                    </div>
                    <div className='flex items-center gap-2 mt-1.5'>
                      <p className='text-[10px] font-medium text-muted-foreground'>
                        {moment(item?.created_at).fromNow()}
                      </p>
                      <span className='w-1 h-1 rounded-full bg-border' />
                      <p className='text-[10px] font-medium text-muted-foreground'>
                        {moment(item?.created_at).format('MMM D, h:mm A')}
                      </p>
                    </div>
                  </div>

                  <LuChevronRight
                    className='text-muted-foreground/30 group-hover:text-primary mt-3 transition-colors'
                    size={16}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className='py-12 flex flex-col items-center justify-center text-center px-6'>
              <div className='w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4 text-muted-foreground/40'>
                <LuBell size={32} />
              </div>
              <p className='text-sm font-bold text-foreground'>
                All caught up!
              </p>
              <p className='text-xs text-muted-foreground mt-1'>
                No new notifications at the moment.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className='p-3 bg-muted/10 border-t border-border'>
          <NavLink
            to='/notifications'
            onClick={() => setDropdownOpen(false)}
            className='flex items-center justify-center w-full py-2 text-xs font-bold text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-xl transition-all'
          >
            Show all notifications
          </NavLink>
        </div>
      </div>
    </div>
  )
}

export default DropdownNotification
