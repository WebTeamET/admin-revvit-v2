import React, { Fragment, useEffect, useState } from 'react'
import { Field, FormikProvider, useFormik } from 'formik'
import * as Yup from 'yup'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import PropTypes from 'prop-types'

import { usersApi } from 'features/users/api/usersApi'
import { handleRequestError } from 'utils/handleRequestError'
import userBrokenImages from 'utils/userBrokenImages'

import Input from 'ui/Input'
import Toast from 'ui/Toast'
import RadioInput from 'ui/RadioInput'

import { Icons } from 'ui/Icons'
import SignatureComponent from 'components/SignatureComponent/SignatureComponent'
import SignatureConfirmationModal from 'components/Custom/SignatureConfirmationModal/SignatureConfirmationModal'

const { FiUpload, MdOutlineCheck } = Icons

const roles = [
  { value: 'seller', label: 'Seller' },
  { value: 'buyer', label: 'Buyer' },
]

const PersonalDetails = ({ mode, setStep }) => {
  const [searchParams] = useSearchParams()
  const { id } = useParams()
  const navigate = useNavigate()
  const userId = mode === 'add' ? searchParams.get('user') : id

  const [userDetails, setUserDetails] = useState()
  const [showPassword, setShowPassword] = useState(true)

  const [signatureData, setSignatureData] = useState(null)
  const [signaturePreview, setSignaturePreview] = useState(null)
  const [signatureModified, setSignatureModified] = useState(false)
  const [showSignatureModal, setShowSignatureModal] = useState(false)
  const [pendingValues, setPendingValues] = useState(null)
  const [signatureError, setSignatureError] = useState('')

  const handleSignatureSave = (blob) => {
    setSignatureData(blob)
    setSignatureError('')
    setSignatureModified(true)
    const previewUrl = URL.createObjectURL(blob)
    setSignaturePreview(previewUrl)
  }

  const validationSchema = Yup.object().shape({
    first_name: Yup.string().required('First name is required'),
    last_name: Yup.string().required('Last name is required'),
    email: Yup.string().email('Invalid email').required('Email is required'),
    phone: Yup.string()
      .required('Phone number is required')
      .matches(
        /^(\d{10}|\(\d{3}\) \d{3}-\d{4})$/,
        'Phone number must be in the format (xxx) xxx-xxxx',
      ),
    ...(mode === 'add'
      ? {
          role: Yup.string()
            .trim()
            .required('Role is required.')
            .oneOf(['seller', 'buyer'], 'Invalid Role'),
          ...(userId
            ? {}
            : {
                password: Yup.string()
                  .transform((value) => value.trim())
                  .required('Please enter your password')
                  .matches(
                    /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[\W_]).{8,}$/,
                    'Password must contain at least one uppercase letter, one lowercase letter, one digit, one special character, and be at least 8 characters long',
                  ),
              }),
        }
      : {}),
  })

  const fetchData = async () => {
    try {
      const response = await usersApi.detail(userId)
      if (response.data.success) {
        setUserDetails(response.data.userdetails)
        formik.setValues({
          ...formik.values,
          ...response.data?.userdetails,
        })
        const fieldsToSet = {
          ...response.data?.userdetails,
        }

        formik.setFieldValue(
          'profile_picture_preview',
          fieldsToSet?.profile_picture || '',
        )
      }
    } catch (error) {
      handleRequestError(error)
    }
  }

  useEffect(() => {
    if (userId) {
      fetchData()
    }
  }, [userId])

  const submit = (values) => {
    if (mode === 'edit' && !userDetails?._id) {
      return
    }
    if (!signatureData && !userDetails?.signature) {
      setSignatureError('Signature is required')
      return
    }
    const signatureChanged = userDetails?.signature ? signatureModified : true
    if (signatureChanged) {
      setPendingValues(values)
      setShowSignatureModal(true)
      formik.setSubmitting(false)
    } else {
      processSubmit(values)
    }
  }

  const processSubmit = async (values) => {
    try {
      setShowSignatureModal(false)
      const formData = new FormData()
      Object.keys(values).forEach((key) => {
        if (typeof values[key] === 'object' && !(values[key] instanceof File)) {
          formData.append(key, JSON.stringify(values[key]))
        } else {
          formData.append(key, values[key])
        }
      })

      if (signatureData) {
        formData.append(
          'signature',
          signatureData,
          `signature_${Date.now()}.png`,
        )
      }

      let response
      if (userDetails?._id) {
        response = await usersApi.updatePersonal(userDetails._id, formData)
      } else {
        response = await usersApi.createPersonal(formData)
      }

      if (response.data.success) {
        Toast({
          message: response.data.message,
          type: 'success',
        })
        if (mode === 'add') {
          navigate(`/user/add/?user=${response.data.userDetails._id}`)
          formik.resetForm()
        }
        setStep(2)
      }
    } catch (error) {
      handleRequestError(error)
    }
  }

  const formik = useFormik({
    validationSchema: validationSchema,
    onSubmit: (values) => submit(values),
    initialValues: {
      profile_picture: '',
      profile_picture_preview: '',
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      ...(mode === 'add'
        ? { password: '', role: '', auction_access_number: '' }
        : {}),
    },
  })

  const { isSubmitting } = formik

  const handleImageChange = (event) => {
    const file = event.currentTarget.files[0]
    formik.setFieldValue('profile_picture', file)

    if (file) {
      const previewUrl = URL.createObjectURL(file)
      formik.setFieldValue('profile_picture_preview', previewUrl)
    }
  }
  const showPasswordField = mode === 'add' && (!userDetails || !userDetails._id)
  return (
    <Fragment>
      <FormikProvider value={formik}>
        <form
          onSubmit={(e) => {
            if (!signatureData && !userDetails?.signature) {
              setSignatureError('Signature is required')
            }
            formik.handleSubmit(e)
          }}
          className='w-full'
        >
          <div className='flex flex-col w-full gap-10'>
            <div>
              <div className='title title-primary text-left mb-3'>
                <h2 className='heading-2 text-lg'>Personal information</h2>
              </div>
              <div className='content text-left'>
                <p className='text-muted-foreground text-sm'>
                  Please provide your name, email address, and phone number.
                </p>
              </div>
            </div>
            <ul className='max-sm:w-full flex-[0_0_auto] flex flex-wrap justify-start items-center'>
              <li className='inline-block'>
                <label className='flex flex-col items-start justify-start w-full last:border-0 border-b border-gray border-opacity-10 pb-3 last:pb-0 mb:pb-0 md:border-0'>
                  <div className='w-24 h-24 rounded-full bg-gray bg-opacity-5 cursor-pointer border border-dashed border-gray border-opacity-20 relative overflow-hidden'>
                    <input
                      accept='image/*'
                      className='hidden z-1'
                      type='file'
                      name='Profile'
                      onChange={(event) => handleImageChange(event)}
                      onBlur={formik.handleBlur}
                    />
                    {formik.values.profile_picture_preview ? (
                      <img
                        src={formik.values.profile_picture_preview}
                        alt='Preview'
                        className='w-full h-full object-cover absolute top-0 left-0'
                        onError={(e) => userBrokenImages(e)}
                      />
                    ) : (
                      <div className='w-full h-full absolute top-0 flex items-center justify-center object-cover bg-light-gray text-primary text-3xl rounded-full p-0'>
                        {formik.values.first_name
                          ?.substring(0, 2)
                          .toUpperCase()}
                      </div>
                    )}
                    <div className='absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] flex flex-col justify-center w-full h-full z-1'>
                      <div className='flex flex-col items-center justify-center mx-auto mb-1 text-primary w-8 h-8 rounded-full bg-white bg-opacity-50 hover:bg-primary hover:text-white'>
                        <FiUpload />
                      </div>
                    </div>
                  </div>
                  {formik.touched.profile_picture &&
                    formik.errors.profile_picture && (
                      <div className='text-xs font-normal text-danger'>
                        {formik.errors.profile_picture}
                      </div>
                    )}
                </label>
              </li>
            </ul>
            <div className='flex flex-wrap items-start justify-start w-full m-0 p-0 gap-x-5 gap-y-8'>
              <div className='w-full md:max-w-[calc(50%_-_10px)]'>
                <Field
                  name='first_name'
                  label='First Name'
                  placeholder='First Name'
                  component={Input}
                  required={true}
                  className='form-field !bg-[#f5f6f9]'
                />
              </div>
              <div className='w-full md:max-w-[calc(50%_-_10px)]'>
                <Field
                  name='last_name'
                  label='Last Name'
                  placeholder='Last Name'
                  component={Input}
                  required={true}
                  className='form-field'
                />
              </div>
              <div className='w-full md:max-w-[calc(50%_-_10px)]'>
                <Field
                  type='email'
                  name='email'
                  label='Email'
                  placeholder='Email*'
                  component={Input}
                  required={mode === 'add'}
                  className={
                    mode === 'edit'
                      ? 'form-field !bg-light-gray/50'
                      : 'form-field'
                  }
                  isDisabled={mode === 'edit'}
                />
              </div>
              {showPasswordField && (
                <div className='w-full md:max-w-[calc(50%_-_10px)]'>
                  <Field
                    type={`${showPassword ? 'text' : 'password'}`}
                    name='password'
                    label='Password'
                    placeholder='Password*'
                    component={Input}
                    passwords
                    setShowPassword={setShowPassword}
                    showPassword={showPassword}
                    className='form-field'
                    required={true}
                  />
                </div>
              )}
              <div className='w-full md:max-w-[calc(50%_-_10px)]'>
                <Field
                  type='text'
                  name='phone'
                  label='Phone Number'
                  required
                  placeholder='Phone Number'
                  component={Input}
                  className='form-field'
                />
              </div>
              <div className='w-full md:max-w-[calc(50%_-_10px)]'>
                <Field
                  type='text'
                  name='auction_access_number'
                  label='Auction Access Number'
                  placeholder='Auction Access Number'
                  component={Input}
                  className='form-field'
                />
              </div>
              {mode === 'add' && (
                <div className='w-full md:max-w-[calc(50%_-_10px)]'>
                  <Field
                    name='role'
                    label='Role'
                    component={RadioInput}
                    options={roles}
                    required={true}
                    className='custom-radio'
                  />
                </div>
              )}
              <div>
                <SignatureComponent
                  initialValue={signaturePreview || userDetails?.signature}
                  onSave={(blob) => handleSignatureSave(blob)}
                  penColor='black'
                />
                {signatureError && (
                  <div className='text-xs font-normal text-danger mt-1'>
                    {signatureError}
                  </div>
                )}
              </div>
              <div className='flex items-center justify-center w-full gap-5 mt-10 flex-wrap md:items-center xs:justify-end'>
                <button
                  type='submit'
                  className='btn btn-primary-ico w-full xs:w-auto'
                  disabled={isSubmitting}
                  onClick={() => {
                    if (!signatureData && !userDetails?.signature) {
                      setSignatureError('Signature is required')
                    }
                  }}
                >
                  {isSubmitting ? (
                    <div className='h-5 w-5 mx-auto animate-spin rounded-full border-2 border-solid border-white border-t-transparent' />
                  ) : (
                    <Fragment>
                      Save & Continue
                      <MdOutlineCheck />
                    </Fragment>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      </FormikProvider>
      <SignatureConfirmationModal
        isOpen={showSignatureModal}
        onClose={() => setShowSignatureModal(false)}
        onConfirm={() => processSubmit(pendingValues)}
      />
    </Fragment>
  )
}

PersonalDetails.propTypes = {
  mode: PropTypes.oneOf(['add', 'edit']).isRequired,
  setStep: PropTypes.func.isRequired,
}

export default PersonalDetails
