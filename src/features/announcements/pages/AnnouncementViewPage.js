import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import DOMPurify from 'dompurify'

import { announcementsApi } from 'features/announcements/api/announcementsApi'
import { handleRequestError } from 'utils/handleRequestError'

import Toast from 'ui/Toast'
import Title from 'ui/Title'
import ToolTip from 'ui/ToolTip'
import DeleteUpdateModal from 'ui/DeleteUpdateModal'
import LoadingSection from 'ui/LoadingSection'

import { Icons } from 'ui/Icons'
import { LuCalendar, LuShieldCheck, LuTarget, LuUser } from 'react-icons/lu'
import EditAnnouncementModal from 'components/Custom/EditAnnouncementModal/EditAnnouncementModal'

const { FaRegEdit, FiTrash } = Icons

const View = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const [isLoading, setIsLoading] = useState(true)
  const [announcementDetails, setAnnouncementDetails] = useState(null)

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deleteUserModel, setDeleteUserModel] = useState('')
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const fetchData = async () => {
    try {
      const response = await announcementsApi.details(id)
      if (response.data.success) {
        setAnnouncementDetails(response.data.announcementDetails)
        setIsLoading(false)
      }
    } catch (error) {
      setIsLoading(false)
      handleRequestError(error)
    }
  }

  useEffect(() => {
    fetchData()
  }, [id])

  const formatDate = (dateString) => {
    const options = {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }
    return new Date(dateString).toLocaleString('en-US', options)
  }

  const submitdeletehandler = async () => {
    setIsSubmitting(true)
    try {
      const response = await announcementsApi.remove(deleteUserModel)
      Toast({
        message: response.data.message || 'Announcement deleted successfully',
        type: 'success',
      })

      setIsSubmitting(false)

      setDeleteUserModel('')
      navigate('/announcement/all')
    } catch (error) {
      setIsSubmitting(false)

      setDeleteUserModel('')
      handleRequestError(error)
    }
  }

  const deleteModalhandler = (vehicleid) => {
    setDeleteUserModel(vehicleid)
  }

  const closeModal = () => {
    setDeleteUserModel('')
  }

  return (
    <div className='animate-in fade-in duration-500'>
      <LoadingSection isLoading={isLoading}>
        <div className='mb-6'>
          <Title backBtn customTitle='Announcement Details' />
        </div>

        <section className='w-full'>
          <div className='bg-card border border-border rounded-2xl shadow-sm overflow-hidden flex flex-col'>
            {/* Header / Action Bar */}
            <div className='flex justify-between items-center px-6 py-4 border-b border-border bg-muted/20'>
              <div className='flex items-center gap-2'>
                <div className='w-2 h-2 rounded-full bg-primary animate-pulse' />
                <h3 className='text-sm font-bold text-foreground uppercase tracking-tight'>
                  Viewing Announcement
                </h3>
              </div>

              <div className='flex items-center gap-2'>
                <ToolTip label='Edit Announcement'>
                  <button
                    onClick={() => setIsEditModalOpen(true)}
                    className='p-2 rounded-xl text-primary hover:bg-primary/10 transition-all duration-200'
                  >
                    <FaRegEdit size={18} />
                  </button>
                </ToolTip>
                <ToolTip label='Delete Announcement'>
                  <button
                    onClick={() => deleteModalhandler(id)}
                    className='p-2 rounded-xl text-destructive hover:bg-destructive/10 transition-all duration-200'
                  >
                    <FiTrash size={18} />
                  </button>
                </ToolTip>
              </div>
            </div>

            <div className='p-8 lg:p-10'>
              {/* Metadata Grid */}
              <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-10'>
                {/* Username */}
                <div className='space-y-1'>
                  <p className='flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest'>
                    <LuUser size={12} className='text-primary' /> Username
                  </p>
                  <p className='text-sm font-semibold text-foreground capitalize'>
                    {announcementDetails?.created_by?.username || 'N/A'}
                  </p>
                </div>

                {/* Created At */}
                <div className='space-y-1'>
                  <p className='flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest'>
                    <LuCalendar size={12} className='text-primary' /> Created At
                  </p>
                  <p className='text-sm font-semibold text-foreground'>
                    {announcementDetails?.created_at
                      ? formatDate(announcementDetails.created_at)
                      : '-'}
                  </p>
                </div>

                {/* Target Role */}
                <div className='space-y-1'>
                  <p className='flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest'>
                    <LuTarget size={12} className='text-primary' /> Send To
                  </p>
                  <span className='inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-primary/10 text-primary border border-primary/20 capitalize'>
                    {announcementDetails?.target_role}
                  </span>
                </div>

                {/* Status */}
                <div className='space-y-1'>
                  <p className='flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest'>
                    <LuShieldCheck size={12} className='text-primary' /> Status
                  </p>
                  <span
                    className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border capitalize ${
                      announcementDetails?.status === 'active'
                        ? 'bg-success/10 text-success border-success/20'
                        : 'bg-muted text-muted-foreground border-border'
                    }`}
                  >
                    {announcementDetails?.status}
                  </span>
                </div>
              </div>

              {/* Message Content Area */}
              <div className='space-y-4'>
                <h5 className='text-xs font-bold text-foreground uppercase tracking-widest flex items-center gap-2'>
                  Announcement Message
                </h5>
                <div
                  className='relative w-full bg-background border border-border rounded-2xl p-6 text-sm text-foreground leading-relaxed min-h-[150px] shadow-inner'
                  dangerouslySetInnerHTML={{
                    __html: DOMPurify.sanitize(
                      announcementDetails?.message || '',
                    ),
                  }}
                  id='announcement_message_display'
                />
              </div>
            </div>
          </div>
        </section>

        {/* Edit Modal Component */}
        <EditAnnouncementModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSuccess={fetchData}
          announcementId={id}
        />

        {/* Delete Confirmation Modal */}
        {deleteUserModel && (
          <DeleteUpdateModal
            closeModal={closeModal}
            isLoading={isSubmitting}
            onSubmit={submitdeletehandler}
            message={'Are you sure you want to delete this announcement?'}
          />
        )}
      </LoadingSection>
    </div>
  )
}

export default View
