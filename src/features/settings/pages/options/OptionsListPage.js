import React, { Fragment, useState, useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import DataTable from 'react-data-table-component'
import { Field, FormikProvider, useFormik } from 'formik'
import { useQueryClient } from '@tanstack/react-query'

import { settingsApi } from 'features/settings/api/settingsApi'
import { handleRequestError } from 'utils/handleRequestError'
import usePaginatedQuery from 'hooks/usePaginatedQuery'
import { queryKeys } from 'constants/queryKeys'
import { isRestoreValid } from 'utils/createRestorableListStore'
import { useOptionsListStore } from 'features/settings/store/settingsListStore'

import Title from 'ui/Title'
import NoDataComponent from 'ui/NoDataComponent'
import DeleteUpdateModal from 'ui/DeleteUpdateModal'
import Toast from 'ui/Toast'
import ToolTip from 'ui/ToolTip'
import Select from 'ui/Select'
import LoadingSection from 'ui/LoadingSection'

import { columns, CATEGORY_LABELS } from './columns'

import { Icons } from 'ui/Icons'

const { FaRegEdit, FaRegEye, FiChevronDown, FiTrash } = Icons

const CATEGORY_OPTIONS = [
  { value: '', label: 'All Categories' },
  ...Object.keys(CATEGORY_LABELS).map((value) => ({
    value,
    label: CATEGORY_LABELS[value],
  })),
]

const fetchOptions =
  (category) =>
  async ({ page, pageSize, search }) => {
    const response = await settingsApi.optionsList({
      page,
      pageSize,
      search,
      category,
    })
    return {
      rows: response.data.optionList,
      totalRecords: response.data.totalRecords,
      totalPages: response.data.totalPages,
    }
  }

const OptionsListPage = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [deleteId, setDeleteId] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState(() => {
    const state = useOptionsListStore.getState()
    return isRestoreValid(state) ? (state.selectedCategory ?? '') : ''
  })

  useEffect(() => {
    useOptionsListStore.getState().syncListState({ selectedCategory })
  }, [selectedCategory])

  const filterFormik = useFormik({
    initialValues: { category: selectedCategory },
    enableReinitialize: true,
    onSubmit: () => {},
  })

  const {
    data: optionList,
    loading,
    searchLoading,
    searchText,
    setSearchText,
    totalRecords,
    currentPage,
    pageSize,
    handleSearch,
    handlePageChange,
    handlePerPageChange,
    refetch,
    armRestore,
  } = usePaginatedQuery(fetchOptions(selectedCategory), {
    queryKey: queryKeys.options.list(selectedCategory),
    restoreStore: useOptionsListStore,
  })

  const handleCategoryChange = (opt) => {
    const value = opt?.value ?? ''
    setSelectedCategory(value)
    handlePageChange(1)
  }

  const invalidateOptionsCache = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.options.all })
    queryClient.invalidateQueries({ queryKey: ['options', 'grouped'] })
  }

  const submitDeleteHandler = async () => {
    setIsLoading(true)
    try {
      const response = await settingsApi.removeOption(deleteId)
      Toast({
        message: response.data.message || 'Option deleted successfully',
        type: 'success',
      })
      invalidateOptionsCache()
      refetch()
      setIsLoading(false)
      setDeleteId('')
    } catch (error) {
      setIsLoading(false)
      setDeleteId('')
      handleRequestError(error)
    }
  }

  const deleteModalHandler = (id) => setDeleteId(id)
  const closeModal = () => setDeleteId('')

  const handleRowClick = (row) => {
    armRestore(row?._id)
    navigate(`/setting/options/view/${row._id}`)
  }

  const data = optionList?.map((item) => ({
    ...item,
    action: (
      <div className='flex flex-wrap gap-2 mt-1' role='group'>
        <ToolTip label='Edit'>
          <NavLink
            to={`/setting/options/edit/${item._id}`}
            className='px-1 py-1 w-7 h-7 duration-300 flex items-center justify-center ease-linear delay-150 rounded-full'
            onClick={(e) => {
              e.stopPropagation()
              armRestore(item._id)
            }}
          >
            <FaRegEdit />
          </NavLink>
        </ToolTip>
        <ToolTip label='View'>
          <NavLink
            to={`/setting/options/view/${item._id}`}
            className='px-1 py-1 w-7 h-7 duration-300 flex items-center justify-center ease-linear delay-150 rounded-full'
            onClick={(e) => {
              e.stopPropagation()
              armRestore(item._id)
            }}
          >
            <FaRegEye />
          </NavLink>
        </ToolTip>
        <ToolTip label='Delete'>
          <button
            onClick={(e) => {
              e.stopPropagation()
              deleteModalHandler(item._id)
            }}
            className='px-1 py-1 w-7 h-7 duration-300 flex items-center justify-center ease-linear delay-150 rounded-full'
          >
            <FiTrash />
          </button>
        </ToolTip>
      </div>
    ),
  }))

  const noDataComponent = (
    <NoDataComponent
      columns={columns}
      noSearchResultMessage={'Your search did not match any results.'}
      noUserMessage={'There are no options configured.'}
      loading={loading}
      searchText={searchText}
      List={optionList}
      data={data}
    />
  )

  return (
    <LoadingSection isLoading={loading}>
      <Fragment>
        <Title
          Serchbox={{
            searchText,
            setSearchText,
            handleSearch,
            placeholder: 'Search Options',
          }}
          customTitle='Options List'
          createLink={'/setting/options/create'}
          showCreateLink={true}
          beforeSearch={
            <div className='w-full md:w-64 min-w-[200px] relative z-20'>
              <FormikProvider value={filterFormik}>
                <Field
                  name='category'
                  component={Select}
                  options={CATEGORY_OPTIONS}
                  value={
                    CATEGORY_OPTIONS.find(
                      (opt) => opt.value === selectedCategory,
                    ) || CATEGORY_OPTIONS[0]
                  }
                  onChange={handleCategoryChange}
                  placeholder='Filter by Category'
                />
              </FormikProvider>
            </div>
          }
        />

        {loading ? (
          <div className='flex items-center justify-center w-full'>
            <div className='w-16 h-16 border-4 border-solid rounded-full animate-spin border-primary border-t-transparent'></div>
          </div>
        ) : (
          <DataTable
            data={data}
            columns={columns}
            keyField='_id'
            sortIcon={<FiChevronDown size={10} />}
            fixedHeader
            fixedHeaderScrollHeight='calc(100vh - 250px)'
            pagination
            paginationServer
            paginationTotalRows={totalRecords}
            paginationDefaultPage={currentPage}
            paginationPerPage={pageSize}
            paginationRowsPerPageOptions={[10, 20, 30, 40, 60, 80, 100]}
            onChangePage={handlePageChange}
            onChangeRowsPerPage={handlePerPageChange}
            highlightOnHover
            noDataComponent={noDataComponent}
            pointerOnHover
            onRowClicked={handleRowClick}
            noHeader
            persistTableHead={true}
            progressPending={searchLoading}
            progressSkeleton={false}
            progressComponent={
              <div className='flex items-center justify-center py-5'>
                <div className='w-16 h-16 border-4 border-solid rounded-full animate-spin border-primary border-t-transparent'></div>
              </div>
            }
          />
        )}
        {deleteId && (
          <DeleteUpdateModal
            closeModal={closeModal}
            isLoading={isLoading}
            onSubmit={submitDeleteHandler}
            message={'Are you sure you want to delete this option?'}
          />
        )}
      </Fragment>
    </LoadingSection>
  )
}

export default OptionsListPage
