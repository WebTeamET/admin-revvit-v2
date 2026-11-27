import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'

import { usersApi } from 'features/users/api/usersApi'
import { settingsApi } from 'features/settings'
import { handleRequestError } from 'utils/handleRequestError'

import Title from 'ui/Title'
import Toast from 'ui/Toast'
import UserTable from 'features/users/components/UserTable'
import LoadingSection from 'ui/LoadingSection'

import { columns } from './columns'
import usePaginatedQuery from 'hooks/usePaginatedQuery'
import { queryKeys } from 'constants/queryKeys'
import useUserModals from 'features/users/hooks/useUserModals'
import { loginAsUser } from 'features/users/utils/loginAsUser'
import { toggleDualMarketInCache } from 'features/users/utils/toggleDualMarketInCache'
import { useAllUsersListStore } from 'features/users/store/userListStore'

const fetchAllUsers = async ({ page, pageSize, search }) => {
  const response = await usersApi.list({ page, pageSize, search })
  return {
    rows: response.data.userList,
    totalRecords: response.data.totalRecords,
    totalPages: response.data.totalPages,
    currentPage: response.data.currentPage,
  }
}

const AllUser = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [buyerFeeModel, setBuyerFeeModel] = useState('')

  const {
    data: userList,
    setData: setUserList,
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
  } = usePaginatedQuery(fetchAllUsers, {
    queryKey: [...queryKeys.users.all, 'all'],
    restoreStore: useAllUsersListStore,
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
    successMessage: 'User verification status updated successfully',
  })

  const closeModal = () => {
    closeModals()
    setBuyerFeeModel('')
  }

  const handleRowClick = (row) => {
    armRestore(row?._id)
    navigate(`/user/view/${row._id}`)
  }

  const buyFeesModalHandler = (userid) => {
    setBuyerFeeModel(userid)
  }

  const dualMarketHandler = async (userId) => {
    queryClient.setQueriesData(
      { queryKey: queryKeys.users.all },
      toggleDualMarketInCache(userId),
    )
    try {
      const response = await usersApi.toggleDualMarket(userId)
      if (response.data.success) {
        Toast({
          message:
            response.data.message || 'Dual market access updated successfully',
          type: 'success',
        })
      }
    } catch (error) {
      queryClient.setQueriesData(
        { queryKey: queryKeys.users.all },
        toggleDualMarketInCache(userId),
      )
      handleRequestError(error)
    }
  }

  const submitBuyerFees = async (buying_fee) => {
    try {
      const response = await settingsApi.changeBuyerFees(
        buyerFeeModel,
        buying_fee.fee,
      )
      if (response.data.success) {
        setUserList((prev) =>
          prev.map((user) =>
            user._id === buyerFeeModel
              ? { ...user, buying_fee: buying_fee.fee }
              : user,
          ),
        )
        closeModal()

        Toast({
          message: "User's buying fees changed successfully",
          type: 'success',
        })
      }
    } catch (error) {
      handleRequestError(error)
    }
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
          customTitle='Users'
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
        closeModal={closeModal}
        buyerFeeModel={buyerFeeModel}
        noSearchResultMessage={'Your search did not match any results.'}
        noUserMessage={'There are no user available.'}
        loginAsUserHandler={loginAsUser}
        totalRecords={totalRecords}
        buyFeesModalHandler={buyFeesModalHandler}
        submitBuyerFees={submitBuyerFees}
        dualMarketHandler={dualMarketHandler}
      />
    </LoadingSection>
  )
}

export default AllUser
