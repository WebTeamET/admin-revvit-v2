import React, { Fragment, useEffect, useState } from 'react'
import { Field, FormikProvider, useFormik } from 'formik'
import { NavLink, useNavigate, useParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import * as Yup from 'yup'

import { settingsApi } from 'features/settings/api/settingsApi'
import { handleRequestError } from 'utils/handleRequestError'
import { queryKeys } from 'constants/queryKeys'

import Title from 'ui/Title'
import Input from 'ui/Input'
import Select from 'ui/Select'
import Toast from 'ui/Toast'
import DeleteUpdateModal from 'ui/DeleteUpdateModal'
import ToolTip from 'ui/ToolTip'
import LoadingSection from 'ui/LoadingSection'

import { Icons } from 'ui/Icons'
import { CATEGORY_LABELS } from './columns'

const { FiTrash, FaRegEye } = Icons

const CATEGORY_OPTIONS = Object.keys(CATEGORY_LABELS).map((value) => ({
  value,
  label: CATEGORY_LABELS[value],
}))

const PARENT_COUNTRY_OPTIONS = [
  { value: 'Canada', label: 'Canada' },
  { value: 'USA', label: 'USA' },
]

const STATUS_OPTIONS = [
  { value: 'true', label: 'Active' },
  { value: 'false', label: 'Inactive' },
]

const optionSchema = Yup.object().shape({
  category: Yup.string().required('Please select or enter a category'),
  value: Yup.string().required('Please enter value'),
  label: Yup.string().required('Please enter display label'),
  sortOrder: Yup.number()
    .typeError('Please enter a valid number')
    .required('Please enter sorting order'),
  isActive: Yup.string().required('Please select status'),
  metadata: Yup.string().test(
    'valid-json',
    'Metadata must be valid JSON (e.g. {"hex":"#FF0000"})',
    (value) => {
      if (!value) return true
      try {
        JSON.parse(value)
        return true
      } catch {
        return false
      }
    },
  ),
})

const OptionEditPage = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { id } = useParams()
  const [isLoading, setIsLoading] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteId, setDeleteId] = useState('')
  const [customCategory, setCustomCategory] = useState(false)

  const invalidateOptionsCache = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.options.all })
    queryClient.invalidateQueries({ queryKey: ['options', 'grouped'] })
  }

  const fetchData = async () => {
    setIsLoading(true)
    try {
      const response = await settingsApi.optionDetails(id)
      if (response.data.success) {
        const option = response.data.option
        const isStandard = CATEGORY_OPTIONS.some(
          (c) => c.value === option.category,
        )
        setCustomCategory(!isStandard)
        const isCountryParent = option.parent?.category === 'country'
        formik.setValues({
          category: option.category || '',
          value: option.value || '',
          label: option.label || '',
          sortOrder: String(option.sortOrder || 0),
          isActive: option.isActive ? 'true' : 'false',
          parentCountry: isCountryParent ? option.parent?.value || '' : '',
          parentCategory: !isCountryParent ? option.parent?.category || '' : '',
          parentValue: !isCountryParent ? option.parent?.value || '' : '',
          metadata: option.metadata ? JSON.stringify(option.metadata) : '',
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
      const parent =
        values.category === 'province' && values.parentCountry
          ? { category: 'country', value: values.parentCountry }
          : values.parentCategory && values.parentValue
            ? { category: values.parentCategory, value: values.parentValue }
            : null

      const payload = {
        category: values.category,
        value: values.value,
        label: values.label,
        sortOrder: parseInt(values.sortOrder) || 0,
        isActive: values.isActive === 'true',
        parent,
        metadata: values.metadata ? JSON.parse(values.metadata) : null,
      }
      const response = await settingsApi.updateOption(id, payload)
      setIsLoading(false)
      if (response.data.success) {
        Toast({
          message: response.data.message || 'Option updated successfully!',
          type: 'success',
        })
        invalidateOptionsCache()
        navigate('/setting/options/all')
      }
    } catch (error) {
      setIsLoading(false)
      handleRequestError(error)
    }
  }

  const formik = useFormik({
    validationSchema: optionSchema,
    onSubmit: handleSubmit,
    initialValues: {
      category: '',
      value: '',
      label: '',
      sortOrder: '0',
      isActive: 'true',
      parentCountry: '',
      parentCategory: '',
      parentValue: '',
      metadata: '',
    },
    validateOnBlur: false,
  })

  const { isSubmitting } = formik
  const isProvince = formik.values.category === 'province'

  const submitDeleteHandler = async () => {
    setIsDeleting(true)
    try {
      const response = await settingsApi.removeOption(deleteId)
      Toast({
        message: response.data.message || 'Option deleted successfully',
        type: 'success',
      })
      invalidateOptionsCache()
      setIsDeleting(false)
      setDeleteId('')
      navigate('/setting/options/all')
    } catch (error) {
      setIsDeleting(false)
      setDeleteId('')
      handleRequestError(error)
    }
  }

  const deleteModalHandler = (id) => setDeleteId(id)
  const closeModal = () => setDeleteId('')

  return (
    <Fragment>
      <LoadingSection isLoading={isLoading}>
        <Title backBtn customTitle='Edit Option' />

        <FormikProvider value={formik}>
          <form onSubmit={formik.handleSubmit} className='w-full'>
            <div className='flex flex-col w-full gap-10'>
              <div className='flex flex-col w-full gap-10 border border-gray border-opacity-10 rounded-xl p-5 md:px-8 md:py-10'>
                <div className='flex justify-end gap-2'>
                  <ToolTip label='View'>
                    <NavLink
                      to={`/setting/options/view/${id}`}
                      className='px-1 py-1 w-7 h-7 duration-300 flex items-center justify-center ease-linear delay-150 rounded-full'
                    >
                      <FaRegEye size={30} />
                    </NavLink>
                  </ToolTip>
                  <ToolTip label='Delete'>
                    <button
                      type='button'
                      onClick={() => deleteModalHandler(id)}
                      className='px-1 py-1 w-7 h-7 duration-300 flex items-center justify-center ease-linear delay-150 rounded-full'
                    >
                      <FiTrash />
                    </button>
                  </ToolTip>
                </div>

                <div className='flex items-center gap-2 mb-2'>
                  <input
                    type='checkbox'
                    id='customCategoryCheck'
                    checked={customCategory}
                    onChange={(e) => {
                      setCustomCategory(e.target.checked)
                      formik.setFieldValue('category', '')
                    }}
                    className='h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary'
                  />
                  <label
                    htmlFor='customCategoryCheck'
                    className='text-sm text-gray font-medium cursor-pointer'
                  >
                    Enter Custom Category Key
                  </label>
                </div>

                <div className='flex flex-wrap items-start justify-start w-full m-0 p-0 gap-x-5 gap-y-8'>
                  <div className='w-full sm:max-w-[calc(50%_-_10px)]'>
                    {customCategory ? (
                      <Field
                        name='category'
                        label='Custom Category'
                        placeholder='e.g., fuelType, vehicleBrand'
                        component={Input}
                        required={true}
                        className='bg-white w-full text-gray text-sm border border-gray border-opacity-10 rounded-md py-3 px-5 outline-0'
                      />
                    ) : (
                      <Field
                        name='category'
                        label='Category'
                        placeholder='Select Category'
                        component={Select}
                        options={CATEGORY_OPTIONS}
                        required={true}
                        value={CATEGORY_OPTIONS.find(
                          (option) => option.value === formik.values.category,
                        )}
                      />
                    )}
                  </div>

                  <div className='w-full sm:max-w-[calc(50%_-_10px)]'>
                    <Field
                      name='value'
                      label='Value'
                      placeholder='Value (stored on the vehicle)'
                      component={Input}
                      required={true}
                      className='bg-white w-full text-gray text-sm border border-gray border-opacity-10 rounded-md py-3 px-5 outline-0'
                    />
                  </div>

                  <div className='w-full sm:max-w-[calc(50%_-_10px)]'>
                    <Field
                      name='label'
                      label='Display Label'
                      placeholder='Display Label (shown in UI)'
                      component={Input}
                      required={true}
                      className='bg-white w-full text-gray text-sm border border-gray border-opacity-10 rounded-md py-3 px-5 outline-0'
                    />
                  </div>

                  <div className='w-full sm:max-w-[calc(50%_-_10px)]'>
                    <Field
                      name='sortOrder'
                      type='number'
                      label='Sorting Order'
                      placeholder='Sorting Order'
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
                      options={STATUS_OPTIONS}
                      required={true}
                      value={STATUS_OPTIONS.find(
                        (option) => option.value === formik.values.isActive,
                      )}
                    />
                  </div>

                  {isProvince ? (
                    <div className='w-full sm:max-w-[calc(50%_-_10px)]'>
                      <Field
                        name='parentCountry'
                        label='Parent Country'
                        placeholder='Select Country'
                        component={Select}
                        options={PARENT_COUNTRY_OPTIONS}
                        required={true}
                        value={PARENT_COUNTRY_OPTIONS.find(
                          (option) =>
                            option.value === formik.values.parentCountry,
                        )}
                      />
                    </div>
                  ) : (
                    <Fragment>
                      <div className='w-full sm:max-w-[calc(50%_-_10px)]'>
                        <Field
                          name='parentCategory'
                          label='Parent Category'
                          placeholder='e.g., country (optional)'
                          component={Input}
                          className='bg-white w-full text-gray text-sm border border-gray border-opacity-10 rounded-md py-3 px-5 outline-0'
                        />
                      </div>
                      <div className='w-full sm:max-w-[calc(50%_-_10px)]'>
                        <Field
                          name='parentValue'
                          label='Parent Value'
                          placeholder='e.g., Canada (optional)'
                          component={Input}
                          className='bg-white w-full text-gray text-sm border border-gray border-opacity-10 rounded-md py-3 px-5 outline-0'
                        />
                      </div>
                    </Fragment>
                  )}

                  <div className='w-full'>
                    <h5 className='flex items-center gap-1 text-base font-semibold text-gray mb-3'>
                      Metadata (JSON, optional)
                    </h5>
                    <Field
                      name='metadata'
                      as='textarea'
                      rows={3}
                      placeholder='e.g., {"hex":"#FF0000"}'
                      className='bg-white w-full text-gray text-sm border border-gray border-opacity-10 rounded-md py-3 px-5 outline-0 font-mono'
                    />
                    {formik.touched.metadata && formik.errors.metadata && (
                      <div className='text-xs font-normal text-danger mt-1'>
                        {formik.errors.metadata}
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

            {deleteId && (
              <DeleteUpdateModal
                closeModal={closeModal}
                isLoading={isDeleting}
                onSubmit={submitDeleteHandler}
                message={'Are you sure you want to delete this option?'}
              />
            )}
          </form>
        </FormikProvider>
      </LoadingSection>
    </Fragment>
  )
}

export default OptionEditPage
