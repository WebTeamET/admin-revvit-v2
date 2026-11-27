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
import { sellerFinancialDetailsSchema } from 'utils/formSchemas'

const { MdArrowRightAlt, MdOutlineCheck } = Icons

const SellerFinancialDetails = ({ mode, setStep }) => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { id } = useParams()
  const userId = mode === 'add' ? searchParams.get('user') : id

  const [userDetails, setUserDetails] = useState()
  const [userFinancialDetails, setUserFinancialDetails] = useState()
  const [isLoading, setIsLoading] = useState(false)

  const fetchData = async () => {
    setIsLoading(true)
    try {
      const response = await usersApi.detail(userId)
      if (response.data.success) {
        setUserDetails(response.data.userdetails)
        if (mode === 'add') {
          if (
            response.data.userdetails.is_financial_details_completed &&
            response.data.userdetails.user_financial_details
          ) {
            setUserFinancialDetails(
              response.data.userdetails?.user_financial_details,
            )
          }
        } else {
          setUserFinancialDetails(
            response.data.userdetails?.user_financial_details,
          )
          formik.setValues({
            ...formik.values,
            ...response.data.userdetails?.user_financial_details,
          })
        }
      }
      setIsLoading(false)
    } catch (error) {
      setIsLoading(false)
      handleRequestError(error)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleSubmit = async (values, { resetForm }) => {
    const isUpdate =
      mode === 'add'
        ? Boolean(userFinancialDetails?._id)
        : Boolean(
            userDetails?._id && userDetails.is_financial_details_completed,
          )

    if (isUpdate) {
      try {
        const response = await usersApi.updateSellerFinancial(
          userFinancialDetails._id,
          values,
        )
        if (response.data.success) {
          Toast({
            message: response.data.message,
            type: 'success',
          })
          resetForm()
          navigate('/user/all')
        }
      } catch (error) {
        handleRequestError(error)
      }
    } else {
      try {
        const response = await usersApi.createSellerFinancial(
          userDetails._id,
          values,
        )
        if (response.data.success) {
          Toast({
            message: response.data.message,
            type: 'success',
          })
          navigate('/user/all')
        }
      } catch (error) {
        handleRequestError(error)
      }
    }
  }

  const formik = useFormik({
    validationSchema: sellerFinancialDetailsSchema,
    onSubmit: (values, formikHelpers) => handleSubmit(values, formikHelpers),
    initialValues: {
      seller_bank_name: '',
      seller_account_number: '',
      seller_account_holder_name: '',
      seller_routing_number: '',
      seller_swift_code: '',
    },
  })

  const { isSubmitting } = formik
  return (
    <LoadingSection isLoading={isLoading}>
      <FormikProvider value={formik}>
        <form onSubmit={formik.handleSubmit} className='w-full'>
          <div className='flex flex-col w-full gap-10 '>
            <div>
              <div className='title title-primary text-left mb-3'>
                <h2 className='heading-2'>Financial Information</h2>
              </div>
              <div className='content text-left'>
                <p className='text-muted-foreground text-sm'>
                  Please provide your bank name, branch name, account holder
                  name and account number.
                </p>
              </div>
            </div>
            <div className='flex flex-wrap items-start justify-start w-full m-0 p-0 gap-x-5 gap-y-8'>
              <div className='w-full md:max-w-[calc(50%_-_10px)]'>
                <Field
                  name='seller_bank_name'
                  label='Bank Name'
                  placeholder='Bank Name'
                  component={Input}
                  className='form-field'
                  required={true}
                />
              </div>
              <div className='w-full md:max-w-[calc(50%_-_10px)]'>
                <Field
                  type='text'
                  name='seller_account_number'
                  label='Account Number'
                  placeholder='Account Number'
                  component={Input}
                  className='form-field'
                  required={true}
                />
              </div>
              <div className='w-full md:max-w-[calc(50%_-_10px)]'>
                <Field
                  name='seller_account_holder_name'
                  label='Account Holder Name'
                  placeholder='Account Holder Name'
                  component={Input}
                  className='form-field'
                  required={true}
                />
              </div>
              <div className='w-full md:max-w-[calc(50%_-_10px)]'>
                <Field
                  type='text'
                  name='seller_routing_number'
                  label='Routing Number'
                  placeholder='Routing Number'
                  component={Input}
                  className='form-field'
                  required={true}
                />
              </div>
              <div className='w-full md:max-w-[calc(50%_-_10px)]'>
                <Field
                  type='text'
                  name='seller_swift_code'
                  label='Swift Code'
                  placeholder='Swift Code'
                  component={Input}
                  className='form-field'
                />
              </div>
            </div>
            <div className='flex items-center justify-center w-full gap-5 mt-10 flex-wrap md:items-center md:justify-between'>
              <button
                type='button'
                className='prev next-prev-button xs:flex-auto xs:order-1 order-2'
                onClick={() => setStep(mode === 'add' ? 1 : 2)}
              >
                <MdArrowRightAlt /> Back
              </button>
              <button
                type='submit'
                className='btn btn-primary-ico ml-auto w-full xs:w-auto xs:order-2 order-1'
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <div className='h-5 w-5 mx-auto animate-spin rounded-full border-2 border-solid border-white border-t-transparent' />
                ) : (
                  <Fragment>
                    <span>Submit</span>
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

SellerFinancialDetails.propTypes = {
  mode: PropTypes.oneOf(['add', 'edit']).isRequired,
  setStep: PropTypes.func.isRequired,
}

export default SellerFinancialDetails
