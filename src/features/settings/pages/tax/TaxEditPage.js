import React, { Fragment, useEffect, useState } from 'react'
import { Field, FormikProvider, useFormik } from 'formik'

import { NavLink, useNavigate, useParams } from 'react-router-dom'

import { settingsApi } from 'features/settings/api/settingsApi'
import { handleRequestError } from 'utils/handleRequestError'

import Title from 'ui/Title'
import Input from 'ui/Input'
import Select from 'ui/Select'
import Toast from 'ui/Toast'
import DeleteUpdateModal from 'ui/DeleteUpdateModal'
import ToolTip from 'ui/ToolTip'
import LoadingSection from 'ui/LoadingSection'

import { Icons } from 'ui/Icons'
import { taxSchema } from 'utils/formSchemas'
import useOptions from 'hooks/useOptions'

const { FiTrash, FaRegEye } = Icons

const Edit = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const { province: provinceList } = useOptions()
  const [isLoading, setIsLoading] = useState(false)

  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteUserModel, setDeleteUserModel] = useState('')

  const fetchData = async () => {
    setIsLoading(true)
    try {
      const response = await settingsApi.taxDetails(id)
      if (response.data.success) {
        formik.setValues({
          ...formik.values,
          ...response?.data?.taxDetails,
        })
        setIsLoading(false)
      }
    } catch (error) {
      setIsLoading(false)
      handleRequestError(error)
    }
  }
  useEffect(() => {
    fetchData()
  }, [id])

  const handleSubmit = async (values) => {
    setIsLoading(true)

    try {
      const response = await settingsApi.updateTax(id, values)

      setIsLoading(false)
      if (response.data.success) {
        Toast({
          message: response.data.message || 'Tax updated successfully!',
          type: 'success',
        })
        navigate('/setting/tax/all')
      }
    } catch (error) {
      setIsLoading(false)
      handleRequestError(error)
    }
  }

  const formik = useFormik({
    validationSchema: taxSchema,
    onSubmit: handleSubmit,
    initialValues: {
      state_code: '',
      tax_name: '',
      rate: '',
      priority: '',
    },
    validateOnBlur: false,
  })

  const { isSubmitting } = formik

  const submitdeletehandler = async () => {
    setIsDeleting(true)

    try {
      const response = await settingsApi.removeTax(deleteUserModel)
      Toast({
        message: response.data.message || 'User deleted successfully',
        type: 'success',
      })

      setIsDeleting(false)

      setDeleteUserModel('')
      navigate('/setting/tax/all')
    } catch (error) {
      setIsDeleting(false)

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

  return (
    <Fragment>
      <LoadingSection isLoading={isLoading}>
        <Title backBtn customTitle='Edit' />
        <FormikProvider value={formik}>
          <form
            onSubmit={formik.handleSubmit}
            className='w-full animate-in fade-in duration-500'
          >
            <div className='flex flex-col w-full gap-8'>
              {/* Main Form Card */}
              <div className='w-full bg-card border border-border rounded-2xl shadow-sm overflow-hidden'>
                {/* Header Section matching the dashboard module style */}
                <div className='flex justify-between items-center px-6 py-4 border-b border-border bg-muted/20'>
                  <h3 className='text-sm font-bold text-foreground flex items-center gap-2'>
                    <div className='w-2 h-2 rounded-full bg-primary' />
                    Edit Tax Configuration
                  </h3>

                  <div className='flex items-center gap-1'>
                    <ToolTip label='View Details'>
                      <NavLink
                        to={`/setting/tax/view/${id}`}
                        className='p-2 rounded-xl text-primary hover:bg-primary/10 transition-all duration-200'
                      >
                        <FaRegEye size={18} />
                      </NavLink>
                    </ToolTip>
                    <ToolTip label='Delete'>
                      <button
                        type='button'
                        onClick={() => deleteModalhandler(id)}
                        className='p-2 rounded-xl text-destructive hover:bg-destructive/10 transition-all duration-200'
                      >
                        <FiTrash size={18} />
                      </button>
                    </ToolTip>
                  </div>
                </div>

                {/* Form Fields Grid */}
                <div className='p-8 lg:p-10'>
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6'>
                    {/* Tax Name */}
                    <div className='w-full'>
                      <Field
                        name='tax_name'
                        label='Tax Name'
                        placeholder='Enter tax name (e.g. PST)'
                        component={Input}
                        required={true}
                        className='w-full bg-background border-border rounded-xl h-12 px-4 focus:ring-2 focus:ring-primary/20 transition-all text-sm'
                      />
                    </div>

                    {/* Rate */}
                    <div className='w-full'>
                      <Field
                        name='rate'
                        type='number'
                        label='Rate (%)'
                        placeholder='0.00'
                        component={Input}
                        required={true}
                        inputMode='decimal'
                        onKeyPress={(e) => {
                          const keyCode = e.keyCode || e.which
                          const keyValue = String.fromCharCode(keyCode)
                          const isValid = /\d|\./.test(keyValue)
                          if (!isValid) {
                            e.preventDefault()
                          }
                        }}
                        className='w-full bg-background border-border rounded-xl h-12 px-4 focus:ring-2 focus:ring-primary/20 transition-all text-sm'
                      />
                    </div>

                    {/* Province Select */}
                    <div className='w-full'>
                      <Field
                        name='state_code'
                        label='Province'
                        placeholder='Select Province'
                        component={Select}
                        options={provinceList}
                        required={true}
                        value={provinceList.find(
                          (option) => option.value === formik.values.state_code,
                        )}
                      />
                    </div>

                    {/* Priority */}
                    <div className='w-full'>
                      <Field
                        name='priority'
                        type='number'
                        label='Priority'
                        placeholder='Order (e.g. 1)'
                        component={Input}
                        required={true}
                        inputMode='numeric'
                        onKeyPress={(e) => {
                          const keyCode = e.keyCode || e.which
                          const keyValue = String.fromCharCode(keyCode)
                          if (/\D/.test(keyValue)) {
                            e.preventDefault()
                          }
                        }}
                        className='w-full bg-background border-border rounded-xl h-12 px-4 focus:ring-2 focus:ring-primary/20 transition-all text-sm'
                      />
                    </div>
                  </div>

                  {/* Footer Action */}
                  <div className='mt-10 pt-6 border-t border-border flex justify-end'>
                    <button
                      type='submit'
                      className='inline-flex items-center justify-center gap-2 px-8 h-11 bg-primary text-primary-foreground font-bold rounded-xl shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all disabled:opacity-50'
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <div className='h-5 w-5 animate-spin rounded-full border-2 border-solid border-primary-foreground border-t-transparent' />
                      ) : (
                        'Update Configuration'
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {deleteUserModel && (
              <DeleteUpdateModal
                closeModal={closeModal}
                isLoading={isDeleting}
                onSubmit={submitdeletehandler}
                message={
                  'Are you sure you want to delete this tax configuration?'
                }
              />
            )}
          </form>
        </FormikProvider>
      </LoadingSection>
    </Fragment>
  )
}

export default Edit
