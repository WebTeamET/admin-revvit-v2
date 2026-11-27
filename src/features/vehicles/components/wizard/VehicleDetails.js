import React, { Fragment, useEffect, useState } from 'react'

import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { Field, FormikProvider, useFormik } from 'formik'
import PropTypes from 'prop-types'

import { vehiclesApi } from 'features/vehicles/api/vehiclesApi'
import { handleRequestError } from 'utils/handleRequestError'

import { useStepContext } from 'features/vehicles/store/stepStore'

import RadioInput from 'ui/RadioInput'
import Toast from 'ui/Toast'
import Input from 'ui/Input'
import Select from 'ui/Select'
import LoadingSection from 'ui/LoadingSection'

import { vehicleDetailsSchema } from 'utils/formSchemas'
import useOptions from 'hooks/useOptions'

const VehicleDetails = ({ mode, vehicleStatus }) => {
  const [searchParams] = useSearchParams()
  const { id } = useParams()
  const vehicleId = mode === 'add' ? searchParams.get('vehicle') : id
  const {
    mileage: mileageList,
    has_accident: has_accidentList,
    color: colorList,
  } = useOptions()

  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()

  const getCarDetails = async () => {
    setIsLoading(true)
    try {
      const response = await vehiclesApi.sellerVehicleDetails(vehicleId)
      if (response.data.success) {
        formik.setValues({
          ...formik.values,
          ...response?.data?.vehicleDetails,
        })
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

  const { step, steps, handleStepClick } = useStepContext()
  const goToPreviousStep = () => {
    if (step > 1) {
      handleStepClick(step - 1)
    }
  }
  const goToNextStep = () => {
    if (step < steps.length) {
      handleStepClick(step + 1)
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
    validationSchema: vehicleDetailsSchema,
    onSubmit: (values, formikHelpers, additionalProps) =>
      handleSubmit(values, formikHelpers, additionalProps),
    initialValues: {
      odometer: '',
      mileage_unit: '',
      interior_color: '',
      exterior_color: '',
      has_accident: '',
      stock_number: '',
    },
  })

  const {
    isSubmitting,
    values: { interior_color, exterior_color },
  } = formik

  const vehicleSaveAsDrafthandler = async () => {
    handleSubmit(formik.values, formik, 'drafthandler')
  }

  return (
    <LoadingSection isLoading={isLoading}>
      <FormikProvider value={formik}>
        <form onSubmit={formik.handleSubmit}>
          <div className='grid grid-cols-[1fr] md:grid-cols-[repeat(2,minmax(0,1fr))] gap-[24px]'>
            <Field
              name='odometer'
              label='Odometer'
              type='number'
              placeholder='Enter Odometer'
              component={Input}
              className='form-field'
              required
            />
            <Field
              name='mileage_unit'
              label='Mileage Unit'
              component={RadioInput}
              options={mileageList}
              required
              className='custom-radio'
            />
            <Field
              name='interior_color'
              label='Interior Color'
              placeholder='Select interior color'
              component={Select}
              options={colorList}
              value={
                colorList.find((option) => option.value === interior_color) ??
                []
              }
              required
            />
            <Field
              name='exterior_color'
              label='Exterior Color'
              placeholder='Select exterior color'
              component={Select}
              options={colorList}
              value={
                colorList.find((option) => option.value === exterior_color) ??
                []
              }
              required
            />
            <Field
              name='has_accident'
              label='Has Accident ?'
              component={RadioInput}
              options={has_accidentList}
              className='custom-radio'
            />
            <Field
              name='stock_number'
              label='Stock Number'
              placeholder='Enter Stock Number'
              component={Input}
              className='form-field'
            />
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
                  disabled={isSubmitting}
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
                type='submit'
                className='inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border bg-background hover:text-accent-foreground h-10 px-4 py-2 gap-2 border-primary/30 text-primary hover:bg-primary/5'
                disabled={isSubmitting}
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

VehicleDetails.propTypes = {
  mode: PropTypes.oneOf(['add', 'edit']).isRequired,
  vehicleStatus: PropTypes.string,
}

export default VehicleDetails
