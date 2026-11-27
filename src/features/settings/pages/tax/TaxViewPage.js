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
import {
  LuArrowUpNarrowWide,
  LuBadgePercent,
  LuFileSignature,
  LuMapPin,
} from 'react-icons/lu'

const { FaRegEdit, FiTrash } = Icons

const View = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const [taxDetails, setTaxDetails] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deleteUserModel, setDeleteUserModel] = useState('')

  const fetchTaxDetails = async () => {
    setIsLoading(true)
    try {
      const response = await settingsApi.taxDetails(id)
      if (response.data.success) {
        setTaxDetails(response.data.taxDetails)
        setIsLoading(false)
      }
    } catch (error) {
      setIsLoading(false)
      handleRequestError(error)
    }
  }
  useEffect(() => {
    fetchTaxDetails()
  }, [])

  const taxDetailsFields = [
    { label: 'State Code', value: taxDetails?.state_code },
    { label: 'Tax Name', value: taxDetails?.tax_name },
    { label: 'Rate', value: taxDetails?.rate },
    { label: 'Priority', value: taxDetails?.priority },
  ]
  const submitdeletehandler = async () => {
    setIsSubmitting(true)

    try {
      const response = await settingsApi.removeTax(deleteUserModel)
      Toast({
        message: response.data.message || 'User deleted successfully',
        type: 'success',
      })

      setIsSubmitting(false)

      setDeleteUserModel('')
      navigate('/setting/tax/all')
    } catch (error) {
      setIsSubmitting(false)

      setDeleteUserModel('')
      handleRequestError(error)
    }
  }

  const deleteModalhandler = (vehicleid) => {
    setDeleteUserModel(vehicleid)
  }

  const closeModal = () => {
    setDeleteUserModel('')
  }

  const fieldIcons = {
    'State Code': <LuMapPin className='text-primary' />,
    'Tax Name': <LuFileSignature className='text-primary' />,
    Rate: <LuBadgePercent className='text-primary' />,
    Priority: <LuArrowUpNarrowWide className='text-primary' />,
  }

  return (
    <div>
      <LoadingSection isLoading={isLoading}>
        <Title backBtn customTitle='View' />

        <section className='acc_user animate-in fade-in duration-500'>
          <div className='relative w-full bg-card border border-border rounded-2xl shadow-sm overflow-hidden'>
            {/* Header Action Bar */}
            <div className='flex justify-between items-center px-6  border-b border-border bg-muted/30'>
              <h3 className='text-sm font-bold text-foreground flex items-center gap-2'>
                <div className='w-2 h-2 rounded-full bg-primary' />
                Tax Configuration Details
              </h3>

              <div className='flex items-center gap-1'>
                <ToolTip label='Edit'>
                  <NavLink
                    to={`/setting/tax/edit/${id}`}
                    className='p-2 rounded-xl text-primary hover:bg-primary/10 transition-all duration-200'
                  >
                    <FaRegEdit size={18} />
                  </NavLink>
                </ToolTip>

                <ToolTip label='Delete'>
                  <button
                    onClick={() => deleteModalhandler(id)}
                    className='p-2 rounded-xl text-destructive hover:bg-destructive/10 transition-all duration-200'
                  >
                    <FiTrash size={18} />
                  </button>
                </ToolTip>
              </div>
            </div>

            {/* Details Grid */}
            <div className='p-6 md:p-8'>
              <div className='grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-8'>
                {taxDetailsFields.map((detail, index) => (
                  <div key={index} className='flex items-center gap-4 group'>
                    {/* Logo/Symbol Container */}
                    <div className='flex-shrink-0 w-10 h-10 rounded-xl bg-primary/5 border border-primary/10 flex items-center justify-center transition-colors group-hover:bg-primary/10'>
                      {fieldIcons[detail.label] || (
                        <LuFileSignature className='text-primary' />
                      )}
                    </div>

                    <div className='flex-1 min-w-0'>
                      <h5 className='text-[11px] font-bold uppercase tracking-wider text-muted-foreground/60 mb-0.5'>
                        {detail.label}
                      </h5>
                      <div className='text-sm font-semibold text-foreground truncate capitalize'>
                        {detail.value}
                        {detail.label === 'Rate' && '%'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {deleteUserModel && (
              <DeleteUpdateModal
                closeModal={closeModal}
                isLoading={isSubmitting}
                onSubmit={submitdeletehandler}
                message={
                  'Are you sure you want to delete this tax configuration?'
                }
              />
            )}
          </div>
        </section>
      </LoadingSection>
    </div>
  )
}

export default View
