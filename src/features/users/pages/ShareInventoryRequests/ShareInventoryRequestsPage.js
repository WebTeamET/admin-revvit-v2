import React from 'react'
import { useNavigate } from 'react-router-dom'

import { usersApi } from 'features/users/api/usersApi'

import Title from 'ui/Title'
import UserTable from 'features/users/components/UserTable'
import LoadingSection from 'ui/LoadingSection'

import { columns } from './columns'
import usePaginatedQuery from 'hooks/usePaginatedQuery'
import { queryKeys } from 'constants/queryKeys'
import useUserModals from 'features/users/hooks/useUserModals'
import { loginAsUser } from 'features/users/utils/loginAsUser'
import { useShareInventoryListStore } from 'features/users/store/userListStore'

const fetchShareInventoryRequests = async ({ page, pageSize, search }) => {
  const response = await usersApi.shareInventoryRequests({
    page,
    pageSize,
    search,
  })
  return {
    rows: response.data.dealershipList,
    totalRecords: response.data.totalRecords,
    totalPages: response.data.totalPages,
    currentPage: response.data.currentPage,
  }
}

const ShareInventoryRequests = () => {
  const navigate = useNavigate()

  const {
    data: userList,
    loading,
    searchLoading,
    searchText,
    setSearchText,
    totalRecords,
    totalPages,
    currentPage,
    pageSize,
    handleSearch,
    handlePageChange,
    handlePerPageChange,
    refetch,
    armRestore,
  } = usePaginatedQuery(fetchShareInventoryRequests, {
    queryKey: [...queryKeys.users.all, 'shareInventory'],
    restoreStore: useShareInventoryListStore,
  })

  const {
    approveTargetId,
    deleteTargetId,
    isSubmitting,
    openApproveModal,
    openDeleteModal,
    closeModals,
    submitApprove,
    submitDelete,
  } = useUserModals(refetch, {
    approve: usersApi.approveInventoryShare,
    successMessage: 'Inventory share request approved successfully.',
  })

  const handleRowClick = (row) => {
    armRestore(row?.user?._id || row?._id)
    navigate(`/user/view/${row.user._id}`)
  }

  return (
    <LoadingSection isLoading={loading}>
      <div className='flex justify-between items-center mb-4'>
        <Title
          Serchbox={{
            searchText,
            setSearchText,
            handleSearch,
            placeholder: 'Search Users',
          }}
          customTitle='Requests to share inventory'
          titleClassName='font-bold'
          createLink={'/user/add'}
          showCreateLink={true}
        />
      </div>

      <UserTable
        loading={loading}
        columns={columns}
        userList={userList}
        searchText={searchText}
        totalPages={totalPages}
        currentPage={currentPage}
        pageSize={pageSize}
        searchLoading={searchLoading}
        updateUserModel={approveTargetId}
        deleteUserModel={deleteTargetId}
        handleSearch={handleSearch}
        handlePageChange={handlePageChange}
        handlePerPageChange={handlePerPageChange}
        handleRowClick={handleRowClick}
        armRestore={armRestore}
        editModalhandler={openApproveModal}
        deleteModalhandler={openDeleteModal}
        submitedithandler={submitApprove}
        submitdeletehandler={submitDelete}
        isLoading={isSubmitting}
        closeModal={closeModals}
        noSearchResultMessage={'Your search did not match any results.'}
        noUserMessage={'There are currently no share inventory requests.'}
        loginAsUserHandler={loginAsUser}
        shareInventoryPage={true}
        totalRecords={totalRecords}
      />
    </LoadingSection>
  )
}

export default ShareInventoryRequests
