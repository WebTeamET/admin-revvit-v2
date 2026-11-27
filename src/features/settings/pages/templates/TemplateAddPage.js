import React, { Fragment, useState } from 'react'
import { Field, FormikProvider, useFormik, ErrorMessage } from 'formik'
import { useNavigate } from 'react-router-dom'

import { settingsApi } from 'features/settings/api/settingsApi'
import { handleRequestError } from 'utils/handleRequestError'

import Input from 'ui/Input'
import Title from 'ui/Title'
import Toast from 'ui/Toast'
import { templateSchema } from 'utils/formSchemas'

const Add = () => {
  const navigate = useNavigate()
  const [previewHTML, setPreviewHTML] = useState('')
  const [activeTab, setActiveTab] = useState('editor') // 'editor' or 'preview'

  const handleSubmit = async (values, { resetForm }) => {
    try {
      const response = await settingsApi.createTemplate(values)

      if (response.data.success) {
        Toast({
          message:
            response.data.message || 'Template has been created successfully!',
          type: 'success',
        })
        resetForm()
        navigate('/setting/template/all')
      }
    } catch (error) {
      handleRequestError(error)
    }
  }

  const formik = useFormik({
    validationSchema: templateSchema,
    onSubmit: (values, formikHelpers) => handleSubmit(values, formikHelpers),
    initialValues: {
      from_name: '',
      from_email: '',
      subject: '',
      type: '',
      html: '',
    },
    validateOnBlur: false,
  })

  const { isSubmitting } = formik

  return (
    <Fragment>
      <div className='mb-6'>
        <Title backBtn customTitle='Add Email Template' />
      </div>

      <FormikProvider value={formik}>
        <form
          onSubmit={formik.handleSubmit}
          className='w-full animate-in fade-in duration-500'
        >
          <div className='flex flex-col w-full gap-8'>
            {/* Main Container Card */}
            <div className='w-full bg-card border border-border rounded-2xl shadow-sm overflow-hidden flex flex-col'>
              {/* Header Section */}
              <div className='flex flex-col sm:flex-row justify-between items-center px-6 py-5 border-b border-border bg-muted/20 gap-4'>
                <div className='flex items-center gap-3'>
                  <div className='flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary'>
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
                      className='lucide lucide-plus-circle'
                    >
                      <circle cx='12' cy='12' r='10' />
                      <path d='M8 12h8' />
                      <path d='M12 8v8' />
                    </svg>
                  </div>
                  <div>
                    <h3 className='text-base font-bold text-foreground'>
                      Create Template
                    </h3>
                    <p className='text-[11px] text-muted-foreground font-medium uppercase tracking-wider'>
                      Setup a new email communication style
                    </p>
                  </div>
                </div>
              </div>

              <div className='p-6 lg:p-10 flex flex-col flex-1'>
                {/* Metadata Grid (Always Visible) */}
                <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8'>
                  <div className='w-full'>
                    <Field
                      name='from_name'
                      label='From Name'
                      placeholder='Enter sender name'
                      component={Input}
                      className='w-full bg-background border-border rounded-xl h-12 px-4 text-sm outline-none'
                      required={true}
                    />
                  </div>
                  <div className='w-full'>
                    <Field
                      name='from_email'
                      label='From Email'
                      placeholder='sender@example.com'
                      component={Input}
                      className='w-full bg-background border-border rounded-xl h-12 px-4 text-sm outline-none'
                      required={true}
                    />
                  </div>
                  <div className='w-full'>
                    <Field
                      name='type'
                      label='Template Type'
                      placeholder='e.g. Welcome Email'
                      component={Input}
                      className='w-full bg-background border-border rounded-xl h-12 px-4 text-sm outline-none'
                      required={true}
                    />
                  </div>
                  <div className='md:col-span-2 lg:col-span-3'>
                    <Field
                      name='subject'
                      label='Subject Line'
                      placeholder='Enter email subject'
                      component={Input}
                      className='w-full bg-background border-border rounded-xl h-12 px-4 text-sm outline-none'
                      required={true}
                    />
                  </div>
                </div>

                {/* Tab Toggles */}
                <div className='flex bg-background/50 border border-border p-1 rounded-t-xl w-fit'>
                  <button
                    type='button'
                    onClick={() => setActiveTab('editor')}
                    className={`flex items-center gap-2 px-6 py-2 rounded-lg text-xs font-bold transition-all ${
                      activeTab === 'editor'
                        ? 'bg-card text-primary shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <svg
                      xmlns='http://www.w3.org/2000/svg'
                      width='14'
                      height='14'
                      viewBox='0 0 24 24'
                      fill='none'
                      stroke='currentColor'
                      strokeWidth='2.5'
                      strokeLinecap='round'
                      strokeLinejoin='round'
                    >
                      <polyline points='16 18 22 12 16 6' />
                      <polyline points='8 6 2 12 8 18' />
                    </svg>
                    Editor
                  </button>
                  <button
                    type='button'
                    onClick={() => setActiveTab('preview')}
                    className={`flex items-center gap-2 px-6 py-2 rounded-lg text-xs font-bold transition-all ${
                      activeTab === 'preview'
                        ? 'bg-card text-primary shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <svg
                      xmlns='http://www.w3.org/2000/svg'
                      width='14'
                      height='14'
                      viewBox='0 0 24 24'
                      fill='none'
                      stroke='currentColor'
                      strokeWidth='2.5'
                      strokeLinecap='round'
                      strokeLinejoin='round'
                    >
                      <path d='M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z' />
                      <circle cx='12' cy='12' r='3' />
                    </svg>
                    Preview
                  </button>
                </div>

                {/* Workspace Area: Fixed Height for Iframe Filling */}
                <div className='relative border border-border rounded-b-xl rounded-tr-xl bg-background min-h-[600px] h-[700px] overflow-hidden'>
                  {activeTab === 'editor' ? (
                    /* EDITOR VIEW */
                    <div className='h-full flex flex-col animate-in fade-in slide-in-from-left-4 duration-300'>
                      <Field
                        component='textarea'
                        className='flex-1 w-full bg-transparent p-6 text-sm font-mono text-foreground outline-none resize-none leading-relaxed'
                        name='html'
                        placeholder='Add your HTML here to preview...'
                        onChange={(e) => {
                          formik.handleChange(e)
                          setPreviewHTML(e.target.value)
                        }}
                      />
                      <div className='p-3 border-t border-border bg-muted/10 flex justify-between items-center'>
                        <ErrorMessage
                          name='html'
                          component='div'
                          className='text-[11px] font-bold text-destructive px-2'
                        />
                        <span className='text-[10px] font-bold text-muted-foreground/40 uppercase tracking-widest'>
                          Source Code Editor
                        </span>
                      </div>
                    </div>
                  ) : (
                    /* PREVIEW VIEW */
                    <div className='h-full flex flex-col animate-in fade-in slide-in-from-right-4 duration-300 bg-muted/20 p-4'>
                      <div className='flex-1 w-full max-w-5xl mx-auto bg-white rounded-lg shadow-2xl border border-border overflow-hidden flex flex-col'>
                        <iframe
                          title='html-preview'
                          id='html-preview-iframe'
                          className='flex-1 w-full border-none bg-white'
                          srcDoc={previewHTML}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Action */}
                <div className='mt-8 pt-6 border-t border-border flex justify-end'>
                  <button
                    type='submit'
                    className='inline-flex items-center justify-center px-12 h-12 bg-primary text-primary-foreground font-bold rounded-xl shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all disabled:opacity-50'
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <div className='h-5 w-5 animate-spin rounded-full border-2 border-solid border-primary-foreground border-t-transparent' />
                    ) : (
                      'Create Template'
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
