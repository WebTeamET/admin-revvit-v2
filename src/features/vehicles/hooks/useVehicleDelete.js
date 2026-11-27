import { useState } from 'react'

import { vehiclesApi } from 'features/vehicles/api/vehiclesApi'
import { handleRequestError } from 'utils/handleRequestError'
import Toast from 'ui/Toast'

const useVehicleDelete = (refetch) => {
  const [targetId, setTargetId] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const openDeleteModal = (vehicleId) => {
    setTargetId(vehicleId)
  }

  const closeDeleteModal = () => {
    setTargetId('')
  }

  const submitDelete = async () => {
    setIsSubmitting(true)
    try {
      const response = await vehiclesApi.remove(targetId)
      Toast({
        message: response.data.message || 'Vehicle deleted successfully',
        type: 'success',
      })
      refetch()
      setIsSubmitting(false)
      setTargetId('')
    } catch (error) {
      setIsSubmitting(false)
      setTargetId('')
      handleRequestError(error)
    }
  }

  return {
    targetId,
    isSubmitting,
    openDeleteModal,
    closeDeleteModal,
    submitDelete,
  }
}

export default useVehicleDelete
