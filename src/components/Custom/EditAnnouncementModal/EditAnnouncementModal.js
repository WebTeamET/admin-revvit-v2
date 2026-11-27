import React, { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import { Field, FormikProvider, useFormik, ErrorMessage } from 'formik'
import { announcementsApi } from 'features/announcements/api/announcementsApi'
import { handleRequestError } from 'utils/handleRequestError'
import CustomRadioInput from 'ui/RadioInput'

import CustomToast from 'ui/Toast'
import CustomInput from 'ui/Input'
import { announcementSchema } from 'utils/formSchemas'

const roles = [
  { value: 'seller', label: 'Seller' },
  { value: 'buyer', label: 'Buyer' },
  { value: 'all', label: 'All' },
]

const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
]

const EditAnnouncementModal = ({
  isOpen,
  onClose,
  onSuccess,
  announcementId,
}) => {
  const [isLoading, setIsLoading] = useState(false)

  const formik = useFormik({
    validationSchema: announcementSchema,
    initialValues: {
      title: '',
      message: '',
      target_role: '',
      status: '',
    },
    onSubmit: async (values) => {
      setIsLoading(true)
      try {
        const response = await announcementsApi.update(announcementId, values)
        if (response.data.success) {
          CustomToast({
            message:
              response.data.message || 'Announcement updated successfully!',
            type: 'success',
          })
          onSuccess()
          onClose()
        }
      } catch (error) {
        handleRequestError(error)
      } finally {
        setIsLoading(false)
      }
    },
  })

  useEffect(() => {
    const fetchDetails = async () => {
      if (!announcementId || !isOpen) return
      setIsLoading(true)
      try {
        const response = await announcementsApi.details(announcementId)
        if (response.data.success) {
          formik.setValues({
            title: response.data.announcementDetails.title || '',
            message: response.data.announcementDetails.message || '',
            target_role: response.data.announcementDetails.target_role || 'all',
            status: response.data.announcementDetails.status || 'active',
          })
        }
      } catch (error) {
        handleRequestError(error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchDetails()
  }, [announcementId, isOpen])

  if (!isOpen) return null

  return (
    <div className='fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4'>
      <div className='relative w-full max-w-lg animate-in fade-in zoom-in-95 duration-200 border border-border bg-card p-6 shadow-lg rounded-2xl'>
        {/* Close Button */}
        <button
          type='button'
          onClick={onClose}
          className='absolute right-4 top-4 rounded-lg p-1 opacity-70 transition-opacity hover:opacity-100 hover:bg-muted text-foreground'
        >
          <svg
            xmlns='http://www.w3.org/2000/svg'
            width='20'
            height='20'
            viewBox='0 0 24 24'
            fill='none'
            stroke='currentColor'
            strokeWidth='2'
            strokeLinecap='round'
            strokeLinejoin='round'
          >
            <path d='M18 6 6 18'></path>
            <path d='m6 6 12 12'></path>
          </svg>
        </button>

        <div className='flex flex-col space-y-1.5 text-left mb-6'>
          <h2 className='text-xl  leading-none tracking-tight text-foreground'>
            Edit Announcement
          </h2>
        </div>

        {isLoading && !formik.values.title ? (
          <div className='flex flex-col items-center justify-center py-10 space-y-4'>
            <div className='h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent'></div>
            <p className='text-xs  text-muted-foreground uppercase tracking-widest'>
              Loading Details...
            </p>
          </div>
        ) : (
          <FormikProvider value={formik}>
            <form onSubmit={formik.handleSubmit} className='space-y-5'>
              <div className='space-y-4'>
                <Field
                  name='title'
                  label='Title'
                  placeholder='Announcement title'
                  component={CustomInput}
                  required={true}
                />

                <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                  <Field
                    name='target_role'
                    label='Target Role'
                    component={CustomRadioInput}
                    options={roles}
                    required={true}
                  />
                  <Field
                    name='status'
                    label='Status'
                    component={CustomRadioInput}
                    options={statusOptions}
                    required={true}
                  />
                </div>

                <div className='space-y-2'>
                  <label className='text-sm font-semibold text-foreground'>
                    Message <span className='text-destructive'>*</span>
                  </label>
                  <Field
                    as='textarea'
                    name='message'
                    rows='4'
                    placeholder='Write your announcement...'
                    className='flex min-h-[100px] w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 transition-all outline-none'
                  />
                  <ErrorMessage
                    name='message'
                    component='div'
                    className='text-[11px]  text-destructive mt-1 ml-1'
                  />
                </div>
              </div>

              <div className='flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-6 border-t border-border'>
                <button
                  type='button'
                  onClick={onClose}
                  className='inline-flex items-center justify-center rounded-xl text-sm  transition-colors border border-border bg-background hover:bg-muted text-foreground h-11 px-6'
                >
                  Cancel
                </button>
                <button
                  type='submit'
                  disabled={formik.isSubmitting}
                  className='inline-flex items-center justify-center rounded-xl text-sm  transition-all bg-primary text-primary-foreground hover:bg-primary/90 h-11 px-6 gap-2 shadow-lg shadow-primary/25 disabled:opacity-50'
                >
                  {formik.isSubmitting ? (
                    <div className='h-5 w-5 animate-spin rounded-full border-2 border-solid border-primary-foreground border-t-transparent' />
                  ) : (
                    <>Update Announcement</>
                  )}
                </button>
              </div>
            </form>
          </FormikProvider>
        )}
      </div>
    </div>
  )
}

EditAnnouncementModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func.isRequired,
  announcementId: PropTypes.string,
}

export default EditAnnouncementModal
