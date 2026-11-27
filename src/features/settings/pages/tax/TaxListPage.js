import React, { Fragment, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import DataTable from 'react-data-table-component'

import { settingsApi } from 'features/settings/api/settingsApi'
import { handleRequestError } from 'utils/handleRequestError'
import usePaginatedQuery from 'hooks/usePaginatedQuery'
import { queryKeys } from 'constants/queryKeys'
import { useTaxListStore } from 'features/settings/store/settingsListStore'

import Title from 'ui/Title'
import NoDataComponent from 'ui/NoDataComponent'
import DeleteUpdateModal from 'ui/DeleteUpdateModal'
import Toast from 'ui/Toast'
import ToolTip from 'ui/ToolTip'

import { columns } from './columns'
import LoadingSection from 'ui/LoadingSection'

import { Icons } from 'ui/Icons'

const { FaRegEdit, FaRegEye, FiChevronDown, FiTrash } = Icons

const fetchTaxList = async ({ page, pageSize, search }) => {
  const response = await settingsApi.taxList({ page, pageSize, search })
  return {
    rows: response.data.taxList,
    totalRecords: response.data.totalRecords,
    currentPage: response.data.currentPage,
  }
}

const AllTax = () => {
  const navigate = useNavigate()
  const [deleteUserModel, setDeleteUserModel] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const {
    data: taxList,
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
  } = usePaginatedQuery(fetchTaxList, {
    queryKey: queryKeys.tax.all,
    restoreStore: useTaxListStore,
  })

  const submitdeletehandler = async () => {
    setIsLoading(true)

    try {
      const response = await settingsApi.removeTax(deleteUserModel)
      Toast({
        message: response.data.message || 'User deleted successfully',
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

  const deleteModalhandler = (vehicleid) => {
    setDeleteUserModel(vehicleid)
  }

  const closeModal = () => {
    setDeleteUserModel('')
  }

  const handleRowClick = (row) => {
    armRestore(row?._id)
    navigate(`/setting/tax/view/${row._id}`)
  }
  const data = taxList?.map((data) => {
    return {
      ...data,

      action: (
        <div className='flex flex-wrap gap-2 mt-1' role='group'>
          <ToolTip label='Edit'>
            <NavLink
              to={`/setting/tax/edit/${data._id}`}
              className='px-1 py-1 w-7 h-7 duration-300 flex items-center justify-center ease-linear delay-150 rounded-full'
              onClick={(e) => {
                e.stopPropagation()
                armRestore(data._id)
              }}
            >
              <FaRegEdit />
            </NavLink>
          </ToolTip>
          <ToolTip label='View'>
            <NavLink
              to={`/setting/tax/view/${data._id}`}
              className='px-1 py-1 w-7 h-7 duration-300 flex items-center justify-center ease-linear delay-150 rounded-full'
              onClick={(e) => {
                e.stopPropagation()
                armRestore(data._id)
              }}
            >
              <FaRegEye />
            </NavLink>
          </ToolTip>
          <ToolTip label='Delete'>
            <button
              onClick={() => deleteModalhandler(data?._id)}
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
      noUserMessage={'There are no tax configurations available.'}
      loading={loading}
      searchText={searchText}
      List={taxList}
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
              placeholder: 'Search Tax Configuration',
            }}
            customTitle='Tax Configurations'
            createLink={'/setting/tax/create'}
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
          </Fragment>
        )}
        {deleteUserModel && (
          <DeleteUpdateModal
            closeModal={closeModal}
            isLoading={isLoading}
            onSubmit={submitdeletehandler}
            message={'Are you sure you want to delete this tax configuration?'}
          />
        )}
      </Fragment>
    </LoadingSection>
  )
}

export default AllTax
