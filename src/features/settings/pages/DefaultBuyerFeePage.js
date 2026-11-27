import React, { useEffect, useState } from 'react'
import { Field, FormikProvider, useFormik } from 'formik'
import * as Yup from 'yup'

import { settingsApi } from 'features/settings/api/settingsApi'
import { handleRequestError } from 'utils/handleRequestError'

import Title from 'ui/Title'
import Input from 'ui/Input'
import Toast from 'ui/Toast'
import LoadingSection from 'ui/LoadingSection'

import { Icons } from 'ui/Icons'

const { FaRegEdit } = Icons

const validationSchema = Yup.object().shape({
  default_fee: Yup.number().required('Default fee is required'),
})

const DefaultBuyerFee = () => {
  const [isLoading, setIsLoading] = useState(true) // Start with true to match fetch logic
  const [editMode, setEditMode] = useState(false)
  const [defaultBuyerFee, setDefaultBuyerFee] = useState()

  const fetchTimeline = async () => {
    try {
      const response = await settingsApi.defaultBuyerFees()

      if (response.data.success) {
        setDefaultBuyerFee(response.data.default_fee)
        formik.setFieldValue('default_fee', response.data.default_fee)
        setIsLoading(false)
      }
    } catch (error) {
      setIsLoading(false)
      handleRequestError(error)
    }
  }

  useEffect(() => {
    fetchTimeline()
  }, [])

  const handleSubmit = async (values) => {
    try {
      const response = await settingsApi.saveDefaultBuyerFees(values)

      if (response.data.success) {
        Toast({
          message:
            response.data.message || 'Default buyer fee saved successfully!',
          type: 'success',
        })
        fetchTimeline()
        setEditMode(false)
      }
    } catch (error) {
      handleRequestError(error)
    }
  }

  const formik = useFormik({
    validationSchema: validationSchema,
    onSubmit: handleSubmit,
    initialValues: {
      default_fee: '',
    },
    validateOnBlur: false,
  })

  return (
    <div>
      <Title backBtn customTitle='Buyer Fee' />

      <LoadingSection isLoading={isLoading}>
        <div className='flex gap-6 flex-wrap'>
          {/* Main Card Box */}
          <div
            className={`relative flex flex-col gap-y-3 p-6 rounded-2xl border transition-all duration-300 sm:min-w-[377px] min-w-[280px] ${editMode ? 'bg-card border-primary/40 shadow-lg shadow-primary/10' : 'bg-card border-border hover:border-primary/20 shadow-sm'}`}
          >
            <div className='flex items-center justify-between'>
              <span className='text-[11px] font-bold uppercase tracking-widest text-muted-foreground/70'>
                Default Buyer Fee
              </span>

              {/* Toggle Logic: Swaps between Edit Icon and Action Buttons */}
              {!editMode ? (
                <button
                  type='button'
                  className='p-1.5 rounded-lg text-primary hover:bg-primary/10 transition-colors'
                  onClick={(e) => {
                    e.preventDefault()
                    setEditMode(true)
                  }}
                >
                  <FaRegEdit size={18} />
                </button>
              ) : (
                <div className='flex gap-3 items-center'>
                  <button
                    type='button'
                    className='text-[10px] font-bold text-muted-foreground uppercase hover:text-foreground'
                    onClick={() => setEditMode(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type='submit'
                    form='buyer-fee-form' // Connects to the form below
                    disabled={formik.isSubmitting}
                    className='text-[10px] font-bold text-primary uppercase hover:text-primary/80 disabled:opacity-50 tracking-wider'
                  >
                    {formik.isSubmitting ? 'Saving...' : 'Update'}
                  </button>
                </div>
              )}
            </div>

            <div className='flex items-center min-h-[48px]'>
              {!editMode ? (
                <div className='flex items-baseline gap-1 animate-in fade-in slide-in-from-left-2 duration-300'>
                  <span className='text-3xl font-bold text-foreground tracking-tight'>
                    {defaultBuyerFee}
                  </span>
                  <span className='text-sm font-medium text-muted-foreground'>
                    CA $
                  </span>
                </div>
              ) : (
                <div className='w-full animate-in fade-in zoom-in-95 duration-200'>
                  <FormikProvider value={formik}>
                    <form
                      id='buyer-fee-form'
                      onSubmit={(e) => {
                        e.preventDefault()
                        formik.handleSubmit(e)
                      }}
                      className='w-full'
                    >
                      <Field
                        name='default_fee'
                        type='number'
                        autoFocus
                        placeholder='0.00'
                        component={Input}
                      />
                    </form>
                  </FormikProvider>
                </div>
              )}
            </div>
          </div>
        </div>
      </LoadingSection>
    </div>
  )
}

export default DefaultBuyerFee
