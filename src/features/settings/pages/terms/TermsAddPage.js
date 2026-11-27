import { Fragment } from 'react'
import { Field, FormikProvider, useFormik } from 'formik'
import { useNavigate } from 'react-router-dom'
import QuillEditor from 'ui/QuillEditor'

import { settingsApi } from 'features/settings/api/settingsApi'
import { handleRequestError } from 'utils/handleRequestError'

import Input from 'ui/Input'
import Select from 'ui/Select'
import Title from 'ui/Title'
import Toast from 'ui/Toast'
import { termsSchema } from 'utils/formSchemas'

const statusOptions = [
  { value: true, label: 'Active' },
  { value: false, label: 'Inactive' },
]

const Add = () => {
  const navigate = useNavigate()

  const handleSubmit = async (
    values,
    { resetForm, setFieldError, setFieldTouched },
  ) => {
    try {
      const response = await settingsApi.createTerms(values)

      if (response.data.success) {
        Toast({
          message:
            response.data.message || 'Terms & Conditions created successfully!',
          type: 'success',
        })
        resetForm()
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

  const formik = useFormik({
    validationSchema: termsSchema,
    onSubmit: (values, formikHelpers) => handleSubmit(values, formikHelpers),
    initialValues: {
      version: '',
      content: '',
      isActive: true,
    },
    validateOnBlur: false,
  })

  const { isSubmitting } = formik

  return (
    <Fragment>
      <Title backBtn customTitle='Add Terms & Conditions' />
      <FormikProvider value={formik}>
        <form onSubmit={formik.handleSubmit} className='w-full'>
          <div className='flex flex-col w-full gap-10'>
            <div className='flex flex-col w-full gap-10 border border-gray border-opacity-10 rounded-xl p-5 md:px-8 md:py-10'>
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
                  'Add'
                )}
              </button>
            </div>
          </div>
        </form>
      </FormikProvider>
    </Fragment>
  )
}

export default Add
