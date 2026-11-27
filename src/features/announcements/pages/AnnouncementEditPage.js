import React, { Fragment, useState, useEffect } from 'react'

import { ErrorMessage, Field, FormikProvider, useFormik } from 'formik'
import { NavLink, useNavigate, useParams } from 'react-router-dom'

import { announcementsApi } from 'features/announcements/api/announcementsApi'
import { handleRequestError } from 'utils/handleRequestError'

import Input from 'ui/Input'
import RadioInput from 'ui/RadioInput'
import Title from 'ui/Title'
import Toast from 'ui/Toast'
import DeleteUpdateModal from 'ui/DeleteUpdateModal'
import ToolTip from 'ui/ToolTip'
import LoadingSection from 'ui/LoadingSection'

import { Icons } from 'ui/Icons'
import { announcementSchema } from 'utils/formSchemas'

const { FaRegEye, FiTrash } = Icons

const roles = [
  { value: 'seller', label: 'Seller' },
  { value: 'buyer', label: 'Buyer' },
  { value: 'all', label: 'All' },
]
const status = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
]

const Edit = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const [isLoading, setIsLoading] = useState(false)

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deleteUserModel, setDeleteUserModel] = useState('')
  const fetchAnnouncementDetails = async () => {
    setIsLoading(true)
    try {
      const response = await announcementsApi.details(id)
      setIsLoading(false)
      if (response.data.success) {
        formik.setValues({
          ...formik.values,
          ...response?.data?.announcementDetails,
        })
      }
    } catch (error) {
      setIsLoading(false)
      handleRequestError(error)
    }
  }
  useEffect(() => {
    fetchAnnouncementDetails()
  }, [id])

  const handleSubmit = async (values, { resetForm }) => {
    setIsLoading(true)
    try {
      const response = await announcementsApi.update(id, values)
      setIsLoading(false)
      if (response.data.success) {
        Toast({
          message:
            response.data.message || 'Announcement updated successfully!',
          type: 'success',
        })
        resetForm()
        navigate('/announcement/all')
      }
    } catch (error) {
      setIsLoading(false)
      handleRequestError(error)
    }
  }

  const formik = useFormik({
    validationSchema: announcementSchema,
    onSubmit: (values, formikHelpers) => handleSubmit(values, formikHelpers),
    initialValues: {
      title: '',
      message: '',
      target_role: '',
      status: '',
    },
    validateOnBlur: false,
  })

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
    <Fragment>
      <LoadingSection isLoading={isLoading}>
        <Title backBtn customTitle='Edit' />
        <FormikProvider value={formik}>
          <form onSubmit={formik.handleSubmit} className='w-full'>
            <div className='flex flex-col w-full gap-10'>
              <div className='flex flex-col w-full gap-10 border border-gray border-opacity-10 rounded-xl p-5 md:px-8 md:py-10'>
                <div className='flex justify-end'>
                  <ToolTip label='View Announcement'>
                    <NavLink
                      to={`/announcement/view/${id}`}
                      className='px-1 py-1 w-7 h-7 duration-300 flex items-center justify-center ease-linear delay-150 rounded-full'
                    >
                      <FaRegEye size={30} />
                    </NavLink>
                  </ToolTip>
                  <ToolTip label='Delete Announcement'>
                    <button
                      type='button'
                      onClick={() => deleteModalhandler(id)}
                      className='px-1 py-1 w-7 h-7 duration-300 flex items-center justify-center ease-linear delay-150 rounded-full'
                    >
                      <FiTrash />
                    </button>
                  </ToolTip>
                </div>
                <div className='flex flex-wrap items-start justify-start w-full m-0 p-0 gap-x-5 gap-y-8'>
                  <div className='w-full sm:max-w-[calc(50%_-_10px)]'>
                    <Field
                      name='title'
                      label='Title'
                      placeholder='Title'
                      component={Input}
                      className='bg-white w-full text-gray text-sm border border-gray border-opacity-10 rounded-md py-3 px-5 outline-0'
                      required={true}
                    />
                  </div>
                  <div className='max-lg:w-full lg:flex-auto'>
                    <Field
                      name='target_role'
                      label='Target Role'
                      component={RadioInput}
                      options={roles}
                      className='custom-radio'
                      required={true}
                    />
                  </div>
                  <div className='max-lg:w-full lg:flex-auto'>
                    <Field
                      name='status'
                      label='Status'
                      component={RadioInput}
                      options={status}
                      className='custom-radio'
                      required={true}
                    />
                  </div>
                  <div className='w-full'>
                    <div className='w-full'>
                      <h5 className='flex items-center gap-1 text-base font-semibold text-gray mb-3'>
                        Message
                        <span className='text-danger'>*</span>
                      </h5>
                    </div>
                    <Field
                      component='textarea'
                      rows='4'
                      className='form-textarea'
                      name='message'
                      label='message'
                    />
                    <ErrorMessage
                      name='message'
                      component='div'
                      className='text-xs font-normal text-danger mt-1 ml-1'
                    />
                  </div>
                </div>
                <button
                  type='submit'
                  className='btn btn-primary-ico w-20 ml-auto'
                  disabled={formik.isSubmitting}
                >
                  {formik.isSubmitting ? (
                    <div className='m-auto h-5 w-5 animate-spin rounded-full border-2 border-solid border-t-transparent' />
                  ) : (
                    'Update'
                  )}
                </button>
              </div>
            </div>
            {deleteUserModel && (
              <DeleteUpdateModal
                closeModal={closeModal}
                isLoading={isSubmitting}
                onSubmit={submitdeletehandler}
                message={'Are you sure you want to delete this announcement?'}
              />
            )}
          </form>
        </FormikProvider>
      </LoadingSection>
    </Fragment>
  )
}

export default Edit
