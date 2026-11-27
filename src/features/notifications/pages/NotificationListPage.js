import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import createSocket from 'lib/socket'
import moment from 'moment'

import { notificationsApi } from 'features/notifications/api/notificationsApi'
import { handleRequestError } from 'utils/handleRequestError'

import InvitationNotificationYear from 'utils/invitationNotificationYear'
import LoadingSection from 'ui/LoadingSection'
import Title from 'ui/Title'

import { Icons } from 'ui/Icons'
import {
  LuBell,
  LuCheckCheck,
  LuChevronRight,
  LuClock,
  LuInbox,
} from 'react-icons/lu'

const { IoDocumentTextSharp, FaCar, FaUser, MdChat } = Icons

const Notification = () => {
  const socket = createSocket()

  const navigate = useNavigate()

  const [isNotificatinLoading, setIsNotificatinLoading] = useState(true)
  const [notificationList, setNotificationList] = useState([])

  const fetchNotificationList = async () => {
    try {
      const response = await notificationsApi.list()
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

  const handleClick = async (item) => {
    try {
      const response = await notificationsApi.markRead(item._id)
      if (response.data.success) {
        if (item.type === 'user') navigate(`/user/view/${item?.user_id?._id}`)
        if (item.type === 'vehicle')
          navigate(`/vehicle/view/${item?.vehicle_id?._id}`)
      }
    } catch (error) {
      handleRequestError(error)
    }
  }

  const makeAllNotificationAsRead = async () => {
    try {
      await notificationsApi.markAllRead()
    } catch (error) {
      handleRequestError(error)
    }
  }

  const unreadCount = notificationList.filter((n) => !n.is_admin_read).length

  return (
    <LoadingSection isLoading={isNotificatinLoading}>
      <div className='max-w-4xl mx-auto animate-in fade-in duration-500'>
        {/* Page Header */}
        <div className='flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8'>
          <div>
            <Title customTitle='Notification Center' />
            <p className='text-xs text-muted-foreground font-medium mt-1 uppercase tracking-widest'>
              You have {unreadCount} unread alerts requiring attention
            </p>
          </div>
          {notificationList.length > 0 && (
            <button
              onClick={() => makeAllNotificationAsRead()}
              className='flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-xl text-sm font-bold text-primary hover:bg-primary/5 transition-all shadow-sm'
            >
              <LuCheckCheck size={18} />
              Mark all as read
            </button>
          )}
        </div>

        {/* Notifications Container */}
        <div className='bg-card border border-border rounded-2xl shadow-sm overflow-hidden min-h-[600px] flex flex-col'>
          {/* List Header */}
          <div className='px-6 py-4 border-b border-border bg-muted/20 flex items-center justify-between'>
            <div className='flex items-center gap-2'>
              <LuBell className='text-muted-foreground' size={16} />
              <h5 className='text-xs font-bold text-foreground uppercase tracking-wider'>
                Recent Activity
              </h5>
            </div>
            <span className='text-[10px] font-bold text-muted-foreground bg-background px-2 py-1 rounded border border-border'>
              Total: {notificationList.length}
            </span>
          </div>

          <div className='flex-1'>
            {notificationList.length > 0 ? (
              <ul className='divide-y divide-border/50'>
                {notificationList.map((item, key) => (
                  <li
                    key={key}
                    className={`group relative flex items-start gap-5 px-6 py-6 cursor-pointer transition-all duration-200 hover:bg-muted/30 ${
                      !item.is_admin_read ? 'bg-primary/[0.03]' : ''
                    }`}
                    onClick={() => handleClick(item)}
                  >
                    {/* Unread Indicator Strip */}
                    {!item.is_admin_read && (
                      <div className='absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-r-full shadow-[0_0_10px_rgba(var(--primary),0.5)]' />
                    )}

                    {/* Icon Box */}
                    <div
                      className={`flex-shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 ${
                        !item.is_admin_read
                          ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {item.type === 'vehicle' && <FaCar size={20} />}
                      {item.type === 'user' && <FaUser size={20} />}
                      {item.type === 'document' && (
                        <IoDocumentTextSharp size={20} />
                      )}
                      {item.type === 'chat' && <MdChat size={20} />}
                      {item.type === 'vehicle_invite' && <FaUser size={20} />}
                    </div>

                    {/* Content Section */}
                    <div className='flex-1 min-w-0'>
                      <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2'>
                        <div className='text-[15px] font-bold text-foreground leading-snug group-hover:text-primary transition-colors pr-4'>
                          <InvitationNotificationYear message={item.message} />
                        </div>
                        <div className='shrink-0 flex items-center gap-1.5 text-muted-foreground/60'>
                          <LuClock size={12} />
                          <span className='text-[11px] font-medium whitespace-nowrap'>
                            {moment(item?.created_at).fromNow()}
                          </span>
                        </div>
                      </div>

                      <div className='flex items-center gap-3'>
                        <p className='text-xs font-medium text-muted-foreground/60'>
                          {moment(item?.created_at).format(
                            'MMMM D, YYYY • h:mm A',
                          )}
                        </p>
                        {!item.is_admin_read && (
                          <span className='flex h-2 w-2 rounded-full bg-primary' />
                        )}
                      </div>
                    </div>

                    {/* Action Arrow */}
                    <div className='shrink-0 self-center opacity-0 group-hover:opacity-100 transition-opacity translate-x-2 group-hover:translate-x-0 duration-300'>
                      <div className='w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary'>
                        <LuChevronRight size={18} />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className='flex flex-col items-center justify-center py-32 px-6 text-center animate-in zoom-in-95'>
                <div className='w-20 h-20 bg-muted/50 rounded-full flex items-center justify-center mb-6'>
                  <LuInbox size={40} className='text-muted-foreground/30' />
                </div>
                <h5 className='text-lg font-bold text-foreground'>
                  No notifications yet
                </h5>
                <p className='text-sm text-muted-foreground max-w-xs mt-2'>
                  When you receive updates regarding users or vehicles, they
                  will appear here.
                </p>
              </div>
            )}
          </div>

          {/* Footer Bar */}
          <div className='px-6 py-4 border-t border-border bg-muted/10'>
            <p className='text-[11px] text-muted-foreground text-center font-medium uppercase tracking-widest'>
              End of Activity Feed
            </p>
          </div>
        </div>
      </div>
    </LoadingSection>
  )
}

export default Notification
