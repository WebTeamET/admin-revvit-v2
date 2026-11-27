import React, { Fragment, useState } from 'react'
import { NavLink } from 'react-router-dom'
import DataTable from 'react-data-table-component'

import { settingsApi } from 'features/settings/api/settingsApi'
import { handleRequestError } from 'utils/handleRequestError'
import usePaginatedQuery from 'hooks/usePaginatedQuery'
import { queryKeys } from 'constants/queryKeys'
import { useTermsListStore } from 'features/settings/store/settingsListStore'

import Title from 'ui/Title'
import NoDataComponent from 'ui/NoDataComponent'
import DeleteUpdateModal from 'ui/DeleteUpdateModal'
import Toast from 'ui/Toast'
import ToolTip from 'ui/ToolTip'
import LoadingSection from 'ui/LoadingSection'

import { columns } from './columns'
import { Icons } from 'ui/Icons'

const { FaRegEdit, FiChevronDown, FiTrash } = Icons

const fetchTermsList = async ({ page, pageSize, search }) => {
  const response = await settingsApi.termsList({ page, pageSize, search })
  return {
    rows: response.data.termsList,
    totalRecords: response.data.totalRecords,
    currentPage: response.data.currentPage,
  }
}

const AllTerms = () => {
  const [deleteUserModel, setDeleteUserModel] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const {
    data: termsList,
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
  } = usePaginatedQuery(fetchTermsList, {
    queryKey: queryKeys.terms.all,
    restoreStore: useTermsListStore,
  })

  const submitdeletehandler = async () => {
    setIsLoading(true)
    try {
      const response = await settingsApi.removeTerms(deleteUserModel)
      Toast({
        message: response.data.message || 'Terms deleted successfully',
        type: 'success',
      })
      refetch()
      setIsLoading(false)
      setDeleteUserModel('')
    } catch (error) {
      setIsLoading(false)
      setDeleteUserModel('')
      handleRequestError(error)
    }
  }

  const deleteModalhandler = (id) => {
    setDeleteUserModel(id)
  }

  const closeModal = () => {
    setDeleteUserModel('')
  }

  const data = termsList?.map((item) => {
    return {
      ...item,
      action: (
        <div className='flex flex-wrap gap-2 mt-1' role='group'>
          <ToolTip label='Edit'>
            <NavLink
              to={`/setting/terms/edit/${item._id}`}
              className='px-1 py-1 w-7 h-7 duration-300 flex items-center justify-center ease-linear delay-150 rounded-full'
              onClick={(e) => {
                e.stopPropagation()
                armRestore(item._id)
              }}
            >
              <FaRegEdit />
            </NavLink>
          </ToolTip>
          <ToolTip label='Delete'>
            <button
              onClick={() => deleteModalhandler(item?._id)}
              className='px-1 py-1 w-7 h-7 duration-300 flex items-center justify-center ease-linear delay-150 rounded-full'
            >
              <FiTrash />
            </button>
          </ToolTip>
        </div>
      ),
    }
  })

  const noDataComponent = (
    <NoDataComponent
      columns={columns}
      noSearchResultMessage={'Your search did not match any results.'}
      noUserMessage={'There are no terms & conditions available.'}
      loading={loading}
      searchText={searchText}
      List={termsList}
      data={data}
    />
  )

  return (
    <LoadingSection isLoading={loading}>
      <Fragment>
        <div className='flex justify-between items-center mb-4'>
          <Title
            Serchbox={{
              searchText,
              setSearchText,
              handleSearch,
              placeholder: 'Search Terms & Conditions',
            }}
            customTitle='Terms & Conditions'
            createLink={'/setting/terms/create'}
            showCreateLink={true}
          />
        </div>

        {loading ? (
          <div className='flex items-center justify-center w-full'>
            <div className='w-16 h-16 border-4 border-solid rounded-full animate-spin border-primary border-t-transparent'></div>
          </div>
        ) : (
          <Fragment>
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
          </Fragment>
        )}
        {deleteUserModel && (
          <DeleteUpdateModal
            closeModal={closeModal}
            isLoading={isLoading}
            onSubmit={submitdeletehandler}
            message={'Are you sure you want to delete this terms & conditions?'}
          />
        )}
      </Fragment>
    </LoadingSection>
  )
}

export default AllTerms
