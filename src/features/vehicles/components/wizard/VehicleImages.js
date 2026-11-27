import React, { Fragment, useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import PropTypes from 'prop-types'
import { FormikProvider, useFormik } from 'formik'

import { vehiclesApi } from 'features/vehicles/api/vehiclesApi'
import { handleRequestError } from 'utils/handleRequestError'

import Toast from 'ui/Toast'

import { useStepContext } from 'features/vehicles/store/stepStore'

import { useVehicleStore } from 'features/vehicles/store/vehicleStore'

import { Icons } from 'ui/Icons'
import { vehicleImagesSchema } from 'utils/formSchemas'
import { compressImage } from 'utils/image/compressImage'

const { FiUpload, MdDeleteOutline } = Icons

const MAX_FILE_SIZE_MB = 5

const VehicleImages = ({ mode }) => {
  const [additionalImagesCount, setAdditionalImagesCount] = useState(3)
  const [searchParams] = useSearchParams()
  const { id } = useParams()
  const vehicleId = mode === 'add' ? searchParams.get('vehicle') : id
  const navigate = useNavigate()
  const removeVehicleDetails = useVehicleStore(
    (store) => store.removeVehicleDetails,
  )
  const removeEditVehicleDetails = useVehicleStore(
    (store) => store.removeEditVehicleDetails,
  )

  const getCarDetails = async () => {
    setIsLoading(true)
    try {
      const response = await vehiclesApi.vehicleImages(vehicleId)
      if (response.data.success) {
        const fieldsToSet = {
          ...response.data.vehicleImages,
        }
        formik.setFieldValue('exterior_main', fieldsToSet.exterior_main || '')
        formik.setFieldValue('exterior_front', fieldsToSet.exterior_front || '')
        formik.setFieldValue(
          'exterior_driver',
          fieldsToSet.exterior_driver || '',
        )
        formik.setFieldValue('exterior_back', fieldsToSet.exterior_back || '')
        formik.setFieldValue(
          'exterior_passenger',
          fieldsToSet.exterior_passenger || '',
        )
        formik.setFieldValue('exterior_tire', fieldsToSet.exterior_tire || '')
        formik.setFieldValue(
          'interior_driver',
          fieldsToSet.interior_driver || '',
        )
        formik.setFieldValue(
          'interior_dashboard',
          fieldsToSet.interior_dashboard || '',
        )
        formik.setFieldValue(
          'interior_console',
          fieldsToSet.interior_console || '',
        )
        formik.setFieldValue(
          'another_image_1',
          fieldsToSet.another_image_1 || '',
        )
        formik.setFieldValue(
          'another_image_2',
          fieldsToSet.another_image_2 || '',
        )
        formik.setFieldValue(
          'another_image_3',
          fieldsToSet.another_image_3 || '',
        )
        formik.setFieldValue('video', fieldsToSet.video || '')

        fieldsToSet?.another_images?.forEach((image, index) => {
          formik.setFieldValue(`another_images_${index + 1}`, image || '')
        })

        formik.setFieldValue('another_images', fieldsToSet.another_images || [])
      }
      setIsLoading(false)
    } catch (error) {
      setIsLoading(false)
      handleRequestError(error)
    }
  }

  useEffect(() => {
    if (vehicleId) {
      getCarDetails()
    }
  }, [vehicleId])

  const { step, handleStepClick } = useStepContext()
  const goToPreviousStep = () => {
    if (step > 1) {
      handleStepClick(step - 1)
    }
  }

  const [isLoading, setIsLoading] = useState(false)

  const [uploadinImage, setUploadinImage] = useState({
    exterior_main: false,
    exterior_front: false,
    exterior_driver: false,
    exterior_back: false,
    exterior_passenger: false,
    exterior_tire: false,
    interior_driver: false,
    interior_dashboard: false,
    interior_console: false,
    another_image_1: false,
    another_image_2: false,
    another_image_3: false,
    video: false,
  })

  const handleSubmit = async (values, { resetForm }) => {
    try {
      setIsLoading(true)

      const response = await vehiclesApi.finalizeVehicleImages(vehicleId)
      if (response.data.success) {
        resetForm()
        mode === 'add' ? removeVehicleDetails() : removeEditVehicleDetails()

        setIsLoading(false)
        Toast({
          message: response.data.message,
          type: 'success',
        })
        navigate('/vehicle/all')
      }
    } catch (error) {
      resetForm()
      setIsLoading(false)
      handleRequestError(error)
    }
  }

  const handleImageChange = async (ImageType, event) => {
    const rawFile = event.currentTarget.files[0]
    if (!rawFile) return
    const input = event.target

    try {
      setUploadinImage((e) => {
        return { ...e, [ImageType]: true }
      })

      let processedFile
      try {
        processedFile = await compressImage(rawFile)
      } catch {
        Toast({
          message: 'Could not process this image. Please try a JPEG or PNG.',
          type: 'error',
        })
        input.value = ''
        return
      }

      if (processedFile.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        Toast({
          message: `File is too large. Max limit is ${MAX_FILE_SIZE_MB}MB`,
          type: 'error',
        })
        input.value = ''
        return
      }

      const formData = new FormData()
      formData.append('file', processedFile)
      formData.append('ImageType', ImageType)

      const response = await vehiclesApi.uploadVehicleImage(vehicleId, formData)
      if (response.data.success) {
        formik.setFieldValue(response.data.imageType, response.data.imageUrl)
        Toast({
          message: response.data.message,
          type: 'success',
        })
      }
    } catch (error) {
      handleRequestError(error)
    } finally {
      setUploadinImage((e) => {
        return { ...e, [ImageType]: false }
      })
    }
  }

  const imagesDeletehandler = async (ImageType) => {
    try {
      setUploadinImage((e) => {
        return { ...e, [ImageType]: true }
      })
      const response = await vehiclesApi.deleteVehicleImage(
        vehicleId,
        ImageType,
      )
      if (response.data.success) {
        formik.setFieldValue(response.data.imageType, null)
        Toast({
          message: response.data.message,
          type: 'success',
        })
      }
    } catch (error) {
      handleRequestError(error)
    } finally {
      setUploadinImage((e) => {
        return { ...e, [ImageType]: false }
      })
    }
  }

  const formik = useFormik({
    validationSchema: vehicleImagesSchema,
    onSubmit: (values, formikHelpers) => handleSubmit(values, formikHelpers),
    initialValues: {
      exterior_main: null,
      exterior_front: null,
      exterior_driver: null,
      exterior_back: null,
      exterior_passenger: null,
      exterior_tire: null,
      interior_driver: null,
      interior_dashboard: null,
      interior_console: null,
      another_image_1: null,
      another_image_2: null,
      another_image_3: null,
      video: null,
      another_images: [],
    },
  })

  const vehicleSaveAsDrafthandler = async () => {
    navigate('/vehicle/draft')
  }

  return (
    <div className='rounded-tr-none rounded-bl-none rounded-br-none listing-submission-form-wrapper lg:rounded-3xl'>
      <FormikProvider value={formik}>
        <form
          onSubmit={formik.handleSubmit}
          className='flex flex-col w-full gap-7'
        >
          <div className='flex flex-wrap items-center justify-between w-full gap-2 pb-2 border-b border-dashed border-gray border-opacity-10'>
            <div className='title title-primary'>
              <h5 className='heading-5'>Exterior</h5>
            </div>
            <div className='title title-gray text-40'>
              <h6 className='subHeading-6'>
                We recommend using JPEG or PNG format with dimensions of 1920 by
                1080 pixels.
              </h6>
            </div>
          </div>

          <div className='relative grid w-[100%] grid-cols-[repeat(2,minmax(0,1fr))] p-[0px] m-[0px] max-sm:grid-cols-[1fr] md:grid-cols-[repeat(2,minmax(0,1fr))] lg:grid-cols-[repeat(3,minmax(0,1fr))] xl:grid-cols-[repeat(6,minmax(0,1fr))] 2xl:grid-cols-[repeat(6,minmax(0,1fr))] gap-[20px] md:gap-[20px]'>
            <div className='flex flex-col items-start justify-start w-full border-b last:border-0 border-gray border-opacity-10 md:border-0'>
              <div className='mb-2 title title-gray text-opacity-90'>
                <h6 className='subHeading-6'>
                  3/4 front main <span className='mr-1.5 text-red'>*</span>{' '}
                </h6>
              </div>
              <div className=' w-full'>
                <div className='w-full rounded-lg bg-primary bg-opacity-5  border-[1px] border-dashed border-primary border-opacity-20 relative overflow-hidden pt-[60%] sm:pt-[40%] md:pt-[60%]'>
                  <input
                    accept='image/*'
                    className='hidden z-1'
                    type='file'
                    onChange={(event) =>
                      handleImageChange('exterior_main', event)
                    }
                    onBlur={formik.handleBlur}
                    id='exterior_main'
                    defaultValue={formik.values.exterior_main || null}
                  />
                  {formik.values.exterior_main && (
                    <img
                      src={formik.values.exterior_main}
                      alt='Preview'
                      onError={() => formik.setFieldValue('exterior_main', '')}
                      className='absolute top-0 left-0 object-cover w-full h-full'
                    />
                  )}
                  <div className='absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] flex flex-col justify-center w-full h-full z-1'>
                    {uploadinImage.exterior_main ? (
                      <div className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-opacity-50 rounded-full bg-primary '>
                        <div className='w-5 h-5 mx-auto border-2 border-white border-solid rounded-full animate-spin border-t-transparent' />
                      </div>
                    ) : formik.values.exterior_main ? (
                      <div
                        onClick={() =>
                          imagesDeletehandler(
                            'exterior_main',
                            formik.values.exterior_main,
                          )
                        }
                        className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-white bg-opacity-50 rounded-full text-primary hover:bg-primary hover:text-white cursor-pointer'
                      >
                        <MdDeleteOutline />
                      </div>
                    ) : (
                      <label
                        htmlFor='exterior_main'
                        className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-white bg-opacity-50 rounded-full text-primary hover:bg-primary hover:text-white cursor-pointer'
                      >
                        <FiUpload />
                      </label>
                    )}
                  </div>
                </div>
                {formik.touched.exterior_main &&
                  formik.errors.exterior_main && (
                    <div className='text-sm font-normal text-danger'>
                      {formik.errors.exterior_main}
                    </div>
                  )}
              </div>
            </div>

            <div className='flex flex-col items-start justify-start w-full border-b last:border-0 border-gray border-opacity-10 md:border-0'>
              <div className='mb-2 title title-gray text-opacity-90'>
                <h6 className='subHeading-6'>Front</h6>
              </div>
              <div className=' w-full'>
                <div className='w-full rounded-lg bg-primary bg-opacity-5  border-[1px] border-dashed border-primary border-opacity-20 relative overflow-hidden pt-[60%] sm:pt-[40%] md:pt-[60%]'>
                  <input
                    accept='image/*'
                    className='hidden z-1'
                    type='file'
                    onChange={(event) =>
                      handleImageChange('exterior_front', event)
                    }
                    onBlur={formik.handleBlur}
                    id='exterior_front'
                    defaultValue={formik.values.exterior_front || null}
                  />
                  {formik.values.exterior_front && (
                    <img
                      src={formik.values.exterior_front}
                      alt='Preview'
                      onError={() => formik.setFieldValue('exterior_front', '')}
                      className='absolute top-0 left-0 object-cover w-full h-full'
                    />
                  )}
                  <div className='absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] flex flex-col justify-center w-full h-full z-1'>
                    {uploadinImage.exterior_front ? (
                      <div className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-opacity-50 rounded-full bg-primary '>
                        <div className='w-5 h-5 mx-auto border-2 border-white border-solid rounded-full animate-spin border-t-transparent' />
                      </div>
                    ) : formik.values.exterior_front ? (
                      <div
                        onClick={() =>
                          imagesDeletehandler(
                            'exterior_front',
                            formik.values.exterior_front,
                          )
                        }
                        className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-white bg-opacity-50 rounded-full text-primary hover:bg-primary hover:text-white cursor-pointer'
                      >
                        <MdDeleteOutline />
                      </div>
                    ) : (
                      <label
                        htmlFor='exterior_front'
                        className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-white bg-opacity-50 rounded-full text-primary hover:bg-primary hover:text-white cursor-pointer'
                      >
                        <FiUpload />
                      </label>
                    )}
                  </div>
                </div>
                {formik.touched.exterior_front &&
                  formik.errors.exterior_front && (
                    <div className='text-sm font-normal text-danger'>
                      {formik.errors.exterior_front}
                    </div>
                  )}
              </div>
            </div>

            <div className='flex flex-col items-start justify-start w-full border-b last:border-0 border-gray border-opacity-10 md:border-0'>
              <div className='mb-2 title title-gray text-opacity-90'>
                <h6 className='subHeading-6'>Driver Side</h6>
              </div>
              <div className=' w-full'>
                <div className='w-full rounded-lg bg-primary bg-opacity-5  border-[1px] border-dashed border-primary border-opacity-20 relative overflow-hidden pt-[60%] sm:pt-[40%] md:pt-[60%]'>
                  <input
                    accept='image/*'
                    className='hidden z-1'
                    type='file'
                    onChange={(event) =>
                      handleImageChange('exterior_driver', event)
                    }
                    onBlur={formik.handleBlur}
                    id='exterior_driver'
                    defaultValue={formik.values.exterior_driver || null}
                  />
                  {formik.values.exterior_driver && (
                    <img
                      src={formik.values.exterior_driver}
                      alt='Preview'
                      onError={() =>
                        formik.setFieldValue('exterior_driver', '')
                      }
                      className='absolute top-0 left-0 object-cover w-full h-full'
                    />
                  )}
                  <div className='absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] flex flex-col justify-center w-full h-full z-1'>
                    {uploadinImage.exterior_driver ? (
                      <div className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-opacity-50 rounded-full bg-primary '>
                        <div className='w-5 h-5 mx-auto border-2 border-white border-solid rounded-full animate-spin border-t-transparent' />
                      </div>
                    ) : formik.values.exterior_driver ? (
                      <div
                        onClick={() =>
                          imagesDeletehandler(
                            'exterior_driver',
                            formik.values.exterior_driver,
                          )
                        }
                        className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-white bg-opacity-50 rounded-full text-primary hover:bg-primary hover:text-white cursor-pointer'
                      >
                        <MdDeleteOutline />
                      </div>
                    ) : (
                      <label
                        htmlFor='exterior_driver'
                        className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-white bg-opacity-50 rounded-full text-primary hover:bg-primary hover:text-white cursor-pointer'
                      >
                        <FiUpload />
                      </label>
                    )}
                  </div>
                </div>
                {formik.touched.exterior_driver &&
                  formik.errors.exterior_driver && (
                    <div className='text-sm font-normal text-danger'>
                      {formik.errors.exterior_driver}
                    </div>
                  )}
              </div>
            </div>

            <div className='flex flex-col items-start justify-start w-full border-b last:border-0 border-gray border-opacity-10 md:border-0'>
              <div className='mb-2 title title-gray text-opacity-90'>
                <h6 className='subHeading-6'>Back</h6>
              </div>
              <div className=' w-full'>
                <div className='w-full rounded-lg bg-primary bg-opacity-5  border-[1px] border-dashed border-primary border-opacity-20 relative overflow-hidden pt-[60%] sm:pt-[40%] md:pt-[60%]'>
                  <input
                    accept='image/*'
                    className='hidden z-1'
                    type='file'
                    onChange={(event) =>
                      handleImageChange('exterior_back', event)
                    }
                    onBlur={formik.handleBlur}
                    id='exterior_back'
                    defaultValue={formik.values.exterior_back || null}
                  />
                  {formik.values.exterior_back && (
                    <img
                      src={formik.values.exterior_back}
                      alt='Preview'
                      onError={() => formik.setFieldValue('exterior_back', '')}
                      className='absolute top-0 left-0 object-cover w-full h-full'
                    />
                  )}
                  <div className='absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] flex flex-col justify-center w-full h-full z-1'>
                    {uploadinImage.exterior_back ? (
                      <div className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-opacity-50 rounded-full bg-primary '>
                        <div className='w-5 h-5 mx-auto border-2 border-white border-solid rounded-full animate-spin border-t-transparent' />
                      </div>
                    ) : formik.values.exterior_back ? (
                      <div
                        onClick={() =>
                          imagesDeletehandler(
                            'exterior_back',
                            formik.values.exterior_back,
                          )
                        }
                        className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-white bg-opacity-50 rounded-full text-primary hover:bg-primary hover:text-white cursor-pointer'
                      >
                        <MdDeleteOutline />
                      </div>
                    ) : (
                      <label
                        htmlFor='exterior_back'
                        className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-white bg-opacity-50 rounded-full text-primary hover:bg-primary hover:text-white cursor-pointer'
                      >
                        <FiUpload />
                      </label>
                    )}
                  </div>
                </div>
                {formik.touched.exterior_back &&
                  formik.errors.exterior_back && (
                    <div className='text-sm font-normal text-danger'>
                      {formik.errors.exterior_back}
                    </div>
                  )}
              </div>
            </div>

            <div className='flex flex-col items-start justify-start w-full border-b last:border-0 border-gray border-opacity-10 md:border-0'>
              <div className='mb-2 title title-gray text-opacity-90'>
                <h6 className='subHeading-6'>Passenger Side</h6>
              </div>
              <div className=' w-full'>
                <div className='w-full rounded-lg bg-primary bg-opacity-5  border-[1px] border-dashed border-primary border-opacity-20 relative overflow-hidden pt-[60%] sm:pt-[40%] md:pt-[60%]'>
                  <input
                    accept='image/*'
                    className='hidden z-1'
                    type='file'
                    onChange={(event) =>
                      handleImageChange('exterior_passenger', event)
                    }
                    onBlur={formik.handleBlur}
                    id='exterior_passenger'
                    defaultValue={formik.values.exterior_passenger || null}
                  />
                  {formik.values.exterior_passenger && (
                    <img
                      src={formik.values.exterior_passenger}
                      alt='Preview'
                      onError={() =>
                        formik.setFieldValue('exterior_passenger', '')
                      }
                      className='absolute top-0 left-0 object-cover w-full h-full'
                    />
                  )}
                  <div className='absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] flex flex-col justify-center w-full h-full z-1'>
                    {uploadinImage.exterior_passenger ? (
                      <div className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-opacity-50 rounded-full bg-primary '>
                        <div className='w-5 h-5 mx-auto border-2 border-white border-solid rounded-full animate-spin border-t-transparent' />
                      </div>
                    ) : formik.values.exterior_passenger ? (
                      <div
                        onClick={() =>
                          imagesDeletehandler(
                            'exterior_passenger',
                            formik.values.exterior_passenger,
                          )
                        }
                        className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-white bg-opacity-50 rounded-full text-primary hover:bg-primary hover:text-white cursor-pointer'
                      >
                        <MdDeleteOutline />
                      </div>
                    ) : (
                      <label
                        htmlFor='exterior_passenger'
                        className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-white bg-opacity-50 rounded-full text-primary hover:bg-primary hover:text-white cursor-pointer'
                      >
                        <FiUpload />
                      </label>
                    )}
                  </div>
                </div>
                {formik.touched.exterior_passenger &&
                  formik.errors.exterior_passenger && (
                    <div className='text-sm font-normal text-danger'>
                      {formik.errors.exterior_passenger}
                    </div>
                  )}
              </div>
            </div>

            <div className='flex flex-col items-start justify-start w-full border-b last:border-0 border-gray border-opacity-10 md:border-0'>
              <div className='mb-2 title title-gray text-opacity-90'>
                <h6 className='subHeading-6'>Tire</h6>
              </div>
              <div className=' w-full'>
                <div className='w-full rounded-lg bg-primary bg-opacity-5  border-[1px] border-dashed border-primary border-opacity-20 relative overflow-hidden pt-[60%] sm:pt-[40%] md:pt-[60%]'>
                  <input
                    accept='image/*'
                    className='hidden z-1'
                    type='file'
                    onChange={(event) =>
                      handleImageChange('exterior_tire', event)
                    }
                    onBlur={formik.handleBlur}
                    id='exterior_tire'
                    defaultValue={formik.values.exterior_tire || null}
                  />
                  {formik.values.exterior_tire && (
                    <img
                      src={formik.values.exterior_tire}
                      alt='Preview'
                      onError={() => formik.setFieldValue('exterior_tire', '')}
                      className='absolute top-0 left-0 object-cover w-full h-full'
                    />
                  )}
                  <div className='absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] flex flex-col justify-center w-full h-full z-1'>
                    {uploadinImage.exterior_tire ? (
                      <div className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-opacity-50 rounded-full bg-primary '>
                        <div className='w-5 h-5 mx-auto border-2 border-white border-solid rounded-full animate-spin border-t-transparent' />
                      </div>
                    ) : formik.values.exterior_tire ? (
                      <div
                        onClick={() =>
                          imagesDeletehandler(
                            'exterior_tire',
                            formik.values.exterior_tire,
                          )
                        }
                        className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-white bg-opacity-50 rounded-full text-primary hover:bg-primary hover:text-white cursor-pointer'
                      >
                        <MdDeleteOutline />
                      </div>
                    ) : (
                      <label
                        htmlFor='exterior_tire'
                        className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-white bg-opacity-50 rounded-full text-primary hover:bg-primary hover:text-white cursor-pointer'
                      >
                        <FiUpload />
                      </label>
                    )}
                  </div>
                </div>
                {formik.touched.exterior_tire &&
                  formik.errors.exterior_tire && (
                    <div className='text-sm font-normal text-danger'>
                      {formik.errors.exterior_tire}
                    </div>
                  )}
              </div>
            </div>
          </div>

          <div className='flex flex-wrap items-center justify-between w-full gap-2 pb-2 border-b border-dashed border-gray border-opacity-10'>
            <div className='title title-primary'>
              <h5 className='heading-5'>Interior</h5>
            </div>
          </div>

          <div className='relative grid w-[100%] grid-cols-[repeat(2,minmax(0,1fr))] p-[0px] m-[0px] max-sm:grid-cols-[1fr] md:grid-cols-[repeat(2,minmax(0,1fr))] lg:grid-cols-[repeat(3,minmax(0,1fr))] xl:grid-cols-[repeat(6,minmax(0,1fr))] 2xl:grid-cols-[repeat(6,minmax(0,1fr))] gap-[20px] md:gap-[20px]'>
            <div className='flex flex-col items-start justify-start w-full border-b last:border-0 border-gray border-opacity-10 md:border-0'>
              <div className='mb-2 title title-gray text-opacity-90'>
                <h6 className='subHeading-6'>
                  Interior Driver Side{' '}
                  <span className='mr-1.5 text-red'>*</span>
                </h6>
              </div>
              <div className=' w-full'>
                <div className='w-full rounded-lg bg-primary bg-opacity-5  border-[1px] border-dashed border-primary border-opacity-20 relative overflow-hidden pt-[60%] sm:pt-[40%] md:pt-[60%]'>
                  <input
                    accept='image/*'
                    className='hidden z-1'
                    type='file'
                    onChange={(event) =>
                      handleImageChange('interior_driver', event)
                    }
                    onBlur={formik.handleBlur}
                    id='interior_driver'
                    defaultValue={formik.values.interior_driver || null}
                  />
                  {formik.values.interior_driver && (
                    <img
                      src={formik.values.interior_driver}
                      alt='Preview'
                      onError={() =>
                        formik.setFieldValue('interior_driver', '')
                      }
                      className='absolute top-0 left-0 object-cover w-full h-full'
                    />
                  )}
                  <div className='absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] flex flex-col justify-center w-full h-full z-1'>
                    {uploadinImage.interior_driver ? (
                      <div className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-opacity-50 rounded-full bg-primary '>
                        <div className='w-5 h-5 mx-auto border-2 border-white border-solid rounded-full animate-spin border-t-transparent' />
                      </div>
                    ) : formik.values.interior_driver ? (
                      <div
                        onClick={() =>
                          imagesDeletehandler(
                            'interior_driver',
                            formik.values.interior_driver,
                          )
                        }
                        className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-white bg-opacity-50 rounded-full text-primary hover:bg-primary hover:text-white cursor-pointer'
                      >
                        <MdDeleteOutline />
                      </div>
                    ) : (
                      <label
                        htmlFor='interior_driver'
                        className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-white bg-opacity-50 rounded-full text-primary hover:bg-primary hover:text-white cursor-pointer'
                      >
                        <FiUpload />
                      </label>
                    )}
                  </div>
                </div>
                {formik.touched.interior_driver &&
                  formik.errors.interior_driver && (
                    <div className='text-sm font-normal text-danger'>
                      {formik.errors.interior_driver}
                    </div>
                  )}
              </div>
            </div>

            <div className='flex flex-col items-start justify-start w-full border-b last:border-0 border-gray border-opacity-10 md:border-0'>
              <div className='mb-2 title title-gray text-opacity-90'>
                <h6 className='subHeading-6'>Dashboard</h6>
              </div>
              <div className=' w-full'>
                <div className='w-full rounded-lg bg-primary bg-opacity-5  border-[1px] border-dashed border-primary border-opacity-20 relative overflow-hidden pt-[60%] sm:pt-[40%] md:pt-[60%]'>
                  <input
                    accept='image/*'
                    className='hidden z-1'
                    type='file'
                    onChange={(event) =>
                      handleImageChange('interior_dashboard', event)
                    }
                    onBlur={formik.handleBlur}
                    id='interior_dashboard'
                    defaultValue={formik.values.interior_dashboard || null}
                  />
                  {formik.values.interior_dashboard && (
                    <img
                      src={formik.values.interior_dashboard}
                      alt='Preview'
                      onError={() =>
                        formik.setFieldValue('interior_dashboard', '')
                      }
                      className='absolute top-0 left-0 object-cover w-full h-full'
                    />
                  )}
                  <div className='absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] flex flex-col justify-center w-full h-full z-1'>
                    {uploadinImage.interior_dashboard ? (
                      <div className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-opacity-50 rounded-full bg-primary '>
                        <div className='w-5 h-5 mx-auto border-2 border-white border-solid rounded-full animate-spin border-t-transparent' />
                      </div>
                    ) : formik.values.interior_dashboard ? (
                      <div
                        onClick={() =>
                          imagesDeletehandler(
                            'interior_dashboard',
                            formik.values.interior_dashboard,
                          )
                        }
                        className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-white bg-opacity-50 rounded-full text-primary hover:bg-primary hover:text-white cursor-pointer'
                      >
                        <MdDeleteOutline />
                      </div>
                    ) : (
                      <label
                        htmlFor='interior_dashboard'
                        className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-white bg-opacity-50 rounded-full text-primary hover:bg-primary hover:text-white cursor-pointer'
                      >
                        <FiUpload />
                      </label>
                    )}
                  </div>
                </div>
                {formik.touched.interior_dashboard &&
                  formik.errors.interior_dashboard && (
                    <div className='text-sm font-normal text-danger'>
                      {formik.errors.interior_dashboard}
                    </div>
                  )}
              </div>
            </div>

            <div className='flex flex-col items-start justify-start w-full border-b last:border-0 border-gray border-opacity-10 md:border-0'>
              <div className='mb-2 title title-gray text-opacity-90'>
                <h6 className='subHeading-6'>Console</h6>
              </div>
              <div className=' w-full'>
                <div className='w-full rounded-lg bg-primary bg-opacity-5  border-[1px] border-dashed border-primary border-opacity-20 relative overflow-hidden pt-[60%] sm:pt-[40%] md:pt-[60%]'>
                  <input
                    accept='image/*'
                    className='hidden z-1'
                    type='file'
                    onChange={(event) =>
                      handleImageChange('interior_console', event)
                    }
                    onBlur={formik.handleBlur}
                    id='interior_console'
                    defaultValue={formik.values.interior_console || null}
                  />
                  {formik.values.interior_console && (
                    <img
                      src={formik.values.interior_console}
                      alt='Preview'
                      onError={() =>
                        formik.setFieldValue('interior_console', '')
                      }
                      className='absolute top-0 left-0 object-cover w-full h-full'
                    />
                  )}
                  <div className='absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] flex flex-col justify-center w-full h-full z-1'>
                    {uploadinImage.interior_console ? (
                      <div className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-opacity-50 rounded-full bg-primary '>
                        <div className='w-5 h-5 mx-auto border-2 border-white border-solid rounded-full animate-spin border-t-transparent' />
                      </div>
                    ) : formik.values.interior_console ? (
                      <div
                        onClick={() =>
                          imagesDeletehandler(
                            'interior_console',
                            formik.values.interior_console,
                          )
                        }
                        className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-white bg-opacity-50 rounded-full text-primary hover:bg-primary hover:text-white cursor-pointer'
                      >
                        <MdDeleteOutline />
                      </div>
                    ) : (
                      <label
                        htmlFor='interior_console'
                        className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-white bg-opacity-50 rounded-full text-primary hover:bg-primary hover:text-white cursor-pointer'
                      >
                        <FiUpload />
                      </label>
                    )}
                  </div>
                </div>
                {formik.touched.interior_console &&
                  formik.errors.interior_console && (
                    <div className='text-sm font-normal text-danger'>
                      {formik.errors.interior_console}
                    </div>
                  )}
              </div>
            </div>
          </div>

          <div className='flex flex-wrap items-center justify-between w-full gap-2 pb-2 border-b border-dashed border-gray border-opacity-10'>
            <div className='title title-primary'>
              <h5 className='heading-5'>Additional images</h5>
            </div>
          </div>

          <div className='relative grid items-end w-[100%] grid-cols-[repeat(2,minmax(0,1fr))] p-[0px] m-[0px] max-sm:grid-cols-[1fr] md:grid-cols-[repeat(2,minmax(0,1fr))] lg:grid-cols-[repeat(3,minmax(0,1fr))] xl:grid-cols-[repeat(6,minmax(0,1fr))] 2xl:grid-cols-[repeat(6,minmax(0,1fr))] gap-[20px] md:gap-[20px]'>
            {[
              ...Array(
                Math.max(
                  formik.values?.another_images?.length || 0,
                  additionalImagesCount,
                ),
              ),
            ].map((_, index) => {
              const fieldName = `another_images_${index + 1}`
              return (
                <div
                  key={index}
                  className='flex flex-col items-start justify-start w-full border-b last:border-0 border-gray border-opacity-10 md:border-0'
                >
                  <div className='w-full'>
                    <div className='w-full rounded-lg bg-primary bg-opacity-5 border-[1px] border-dashed border-primary border-opacity-20 relative overflow-hidden pt-[60%] sm:pt-[40%] md:pt-[60%]'>
                      <input
                        accept='image/*'
                        className='hidden z-1'
                        type='file'
                        onChange={(event) =>
                          handleImageChange(fieldName, event)
                        }
                        onBlur={formik.handleBlur}
                        id={fieldName}
                      />
                      {formik.values[fieldName] && (
                        <img
                          src={formik.values[fieldName]}
                          alt='Preview'
                          className='absolute top-0 left-0 object-cover w-full h-full'
                        />
                      )}
                      <div className='absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] flex flex-col justify-center w-full h-full z-1'>
                        {uploadinImage[fieldName] ? (
                          <div className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-opacity-50 rounded-full bg-primary '>
                            <div className='w-5 h-5 mx-auto border-2 border-white border-solid rounded-full animate-spin border-t-transparent' />
                          </div>
                        ) : formik.values[fieldName] ? (
                          <div
                            onClick={() => imagesDeletehandler(fieldName)}
                            className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-white bg-opacity-50 rounded-full text-primary hover:bg-primary hover:text-white cursor-pointer'
                          >
                            <MdDeleteOutline />
                          </div>
                        ) : (
                          <label
                            htmlFor={fieldName}
                            className='flex flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-white bg-opacity-50 rounded-full text-primary hover:bg-primary hover:text-white cursor-pointer'
                          >
                            <FiUpload />
                          </label>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}

            <div
              className='flex flex-col items-start justify-start w-full border-b last:border-0 border-gray border-opacity-10 md:border-0 cursor-pointer'
              onClick={() => setAdditionalImagesCount((prev) => prev + 1)}
            >
              <div className='w-full'>
                <div className='w-full rounded-lg bg-primary bg-opacity-5 border-[1px] border-dashed border-primary border-opacity-20 relative overflow-hidden pt-[60%] sm:pt-[40%] md:pt-[60%]'>
                  <div className='absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] flex flex-col justify-center w-full h-full z-1'>
                    <label className='flex text-xl flex-wrap items-center justify-center w-8 h-8 mx-auto mb-1 bg-white bg-opacity-50 rounded-full cursor-pointer text-primary hover:bg-primary hover:text-white'>
                      &#43;
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className='flex items-center justify-between mt-10'>
            <button
              type='button'
              className='flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors'
              onClick={goToPreviousStep}
            >
              <svg
                xmlns='http://www.w3.org/2000/svg'
                width='24'
                height='24'
                viewBox='0 0 24 24'
                fill='none'
                stroke='currentColor'
                strokeWidth='2'
                strokeLinecap='round'
                strokeLinejoin='round'
                className='lucide lucide-arrow-left h-4 w-4'
              >
                <path d='m12 19-7-7 7-7'></path>
                <path d='M19 12H5'></path>
              </svg>
              Back
            </button>
            <div className='flex gap-3'>
              <button
                className='inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 gap-2'
                type='button'
                onClick={vehicleSaveAsDrafthandler}
              >
                <svg
                  xmlns='http://www.w3.org/2000/svg'
                  width='24'
                  height='24'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='2'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  className='lucide lucide-download h-4 w-4'
                >
                  <path d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4'></path>
                  <polyline points='7 10 12 15 17 10'></polyline>
                  <line x1='12' x2='12' y1='15' y2='3'></line>
                </svg>
                Save as Draft
              </button>
              <button
                type='submit'
                className='inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border bg-background hover:text-accent-foreground h-10 px-4 py-2 gap-2 border-primary/30 text-primary hover:bg-primary/5'
                disabled={formik.isSubmitting}
              >
                {isLoading ? (
                  <div className='w-5 h-5 mx-auto border-2 border-white border-solid rounded-full animate-spin border-t-transparent' />
                ) : (
                  <Fragment>
                    Complete
                    <svg
                      xmlns='http://www.w3.org/2000/svg'
                      width='24'
                      height='24'
                      viewBox='0 0 24 24'
                      fill='none'
                      stroke='currentColor'
                      strokeWidth='2'
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      className='lucide lucide-chevron-right h-4 w-4'
                    >
                      <path d='m9 18 6-6-6-6'></path>
                    </svg>
                  </Fragment>
                )}
              </button>
            </div>
          </div>
        </form>
      </FormikProvider>
    </div>
  )
}

VehicleImages.propTypes = {
  mode: PropTypes.oneOf(['add', 'edit']).isRequired,
}

export default VehicleImages
