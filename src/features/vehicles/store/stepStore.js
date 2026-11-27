import { useState } from 'react'
import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import PropTypes from 'prop-types'

import VehicleDetails from 'features/vehicles/components/wizard/VehicleDetails'
import VehicleImages from 'features/vehicles/components/wizard/VehicleImages'
import VehicleConditions from 'features/vehicles/components/wizard/VehicleConditions'
import AddVinDetails from 'features/vehicles/components/wizard/add/VinDetails'
import EditVinDetails from 'features/vehicles/components/wizard/edit/VinDetails'

const buildSteps = (mode) => [
  {
    stepNumber: 1,
    component: mode === 'add' ? AddVinDetails : EditVinDetails,
    label: 'VIN Details',
  },
  { stepNumber: 2, component: VehicleDetails, label: 'Vehicle Details' },
  { stepNumber: 3, component: VehicleConditions, label: 'Vehicle Condition' },
  { stepNumber: 4, component: VehicleImages, label: 'Vehicle Images' },
]

export const useStepStore = create((set) => ({
  mode: 'add',
  step: 1,
  steps: [],
  handleStepClick: (stepNumber) => set({ step: stepNumber }),
  initWizard: (mode) => set({ mode, step: 1, steps: buildSteps(mode) }),
}))

export const useStepContext = () =>
  useStepStore(
    useShallow((state) => ({
      mode: state.mode,
      step: state.step,
      steps: state.steps,
      handleStepClick: state.handleStepClick,
    })),
  )

export function StepProvider({ mode, children }) {
  useState(() => {
    useStepStore.getState().initWizard(mode)
    return null
  })
  return children
}

StepProvider.propTypes = {
  mode: PropTypes.oneOf(['add', 'edit']).isRequired,
  children: PropTypes.node.isRequired,
}
