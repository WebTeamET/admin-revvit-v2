import React, { Fragment } from 'react'
import { Field, FormikProvider, useFormik } from 'formik'

import { useNavigate } from 'react-router-dom'
import Title from 'ui/Title'

import { settingsApi } from 'features/settings/api/settingsApi'
import { handleRequestError } from 'utils/handleRequestError'

import Input from 'ui/Input'
import Select from 'ui/Select'
import Toast from 'ui/Toast'
import { taxSchema } from 'utils/formSchemas'
import useOptions from 'hooks/useOptions'

const Add = () => {
  const navigate = useNavigate()
  const { province: provinceList } = useOptions()

  const handleSubmit = async (values, { resetForm }) => {
    try {
      const response = await settingsApi.createTax(values)

      if (response.data.success) {
        Toast({
          message: response.data.message || 'Tax created successfully!',
          type: 'success',
        })
        resetForm()
        navigate('/setting/tax/all')
      }
    } catch (error) {
      handleRequestError(error)
    }
  }
  const formik = useFormik({
    validationSchema: taxSchema,
    onSubmit: (values, formikHelpers) => handleSubmit(values, formikHelpers),
    initialValues: {
      state_code: '',
      tax_name: '',
      rate: '',
      priority: '',
    },
    validateOnBlur: false,
  })

  const { isSubmitting } = formik
  return (
    <Fragment>
      <Title backBtn customTitle='Add' />
      <FormikProvider value={formik}>
        <form
          onSubmit={formik.handleSubmit}
          className='w-full animate-in fade-in duration-500'
        >
          <div className='flex flex-col w-full gap-8'>
            {/* Main Form Card Container */}
            <div className='w-full bg-card border border-border rounded-2xl shadow-sm overflow-hidden'>
              {/* Header Section: Consistent with the "Tax Details" and "Users" modules */}
              <div className='flex items-center gap-3 px-6 py-5 border-b border-border bg-muted/20'>
                <div className='flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary'>
                  <svg
                    xmlns='http://www.w3.org/2000/svg'
                    width='20'
                    height='20'
                    viewBox='0 0 24 24'
                    fill='none'
                    stroke='currentColor'
                    strokeWidth='2'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    className='lucide lucide-receipt-cent'
                  >
                    <path d='M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z' />
                    <path d='M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0' />
                    <path d='M12 9v6' />
                  </svg>
                </div>
                <div>
                  <h3 className='text-base font-bold text-foreground'>
                    Add Tax Configuration
                  </h3>
                  <p className='text-[11px] text-muted-foreground font-medium uppercase tracking-wider'>
                    Setup new provincial tax rules
                  </p>
                </div>
              </div>

              {/* Form Fields Grid */}
              <div className='p-8 lg:p-10'>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-8'>
                  {/* Tax Name Field */}
                  <div className='w-full'>
                    <Field
                      name='tax_name'
                      label='Tax Name'
                      placeholder='Tax Name'
                      component={Input}
                      required={true}
                      className='w-full bg-background border-border rounded-xl h-12 px-4 focus:ring-2 focus:ring-primary/20 transition-all text-sm outline-none'
                    />
                  </div>

                  {/* Rate Field */}
                  <div className='w-full'>
                    <Field
                      name='rate'
                      type='number'
                      label='Rate (%)'
                      placeholder='0.00'
                      component={Input}
                      required={true}
                      inputMode='numeric'
                      onKeyPress={(e) => {
                        const keyCode = e.keyCode || e.which
                        const keyValue = String.fromCharCode(keyCode)
                        const isValid = /\d|\./.test(keyValue)
                        if (!isValid) {
                          e.preventDefault()
                        }
                      }}
                      className='w-full bg-background border-border rounded-xl h-12 px-4 focus:ring-2 focus:ring-primary/20 transition-all text-sm outline-none'
                    />
                  </div>

                  {/* Province/State Select */}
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

                  {/* Priority Field */}
                  <div className='w-full'>
                    <Field
                      name='priority'
                      type='number'
                      label='Priority'
                      placeholder='priority'
                      component={Input}
                      required={true}
                      pattern='[0-9]*'
                      title='Please enter only numbers'
                      inputMode='numeric'
                      onKeyPress={(e) => {
                        const keyCode = e.keyCode || e.which
                        const keyValue = String.fromCharCode(keyCode)
                        if (/\D/.test(keyValue)) {
                          e.preventDefault()
                        }
                      }}
                      className='w-full bg-background border-border rounded-xl h-12 px-4 focus:ring-2 focus:ring-primary/20 transition-all text-sm outline-none'
                    />
                  </div>
                </div>

                {/* Action Footer */}
                <div className='mt-10 pt-6 border-t border-border flex justify-end items-center gap-4'>
                  <button
                    type='button'
                    onClick={() => formik.resetForm()}
                    className='text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors'
                  >
                    Clear Form
                  </button>

                  <button
                    type='submit'
                    className='inline-flex items-center justify-center px-10 h-11 bg-primary text-primary-foreground font-bold rounded-xl shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all disabled:opacity-50'
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <div className='h-5 w-5 animate-spin rounded-full border-2 border-solid border-primary-foreground border-t-transparent' />
                    ) : (
                      'Add Configuration'
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
      </FormikProvider>
    </Fragment>
  )
}

export default Add
