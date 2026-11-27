import React, { Fragment, useEffect, useState } from 'react'
import { Field, FormikProvider, useFormik } from 'formik'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import PropTypes from 'prop-types'

import { handleRequestError } from 'utils/handleRequestError'
import { usersApi } from 'features/users/api/usersApi'
import Toast from 'ui/Toast'
import Input from 'ui/Input'
import LoadingSection from 'ui/LoadingSection'
import { Icons } from 'ui/Icons'
import { paymentContactSchema } from 'utils/formSchemas'

const { MdArrowRightAlt, MdOutlineCheck } = Icons

const SellerPaymentContact = ({ mode, setStep, onSuccess }) => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { id } = useParams()
  const userId = mode === 'add' ? searchParams.get('user') : id

  const [isLoading, setIsLoading] = useState(false)

  const fetchData = async () => {
    if (!userId) return
    setIsLoading(true)
    try {
      const response = await usersApi.detail(userId)
      if (
        response.data?.success &&
        response.data?.userdetails?.payment_contact
      ) {
        const contact = response.data.userdetails.payment_contact
        formik.setValues({
          first_name: contact.first_name || '',
          last_name: contact.last_name || '',
          title: contact.title || '',
          phone: contact.phone || '',
          email: contact.email || '',
        })
      }
      setIsLoading(false)
    } catch (error) {
      setIsLoading(false)
      handleRequestError(error)
    }
  }

  useEffect(() => {
    fetchData()
  }, [userId])

  const handleSubmit = async (values) => {
    if (!userId) {
      Toast({ message: 'User ID missing', type: 'error' })
      return
    }

    try {
      const response = await usersApi.updatePaymentContact(userId, values)
      if (response.data?.success) {
        Toast({
          message:
            response.data?.message || 'Payment contact updated successfully!',
          type: 'success',
        })
        if (onSuccess) {
          onSuccess()
        } else {
          navigate('/user/all')
        }
      }
    } catch (error) {
      handleRequestError(error)
    }
  }

  const formik = useFormik({
    validationSchema: paymentContactSchema,
    onSubmit: (values) => handleSubmit(values),
    initialValues: {
      first_name: '',
      last_name: '',
      title: '',
      phone: '',
      email: '',
    },
  })

  const { isSubmitting } = formik

  return (
    <LoadingSection isLoading={isLoading}>
      <FormikProvider value={formik}>
        <form onSubmit={formik.handleSubmit} className='w-full'>
          <div className='flex flex-col w-full gap-6'>
            <div>
              <div className='title title-primary text-left mb-2'>
                <h2 className='heading-2'>Payment Contact Details</h2>
              </div>
              <div className='content text-left text-sm text-gray-500'>
                <p>
                  Designate the official dealership accounting contact for
                  payment instructions and Bill of Sale processing.
                </p>
              </div>
            </div>

            <div className='flex flex-wrap items-start justify-start w-full m-0 p-0 gap-x-5 gap-y-6'>
              <div className='w-full md:max-w-[calc(50%_-_10px)]'>
                <Field
                  name='first_name'
                  label='First Name'
                  placeholder='First Name'
                  component={Input}
                  className='form-field'
                  required={true}
                />
              </div>

              <div className='w-full md:max-w-[calc(50%_-_10px)]'>
                <Field
                  name='last_name'
                  label='Last Name'
                  placeholder='Last Name'
                  component={Input}
                  className='form-field'
                  required={true}
                />
              </div>

              <div className='w-full md:max-w-[calc(50%_-_10px)]'>
                <Field
                  name='title'
                  label='Job Title / Role'
                  placeholder='e.g. Accounting Manager, Controller'
                  component={Input}
                  className='form-field'
                  required={true}
                />
              </div>

              <div className='w-full md:max-w-[calc(50%_-_10px)]'>
                <Field
                  type='text'
                  name='phone'
                  label='Direct Phone'
                  placeholder='(xxx) xxx-xxxx'
                  component={Input}
                  className='form-field'
                  required={true}
                />
              </div>

              <div className='w-full md:max-w-[calc(50%_-_10px)]'>
                <Field
                  type='email'
                  name='email'
                  label='Accounting Email'
                  placeholder='accounting@dealership.com'
                  component={Input}
                  className='form-field'
                  required={true}
                />
              </div>
            </div>

            <div className='flex items-center justify-between w-full gap-5 mt-6 flex-wrap'>
              {setStep && (
                <button
                  type='button'
                  className='prev next-prev-button'
                  onClick={() => setStep(mode === 'add' ? 1 : 2)}
                >
                  <MdArrowRightAlt /> Back
                </button>
              )}
              <button
                type='submit'
                className='btn btn-primary-ico ml-auto'
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <div className='h-5 w-5 mx-auto animate-spin rounded-full border-2 border-solid border-white border-t-transparent' />
                ) : (
                  <Fragment>
                    <span>Save Payment Contact</span>
                    <MdOutlineCheck />
                  </Fragment>
                )}
              </button>
            </div>
          </div>
        </form>
      </FormikProvider>
    </LoadingSection>
  )
}

SellerPaymentContact.propTypes = {
  mode: PropTypes.oneOf(['add', 'edit']).isRequired,
  setStep: PropTypes.func,
  onSuccess: PropTypes.func,
}

export default SellerPaymentContact
