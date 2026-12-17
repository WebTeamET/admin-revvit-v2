import React, { useEffect, useState } from 'react'
import { NavLink, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import moment from 'moment'
import {
  LuAlertCircle,
  LuBuilding2,
  LuCalendar,
  LuClock,
  LuHeadphones,
  LuMail,
  LuMessageSquare,
  LuPhone,
  LuRefreshCw,
  LuSend,
  LuStickyNote,
  LuTag,
  LuUser,
} from 'react-icons/lu'

import { supportApi } from 'features/support/api/supportApi'
import {
  SUPPORT_STATUSES,
  renderSupportStatusPill,
} from 'features/support/utils/supportStatusStyles'
import { queryKeys } from 'constants/queryKeys'
import { handleRequestError } from 'utils/handleRequestError'
import useScrollToTop from 'hooks/useScrollToTop'

import Title from 'ui/Title'
import LoadingSection from 'ui/LoadingSection'
import Toast from 'ui/Toast'

const SupportViewPage = () => {
  useScrollToTop()
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [selectedStatus, setSelectedStatus] = useState('')
  const [replyText, setReplyText] = useState('')
  const [noteText, setNoteText] = useState('')

  const {
    data: ticket,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.support.detail(id),
    queryFn: async () => {
      const response = await supportApi.details(id)
      return response.data?.supportRequest
    },
    enabled: Boolean(id),
  })

  useEffect(() => {
    if (ticket?.status) {
      setSelectedStatus(ticket.status)
    }
  }, [ticket?.status])

  const invalidateSupportQueries = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.support.detail(id) })
    queryClient.invalidateQueries({ queryKey: queryKeys.support.all })
  }

  const statusMutation = useMutation({
    mutationFn: (nextStatus) => supportApi.updateStatus(id, nextStatus),
    onSuccess: (res) => {
      Toast({
        message: res.data?.message || 'Ticket status updated successfully',
        type: 'success',
      })
      invalidateSupportQueries()
    },
    onError: (err) => handleRequestError(err),
  })

  const replyMutation = useMutation({
    mutationFn: (message) => supportApi.reply(id, message),
    onSuccess: (res) => {
      setReplyText('')
      Toast({
        message: res.data?.message || 'Response sent to user',
        type: 'success',
      })
      invalidateSupportQueries()
    },
    onError: (err) => handleRequestError(err),
  })

  const noteMutation = useMutation({
    mutationFn: (note) => supportApi.addNote(id, note),
    onSuccess: (res) => {
      setNoteText('')
      Toast({
        message: res.data?.message || 'Internal note added',
        type: 'success',
      })
      invalidateSupportQueries()
    },
    onError: (err) => handleRequestError(err),
  })

  const handleStatusSubmit = (e) => {
    e.preventDefault()
    if (!selectedStatus || selectedStatus === ticket?.status) return
    statusMutation.mutate(selectedStatus)
  }

  const handleReplySubmit = (e) => {
    e.preventDefault()
    const trimmed = replyText.trim()
    if (!trimmed) return
    replyMutation.mutate(trimmed)
  }

  const handleNoteSubmit = (e) => {
    e.preventDefault()
    const trimmed = noteText.trim()
    if (!trimmed) return
    noteMutation.mutate(trimmed)
  }

  const formatDateTime = (dateValue) =>
    dateValue ? moment(dateValue).format('MMM DD, YYYY · hh:mm A') : 'N/A'

  const isUnresolved =
    ticket?.status === 'Open' || ticket?.status === 'In Progress'

  return (
    <div className='animate-in fade-in duration-300'>
      <LoadingSection isLoading={isLoading}>
        <Title
          backBtn
          customTitle='Support Request Details'
          titleClassName='font-bold'
        />

        {isError ? (
          <div className='rounded-2xl border border-[#ef4444]/30 bg-white p-8 text-center shadow-sm'>
            <LuAlertCircle className='w-10 h-10 text-[#ef4444] mx-auto mb-3' />
            <h3 className='text-base font-semibold text-foreground'>
              Unable to load support request
            </h3>
            <p className='text-sm text-muted-foreground mt-1 mb-5'>
              {error?.response?.data?.message ||
                error?.message ||
                'Please check your connection or verify the ticket ID.'}
            </p>
            <div className='flex flex-wrap items-center justify-center gap-3'>
              <button
                type='button'
                onClick={() => refetch()}
                className='inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-primary text-white hover:bg-primary/90 transition-colors'
              >
                <LuRefreshCw className='w-4 h-4' />
                <span>Retry</span>
              </button>
              <button
                type='button'
                onClick={() => navigate('/contact-support')}
                className='inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-border bg-white text-foreground hover:bg-muted transition-colors'
              >
                Back to Contact Support
              </button>
            </div>
          </div>
        ) : !ticket ? (
          <div className='rounded-2xl border border-border bg-white p-8 text-center shadow-sm'>
            <LuHeadphones className='w-10 h-10 text-muted-foreground mx-auto mb-3' />
            <h3 className='text-base font-semibold text-foreground'>
              Support request not found
            </h3>
            <p className='text-sm text-muted-foreground mt-1 mb-5'>
              This support ticket may have been removed or the URL is invalid.
            </p>
            <button
              type='button'
              onClick={() => navigate('/contact-support')}
              className='inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-primary text-white hover:bg-primary/90 transition-colors'
            >
              Back to Contact Support
            </button>
          </div>
        ) : (
          <div className='space-y-6'>
            {/* Header Summary & Status Controls */}
            <div className='bg-white border border-border rounded-2xl shadow-sm p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4'>
              <div className='space-y-2'>
                <div className='flex flex-wrap items-center gap-2.5'>
                  <span className='font-mono text-xs font-semibold text-foreground bg-muted px-2.5 py-1 rounded-md'>
                    {ticket.ticketId || ticket._id}
                  </span>
                  {renderSupportStatusPill(ticket.status)}
                  {ticket.source && (
                    <span className='inline-flex px-2.5 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground'>
                      {ticket.source}
                    </span>
                  )}
                  {isUnresolved && (
                    <span className='inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#f59e0b]/[0.1] text-[#d97706]'>
                      <span className='w-1.5 h-1.5 rounded-full bg-[#f59e0b]' />
                      Action Required
                    </span>
                  )}
                </div>

                <h2 className='text-lg sm:text-xl font-bold text-foreground'>
                  {ticket.subject || 'No subject'}
                </h2>
                <p className='text-xs text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1'>
                  <span>Submitted: {formatDateTime(ticket.createdAt)}</span>
                  <span>Last Updated: {formatDateTime(ticket.updatedAt)}</span>
                </p>
              </div>

              <form
                onSubmit={handleStatusSubmit}
                className='flex flex-wrap items-center gap-2.5 shrink-0'
              >
                <select
                  aria-label='Ticket status'
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className='h-[40px] px-3 rounded-lg border border-border bg-white text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20'
                >
                  {SUPPORT_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
                <button
                  type='submit'
                  disabled={
                    statusMutation.isPending ||
                    !selectedStatus ||
                    selectedStatus === ticket.status
                  }
                  className='h-[40px] px-4 rounded-lg text-sm font-medium bg-primary text-white hover:bg-primary/90 disabled:opacity-50 disabled:pointer-events-none transition-colors'
                >
                  {statusMutation.isPending ? 'Updating...' : 'Update Status'}
                </button>
              </form>
            </div>

            <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
              {/* Main Left Column */}
              <div className='lg:col-span-2 space-y-6'>
                {/* Complete User-Submitted Message */}
                <div className='bg-white border border-border rounded-2xl shadow-sm overflow-hidden'>
                  <div className='px-6 py-4 border-b border-border bg-muted/30 flex flex-wrap items-center justify-between gap-2'>
                    <h3 className='text-sm font-semibold text-foreground flex items-center gap-2'>
                      <LuTag className='w-4 h-4 text-primary' />
                      <span>Support Request Message</span>
                    </h3>
                    <div className='flex items-center gap-2'>
                      <span className='px-2.5 py-0.5 rounded-full text-xs font-medium bg-muted text-foreground'>
                        {ticket.category || 'General Support'}
                      </span>
                      {ticket.vin && (
                        <span className='font-mono px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary'>
                          VIN: {ticket.vin}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className='p-6'>
                    <p className='text-sm text-foreground leading-relaxed whitespace-pre-wrap'>
                      {ticket.description || 'No message body provided.'}
                    </p>
                  </div>
                </div>

                {/* Internal Admin Notes */}
                <div className='bg-white border border-border rounded-2xl shadow-sm overflow-hidden'>
                  <div className='px-6 py-4 border-b border-border bg-muted/30 flex items-center justify-between'>
                    <h3 className='text-sm font-semibold text-foreground flex items-center gap-2'>
                      <LuStickyNote className='w-4 h-4 text-primary' />
                      <span>Internal Admin Notes</span>
                    </h3>
                    <span className='text-[11px] font-medium text-muted-foreground'>
                      Visible to admins only
                    </span>
                  </div>
                  <div className='p-6 space-y-4'>
                    {(ticket.internalNotes || []).length === 0 ? (
                      <p className='text-sm text-muted-foreground'>
                        No internal notes added yet.
                      </p>
                    ) : (
                      <div className='space-y-3'>
                        {ticket.internalNotes.map((note) => (
                          <div
                            key={note.id}
                            className='rounded-xl border border-[#f59e0b]/25 bg-[#f59e0b]/[0.06] p-4'
                          >
                            <div className='flex items-center justify-between gap-2 mb-1.5'>
                              <span className='text-xs font-semibold text-foreground'>
                                {note.author || 'Admin'}
                              </span>
                              <span className='text-[11px] text-muted-foreground'>
                                {formatDateTime(note.createdAt)}
                              </span>
                            </div>
                            <p className='text-sm text-foreground whitespace-pre-wrap'>
                              {note.text}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    <form
                      onSubmit={handleNoteSubmit}
                      className='pt-4 border-t border-border space-y-3'
                    >
                      <label
                        htmlFor='support-internal-note'
                        className='block text-xs font-semibold uppercase tracking-wider text-muted-foreground'
                      >
                        Add Internal Note
                      </label>
                      <textarea
                        id='support-internal-note'
                        rows={2}
                        value={noteText}
                        onChange={(e) => setNoteText(e.target.value)}
                        placeholder='Add internal investigation notes for other admins...'
                        className='w-full rounded-xl border border-border bg-white px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary/20'
                      />
                      <div className='flex justify-end'>
                        <button
                          type='submit'
                          disabled={noteMutation.isPending || !noteText.trim()}
                          className='inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-border bg-white text-foreground hover:bg-muted disabled:opacity-50 disabled:pointer-events-none transition-colors'
                        >
                          <LuStickyNote className='w-4 h-4' />
                          <span>
                            {noteMutation.isPending ? 'Saving...' : 'Save Note'}
                          </span>
                        </button>
                      </div>
                    </form>
                  </div>
                </div>

                {/* Conversation Thread & Reply to User */}
                <div className='bg-white border border-border rounded-2xl shadow-sm overflow-hidden'>
                  <div className='px-6 py-4 border-b border-border bg-muted/30 flex items-center justify-between'>
                    <h3 className='text-sm font-semibold text-foreground flex items-center gap-2'>
                      <LuMessageSquare className='w-4 h-4 text-primary' />
                      <span>Message Thread &amp; User Responses</span>
                    </h3>
                    <span className='text-xs text-muted-foreground'>
                      {(ticket.messages || []).length}{' '}
                      {(ticket.messages || []).length === 1
                        ? 'message'
                        : 'messages'}
                    </span>
                  </div>

                  <div className='p-6 space-y-4'>
                    {(ticket.messages || []).length === 0 ? (
                      <p className='text-sm text-muted-foreground'>
                        No conversation messages recorded yet.
                      </p>
                    ) : (
                      <div className='space-y-3 max-h-[380px] overflow-y-auto pr-1'>
                        {ticket.messages.map((msg) => {
                          const isAdmin =
                            msg.senderType === 'admin' ||
                            (msg.sender &&
                              msg.sender !== ticket.requesterName &&
                              msg.sender !== 'You')
                          return (
                            <div
                              key={msg.id}
                              className={`flex flex-col ${
                                isAdmin ? 'items-end' : 'items-start'
                              }`}
                            >
                              <div
                                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed border ${
                                  isAdmin
                                    ? 'bg-primary text-white border-primary rounded-br-sm'
                                    : 'bg-muted/40 text-foreground border-border rounded-bl-sm'
                                }`}
                              >
                                <p
                                  className={`text-[11px] font-semibold mb-1 ${
                                    isAdmin ? 'text-white/85' : 'text-primary'
                                  }`}
                                >
                                  {msg.sender ||
                                    (isAdmin
                                      ? 'Revvit Support'
                                      : ticket.requesterName)}
                                </p>
                                <p className='whitespace-pre-wrap'>
                                  {msg.text}
                                </p>
                              </div>
                              <span className='text-[11px] text-muted-foreground mt-1 px-1'>
                                {msg.createdAt
                                  ? formatDateTime(msg.createdAt)
                                  : msg.timestamp || ''}
                              </span>
                            </div>
                          )
                        })}
                      </div>
                    )}

                    <form
                      onSubmit={handleReplySubmit}
                      className='pt-4 border-t border-border space-y-3'
                    >
                      <label
                        htmlFor='support-reply-input'
                        className='block text-xs font-semibold uppercase tracking-wider text-muted-foreground'
                      >
                        Send Response to User
                      </label>
                      <textarea
                        id='support-reply-input'
                        rows={3}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder='Write a response visible in the user support thread...'
                        className='w-full rounded-xl border border-border bg-white px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary/20'
                      />
                      <div className='flex justify-end'>
                        <button
                          type='submit'
                          disabled={
                            replyMutation.isPending || !replyText.trim()
                          }
                          className='inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-primary text-white hover:bg-primary/90 disabled:opacity-50 disabled:pointer-events-none transition-colors'
                        >
                          <LuSend className='w-4 h-4' />
                          <span>
                            {replyMutation.isPending
                              ? 'Sending...'
                              : 'Send Response'}
                          </span>
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>

              {/* Right Column: User & Ticket Metadata */}
              <div className='space-y-6'>
                <div className='bg-white border border-border rounded-2xl shadow-sm overflow-hidden'>
                  <div className='px-6 py-4 border-b border-border bg-muted/30'>
                    <h3 className='text-sm font-semibold text-foreground flex items-center gap-2'>
                      <LuUser className='w-4 h-4 text-primary' />
                      <span>User &amp; Contact Information</span>
                    </h3>
                  </div>
                  <div className='p-6 space-y-4'>
                    <div>
                      <p className='text-[11px] font-semibold uppercase tracking-wider text-muted-foreground'>
                        User Name
                      </p>
                      <p className='text-sm font-semibold text-foreground mt-0.5'>
                        {ticket.requesterName || 'N/A'}
                      </p>
                    </div>

                    <div>
                      <p className='text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5'>
                        <LuMail className='w-3.5 h-3.5 text-primary' />
                        <span>Email Address</span>
                      </p>
                      {ticket.requesterEmail ? (
                        <a
                          href={`mailto:${ticket.requesterEmail}`}
                          className='text-sm font-medium text-primary hover:underline break-all mt-0.5 inline-block'
                        >
                          {ticket.requesterEmail}
                        </a>
                      ) : (
                        <p className='text-sm text-muted-foreground mt-0.5'>
                          N/A
                        </p>
                      )}
                    </div>

                    {ticket.phone && (
                      <div>
                        <p className='text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5'>
                          <LuPhone className='w-3.5 h-3.5 text-primary' />
                          <span>Phone</span>
                        </p>
                        <p className='text-sm text-foreground mt-0.5'>
                          {ticket.phone}
                        </p>
                      </div>
                    )}

                    {ticket.dealershipName && (
                      <div>
                        <p className='text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5'>
                          <LuBuilding2 className='w-3.5 h-3.5 text-primary' />
                          <span>Dealership</span>
                        </p>
                        <p className='text-sm text-foreground mt-0.5'>
                          {ticket.dealershipName}
                        </p>
                      </div>
                    )}

                    {ticket.userId && (
                      <div className='pt-2 border-t border-border'>
                        <NavLink
                          to={`/user/view/${ticket.userId}`}
                          className='inline-flex items-center justify-center w-full px-4 py-2 rounded-lg text-xs font-semibold border border-primary/30 text-primary hover:bg-primary/10 transition-colors'
                        >
                          View User Profile
                        </NavLink>
                      </div>
                    )}
                  </div>
                </div>

                <div className='bg-white border border-border rounded-2xl shadow-sm overflow-hidden'>
                  <div className='px-6 py-4 border-b border-border bg-muted/30'>
                    <h3 className='text-sm font-semibold text-foreground flex items-center gap-2'>
                      <LuClock className='w-4 h-4 text-primary' />
                      <span>Ticket Timeline</span>
                    </h3>
                  </div>
                  <div className='p-6 space-y-4'>
                    <div className='flex items-start gap-3'>
                      <LuCalendar className='w-4 h-4 text-primary mt-0.5 shrink-0' />
                      <div>
                        <p className='text-[11px] font-semibold uppercase tracking-wider text-muted-foreground'>
                          Submitted Date &amp; Time
                        </p>
                        <p className='text-sm text-foreground mt-0.5'>
                          {formatDateTime(ticket.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className='flex items-start gap-3'>
                      <LuClock className='w-4 h-4 text-primary mt-0.5 shrink-0' />
                      <div>
                        <p className='text-[11px] font-semibold uppercase tracking-wider text-muted-foreground'>
                          Latest Update
                        </p>
                        <p className='text-sm text-foreground mt-0.5'>
                          {formatDateTime(ticket.updatedAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </LoadingSection>
    </div>
  )
}

export default SupportViewPage
