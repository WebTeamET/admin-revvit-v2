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
import { usePendingUsersListStore } from 'features/users/store/userListStore'

const fetchPendingUsers = async ({ page, pageSize, search }) => {
  const response = await usersApi.pendingList({ page, pageSize, search })
  return {
    rows: response.data.userList,
    totalRecords: response.data.totalRecords,
    totalPages: response.data.totalPages,
    currentPage: response.data.currentPage,
  }
}

const PendingUser = () => {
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
  } = usePaginatedQuery(fetchPendingUsers, {
    queryKey: [...queryKeys.users.all, 'pending'],
    restoreStore: usePendingUsersListStore,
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
    approve: usersApi.updateVerification,
    successMessage: 'User verification status updated successfully.',
  })

  const handleRowClick = (row) => {
    armRestore(row?._id)
    navigate(`/user/view/${row._id}`)
  }

  return (
    <LoadingSection isLoading={loading}>
      <Title
        Serchbox={{
          searchText,
          setSearchText,
          handleSearch,
          placeholder: 'Search Pending Users',
        }}
        customTitle='Pending'
        titleClassName='font-bold'
        createLink={'/user/add'}
        showCreateLink={true}
      />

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
        noUserMessage={'There are no pending requests.'}
        loginAsUserHandler={loginAsUser}
        totalRecords={totalRecords}
        hideFinancials
      />
    </LoadingSection>
  )
}

export default PendingUser
