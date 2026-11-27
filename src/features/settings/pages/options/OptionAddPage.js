import React, { Fragment, useState } from 'react'
import { Field, FormikProvider, useFormik } from 'formik'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import * as Yup from 'yup'

import { settingsApi } from 'features/settings/api/settingsApi'
import { handleRequestError } from 'utils/handleRequestError'
import { queryKeys } from 'constants/queryKeys'

import Title from 'ui/Title'
import Input from 'ui/Input'
import Select from 'ui/Select'
import Toast from 'ui/Toast'

import { CATEGORY_LABELS } from './columns'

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
  parentCountry: Yup.string().when('category', {
    is: 'province',
    then: (schema) => schema.required('Please select the parent country'),
  }),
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

const OptionAddPage = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [customCategory, setCustomCategory] = useState(false)

  const handleSubmit = async (values, { resetForm }) => {
    try {
      const parent =
        values.category === 'province' && values.parentCountry
          ? { category: 'country', value: values.parentCountry }
          : values.parentCategory && values.parentValue
            ? { category: values.parentCategory, value: values.parentValue }
            : undefined

      const payload = {
        category: values.category,
        value: values.value,
        label: values.label,
        sortOrder: parseInt(values.sortOrder) || 0,
        isActive: values.isActive === 'true',
        ...(parent && { parent }),
        ...(values.metadata && { metadata: JSON.parse(values.metadata) }),
      }
      const response = await settingsApi.createOption(payload)

      if (response.data.success) {
        Toast({
          message: response.data.message || 'Option created successfully!',
          type: 'success',
        })
        queryClient.invalidateQueries({ queryKey: queryKeys.options.all })
        queryClient.invalidateQueries({ queryKey: ['options', 'grouped'] })
        resetForm()
        navigate('/setting/options/all')
      }
    } catch (error) {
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

  return (
    <Fragment>
      <Title backBtn customTitle='Add Option' />
      <FormikProvider value={formik}>
        <form onSubmit={formik.handleSubmit} className='w-full'>
          <div className='flex flex-col w-full gap-10'>
            <div className='flex flex-col w-full gap-10 border border-gray border-opacity-10 rounded-xl p-5 md:px-8 md:py-10'>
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

export default OptionAddPage
