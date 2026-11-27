import React, { useState, useEffect } from 'react'
import { NavLink, useNavigate, useParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'

import { settingsApi } from 'features/settings/api/settingsApi'
import { handleRequestError } from 'utils/handleRequestError'
import { queryKeys } from 'constants/queryKeys'

import Title from 'ui/Title'
import Toast from 'ui/Toast'
import DeleteUpdateModal from 'ui/DeleteUpdateModal'
import ToolTip from 'ui/ToolTip'
import LoadingSection from 'ui/LoadingSection'

import { Icons } from 'ui/Icons'
import { CATEGORY_LABELS } from './columns'

const { FaRegEdit, FiTrash } = Icons

const OptionViewPage = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { id } = useParams()
  const [optionDetails, setOptionDetails] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deleteId, setDeleteId] = useState('')

  const fetchOptionDetails = async () => {
    setIsLoading(true)
    try {
      const response = await settingsApi.optionDetails(id)
      if (response.data.success) {
        setOptionDetails(response.data.option)
        setIsLoading(false)
      }
    } catch (error) {
      setIsLoading(false)
      handleRequestError(error)
    }
  }

  useEffect(() => {
    fetchOptionDetails()
  }, [id])

  const optionFields = [
    { label: 'Category Key', value: optionDetails?.category },
    {
      label: 'Category Name',
      value:
        CATEGORY_LABELS[optionDetails?.category] || optionDetails?.category,
    },
    { label: 'Value', value: optionDetails?.value },
    { label: 'Display Label', value: optionDetails?.label },
    { label: 'Sorting Order', value: String(optionDetails?.sortOrder || 0) },
    { label: 'Status', value: optionDetails?.isActive ? 'Active' : 'Inactive' },
    {
      label: 'Parent',
      value: optionDetails?.parent?.value
        ? `${optionDetails.parent.category}: ${optionDetails.parent.value}`
        : '—',
    },
    {
      label: 'Metadata',
      value: optionDetails?.metadata
        ? JSON.stringify(optionDetails.metadata)
        : '—',
    },
  ]

  const submitDeleteHandler = async () => {
    setIsSubmitting(true)
    try {
      const response = await settingsApi.removeOption(deleteId)
      Toast({
        message: response.data.message || 'Option deleted successfully',
        type: 'success',
      })
      queryClient.invalidateQueries({ queryKey: queryKeys.options.all })
      queryClient.invalidateQueries({ queryKey: ['options', 'grouped'] })
      setIsSubmitting(false)
      setDeleteId('')
      navigate('/setting/options/all')
    } catch (error) {
      setIsSubmitting(false)
      setDeleteId('')
      handleRequestError(error)
    }
  }

  const deleteModalHandler = (id) => setDeleteId(id)
  const closeModal = () => setDeleteId('')

  return (
    <div>
      <LoadingSection isLoading={isLoading}>
        <Title backBtn customTitle='View Option' />

        <section className='acc_user'>
          <div className='flex flex-col w-full gap-10 border border-gray border-opacity-10 rounded-xl p-5 md:px-8 md:py-5'>
            <div className='flex justify-end gap-2'>
              <ToolTip label='Edit'>
                <NavLink
                  to={`/setting/options/edit/${id}`}
                  className='px-1 py-1 w-7 h-7 duration-300 flex items-center justify-center ease-linear delay-150 rounded-full'
                >
                  <FaRegEdit size={30} />
                </NavLink>
              </ToolTip>
              <ToolTip label='Delete'>
                <button
                  onClick={() => deleteModalHandler(id)}
                  className='px-1 py-1 w-7 h-7 duration-300 flex items-center justify-center ease-linear delay-150 rounded-full'
                >
                  <FiTrash />
                </button>
              </ToolTip>
            </div>
            <div className='flex flex-wrap items-start justify-start w-full m-0 p-0 gap-5'>
              {optionFields.map((detail, index) => (
                <div key={index} className='w-full sm:max-w-[calc(50%_-_10px)]'>
                  <h5 className='text-gray text-sm font-500 mb-2'>
                    {detail.label}
                  </h5>
                  <div className='bg-transparent w-full text-gray/70 text-sm border-b border-gray/10 pb-2 pr-3 outline-0'>
                    {detail.value}
                  </div>
                </div>
              ))}
            </div>

            {deleteId && (
              <DeleteUpdateModal
                closeModal={closeModal}
                isLoading={isSubmitting}
                onSubmit={submitDeleteHandler}
                message={'Are you sure you want to delete this option?'}
              />
            )}
          </div>
        </section>
      </LoadingSection>
    </div>
  )
}

export default OptionViewPage
