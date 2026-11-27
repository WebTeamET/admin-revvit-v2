import React, { Fragment, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import useScrollToTop from 'hooks/useScrollToTop'

import { StepProvider, useStepContext } from 'features/vehicles/store/stepStore'

import { useVehicleStore } from 'features/vehicles/store/vehicleStore'
import CopyToClipboard from 'utils/copyVinToClipboard'

const Edit = () => {
  useScrollToTop()
  const navigate = useNavigate()
  const { step, steps } = useStepContext()
  const editvehicles = useVehicleStore((store) => store.editvehicles)
  const removeEditVehicleDetails = useVehicleStore(
    (store) => store.removeEditVehicleDetails,
  )

  useEffect(() => {
    return () => {
      removeEditVehicleDetails()
    }
  }, [removeEditVehicleDetails])

  return (
    <Fragment>
      <div className='flex items-center justify-between mb-5'>
        <div>
          <h1 className='text-2xl font-bold text-foreground'>
            {editvehicles?.year}&nbsp;
            {editvehicles?.make}&nbsp;
            {editvehicles?.model}
          </h1>
          {editvehicles?.vin_number && (
            <div className='text-sm text-muted-foreground mt-1 flex items-center gap-1'>
              VIN <CopyToClipboard>{editvehicles?.vin_number}</CopyToClipboard>
            </div>
          )}
        </div>
        <button
          onClick={() => navigate(-1)}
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
                <s.component
                  key={s.stepNumber}
                  mode='edit'
                  vehicleStatus={editvehicles.status}
                />
              ) : null,
            )}
          </div>
        </div>
      </div>
    </Fragment>
  )
}

const VehicleEditPage = () => (
  <StepProvider mode='edit'>
    <Edit />
  </StepProvider>
)

export default VehicleEditPage
