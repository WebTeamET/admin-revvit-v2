import React, { useState, useEffect } from 'react'
import { NavLink, useNavigate, useParams } from 'react-router-dom'

import { settingsApi } from 'features/settings/api/settingsApi'
import { handleRequestError } from 'utils/handleRequestError'

import Title from 'ui/Title'
import Toast from 'ui/Toast'
import DeleteUpdateModal from 'ui/DeleteUpdateModal'
import ToolTip from 'ui/ToolTip'
import LoadingSection from 'ui/LoadingSection'

import { Icons } from 'ui/Icons'

const { FaRegEdit, FiTrash } = Icons

const View = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const [termsDetails, setTermsDetails] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deleteUserModel, setDeleteUserModel] = useState('')

  const fetchTermsDetails = async () => {
    setIsLoading(true)
    try {
      const response = await settingsApi.termsDetails(id)
      if (response.data.success) {
        setTermsDetails(response.data.termsDetails)
        setIsLoading(false)
      }
    } catch (error) {
      setIsLoading(false)
      handleRequestError(error)
    }
  }

  useEffect(() => {
    fetchTermsDetails()
  }, [])

  const submitdeletehandler = async () => {
    setIsSubmitting(true)
    try {
      const response = await settingsApi.removeTerms(deleteUserModel)
      Toast({
        message: response.data.message || 'Terms deleted successfully',
        type: 'success',
      })
      setIsSubmitting(false)
      setDeleteUserModel('')
      navigate('/setting/terms/all')
    } catch (error) {
      setIsSubmitting(false)
      setDeleteUserModel('')
      handleRequestError(error)
    }
  }

  const deleteModalhandler = (termId) => {
    setDeleteUserModel(termId)
  }

  const closeModal = () => {
    setDeleteUserModel('')
  }

  return (
    <div>
      <LoadingSection isLoading={isLoading}>
        <Title backBtn customTitle='View Terms & Conditions' />

        <div className='flex flex-wrap items-start justify-start w-full gap-10 p-0 m-0'>
          <div className='w-full'>
            <div className='flex flex-col w-full gap-5 border border-gray border-opacity-10 rounded-xl p-5 md:px-8 md:py-5'>
              <div className='flex justify-end'>
                <ToolTip label='Edit'>
                  <NavLink
                    to={`/setting/terms/edit/${id}`}
                    className='px-1 py-1 w-7 h-7 duration-300 flex items-center justify-center ease-linear delay-150 rounded-full'
                  >
                    <FaRegEdit size={30} />
                  </NavLink>
                </ToolTip>
                <ToolTip label='Delete'>
                  <button
                    onClick={() => deleteModalhandler(id)}
                    className='px-1 py-1 w-7 h-7 duration-300 flex items-center justify-center ease-linear delay-150 rounded-full'
                  >
                    <FiTrash />
                  </button>
                </ToolTip>
              </div>

              <div className='w-full'>
                <h5 className='text-gray text-sm font-500 mb-2'>Version</h5>
                <div className='bg-transparent w-full text-gray/70 text-sm border-b border-gray/10 pb-2 pr-3 outline-0'>
                  {termsDetails?.version}
                </div>
              </div>

              <div className='w-full'>
                <h5 className='text-gray text-sm font-500 mb-2'>Status</h5>
                <div className='bg-transparent w-full text-gray/70 text-sm border-b border-gray/10 pb-2 pr-3 outline-0'>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      termsDetails?.isActive
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {termsDetails?.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>

              <div className='w-full'>
                <h5 className='text-gray text-sm font-500 mb-2'>Created At</h5>
                <div className='bg-transparent w-full text-gray/70 text-sm border-b border-gray/10 pb-2 pr-3 outline-0'>
                  {termsDetails?.created_at
                    ? new Date(termsDetails.created_at).toLocaleString(
                        'en-US',
                        {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true,
                        },
                      )
                    : '-'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {deleteUserModel && (
          <DeleteUpdateModal
            closeModal={closeModal}
            isLoading={isSubmitting}
            onSubmit={submitdeletehandler}
            message={'Are you sure you want to delete this terms & conditions?'}
          />
        )}
      </LoadingSection>
    </div>
  )
}

export default View
