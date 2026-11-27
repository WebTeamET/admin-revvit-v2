import { useState } from 'react'

import { usersApi } from 'features/users/api/usersApi'
import { handleRequestError } from 'utils/handleRequestError'
import Toast from 'ui/Toast'

const useUserModals = (refetch, approveConfig) => {
  const [approveTargetId, setApproveTargetId] = useState('')
  const [deleteTargetId, setDeleteTargetId] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const openApproveModal = (userId) => {
    setApproveTargetId(userId)
  }

  const openDeleteModal = (userId) => {
    setDeleteTargetId(userId)
  }

  const closeModals = () => {
    setApproveTargetId('')
    setDeleteTargetId('')
  }

  const submitApprove = async () => {
    setIsSubmitting(true)
    try {
      const response = await approveConfig.approve(approveTargetId)
      refetch()
      setIsSubmitting(false)
      setApproveTargetId('')
      Toast({
        message: response.data.message || approveConfig.successMessage,
        type: 'success',
      })
    } catch (error) {
      setIsSubmitting(false)
      setApproveTargetId('')
      handleRequestError(error)
    }
  }

  const submitDelete = async () => {
    setIsSubmitting(true)
    try {
      const response = await usersApi.remove(deleteTargetId)
      Toast({
        message: response.data.message || 'User deleted successfully.',
        type: 'success',
      })
      setIsSubmitting(false)
      setDeleteTargetId('')
      refetch()
    } catch (error) {
      setIsSubmitting(false)
      setDeleteTargetId('')
      handleRequestError(error)
    }
  }

  return {
    approveTargetId,
    deleteTargetId,
    isSubmitting,
    openApproveModal,
    openDeleteModal,
    closeModals,
    submitApprove,
    submitDelete,
  }
}

export default useUserModals
