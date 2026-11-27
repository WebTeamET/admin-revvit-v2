import React, { Fragment, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import DataTable from 'react-data-table-component'
import { tableStyles } from 'utils/tableStyles/tableStyles'

import { settingsApi } from 'features/settings/api/settingsApi'
import { handleRequestError } from 'utils/handleRequestError'
import usePaginatedQuery from 'hooks/usePaginatedQuery'
import { queryKeys } from 'constants/queryKeys'
import { useTemplatesListStore } from 'features/settings/store/settingsListStore'

import Title from 'ui/Title'
import NoDataComponent from 'ui/NoDataComponent'
import DeleteUpdateModal from 'ui/DeleteUpdateModal'
import Toast from 'ui/Toast'
import ToolTip from 'ui/ToolTip'

import { columns } from './columns'
import LoadingSection from 'ui/LoadingSection'

import { Icons } from 'ui/Icons'

const { FaRegEdit, FaRegEye, FiChevronDown, FiTrash } = Icons

const fetchTemplateList = async ({ page, pageSize, search }) => {
  const response = await settingsApi.templateList({ page, pageSize, search })
  return {
    rows: response.data.listTemplatesDetails,
    totalRecords: response.data.totalRecords,
    totalPages: response.data.totalPages,
    currentPage: response.data.currentPage,
  }
}

const AllTemplate = () => {
  const navigate = useNavigate()
  const [deleteUserModel, setDeleteUserModel] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const {
    data: templateList,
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
  } = usePaginatedQuery(fetchTemplateList, {
    queryKey: queryKeys.templates.all,
    restoreStore: useTemplatesListStore,
  })

  const submitdeletehandler = async () => {
    setIsLoading(true)

    try {
      const response = await settingsApi.removeTemplate(deleteUserModel)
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
    navigate(`/setting/template/view/${row._id}`)
  }
  const data = templateList?.map((data) => {
    return {
      ...data,

      action: (
        <div className='flex flex-wrap gap-2 mt-1' role='group'>
          <ToolTip label='Edit Template'>
            <NavLink
              to={`/setting/template/edit/${data._id}`}
              className='px-1 py-1 w-7 h-7 duration-300 flex items-center justify-center ease-linear delay-150 rounded-full'
              onClick={(e) => {
                e.stopPropagation()
                armRestore(data._id)
              }}
            >
              <FaRegEdit />
            </NavLink>
          </ToolTip>
          <ToolTip label='View Template'>
            <NavLink
              to={`/setting/template/view/${data._id}`}
              className='px-1 py-1 w-7 h-7 duration-300 flex items-center justify-center ease-linear delay-150 rounded-full'
              onClick={(e) => {
                e.stopPropagation()
                armRestore(data._id)
              }}
            >
              <FaRegEye />
            </NavLink>
          </ToolTip>
          <ToolTip label='Delete Template'>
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
      noUserMessage={'There are no templates available.'}
      loading={loading}
      searchText={searchText}
      List={templateList}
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
              placeholder: 'Search Templates',
            }}
            customTitle='Templates'
            createLink={'/setting/template/create'}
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
              customStyles={tableStyles}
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
            message={'Are you sure you want to delete this template?'}
          />
        )}
      </Fragment>
    </LoadingSection>
  )
}

export default AllTemplate
