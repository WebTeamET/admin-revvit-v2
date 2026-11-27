import { Fragment, useEffect, useState } from 'react'
import { Field, FormikProvider, useFormik } from 'formik'
import { useNavigate, useParams } from 'react-router-dom'
import QuillEditor from 'ui/QuillEditor'

import { settingsApi } from 'features/settings/api/settingsApi'
import { handleRequestError } from 'utils/handleRequestError'

import Input from 'ui/Input'
import Select from 'ui/Select'
import Title from 'ui/Title'
import Toast from 'ui/Toast'
import DeleteUpdateModal from 'ui/DeleteUpdateModal'
import ToolTip from 'ui/ToolTip'
import LoadingSection from 'ui/LoadingSection'
import { termsSchema } from 'utils/formSchemas'

import { Icons } from 'ui/Icons'

const { FiTrash } = Icons

const statusOptions = [
  { value: true, label: 'Active' },
  { value: false, label: 'Inactive' },
]

const Edit = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const [isLoading, setIsLoading] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteUserModel, setDeleteUserModel] = useState('')

  const formik = useFormik({
    validationSchema: termsSchema,
    onSubmit: handleSubmit,
    initialValues: {
      version: '',
      content: '',
      isActive: true,
    },
    validateOnBlur: false,
  })

  const fetchData = async () => {
    setIsLoading(true)
    try {
      const response = await settingsApi.termsDetails(id)
      if (response.data.success) {
        const details = response.data.termsDetails
        formik.setValues({
          version: details.version || '',
          content: details.content || '',
          isActive: details.isActive ?? true,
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

  async function handleSubmit(values, { setFieldError, setFieldTouched }) {
    try {
      const response = await settingsApi.updateTerms(id, values)
      if (response.data.success) {
        Toast({
          message:
            response.data.message || 'Terms & Conditions updated successfully!',
          type: 'success',
        })
        navigate('/setting/terms/all')
      }
    } catch (error) {
      const message = error?.response?.data?.message

      if (message) {
        if (message.toLowerCase().includes('version')) {
          setFieldError('version', message)
          setFieldTouched('version', true)
        } else {
          Toast({ message, type: 'error' })
        }
      } else {
        handleRequestError(error)
      }
    }
  }

  const { isSubmitting } = formik

  const submitdeletehandler = async () => {
    setIsDeleting(true)
    try {
      const response = await settingsApi.removeTerms(deleteUserModel)
      Toast({
        message: response.data.message || 'Terms deleted successfully',
        type: 'success',
      })
      setIsDeleting(false)
      setDeleteUserModel('')
      navigate('/setting/terms/all')
    } catch (error) {
      setIsDeleting(false)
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
    <Fragment>
      <LoadingSection isLoading={isLoading}>
        <Title backBtn customTitle='Edit Terms & Conditions' />

        <FormikProvider value={formik}>
          <form onSubmit={formik.handleSubmit} className='w-full'>
            <div className='flex flex-col w-full gap-10'>
              <div className='flex flex-col w-full gap-10 border border-gray border-opacity-10 rounded-xl p-5 md:px-8 md:py-10'>
                <div className='flex justify-end'>
                  <ToolTip label='Delete'>
                    <button
                      type='button'
                      onClick={() => deleteModalhandler(id)}
                      className='px-1 py-1 w-7 h-7 duration-300 flex items-center justify-center ease-linear delay-150 rounded-full'
                    >
                      <FiTrash />
                    </button>
                  </ToolTip>
                </div>

                <div className='flex flex-wrap items-start justify-start w-full m-0 p-0 gap-x-5 gap-y-8'>
                  <div className='w-full sm:max-w-[calc(50%_-_10px)]'>
                    <Field
                      name='version'
                      label='Version'
                      placeholder='e.g. 1.0'
                      component={Input}
                      required={true}
                      className='bg-white w-full text-gray text-sm border border-gray border-opacity-10 rounded-md py-3 px-5 outline-0'
                    />
                  </div>
                  <div className='w-full sm:max-w-[calc(50%_-_10px)]'>
                    <Field
                      name='isActive'
                      label='Status'
                      placeholder='Select Status'
                      component={Select}
                      options={statusOptions}
                      required={true}
                      value={statusOptions.find(
                        (option) => option.value === formik.values.isActive,
                      )}
                      onChange={(selectedOption) => {
                        formik.setFieldValue('isActive', selectedOption.value)
                      }}
                    />
                  </div>

                  <div className='w-full'>
                    <h5 className='flex items-center gap-1 text-base font-semibold text-gray mb-2'>
                      Content
                      <span className='text-danger'>*</span>
                    </h5>
                    <QuillEditor
                      value={formik.values.content}
                      onChange={(html) => formik.setFieldValue('content', html)}
                      className='bg-white'
                    />
                    {formik.errors.content && formik.touched.content && (
                      <div className='text-xs font-normal text-danger mt-1 ml-1'>
                        {formik.errors.content}
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type='submit'
                  className='btn btn-primary-ico w-20 ml-auto'
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <div className='m-auto h-5 w-5 animate-spin rounded-full border-2 border-solid border-t-transparent' />
                  ) : (
                    'Update'
                  )}
                </button>
              </div>
            </div>

            {deleteUserModel && (
              <DeleteUpdateModal
                closeModal={closeModal}
                isLoading={isDeleting}
                onSubmit={submitdeletehandler}
                message={
                  'Are you sure you want to delete this terms & conditions?'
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
