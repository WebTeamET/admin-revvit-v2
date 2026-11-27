import React, { Fragment } from 'react'

import { Field, FormikProvider, useFormik, ErrorMessage } from 'formik'
import { useNavigate } from 'react-router-dom'

import { announcementsApi } from 'features/announcements/api/announcementsApi'
import { handleRequestError } from 'utils/handleRequestError'

import Input from 'ui/Input'
import RadioInput from 'ui/RadioInput'
import Title from 'ui/Title'
import Toast from 'ui/Toast'
import { announcementSchema } from 'utils/formSchemas'

const roles = [
  { value: 'seller', label: 'Seller' },
  { value: 'buyer', label: 'Buyer' },
  { value: 'all', label: 'All' },
]
const status = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
]
const Add = () => {
  const navigate = useNavigate()

  const handleSubmit = async (values, { resetForm }) => {
    try {
      const response = await announcementsApi.create(values)

      if (response.data.success) {
        Toast({
          message:
            response.data.message || 'Announcement created successfully!',
          type: 'success',
        })
        resetForm()
        navigate('/announcement/all')
      }
    } catch (error) {
      handleRequestError(error)
    }
  }
  const formik = useFormik({
    validationSchema: announcementSchema,
    onSubmit: (values, formikHelpers) => handleSubmit(values, formikHelpers),
    initialValues: {
      title: '',
      message: '',
      target_role: 'all',
      status: 'active',
    },
    validateOnBlur: false,
  })

  const { isSubmitting } = formik

  return (
    <Fragment>
      <Title backBtn customTitle='Add' />
      <FormikProvider value={formik}>
        <form onSubmit={formik.handleSubmit} className='w-full'>
          <div className='flex flex-col w-full gap-10'>
            <div className='flex flex-col w-full gap-10 border border-gray border-opacity-10 rounded-xl p-5 md:px-8 md:py-10'>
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
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <div className='m-auto h-5 w-5 animate-spin rounded-full border-2 border-solid border-t-transparent' />
                ) : (
                  'Add'
                )}
              </button>
            </div>
          </div>
        </form>
      </FormikProvider>
    </Fragment>
  )
}

export default Add
