import React, { Fragment, useState, useEffect } from 'react'
import { ErrorMessage, Field, FormikProvider, useFormik } from 'formik'
import { useNavigate, useParams } from 'react-router-dom'

import { settingsApi } from 'features/settings/api/settingsApi'
import { handleRequestError } from 'utils/handleRequestError'

import Input from 'ui/Input'
import Title from 'ui/Title'
import Toast from 'ui/Toast'
import DeleteUpdateModal from 'ui/DeleteUpdateModal'
import ToolTip from 'ui/ToolTip'
import LoadingSection from 'ui/LoadingSection'

import { Icons } from 'ui/Icons'
import { templateSchema } from 'utils/formSchemas'

const { FiTrash } = Icons

const Edit = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const [isLoading, setIsLoading] = useState(false)
  const [previewHTML, setPreviewHTML] = useState('')

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deleteUserModel, setDeleteUserModel] = useState('')
  const [activeTab, setActiveTab] = useState('editor')

  const fetchTemplateDetails = async () => {
    setIsLoading(true)
    try {
      const response = await settingsApi.templateDetails(id)
      setIsLoading(false)
      if (response.data.success) {
        formik.setValues({
          ...formik.values,
          ...response?.data?.templateDetails,
        })
        setPreviewHTML(response?.data?.templateDetails?.html)
      }
    } catch (error) {
      setIsLoading(false)
      handleRequestError(error)
    }
  }

  useEffect(() => {
    fetchTemplateDetails()
  }, [id])

  const handleSubmit = async (values, { resetForm }) => {
    setIsLoading(true)
    try {
      const response = await settingsApi.updateTemplate(id, values)
      setIsLoading(false)
      if (response.data.success) {
        Toast({
          message:
            response.data.message || 'Template details updated successfully!',
          type: 'success',
        })
        resetForm()
        navigate('/setting/template/all')
      }
    } catch (error) {
      setIsLoading(false)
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

  const submitdeletehandler = async () => {
    setIsSubmitting(true)

    try {
      const response = await settingsApi.removeTemplate(deleteUserModel)
      Toast({
        message: response.data.message || 'Template deleted successfully',
        type: 'success',
      })

      setIsSubmitting(false)

      setDeleteUserModel('')
      navigate('/setting/template/all')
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

  const handleHTMLChange = (e) => {
    const htmlContent = e.target.value
    setPreviewHTML(htmlContent)
    formik.setFieldValue('html', htmlContent)
  }

  return (
    <Fragment>
      <LoadingSection isLoading={isLoading}>
        <div className='mb-6'>
          <Title backBtn customTitle='Edit Email Template' />
        </div>

        <FormikProvider value={formik}>
          <form
            onSubmit={formik.handleSubmit}
            className='w-full animate-in fade-in duration-500'
          >
            <div className='flex flex-col w-full gap-8'>
              <div className='w-full bg-card border border-border rounded-2xl shadow-sm overflow-hidden flex flex-col'>
                {/* Header */}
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
                        className='lucide lucide-code-2'
                      >
                        <path d='m18 16 4-4-4-4' />
                        <path d='m6 8-4 4 4 4' />
                        <path d='m14.5 4-5 16' />
                      </svg>
                    </div>
                    <div>
                      <h3 className='text-base font-bold text-foreground'>
                        Template Editor
                      </h3>
                      <p className='text-[11px] text-muted-foreground font-medium uppercase tracking-wider'>
                        Design and refine email communications
                      </p>
                    </div>
                  </div>

                  <div className='flex items-center gap-2'>
                    <ToolTip label='Delete Template'>
                      <button
                        type='button'
                        onClick={() => deleteModalhandler(id)}
                        className='p-2.5 rounded-xl text-destructive hover:bg-destructive/10 transition-all duration-200'
                      >
                        <FiTrash size={18} />
                      </button>
                    </ToolTip>
                  </div>
                </div>

                <div className='p-6 lg:p-10 flex flex-col flex-1'>
                  {/* Metadata Grid */}
                  <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8'>
                    <Field
                      name='from_name'
                      label='Sender Name'
                      component={Input}
                      required
                      className='w-full bg-background border-border rounded-xl h-12 px-4 text-sm outline-none'
                    />
                    <Field
                      name='from_email'
                      label='Sender Email'
                      component={Input}
                      required
                      className='w-full bg-background border-border rounded-xl h-12 px-4 text-sm outline-none'
                    />
                    <Field
                      name='type'
                      label='Type'
                      component={Input}
                      required
                      className='w-full bg-background border-border rounded-xl h-12 px-4 text-sm outline-none'
                    />
                    <div className='md:col-span-2 lg:col-span-3'>
                      <Field
                        name='subject'
                        label='Subject Line'
                        component={Input}
                        required
                        className='w-full bg-background border-border rounded-xl h-12 px-4 text-sm outline-none'
                      />
                    </div>
                  </div>

                  {/* Tabs Toggle */}
                  <div className='flex bg-background/50 border border-border p-1 rounded-t-xl w-fit'>
                    <button
                      type='button'
                      onClick={() => setActiveTab('editor')}
                      className={`flex items-center gap-2 px-6 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === 'editor' ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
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
                      className={`flex items-center gap-2 px-6 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === 'preview' ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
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

                  {/* Toggleable Content Area with FIXED HEIGHT */}
                  <div className='relative border border-border rounded-b-xl rounded-tr-xl bg-background min-h-[600px] h-[700px] overflow-hidden'>
                    {activeTab === 'editor' ? (
                      <div className='h-full flex flex-col animate-in fade-in slide-in-from-left-4 duration-300'>
                        <Field
                          component='textarea'
                          className='flex-1 w-full bg-transparent p-6 text-sm font-mono text-foreground outline-none resize-none leading-relaxed'
                          name='html'
                          placeholder='Paste your email HTML here...'
                          onChange={handleHTMLChange}
                          value={formik.values.html}
                        />
                        <div className='p-3 border-t border-border bg-muted/10 flex justify-between items-center'>
                          <ErrorMessage
                            name='html'
                            component='div'
                            className='text-[11px] font-bold text-destructive px-2'
                          />
                          <span className='text-[10px] font-bold text-muted-foreground/40 uppercase tracking-widest'>
                            HTML5 Source Mode
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className='h-full flex flex-col animate-in fade-in slide-in-from-right-4 duration-300 bg-muted/20 p-4'>
                        {/* Device Frame Simulation */}
                        <div className='flex-1 w-full max-w-5xl mx-auto bg-white rounded-lg shadow-2xl border border-border overflow-hidden flex flex-col'>
                          {/* The IFRAME now fills 100% of this container */}
                          <iframe
                            title='html-preview'
                            id='html-preview-iframe'
                            className='flex-1 w-full border-none'
                            srcDoc={previewHTML}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Footer Action */}
                  <div className='mt-8 pt-6 border-t border-border flex justify-end items-center gap-4'>
                    <span className='text-xs text-muted-foreground italic'>
                      Changes are saved to the database on update.
                    </span>
                    <button
                      type='submit'
                      className='inline-flex items-center justify-center px-12 h-12 bg-primary text-primary-foreground font-bold rounded-xl shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all disabled:opacity-50'
                      disabled={formik.isSubmitting}
                    >
                      {formik.isSubmitting ? (
                        <div className='h-5 w-5 animate-spin rounded-full border-2 border-solid border-primary-foreground border-t-transparent' />
                      ) : (
                        'Update Template'
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {deleteUserModel && (
                <DeleteUpdateModal
                  closeModal={closeModal}
                  isLoading={isSubmitting}
                  onSubmit={submitdeletehandler}
                  message={
                    'Are you sure you want to delete this email template?'
                  }
                />
              )}
            </div>
          </form>
        </FormikProvider>
      </LoadingSection>
    </Fragment>
  )
}

export default Edit
