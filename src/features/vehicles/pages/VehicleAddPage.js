import React, { Fragment } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'

import { StepProvider, useStepContext } from 'features/vehicles/store/stepStore'

import { useVehicleData } from 'features/vehicles/store/vehicleStore'

const Add = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const { step, steps } = useStepContext()

  const vehicle = searchParams.get('vehicle')
  const data = useVehicleData()

  const handleBack = () => {
    if (vehicle) {
      navigate(-2)
    } else {
      navigate(-1)
    }
  }

  return (
    <Fragment>
      <div className='flex items-center justify-between mb-5'>
        <div>
          <h1 className='text-2xl font-bold text-foreground'>
            {data?.attributes?.year}&nbsp;
            {data?.attributes?.make}&nbsp;
            {data?.attributes?.model}
          </h1>
          {data?.vin && (
            <p className='text-sm text-muted-foreground mt-1'>
              VIN {data?.vin}
            </p>
          )}
        </div>
        <button
          onClick={handleBack}
          className='inline-flex items-center justify-center whitespace-nowrap text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border bg-background hover:text-accent-foreground h-9 rounded-md px-3 gap-2 text-primary border-primary/30 hover:bg-primary/5'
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
          Go Back
        </button>
      </div>

      <div className='flex gap-1 border-b border-border mb-6'>
        {steps.map((s) => (
          <div
            key={s.stepNumber}
            className={`px-5 py-2.5 text-sm font-semibold rounded-t-lg transition-all ${
              step === s.stepNumber
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer'
            }`}
          >
            {s.label}
          </div>
        ))}
      </div>

      <div className='rounded-lg border bg-card text-card-foreground shadow-sm glass-card'>
        <div className='p-6'>
          <div className='space-y-6'>
            {steps.map((s) =>
              step === s.stepNumber ? (
                <s.component key={s.stepNumber} mode='add' />
              ) : null,
            )}
          </div>
        </div>
      </div>
    </Fragment>
  )
}

const VehicleAddPage = () => (
  <StepProvider mode='add'>
    <Add />
  </StepProvider>
)

export default VehicleAddPage
