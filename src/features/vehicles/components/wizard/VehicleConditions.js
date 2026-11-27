import React, { Fragment, useEffect, useState } from 'react'
import { Field, FormikProvider, useFormik } from 'formik'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import PropTypes from 'prop-types'

import { vehiclesApi } from 'features/vehicles/api/vehiclesApi'
import { handleRequestError } from 'utils/handleRequestError'

import RadioInput from 'ui/RadioInput'
import Toast from 'ui/Toast'
import LoadingSection from 'ui/LoadingSection'

import { useStepContext } from 'features/vehicles/store/stepStore'
import { useVehicleData } from 'features/vehicles/store/vehicleStore'

import useOptions from 'hooks/useOptions'

const VehicleConditions = ({ mode, vehicleStatus }) => {
  const [searchParams] = useSearchParams()
  const { id } = useParams()
  const vehicleId = mode === 'add' ? searchParams.get('vehicle') : id

  const {
    structural_parts: structural_partsList,
    radioOption,
    windshield: windshieldList,
    tires: tiresList,
    suspension: suspensionList,
    brakeType: braketypelist,
  } = useOptions()

  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)
  const data = useVehicleData()
  const [vehicleConditionStepComplted, setVehicleConditionStepCompleted] =
    useState(mode === 'edit')

  const getCarDetails = async () => {
    setIsLoading(true)
    try {
      const response = await vehiclesApi.sellerVehicleDetails(vehicleId)
      if (mode === 'add') {
        const fieldsToSet = {
          ...formik.values,
          ...response.data.vehicleDetails,
        }

        Object.entries(fieldsToSet).forEach(([key, value]) => {
          if (value !== '' && value !== undefined) {
            formik.setFieldValue(key, value)
          }
        })
        setIsLoading(false)
      } else if (response.data.success) {
        const desiredKeys = [
          'structural_parts',
          'windshield',
          'tires',
          'suspension',
          'air_conditioning',
          'ABS_brakes',
          'cruise_control',
          'power_windows',
          'front_side_airbag',
          'side_head_curtain_airbag',
          'parking_sensors',
          'navigation_system',
          'fog_lights',
          'manual_sunroof',
          'child_safety_door_locks',
          'front_brake_type',
          'tire_pressure_monitor',
          'description',
        ]
        const hasDesiredKey = desiredKeys.some(
          (key) => key in response.data.vehicleDetails,
        )

        if (hasDesiredKey) {
          const fieldsToSet = desiredKeys.reduce((obj, key) => {
            if (key in response.data.vehicleDetails) {
              obj[key] = response.data.vehicleDetails[key]
            }
            return obj
          }, {})
          formik.setValues(fieldsToSet)

          setVehicleConditionStepCompleted(true)
        } else {
          setVehicleConditionStepCompleted(false)
        }
        setIsLoading(false)
      }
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

  const { step, steps, handleStepClick } = useStepContext()
  const goToNextStep = () => {
    if (step < steps.length) {
      handleStepClick(step + 1)
    }
  }
  const goToPreviousStep = () => {
    if (step > 1) {
      handleStepClick(step - 1)
    }
  }

  const handleSubmit = async (values, { resetForm }, additionalProps) => {
    try {
      setIsLoading(true)
      const response = await vehiclesApi.updateSellerVehicle(vehicleId, values)
      if (response.data.success) {
        if (additionalProps) {
          navigate(`/vehicle/draft`)
          Toast({
            message: 'The vehicle has been successfully moved to draft.',
            type: 'success',
          })
          setIsLoading(false)
        } else {
          if (mode === 'add') {
            resetForm()
          }
          setIsLoading(false)
          goToNextStep()
          Toast({
            message: response.data.message,
            type: 'success',
          })
        }
      }
    } catch (error) {
      if (mode === 'add') {
        resetForm()
      }
      setIsLoading(false)
      handleRequestError(error)
    }
  }

  const formik = useFormik({
    onSubmit: (values, formikHelpers, additionalProps) =>
      handleSubmit(values, formikHelpers, additionalProps),
    initialValues: {
      vin_number: '',
      structural_parts: '',
      windshield: '',
      tires: '',
      suspension: '',
      air_conditioning: '',
      ABS_brakes: '',
      cruise_control: '',
      power_windows: '',
      front_side_airbag: '',
      side_head_curtain_airbag: '',
      parking_sensors: '',
      navigation_system: '',
      fog_lights: '',
      manual_sunroof: '',
      child_safety_door_locks: '',
      front_brake_type: '',
      tire_pressure_monitor: '',
      description: '',
    },
  })
  function convertToSnakeCase(input) {
    const words = input.toLowerCase().split(' ')
    const snakeCase = words.join('_')
    return snakeCase.toUpperCase()
  }

  function updateFormValues(formdata, formattedData) {
    Object.keys(formdata)?.forEach((key) => {
      formattedData?.forEach((formattedElement) => {
        const formattedKey = Object.keys(formattedElement)[0]
        if (key.toUpperCase() === convertToSnakeCase(formattedKey)) {
          formik.setFieldValue(key, formattedElement[formattedKey])
        }
      })
    })
  }

  useEffect(() => {
    if (mode === 'add' || !vehicleConditionStepComplted) {
      const formattedData = data.equipments?.map(
        ({ name, availability, value }) => {
          const fieldValue = value !== '' ? value : availability
          return { [name]: fieldValue }
        },
      )

      updateFormValues(formik.initialValues, formattedData)
    }
  }, [data, vehicleConditionStepComplted])

  const vehicleSaveAsDrafthandler = async () => {
    handleSubmit(formik.values, formik, 'drafthandler')
  }
  return (
    <LoadingSection isLoading={isLoading}>
      <FormikProvider value={formik}>
        <form onSubmit={formik.handleSubmit}>
          <div className='grid grid-cols-[1fr] md:grid-cols-[repeat(6,minmax(0,1fr))] gap-[24px]'>
            <Field
              name='child_safety_door_locks'
              label='Safety Door Locks'
              component={RadioInput}
              options={radioOption}
              className='custom-radio'
            />
            <Field
              name='front_side_airbag'
              label='Front Air Bags'
              component={RadioInput}
              options={radioOption}
              className='custom-radio'
            />
            <Field
              name='side_head_curtain_airbag'
              label='Side Air Bags'
              component={RadioInput}
              options={radioOption}
              className='custom-radio'
            />
            <Field
              name='ABS_brakes'
              label='Anti-Brake System'
              component={RadioInput}
              options={radioOption}
              className='custom-radio'
            />
            <Field
              name='tire_pressure_monitor'
              label='Tire Pressure Monitor'
              component={RadioInput}
              options={radioOption}
              className='custom-radio'
            />

            <Field
              name='parking_sensors'
              label='Parking Sensors'
              component={RadioInput}
              options={radioOption}
              className='custom-radio'
            />
            <Field
              name='air_conditioning'
              label='Air Conditioning'
              component={RadioInput}
              options={radioOption}
              className='custom-radio'
            />

            <Field
              name='cruise_control'
              label='Cruise Control'
              component={RadioInput}
              options={radioOption}
              className='custom-radio'
            />
            <Field
              name='power_windows'
              label='Power Windows'
              component={RadioInput}
              options={radioOption}
              className='custom-radio'
            />

            <Field
              name='navigation_system'
              label='Navigation System'
              component={RadioInput}
              options={radioOption}
              className='custom-radio'
            />
            <Field
              name='fog_lights'
              label='Fog Lights'
              component={RadioInput}
              options={radioOption}
              className='custom-radio'
            />
            <Field
              name='manual_sunroof'
              label='Sunroof'
              component={RadioInput}
              options={radioOption}
              className='custom-radio'
            />
          </div>
          <div className='grid grid-cols-[1fr] md:grid-cols-[repeat(2,minmax(0,1fr))] gap-[24px] mt-4'>
            <Field
              name='front_brake_type'
              label='Brake Type'
              component={RadioInput}
              options={braketypelist}
              className='custom-radio'
            />
            <Field
              name='structural_parts'
              label='Structural Parts are Damaged / Altered / or Repaired'
              component={RadioInput}
              options={structural_partsList}
              className='custom-radio'
            />
          </div>
          <div className='grid grid-cols-[1fr] md:grid-cols-[repeat(3,minmax(0,1fr))] gap-[24px] mt-4'>
            <Field
              name='windshield'
              label='Windshield'
              component={RadioInput}
              options={windshieldList}
              className='custom-radio'
            />
            <Field
              name='tires'
              label='Tires'
              component={RadioInput}
              options={tiresList}
              className='custom-radio'
            />
            <Field
              name='suspension'
              label='Suspension'
              component={RadioInput}
              options={suspensionList}
              className='custom-radio'
            />
          </div>
          <div className='col-span-[1/-1] w-[100%] space-y-[8px]'>
            <div className='w-[100%] space-y-[8px]'>
              <label className='text-sm font-semibold text-foreground flex items-center gap-1'>
                Additional Information
              </label>
              <Field
                id='message'
                as='textarea'
                rows={4}
                name='description'
                className='flex w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
              />
            </div>
          </div>
          <div className='flex items-center justify-between mt-8'>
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
              {(mode === 'add' || vehicleStatus === 'draft') && (
                <button
                  className='inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 gap-2'
                  type='button'
                  disabled={formik.isSubmitting}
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
              )}
              <button
                className='inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border bg-background hover:text-accent-foreground h-10 px-4 py-2 gap-2 border-primary/30 text-primary hover:bg-primary/5'
                type='submit'
                disabled={formik.isSubmitting}
              >
                {isLoading ? (
                  <div className='w-5 h-5 mx-auto border-2 border-white border-solid rounded-full animate-spin border-t-transparent' />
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

VehicleConditions.propTypes = {
  mode: PropTypes.oneOf(['add', 'edit']).isRequired,
  vehicleStatus: PropTypes.string,
}

export default VehicleConditions
