import React, { Fragment, useEffect, useState } from 'react'
import * as Yup from 'yup'

import { Field, FormikProvider, useFormik } from 'formik'
import { useNavigate, useSearchParams } from 'react-router-dom'

import Input from 'ui/Input'
import Select from 'ui/Select'
import Toast from 'ui/Toast'
import RadioInput from 'ui/RadioInput'
import LoadingSection from 'ui/LoadingSection'
import ToolTip from 'ui/ToolTip'

import { useStepContext } from 'features/vehicles/store/stepStore'
import { useVehicleData } from 'features/vehicles/store/vehicleStore'

import { vehiclesApi } from 'features/vehicles/api/vehiclesApi'
import { usersApi } from 'features/users'
import { handleRequestError } from 'utils/handleRequestError'

import { Icons } from 'ui/Icons'
import useOptions from 'hooks/useOptions'

const { MdEdit, MdOutlineClose } = Icons
const VinDetails = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const vehicle = searchParams.get('vehicle')
  const [sellersList, setSellersList] = useState([])
  const {
    fuelType: fuelTypeList,
    transmission: transmissionTypeList,
    engineCylinders: engineCylindersList,
    drivetrain: drivetrainList,
    passenger: passengerList,
    doors: doorsList,
  } = useOptions()

  const data = useVehicleData()

  useEffect(() => {
    formik.setFieldValue('vin_number', data?.vin)
    formik.setFieldValue('make', data?.attributes?.make)
    formik.setFieldValue('model', data?.attributes?.model)
    formik.setFieldValue('year', data?.attributes?.year)
    formik.setFieldValue('trim', data?.attributes?.trim)
    formik.setFieldValue('fuel_type', data?.attributes?.fuel_type)
    formik.setFieldValue('engine', data?.attributes?.engine)
    formik.setFieldValue('engine_cylinders', data?.attributes?.engine_cylinders)
    formik.setFieldValue(
      'transmission_type',
      data?.attributes?.transmission_type,
    )
    formik.setFieldValue('drivetrain', data?.attributes?.drivetrain)
    formik.setFieldValue('standard_seating', data.attributes?.standard_seating)
    formik.setFieldValue(
      'doors',
      data.attributes?.doors && data.attributes?.doors?.match(/\d/)[0],
    )
  }, [data])

  const fetchSellersData = async () => {
    setIsLoading(true)
    try {
      const response = await usersApi.listSellers()

      if (response.data.success) {
        const transformedSellers = response.data.userList.map((user) => ({
          value: user?.first_name,
          label: `${user?.first_name} - ${user?.email}`,
          id: user._id,
        }))
        setSellersList(transformedSellers)
      }
      setIsLoading(false)
    } catch (error) {
      setIsLoading(false)
      handleRequestError(error)
    }
  }

  const getCarDetails = async () => {
    setIsLoading(true)
    try {
      const response = await vehiclesApi.sellerVehicleDetails(vehicle)
      if (response.data.success) {
        formik.setValues({
          ...formik.values,
          ...response?.data?.vehicleDetails,
        })
        formik.setFieldValue(
          'username',
          response?.data?.vehicleDetails?.user?.first_name,
        )
      }
      setIsLoading(false)
    } catch (error) {
      setIsLoading(false)
      handleRequestError(error)
    }
  }

  useEffect(() => {
    fetchSellersData()
    if (vehicle) {
      getCarDetails()
    }
  }, [vehicle])

  const { step, handleStepClick, steps } = useStepContext()

  const goToNextStep = () => {
    if (step < steps.length) {
      handleStepClick(step + 1)
    }
  }

  const [vehicleTrimeList, setVehicleTrimeList] = useState([
    { label: data?.attributes?.trim, value: data?.attributes?.trim },
  ])
  const [isManualTrim, setIsManualTrim] = useState(!data?.attributes?.trim)

  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (values, { resetForm }, additionalProps) => {
    const selectedUser = sellersList.find(
      (user) => user.value === values.username,
    )

    try {
      setIsLoading(true)

      const response = await vehiclesApi.createSellerVehicle(
        selectedUser.id,
        values,
      )
      if (response.data.success) {
        if (additionalProps) {
          navigate(`/vehicle/draft`)
          Toast({
            message: 'The vehicle has been successfully moved to draft.',
            type: 'success',
          })
          setIsLoading(false)
        } else {
          navigate(
            `/vehicle/add?user=${selectedUser.id}&vehicle=${response.data.vehicleDetails._id}`,
          )
          resetForm()
          setIsLoading(false)
          goToNextStep()
          Toast({
            message: response.data.message,
            type: 'success',
          })
        }
      }
    } catch (error) {
      resetForm()
      setIsLoading(false)
      handleRequestError(error)
    }
  }

  const schema = Yup.object().shape({
    trim: Yup.string().required('Please enter trim or select trim'),
    fuel_type: Yup.string().required('Please select fuel type'),
    engine: Yup.string().required('Please select engine'),
    engine_cylinders: Yup.string().required(
      'Please select cylinders information',
    ),
    transmission_type: Yup.string().required('Please select transmission type'),
    standard_seating: Yup.string().required(
      'Please select seating information',
    ),
    drivetrain: Yup.string().required('Please select drivetrain information'),
    username: Yup.string().trim().required('Seller is required.'),
  })

  const formik = useFormik({
    validationSchema: schema,

    onSubmit: (values, formikHelpers, additionalProps) =>
      handleSubmit(values, formikHelpers, additionalProps),
    initialValues: {
      vin_number: '',
      make: '',
      model: '',
      year: '',
      trim: '',
      odometer: '',
      fuel_type: '',
      engine: '',
      engine_cylinders: '',
      transmission_type: '',
      drivetrain: '',
      standard_seating: '',
      doors: '',
      username: '',
    },
  })

  const {
    isSubmitting,
    values: { trim, fuel_type, engine_cylinders, transmission_type },
  } = formik

  useEffect(() => {
    const opions = []
    if (data?.selections?.trims) {
      if (data.selections.trims.length > 0) {
        data.selections.trims.forEach((trim) => {
          opions.push({ value: trim.name, label: trim.name })
        })
      } else {
        opions.push({
          value: data?.attributes?.trim,
          label: data?.attributes?.trim,
        })
      }
    } else {
      opions.push({
        value: data?.attributes?.trim,
        label: data?.attributes?.trim,
      })
    }
    setVehicleTrimeList(opions)
  }, [data])

  useEffect(() => {
    const hasDecodedTrimOption = vehicleTrimeList.some((option) => option.value)
    const trimMatchesDecodedOption = vehicleTrimeList.some(
      (option) => option.value && option.value === trim,
    )
    if (!hasDecodedTrimOption || (trim && !trimMatchesDecodedOption)) {
      setIsManualTrim(true)
    }
  }, [vehicleTrimeList, trim])

  const handleToggleManualTrim = () => {
    setIsManualTrim((prevIsManualTrim) => {
      const nextIsManualTrim = !prevIsManualTrim
      if (!nextIsManualTrim) {
        formik.setFieldValue('trim', data?.attributes?.trim)
      }
      return nextIsManualTrim
    })
  }

  const vehicleSaveAsDrafthandler = async () => {
    const errors = await formik.validateForm()
    formik.setTouched({
      vin_number: true,
      make: true,
      model: true,
      year: true,
      trim: true,
      odometer: true,
      fuel_type: true,
      engine: true,
      engine_cylinders: true,
      transmission_type: true,
      drivetrain: true,
      standard_seating: true,
      doors: true,
      username: true,
    })

    if (Object.keys(errors).length === 0) {
      handleSubmit(formik.values, formik, 'drafthandler')
    }
  }

  return (
    <LoadingSection isLoading={isLoading}>
      <FormikProvider value={formik}>
        <form onSubmit={formik.handleSubmit}>
          <div className='grid grid-cols-[1fr] md:grid-cols-[repeat(2,minmax(0,1fr))] gap-[24px]'>
            <Field
              name='username'
              label='Select Seller'
              placeholder='Select Seller'
              component={Select}
              options={sellersList}
              value={sellersList?.find(
                (option) => option.value === formik.values.username,
              )}
              required
            />
            <div className='w-full'>
              <h5 className='flex items-center gap-1 text-base font-semibold text-gray mb-3'>
                Trim
                <span className='text-danger'>*</span>
              </h5>
              <div className='flex items-center gap-2'>
                <div className='flex-1 min-w-0'>
                  {isManualTrim ? (
                    <Field
                      name='trim'
                      placeholder='Enter Trim'
                      component={Input}
                      className='form-field'
                      autoFocus
                    />
                  ) : (
                    <Field
                      name='trim'
                      placeholder='Enter Trim'
                      component={Select}
                      options={vehicleTrimeList}
                      value={
                        vehicleTrimeList.find(
                          (option) => option.value === trim,
                        ) ?? []
                      }
                    />
                  )}
                </div>
                {vehicleTrimeList.some((option) => option.value) && (
                  <div className='shrink-0 w-[46px] h-[46px]'>
                    <ToolTip
                      label={
                        isManualTrim
                          ? 'Use decoded trim'
                          : 'Enter trim manually'
                      }
                    >
                      <button
                        type='button'
                        onClick={handleToggleManualTrim}
                        className='w-[46px] h-[46px] flex items-center justify-center rounded-md border border-[rgba(59,59,59,0.4)] text-gray-500 hover:text-primary hover:border-primary transition-colors'
                      >
                        {isManualTrim ? (
                          <MdOutlineClose size={18} />
                        ) : (
                          <MdEdit size={18} />
                        )}
                      </button>
                    </ToolTip>
                  </div>
                )}
              </div>
            </div>
            <Field
              name='fuel_type'
              label='Fuel Type'
              placeholder='Select Fuel Type'
              component={Select}
              options={fuelTypeList}
              value={
                fuelTypeList.find((option) => option.value === fuel_type) ?? []
              }
              required
            />
            <Field
              name='engine'
              label='Engine'
              placeholder='Transmission'
              component={Input}
              className='form-field'
              required
            />
            <Field
              name='engine_cylinders'
              label='Engine Cylinders'
              placeholder='Select Engine Cylinders'
              component={Select}
              options={engineCylindersList}
              value={
                engineCylindersList.find(
                  (option) => option.value === engine_cylinders,
                ) ?? []
              }
              required
            />
            <Field
              name='transmission_type'
              label='Transmission Type'
              component={Select}
              options={transmissionTypeList}
              value={
                transmissionTypeList.find(
                  (option) => option.value === transmission_type,
                ) ?? []
              }
              required
            />
            <Field
              name='drivetrain'
              label='Drivetrain'
              component={RadioInput}
              options={drivetrainList}
              className='custom-radio'
              required
            />
            <Field
              name='standard_seating'
              label='Seating'
              component={RadioInput}
              options={passengerList}
              required
              className='custom-radio'
            />
            <Field
              name='doors'
              label='Doors'
              component={RadioInput}
              options={doorsList}
              required
              className='custom-radio'
            />
          </div>
          <div className='flex items-center justify-between mt-10'>
            <div />
            <div className='flex gap-3'>
              <button
                className='inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 gap-2'
                type='button'
                disabled={isSubmitting}
                onClick={vehicleSaveAsDrafthandler}
              >
                {isLoading ? (
                  <div className='w-5 h-5 mx-auto border-2 border-white border-solid rounded-full animate-spin border-t-transparent' />
                ) : (
                  <Fragment>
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
                  </Fragment>
                )}
              </button>

              <button
                className='inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border bg-background hover:text-accent-foreground h-10 px-4 py-2 gap-2 border-primary/30 text-primary hover:bg-primary/5'
                type='submit'
                disabled={isSubmitting}
              >
                {isLoading ? (
                  <div className='h-5 w-5 mx-auto animate-spin rounded-full border-2 border-solid border-white border-t-transparent' />
                ) : (
                  <Fragment>
                    Save & Next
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
    </LoadingSection>
  )
}

export default VinDetails
