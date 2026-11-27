import React, { useEffect, useState } from 'react'
import { Field, FormikProvider, useFormik } from 'formik'

import { settingsApi } from 'features/settings/api/settingsApi'
import { handleRequestError } from 'utils/handleRequestError'

import Title from 'ui/Title'
import Input from 'ui/Input'
import Toast from 'ui/Toast'
import LoadingSection from 'ui/LoadingSection'

import { Icons } from 'ui/Icons'
import { offerTimeFrameSchema } from 'utils/formSchemas'

const { FaRegEdit } = Icons

const Edit = () => {
  const [isLoading, setIsLoading] = useState(false)

  // Existing States
  const [editMode, setEditMode] = useState(false)
  const [timeframe, setTimeframe] = useState()

  const [editModeLTB, setEditModeLTB] = useState(false)
  const [ltbTimeframe, setLtbTimeframe] = useState()

  const fetchTimeline = async () => {
    setIsLoading(true)
    try {
      const response = await settingsApi.offerTimeframe()
      if (response.data.success) {
        setTimeframe(response.data.offer_time)
        formik.setFieldValue('timeframe', response.data.offer_time)
      }

      const responseLTB = await settingsApi.launchToBuyTimeframe()
      if (responseLTB.data.success) {
        setLtbTimeframe(responseLTB.data.launch_to_buy_offer_time)
        formikLTB.setFieldValue(
          'timeframe',
          responseLTB.data.launch_to_buy_offer_time,
        )
      }

      setIsLoading(false)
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
      const response = await settingsApi.saveOfferTimeframe(values)
      if (response.data.success) {
        Toast({
          message: response.data.message || 'Timeframe saved successfully!',
          type: 'success',
        })
        fetchTimeline()
        setEditMode(false)
      }
    } catch (error) {
      handleRequestError(error)
    }
  }

  const handleSubmitLTB = async (values) => {
    try {
      const response = await settingsApi.saveLaunchToBuyTimeframe(values)
      if (response.data.success) {
        Toast({
          message:
            response.data.message ||
            'Launch-to-Buy timeframe saved successfully!',
          type: 'success',
        })
        fetchTimeline()
        setEditModeLTB(false)
      }
    } catch (error) {
      handleRequestError(error)
    }
  }

  const formik = useFormik({
    validationSchema: offerTimeFrameSchema,
    onSubmit: handleSubmit,
    initialValues: { timeframe: '' },
    validateOnBlur: false,
  })

  const formikLTB = useFormik({
    validationSchema: offerTimeFrameSchema,
    onSubmit: handleSubmitLTB,
    initialValues: { timeframe: '' },
    validateOnBlur: false,
  })

  return (
    <div>
      <Title backBtn customTitle='Settings' />
      <LoadingSection isLoading={isLoading}>
        <div className='flex gap-6 flex-wrap'>
          {/* BOX 1: Offer Time Frame */}
          <div
            className={`relative flex flex-col gap-y-3 p-6 rounded-2xl border transition-all duration-300 sm:min-w-[377px] min-w-[280px] ${editMode ? 'bg-card border-primary/40 shadow-lg shadow-primary/10' : 'bg-card border-border hover:border-primary/20 shadow-sm'}`}
          >
            <div className='flex items-center justify-between'>
              <span className='text-[11px] font-bold uppercase tracking-widest text-muted-foreground/70'>
                Offer Time Frame
              </span>

              {/* Toggle Logic: Swaps between Edit Icon and Update Text */}
              {!editMode ? (
                <button
                  type='button'
                  className='p-1.5 rounded-lg text-primary hover:bg-primary/10 transition-colors'
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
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
                    form='offer-form-inner' // Matches the form ID below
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
                    {timeframe}
                  </span>
                  <span className='text-sm font-medium text-muted-foreground'>
                    min
                  </span>
                </div>
              ) : (
                <div className='w-full animate-in fade-in zoom-in-95 duration-200'>
                  <FormikProvider value={formik}>
                    <form
                      id='offer-form-inner'
                      onSubmit={(e) => {
                        e.preventDefault()
                        formik.handleSubmit(e)
                      }}
                      className='w-full'
                    >
                      <Field
                        name='timeframe'
                        type='number'
                        autoFocus
                        placeholder='00'
                        component={Input}
                      />
                    </form>
                  </FormikProvider>
                </div>
              )}
            </div>
          </div>

          {/* BOX 2: Launch-to-Buy Time Frame */}
          <div
            className={`relative flex flex-col gap-y-3 p-6 rounded-2xl border transition-all duration-300 sm:min-w-[377px] min-w-[280px] ${editModeLTB ? 'bg-card border-primary/40 shadow-lg shadow-primary/10' : 'bg-card border-border hover:border-primary/20 shadow-sm'}`}
          >
            <div className='flex items-center justify-between'>
              <span className='text-[11px] font-bold uppercase tracking-widest text-muted-foreground/70'>
                Launch-to-Buy Time Frame
              </span>

              {!editModeLTB ? (
                <button
                  type='button'
                  className='p-1.5 rounded-lg text-primary hover:bg-primary/10 transition-colors'
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    setEditModeLTB(true)
                  }}
                >
                  <FaRegEdit size={18} />
                </button>
              ) : (
                <div className='flex gap-3 items-center'>
                  <button
                    type='button'
                    className='text-[10px] font-bold text-muted-foreground uppercase hover:text-foreground'
                    onClick={() => setEditModeLTB(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type='submit'
                    form='ltb-form-inner'
                    disabled={formikLTB.isSubmitting}
                    className='text-[10px] font-bold text-primary uppercase hover:text-primary/80 disabled:opacity-50 tracking-wider'
                  >
                    {formikLTB.isSubmitting ? 'Saving...' : 'Update'}
                  </button>
                </div>
              )}
            </div>

            <div className='flex items-center min-h-[48px]'>
              {!editModeLTB ? (
                <div className='flex items-baseline gap-1 animate-in fade-in slide-in-from-left-2 duration-300'>
                  <span className='text-3xl font-bold text-foreground tracking-tight'>
                    {ltbTimeframe}
                  </span>
                  <span className='text-sm font-medium text-muted-foreground'>
                    min
                  </span>
                </div>
              ) : (
                <div className='w-full animate-in fade-in zoom-in-95 duration-200'>
                  <FormikProvider value={formikLTB}>
                    <form
                      id='ltb-form-inner'
                      onSubmit={(e) => {
                        e.preventDefault()
                        formikLTB.handleSubmit(e)
                      }}
                      className='w-full'
                    >
                      <Field
                        name='timeframe'
                        type='number'
                        autoFocus
                        placeholder='00'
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

export default Edit
