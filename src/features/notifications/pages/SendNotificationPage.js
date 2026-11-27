import React, {
  Fragment,
  useEffect,
  useState,
  useMemo,
  useCallback,
} from 'react'
import { Field, FormikProvider, useFormik, ErrorMessage } from 'formik'
import DataTable from 'react-data-table-component'
import { LuSearch, LuSend, LuArrowLeft } from 'react-icons/lu' // Matching icons

import { notificationsApi } from 'features/notifications/api/notificationsApi'
import { usersApi } from 'features/users'
import { handleRequestError } from 'utils/handleRequestError'
import Input from 'ui/Input'
import Toast from 'ui/Toast'
import * as Yup from 'yup'
import { useNavigate } from 'react-router-dom'

const SendNotification = () => {
  const navigate = useNavigate()
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [totalRecords, setTotalRecords] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [perPage, setPerPage] = useState(10)
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm)
      setCurrentPage(1)
    }, 500)
    return () => clearTimeout(timer)
  }, [searchTerm])

  const formik = useFormik({
    validationSchema: Yup.object().shape({
      title: Yup.string().required('Title is required'),
      message: Yup.string().required('Message is required'),
    }),
    initialValues: {
      title: '',
      message: '',
      selected_users: [],
      target_mode: 'specific',
    },
    validateOnBlur: false,
    onSubmit: async (values, { resetForm }) => {
      if (
        values.target_mode === 'specific' &&
        values.selected_users.length === 0
      ) {
        Toast({
          message: 'Please select at least one user.',
          type: 'error',
        })
        return
      }

      const payload = {
        title: values.title,
        message: values.message,
      }

      if (values.target_mode === 'all') {
        payload.all = true
      } else {
        payload.user_ids = values.selected_users
      }

      try {
        const response = await notificationsApi.send(payload)

        if (response.data.success) {
          Toast({
            message: response.data.message || 'Notification sent successfully!',
            type: 'success',
          })
          resetForm()
          formik.setFieldValue('selected_users', [])
          formik.setFieldValue('target_mode', 'specific')
        }
      } catch (error) {
        handleRequestError(error)
      }
    },
  })

  const { values, setFieldValue, isSubmitting } = formik

  const fetchUsers = useCallback(async () => {
    if (values.target_mode === 'all') return
    setLoading(true)
    try {
      const response = await usersApi.list({
        page: currentPage,
        pageSize: perPage,
        search: debouncedSearch,
      })

      if (response.data.success) {
        setData(response.data.userList || [])
        setTotalRecords(response.data.totalRecords || 0)
      }
    } catch (error) {
      console.error('Failed to fetch users', error)
    } finally {
      setLoading(false)
    }
  }, [currentPage, perPage, debouncedSearch, values.target_mode])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const handleSelectUser = (userId) => {
    const currentSelected = values.selected_users
    if (currentSelected.includes(userId)) {
      setFieldValue(
        'selected_users',
        currentSelected.filter((id) => id !== userId),
      )
    } else {
      setFieldValue('selected_users', [...currentSelected, userId])
    }
  }

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const currentPageIds = data.map((user) => user._id)
      const uniqueIds = [
        ...new Set([...values.selected_users, ...currentPageIds]),
      ]
      setFieldValue('selected_users', uniqueIds)
    } else {
      const currentPageIds = data.map((user) => user._id)
      setFieldValue(
        'selected_users',
        values.selected_users.filter((id) => !currentPageIds.includes(id)),
      )
    }
  }

  const isAllSelected =
    data.length > 0 &&
    data.every((user) => values.selected_users.includes(user._id))

  const columns = useMemo(
    () => [
      {
        name: (
          <input
            type='checkbox'
            className='w-[16px] h-[16px] cursor-pointer accent-[#ef4444]'
            onChange={handleSelectAll}
            checked={isAllSelected}
            disabled={data.length === 0}
          />
        ),
        cell: (row) => (
          <input
            type='checkbox'
            className='w-[16px] h-[16px] cursor-pointer accent-[#ef4444]'
            checked={values.selected_users.includes(row._id)}
            onChange={() => handleSelectUser(row._id)}
            onClick={(e) => e.stopPropagation()}
          />
        ),
        width: '60px',
      },
      {
        name: 'Name',
        cell: (row) => (
          <div className='flex items-center gap-[10px]'>
            <div className='w-[28px] h-[28px] rounded-full bg-[#f1f5f9] flex items-center justify-center text-[10px] font-[700] text-[#64748b]'>
              {row.first_name?.[0]}
              {row.last_name?.[0]}
            </div>
            <span className='text-[14px] font-[500] text-[#0f172a]'>
              {row.first_name} {row.last_name}
            </span>
          </div>
        ),
      },
      {
        name: 'Email',
        cell: (row) => (
          <span className='text-[14px] text-[#0f172a]'>{row.email}</span>
        ),
      },
      {
        name: 'Role',
        cell: (row) => (
          <span className='text-[14px] text-[#64748b] capitalize'>
            {row.role}
          </span>
        ),
      },
    ],
    [data, values.selected_users, isAllSelected],
  )

  const TableStyle = {
    table: { style: { backgroundColor: 'transparent' } },
    headRow: {
      style: { borderBottom: '1px solid #e2e8f0', minHeight: '48px' },
    },
    headCells: {
      style: { fontSize: '13px', fontWeight: '600', color: '#64748b' },
    },
    rows: {
      style: {
        minHeight: '56px',
        borderBottom: '1px solid #f1f5f9',
        '&:hover': {
          backgroundColor: 'rgba(241, 245, 249, 0.3)',
          cursor: 'pointer',
        },
      },
    },
  }

  return (
    <main className='flex-1 p-[24px] overflow-auto'>
      <div className='space-y-[20px]'>
        {/* Header Section */}
        <div className='flex items-center justify-between'>
          <h1 className='text-[24px] font-[700] text-[#0f172a]'>
            Send Notification
          </h1>
          <button
            onClick={() => navigate(-1)}
            className='inline-flex items-center justify-center gap-[8px] h-[40px] px-[16px] rounded-[8px] border border-[#ef4444]/[0.3] bg-white text-[#ef4444] text-[14px] font-[500] hover:bg-[#ef4444]/[0.05] transition-[all] duration-[200ms]'
          >
            <LuArrowLeft className='w-[16px] h-[16px]' /> Go Back
          </button>
        </div>

        {/* Main Card */}
        <div className='rounded-[12px] border border-[#e2e8f0] bg-white shadow-sm'>
          <FormikProvider value={formik}>
            <form
              onSubmit={formik.handleSubmit}
              className='p-[24px] space-y-[24px]'
            >
              {/* Title Field */}
              <div className='space-y-[8px]'>
                <label className='text-[14px] font-[600] text-[#0f172a]'>
                  Title <span className='text-[#ef4444]'>*</span>
                </label>
                <Field
                  name='title'
                  placeholder='Notification Title'
                  component={Input}
                  className='flex w-full h-[44px] rounded-[8px] border border-[#e2e8f0] bg-white px-[12px] py-[8px] text-[14px] outline-none focus:ring-[2px] focus:ring-[#ef4444]/[0.1] transition-[all]'
                />
              </div>

              {/* Message Field */}
              <div className='space-y-[8px]'>
                <label className='text-[14px] font-[600] text-[#0f172a]'>
                  Message <span className='text-[#ef4444]'>*</span>
                </label>
                <Field
                  as='textarea'
                  name='message'
                  rows='5'
                  placeholder='Type your notification message here...'
                  className='flex w-full min-h-[120px] rounded-[8px] border border-[#e2e8f0] bg-white px-[12px] py-[8px] text-[14px] outline-none focus:ring-[2px] focus:ring-[#ef4444]/[0.1] transition-[all] resize-y'
                />
                <ErrorMessage
                  name='message'
                  component='div'
                  className='text-[12px] text-[#ef4444] mt-[4px]'
                />
              </div>

              {/* Target Audience */}
              <div className='space-y-[12px]'>
                <label className='text-[14px] font-[600] text-[#0f172a]'>
                  Target Audience
                </label>
                <div className='flex gap-[8px]'>
                  <button
                    type='button'
                    onClick={() => setFieldValue('target_mode', 'all')}
                    className={`h-[40px] px-[24px] rounded-full text-[14px] font-[500] transition-[all] duration-[200ms] ${
                      values.target_mode === 'all'
                        ? 'bg-primary text-white shadow-md shadow-[#ef4444]/[0.2]'
                        : 'border border-[#e2e8f0] text-primary hover:bg-[#f1f5f9]'
                    }`}
                  >
                    All Users
                  </button>
                  <button
                    type='button'
                    onClick={() => setFieldValue('target_mode', 'specific')}
                    className={`h-[40px] px-[24px] rounded-full text-[14px] font-[500] transition-[all] duration-[200ms] ${
                      values.target_mode === 'specific'
                        ? 'bg-primary text-white shadow-md shadow-[#ef4444]/[0.2]'
                        : 'border border-[#e2e8f0] text-primary hover:bg-[#f1f5f9]'
                    }`}
                  >
                    Specific Users
                  </button>
                </div>
              </div>

              {/* Specific User Selection Section */}
              {values.target_mode === 'specific' && (
                <div className='space-y-[12px] pt-[8px]'>
                  <div className='flex items-center justify-between flex-wrap gap-[12px]'>
                    <label className='text-[14px] font-[600] text-[#0f172a]'>
                      Select Users ({values.selected_users.length} selected)
                    </label>
                    <div className='relative'>
                      <LuSearch className='absolute left-[12px] top-1/2 -translate-y-1/2 h-[16px] w-[16px] text-[#94a3b8]' />
                      <input
                        type='text'
                        placeholder='Search name, email...'
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className='h-[36px] w-[240px] pl-[36px] pr-[12px] rounded-[8px] border border-[#e2e8f0] text-[13px] outline-none focus:ring-[2px] focus:ring-[#ef4444]/[0.1]'
                      />
                    </div>
                  </div>

                  <div className='border border-[#e2e8f0] rounded-[12px] overflow-hidden'>
                    <DataTable
                      columns={columns}
                      data={data}
                      customStyles={TableStyle}
                      pagination
                      paginationServer
                      paginationTotalRows={totalRecords}
                      onChangePage={(page) => setCurrentPage(page)}
                      onChangeRowsPerPage={(num) => setPerPage(num)}
                      progressPending={loading}
                      progressSkeleton={false}
                      progressComponent={
                        <div className='flex items-center justify-center py-10'>
                          <div className='w-10 h-10 border-4 border-solid rounded-full animate-spin border-primary border-t-transparent'></div>
                        </div>
                      }
                      noHeader
                      persistTableHead
                    />
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <div className='flex justify-end pt-[8px]'>
                <button
                  type='submit'
                  disabled={isSubmitting}
                  className='inline-flex items-center justify-center gap-[8px] h-[44px] px-[32px] rounded-[8px] bg-[#ef4444] text-white text-[14px] font-[600] hover:bg-[#ef4444]/[0.9] transition-[all] shadow-md shadow-[#ef4444]/[0.2] disabled:opacity-50'
                >
                  {isSubmitting ? (
                    <div className='w-[18px] h-[18px] border-[2px] border-white border-t-transparent rounded-full animate-spin'></div>
                  ) : (
                    <Fragment>
                      <LuSend className='w-[16px] h-[16px]' /> Send Notification
                    </Fragment>
                  )}
                </button>
              </div>
            </form>
          </FormikProvider>
        </div>
      </div>
    </main>
  )
}

export default SendNotification
