import React, { Fragment, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import DataTable from 'react-data-table-component'
import { tableStyles } from 'utils/tableStyles/tableStyles'

import { announcementsApi } from 'features/announcements/api/announcementsApi'
import { handleRequestError } from 'utils/handleRequestError'

import Title from 'ui/Title'
import NoDataComponent from 'ui/NoDataComponent'
import DeleteUpdateModal from 'ui/DeleteUpdateModal'
import Toast from 'ui/Toast'
import ToolTip from 'ui/ToolTip'

import { columns } from './columns'
import LoadingSection from 'ui/LoadingSection'

import { Icons } from 'ui/Icons'
import usePaginatedQuery from 'hooks/usePaginatedQuery'
import { queryKeys } from 'constants/queryKeys'
import { useAnnouncementListStore } from 'features/announcements/store/announcementListStore'
import CreateAnnouncementModal from 'components/Custom/CreateAnnouncementModal/CreateAnnouncementModal'
import EditAnnouncementModal from 'components/Custom/EditAnnouncementModal/EditAnnouncementModal'

const { FaRegEdit, FaRegEye, FiChevronDown, FiTrash } = Icons

const fetchAnnouncements = async ({ page, pageSize, search }) => {
  const response = await announcementsApi.list({ page, pageSize, search })
  return {
    rows: response.data.announcementList,
    totalRecords: response.data.totalRecords,
    totalPages: response.data.totalPages,
  }
}

const AllAnnouncement = () => {
  const navigate = useNavigate()
  const [deleteUserModel, setDeleteUserModel] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editModalData, setEditModalData] = useState({
    isOpen: false,
    id: null,
  })

  const {
    data: announcementList,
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
  } = usePaginatedQuery(fetchAnnouncements, {
    queryKey: queryKeys.announcements.all,
    restoreStore: useAnnouncementListStore,
  })

  const submitdeletehandler = async () => {
    setIsLoading(true)

    try {
      const response = await announcementsApi.remove(deleteUserModel)
      Toast({
        message: response.data.message || 'Announcement deleted successfully',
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
    navigate(`/announcement/view/${row._id}`)
  }
  const data = announcementList?.map((data) => {
    return {
      ...data,

      action: (
        <div className='flex flex-wrap gap-2 mt-1' role='group'>
          <ToolTip label='Edit Announcement'>
            <button
              type='button'
              onClick={(e) => {
                e.stopPropagation()
                setEditModalData({ isOpen: true, id: data._id })
              }}
              className='p-1.5 rounded-lg text-primary hover:bg-primary/10 transition-all'
            >
              <FaRegEdit size={18} />
            </button>
          </ToolTip>
          <ToolTip label='View Announcement'>
            <NavLink
              to={`/announcement/view/${data._id}`}
              onClick={(e) => {
                e.stopPropagation()
                armRestore(data._id)
              }}
              className='px-1 py-1 w-7 h-7 duration-300 flex items-center justify-center ease-linear delay-150 rounded-full'
            >
              <FaRegEye />
            </NavLink>
          </ToolTip>
          <ToolTip label='Delete Announcement'>
            <button
              onClick={(e) => {
                e.stopPropagation()
                deleteModalhandler(data?._id)
              }}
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
      noUserMessage={'There are no announcements available.'}
      loading={loading}
      searchText={searchText}
      List={announcementList}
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
              placeholder: 'Search Announcements',
              createLink: '/announcement/create',
            }}
            customTitle='Announcements'
            createLink={'/announcement/create'}
            showCreateLink={true}
            onCreate={() => setIsCreateOpen(true)}
          />
        </div>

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

        <CreateAnnouncementModal
          isOpen={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          onSuccess={refetch}
        />

        <EditAnnouncementModal
          isOpen={editModalData.isOpen}
          announcementId={editModalData.id}
          onClose={() => setEditModalData({ isOpen: false, id: null })}
          onSuccess={refetch}
        />

        {deleteUserModel && (
          <DeleteUpdateModal
            closeModal={closeModal}
            isLoading={isLoading}
            onSubmit={submitdeletehandler}
            message={'Are you sure you want to delete this announcement?'}
          />
        )}
      </Fragment>
    </LoadingSection>
  )
}

export default AllAnnouncement
