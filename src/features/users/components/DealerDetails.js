import React, { Fragment, useEffect, useRef, useState } from 'react'
import { Field, FormikProvider, useFormik, FieldArray } from 'formik'
import { useParams, useSearchParams } from 'react-router-dom'
import PropTypes from 'prop-types'

import { handleRequestError } from 'utils/handleRequestError'
import { usersApi } from 'features/users/api/usersApi'
import userBrokenImages from 'utils/userBrokenImages'

import Input from 'ui/Input'
import Select from 'ui/Select'
import MultiSelect from 'ui/MultiSelect'
import Toast from 'ui/Toast'

import { Icons } from 'ui/Icons'
import {
  buyerValidationSchema,
  sellerValidationSchema,
} from 'utils/formSchemas'
import useOptions from 'hooks/useOptions'
import {
  countryList,
  canadaProvinces,
  usaProvinces,
} from 'constants/locationOptions'

const {
  FiUpload,
  MdDelete,
  MdAdd,
  MdArrowRightAlt,
  MdOutlineCheck,
  IoCloseOutline,
} = Icons

const DealerDetails = ({ mode, setStep }) => {
  const { province: provinceList } = useOptions()
  const [userDetails, setUserDetails] = useState()
  const [userDealerDetails, setUserDealerDetails] = useState()

  const [isPrimarySet, setIsPrimarySet] = useState(true)
  const [primaryError, setPrimaryError] = useState('')
  const [confirmModal, setConfirmModal] = useState(false)
  const [pendingRemoveIndex, setPendingRemoveIndex] = useState(null)
  const removeAddressRef = useRef(null)

  const [searchParams] = useSearchParams()
  const { id } = useParams()
  const userId = mode === 'add' ? searchParams.get('user') : id

  const getPostcodeLabel = (country) =>
    country === 'USA' ? 'Zip Code' : 'Postcode'
  const getProvinceLabel = (country) =>
    country === 'USA' ? 'State' : 'Province'

  const fetchData = async () => {
    try {
      const response = await usersApi.detail(userId)
      if (!response.data.success) {
        return
      }
      setUserDetails(response.data.userdetails)
      if (
        response.data.userdetails.is_dealer_details_completed &&
        response.data.userdetails.user_dealer_details
      ) {
        setUserDealerDetails(response.data?.userdetails?.user_dealer_details)
        const { address, dealer_logo } =
          response.data?.userdetails?.user_dealer_details //eslint-disable-line no-unsafe-optional-chaining

        formik.setValues({
          ...formik.values,
          ...response.data?.userdetails?.user_dealer_details,
        })
        formik.setFieldValue('dealer_logo_preview', dealer_logo)

        if (Array.isArray(address) && address.length > 0) {
          address.forEach((addr, index) => {
            formik.setFieldValue(`address[${index}].street`, addr.street || '')
            formik.setFieldValue(`address[${index}].city`, addr.city || '')
            formik.setFieldValue(
              `address[${index}].country`,
              addr.country || '',
            )
            formik.setFieldValue(
              `address[${index}].province`,
              addr.province || '',
            )
            formik.setFieldValue(
              `address[${index}].postcode`,
              addr.postcode || '',
            )
            formik.setFieldValue(
              `address[${index}].primary`,
              addr.primary ?? index === 0,
            )
          })
        }
      }
    } catch (error) {
      handleRequestError(error)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  //eslint-disable-next-line no-unused-vars
  const handleSubmit = async (values, { resetForm }) => {
    const hasPrimary = values.address.some((item) => item.primary === true)
    if (!hasPrimary) {
      setIsPrimarySet(false)
      setPrimaryError('At least one address must be set as primary')
      return
    }

    try {
      const formData = new FormData()

      Object.keys(values).forEach((key) => {
        if (key === 'address') {
          values[key].forEach((address, index) => {
            Object.entries(address).forEach(([subKey, subValue]) => {
              formData.append(`${key}[${index}][${subKey}]`, subValue)
            })
          })
        } else if (values[key] instanceof File) {
          formData.append(key, values[key])
        } else {
          formData.append(key, values[key])
        }
      })

      if (userDealerDetails || userDealerDetails?.length) {
        const response = await usersApi.updateDealer(
          userDealerDetails?._id,
          formData,
        )

        if (response.data.success) {
          Toast({
            message: response.data.message,
            type: 'success',
          })
          setStep(3)
        }
      } else {
        const response = await usersApi.createDealer(userId, formData)

        if (response.data.success) {
          Toast({
            message: response.data.message,
            type: 'success',
          })
          setStep(3)
        }
      }
    } catch (error) {
      handleRequestError(error)
    }
  }

  const formik = useFormik({
    validationSchema:
      userDetails?.role === 'buyer'
        ? buyerValidationSchema
        : sellerValidationSchema,
    onSubmit: (values, formikHelpers) => handleSubmit(values, formikHelpers),
    initialValues: {
      name: '',
      email: '',
      phone: '',
      contact_person: '',
      website: '',
      dealer_logo: '',
      dealer_logo_preview: '',
      address: [
        {
          street: '',
          city: '',
          province: '',
          postcode: '',
          country: '',
          primary: true,
        },
      ],
      intrested_province: [],
    },
    validateOnBlur: false,
  })

  const {
    isSubmitting,
    values: { intrested_province },
  } = formik

  const handleImageChange = (event) => {
    const file = event.currentTarget.files[0]
    formik.setFieldValue('dealer_logo', file)

    if (file) {
      const previewUrl = URL.createObjectURL(file)
      formik.setFieldValue('dealer_logo_preview', previewUrl)
    }
  }

  return (
    <FormikProvider value={formik}>
      <form onSubmit={formik.handleSubmit} className='w-full'>
        <div className='flex flex-col w-full gap-10'>
          <div>
            <div className='title title-primary text-left mb-3'>
              <h2 className='heading-2 text-lg'>Dealer Information</h2>
            </div>
            <div className='content text-left'>
              <p className='text-muted-foreground text-sm'>
                Please provide dealer name, phone number, email address and etc.
              </p>
            </div>
          </div>
          <div className='flex flex-wrap items-start justify-start w-full m-0 p-0 gap-x-5 gap-y-8'>
            <div className='max-sm:w-full flex-[0_0_auto] flex flex-wrap justify-center items-center'>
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
                  {formik.values.dealer_logo_preview ? (
                    <img
                      src={formik.values.dealer_logo_preview}
                      alt='Preview'
                      className='w-full h-full object-cover absolute top-0 left-0'
                      onError={(e) => userBrokenImages(e)}
                    />
                  ) : (
                    <div className='w-full h-full absolute top-0 flex items-center justify-center object-cover bg-light-gray text-primary text-3xl rounded-full p-0'>
                      {formik.values.name?.substring(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className='absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] flex flex-col justify-center w-full h-full z-1'>
                    <div className='flex flex-col items-center justify-center mx-auto mb-1 text-primary w-8 h-8 rounded-full bg-white bg-opacity-50 hover:bg-primary hover:text-white'>
                      <FiUpload />
                    </div>
                  </div>
                </div>
                {formik.touched.dealer_logo && formik.errors.dealer_logo && (
                  <div className='text-xs font-normal text-danger'>
                    {formik.errors.dealer_logo}
                  </div>
                )}
              </label>
            </div>

            <div className='w-full sm:max-w-[calc(100%_-_0px)]'>
              <Field
                name='name'
                label='Dealership Name/Business Name'
                placeholder='Dealer Name/Business Name'
                component={Input}
                required={true}
                className='form-field'
              />
            </div>

            <div className='w-full sm:max-w-[calc(50%_-_10px)]'>
              <Field
                name='contact_person'
                label='Primary Contact Person'
                placeholder='Primary Contact Person'
                component={Input}
                required={true}
                className='form-field'
              />
            </div>
            <div className='w-full sm:max-w-[calc(50%_-_10px)]'>
              <Field
                type='text'
                name='phone'
                label='Contact Number'
                required
                placeholder='Contact Phone Number'
                component={Input}
                className='form-field'
              />
            </div>
            <div className='w-full sm:max-w-[calc(50%_-_10px)]'>
              <Field
                name='email'
                label='Contact Email'
                placeholder='Contact Email'
                component={Input}
                className='form-field'
              />
            </div>

            <div className='w-full sm:max-w-[calc(50%_-_10px)]'>
              <Field
                name='website'
                type='text'
                label='Website URL'
                placeholder='Website URL'
                component={Input}
                className='form-field'
              />
            </div>

            {userDetails?.role === 'buyer' && (
              <div className='w-full'>
                <h5 className='flex items-center gap-1 text-base font-semibold text-gray mb-3'>
                  Please specify which province you are interested in buying the
                  vehicle in? <span className='text-danger'>*</span>
                </h5>
                <Field
                  name='intrested_province'
                  placeholder='Province*'
                  component={MultiSelect}
                  options={provinceList}
                  value={intrested_province?.map((value) => ({
                    value: value,
                    label: value,
                  }))}
                />
              </div>
            )}

            <FieldArray name='address'>
              {({ push, remove }) => {
                removeAddressRef.current = remove
                return (
                  <div className='w-full'>
                    {formik.values.address.length === 0 &&
                      push({
                        street: '',
                        city: '',
                        province: '',
                        postcode: '',
                        country: '',
                        primary: true,
                      })}

                    {/* Section header + Add button */}
                    <div className='flex justify-between items-center mb-6'>
                      <div className='title title-primary'>
                        <h4 className='heading-4'>
                          {userDetails?.role === 'buyer'
                            ? 'Dealer Location'
                            : 'Pickup Location'}
                        </h4>
                      </div>
                      <button
                        type='button'
                        onClick={() =>
                          push({
                            street: '',
                            city: '',
                            province: '',
                            postcode: '',
                            country: '',
                            primary: false,
                          })
                        }
                        className='inline-flex whitespace-nowrap items-center gap-2 rounded-xl border border-primary bg-primary/10 px-4 py-2 text-sm font-semibold text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-200 shadow-sm'
                      >
                        <span className='flex items-center justify-center w-5 h-5 rounded-full bg-primary text-primary-foreground text-base leading-none'>
                          <MdAdd />
                        </span>
                        Add Address
                      </button>
                    </div>

                    {/* 3-column card grid */}
                    <div className='grid grid-cols-1 lg:grid-cols-3 gap-5'>
                      {formik.values.address?.map((item, index) => {
                        const provinceOptions =
                          item.country === 'Canada'
                            ? canadaProvinces
                            : item.country === 'USA'
                              ? usaProvinces
                              : []
                        const isProvinceDisabled = !item.country

                        return (
                          <div
                            key={index}
                            className={`rounded-xl border bg-card shadow-sm flex flex-col transition-all ${item.primary ? 'border-primary/50 ring-1 ring-primary/20' : 'border-border'}`}
                          >
                            {/* Card Header */}
                            <div
                              className={`flex justify-between items-center px-4 py-3 border-b ${item.primary ? 'border-primary/20 bg-primary/5' : 'border-border bg-muted/40'}`}
                            >
                              <div className='flex items-center gap-2'>
                                <h4 className='text-sm font-semibold text-foreground'>
                                  Location {index + 1}
                                </h4>
                                {item.primary && (
                                  <span className='inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700'>
                                    Primary
                                  </span>
                                )}
                              </div>
                              {formik.values.address.length > 1 && (
                                <button
                                  className='rounded-lg p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors'
                                  type='button'
                                  onClick={() => {
                                    setPendingRemoveIndex(index)
                                    setConfirmModal(true)
                                  }}
                                >
                                  <MdDelete className='text-base' />
                                </button>
                              )}
                            </div>

                            {/* Card Body — fields stacked vertically */}
                            <div className='flex flex-col gap-4 p-4 flex-1'>
                              <Field
                                name={`address[${index}].street`}
                                placeholder='Street'
                                className='form-field'
                                label='Street'
                                component={Input}
                                required
                              />
                              <Field
                                component={Input}
                                name={`address[${index}].city`}
                                className='form-field'
                                placeholder='City'
                                label='City'
                                required
                              />
                              <Field
                                name={`address[${index}].country`}
                                label='Country'
                                placeholder='Select Country'
                                component={Select}
                                required
                                options={countryList}
                                value={
                                  countryList.find(
                                    (o) => o.value === item.country,
                                  ) ?? []
                                }
                                onChange={(e) => {
                                  const selected = e.value
                                  if (selected !== item.country) {
                                    formik.setFieldValue(
                                      `address[${index}].country`,
                                      selected,
                                    )
                                    formik.setFieldValue(
                                      `address[${index}].province`,
                                      '',
                                    )
                                    formik.setFieldValue(
                                      `address[${index}].postcode`,
                                      '',
                                    )
                                  }
                                }}
                              />
                              <Field
                                name={`address[${index}].province`}
                                label={getProvinceLabel(item.country)}
                                placeholder={getProvinceLabel(item.country)}
                                component={Select}
                                options={provinceOptions}
                                value={
                                  provinceOptions.find(
                                    (o) => o.value === item.province,
                                  ) ?? []
                                }
                                isDisabled={isProvinceDisabled}
                                required
                                onChange={(e) =>
                                  formik.setFieldValue(
                                    `address[${index}].province`,
                                    e.value,
                                  )
                                }
                              />
                              <Field
                                name={`address[${index}].postcode`}
                                label={getPostcodeLabel(item.country)}
                                placeholder={getPostcodeLabel(item.country)}
                                component={Input}
                                className='form-field'
                                required
                              />
                            </div>

                            {/* Card Footer — Set as Primary */}
                            <div className='px-4 py-3 border-t border-border bg-muted/20'>
                              <label className='flex items-center gap-2 cursor-pointer'>
                                <Field
                                  type='radio'
                                  name='primary_address'
                                  value={index.toString()}
                                  checked={item.primary}
                                  onChange={() => {
                                    formik.setFieldValue(
                                      'address',
                                      formik.values.address.map((addr, i) => ({
                                        ...addr,
                                        primary: i === index,
                                      })),
                                    )
                                    setIsPrimarySet(true)
                                    setPrimaryError('')
                                  }}
                                  className='accent-primary'
                                />
                                <span className='text-sm text-muted-foreground'>
                                  Set as Primary
                                </span>
                              </label>
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    {/* Primary error */}
                    {!isPrimarySet && (
                      <p className='mt-3 text-xs font-medium text-danger'>
                        {primaryError}
                      </p>
                    )}
                  </div>
                )
              }}
            </FieldArray>
          </div>

          <div className='flex items-center justify-center w-full gap-5 mt-10 flex-wrap md:items-center md:justify-between'>
            {setStep && (
              <button
                type='reset'
                className='prev next-prev-button xs:flex-auto xs:order-1 order-2'
                onClick={() => setStep(1)}
              >
                <MdArrowRightAlt /> Back
              </button>
            )}

            <button
              type='submit'
              className='btn btn-primary-ico ml-auto w-full xs:w-auto xs:order-2 order-1'
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <div className='h-5 w-5 mx-auto animate-spin rounded-full border-2 border-solid border-white border-t-transparent' />
              ) : (
                <Fragment>
                  <span>Save & Continue</span>
                  <MdOutlineCheck />
                </Fragment>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Delete confirm modal */}
      {confirmModal && (
        <div className='fixed inset-0 z-[9999] flex items-center justify-center bg-background/80 backdrop-blur-sm px-4 py-5'>
          <div className='relative w-full max-w-[400px] overflow-hidden rounded-xl border border-border bg-card shadow-lg shadow-black/20'>
            <button
              type='button'
              onClick={() => setConfirmModal(false)}
              className='absolute right-4 top-4 rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors'
            >
              <IoCloseOutline className='text-xl' />
            </button>
            <div className='p-8 text-center'>
              <div className='mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive'>
                <MdDelete className='text-2xl' />
              </div>
              <h3 className='mb-2 text-lg font-bold text-foreground'>
                Delete Address
              </h3>
              <p className='text-sm text-muted-foreground'>
                Are you sure you want to delete this address?
              </p>
              <div className='mt-8 flex items-center justify-center gap-3'>
                <button
                  type='button'
                  onClick={() => setConfirmModal(false)}
                  className='inline-flex h-10 flex-1 items-center justify-center rounded-lg border border-border bg-card px-4 text-sm font-semibold text-foreground hover:bg-muted transition-all'
                >
                  Cancel
                </button>
                <button
                  type='button'
                  onClick={() => {
                    removeAddressRef.current(pendingRemoveIndex)
                    setConfirmModal(false)
                    setPendingRemoveIndex(null)
                  }}
                  className='inline-flex h-10 flex-1 items-center justify-center rounded-lg bg-[#D34053] px-4 text-sm font-semibold text-white shadow-md hover:bg-[#D34053]/90 transition-all'
                >
                  Yes, Delete
                </button>
              </div>
            </div>
            <div className='h-1 w-full bg-destructive/20' />
          </div>
        </div>
      )}
    </FormikProvider>
  )
}

DealerDetails.propTypes = {
  mode: PropTypes.oneOf(['add', 'edit']).isRequired,
  setStep: PropTypes.func.isRequired,
}

export default DealerDetails
