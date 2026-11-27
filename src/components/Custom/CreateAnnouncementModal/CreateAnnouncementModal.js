import React from 'react'
import { Field, FormikProvider, useFormik, ErrorMessage } from 'formik'
import { announcementSchema } from 'utils/formSchemas'
import PropTypes from 'prop-types'
import { announcementsApi } from 'features/announcements/api/announcementsApi'
import { handleRequestError } from 'utils/handleRequestError'
import CustomRadioInput from 'ui/RadioInput'

import CustomToast from 'ui/Toast'
import CustomInput from 'ui/Input'
import { FiX } from 'react-icons/fi'

const roles = [
  { value: 'seller', label: 'Seller' },
  { value: 'buyer', label: 'Buyer' },
  { value: 'all', label: 'All' },
]
const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
]

const CreateAnnouncementModal = ({ isOpen, onClose, onSuccess }) => {
  if (!isOpen) return null

  const handleSubmit = async (values, { resetForm }) => {
    try {
      const response = await announcementsApi.create(values)

      if (response.data.success) {
        CustomToast({
          message:
            response.data.message || 'Announcement created successfully!',
          type: 'success',
        })
        resetForm()
        onSuccess() // Refresh the list
        onClose() // Close modal
      }
    } catch (error) {
      handleRequestError(error)
    }
  }

  const formik = useFormik({
    validationSchema: announcementSchema,
    onSubmit: handleSubmit,
    initialValues: {
      title: '',
      message: '',
      target_role: 'all',
      status: 'active',
    },
    validateOnBlur: false,
  })

  return (
    <div className='fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4'>
      <div className='relative w-full max-w-lg animate-in fade-in zoom-in-95 duration-200 border border-border bg-background p-6 shadow-lg rounded-xl'>
        {/* Close Button */}
        <button
          onClick={onClose}
          className='absolute right-4 top-4 rounded-sm opacity-70 transition-opacity hover:opacity-100 text-foreground'
        >
          <FiX className='h-5 w-5' />
          <span className='sr-only'>Close</span>
        </button>

        <div className='flex flex-col space-y-1.5 text-left mb-6'>
          <h2 className='text-xl  leading-none tracking-tight text-foreground'>
            Create Announcement
          </h2>
        </div>

        <FormikProvider value={formik}>
          <form onSubmit={formik.handleSubmit} className='space-y-5'>
            <div className='space-y-4'>
              {/* Title Field */}
              <div className='space-y-2'>
                <Field
                  name='title'
                  label='Title'
                  placeholder='Announcement title'
                  component={CustomInput}
                  required={true}
                />
              </div>

              {/* Options Row */}
              <div className='grid grid-cols-2 gap-4'>
                <div className='space-y-2'>
                  <Field
                    name='target_role'
                    label='Target Role'
                    component={CustomRadioInput}
                    options={roles}
                    required={true}
                  />
                </div>
                <div className='space-y-2'>
                  <Field
                    name='status'
                    label='Status'
                    component={CustomRadioInput}
                    options={statusOptions}
                    required={true}
                  />
                </div>
              </div>

              {/* Message Field */}
              <div className='space-y-2'>
                <label className='text-sm font-semibold text-foreground'>
                  Message <span className='text-destructive'>*</span>
                </label>
                <Field
                  as='textarea'
                  name='message'
                  rows='4'
                  placeholder='Write your announcement...'
                  className='flex min-h-[100px] w-full rounded-xl border border-input bg-card px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50'
                />
                <ErrorMessage
                  name='message'
                  component='div'
                  className='text-xs font-medium text-destructive mt-1'
                />
              </div>
            </div>

            {/* Footer Buttons */}
            <div className='flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-3 gap-3 sm:gap-0 pt-4 border-t border-border'>
              <button
                type='button'
                onClick={onClose}
                className='inline-flex items-center justify-center rounded-xl text-sm font-semibold transition-colors border border-input bg-background hover:bg-muted text-foreground h-11 px-6'
              >
                Cancel
              </button>
              <button
                type='submit'
                disabled={formik.isSubmitting}
                className='inline-flex items-center justify-center rounded-xl text-sm font-semibold transition-all bg-primary text-primary-foreground hover:bg-primary/90 h-11 px-6 gap-2 shadow-lg shadow-primary/20 disabled:opacity-50'
              >
                {formik.isSubmitting ? (
                  <div className='h-5 w-5 animate-spin rounded-full border-2 border-solid border-background border-t-transparent' />
                ) : (
                  <>Publish</>
                )}
              </button>
            </div>
          </form>
        </FormikProvider>
      </div>
    </div>
  )
}

CreateAnnouncementModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func.isRequired,
}

export default CreateAnnouncementModal
