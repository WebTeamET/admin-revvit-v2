import React from 'react'
import { useNavigate } from 'react-router-dom'

import { vehiclesApi } from 'features/vehicles/api/vehiclesApi'

import Title from 'ui/Title'
import VehicleTable from 'features/vehicles/components/VehicleTable'
import LoadingSection from 'ui/LoadingSection'

import { columns } from './columns'
import usePaginatedQuery from 'hooks/usePaginatedQuery'
import { queryKeys } from 'constants/queryKeys'
import useVehicleDelete from 'features/vehicles/hooks/useVehicleDelete'
import { useSoldVehiclesListStore } from 'features/vehicles/store/vehicleListStore'

const fetchSoldVehicles = async ({ page, pageSize, search, sortOrder }) => {
  const response = await vehiclesApi.listByStatus({
    status: 'sold',
    page,
    pageSize,
    search,
    sortOrder,
  })
  return {
    rows: response.data.vehicleList,
    totalRecords: response.data.totalRecords,
    totalPages: response.data.totalPages,
    currentPage: response.data.currentPage,
  }
}

const SoldVehicle = () => {
  const navigate = useNavigate()

  const {
    data: vehicleList,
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
    handleServerSort,
    refetch,
    armRestore,
  } = usePaginatedQuery(fetchSoldVehicles, {
    queryKey: [...queryKeys.vehicles.all, 'sold'],
    restoreStore: useSoldVehiclesListStore,
  })

  const {
    targetId,
    isSubmitting,
    openDeleteModal,
    closeDeleteModal,
    submitDelete,
  } = useVehicleDelete(refetch)

  const handleRowClick = (row) => {
    armRestore(row?._id)
    navigate(`/vehicle/view/${row._id}`)
  }

  return (
    <LoadingSection isLoading={loading}>
      <Title
        Serchbox={{
          searchText,
          setSearchText,
          handleSearch,
          placeholder: 'Search Sold Vehicles',
        }}
        customTitle='Sold'
        titleClassName='font-bold'
      />
      <VehicleTable
        loading={loading}
        columns={columns}
        vehicleList={vehicleList}
        searchText={searchText}
        totalPages={totalPages}
        currentPage={currentPage}
        pageSize={pageSize}
        searchLoading={searchLoading}
        deleteUserModel={targetId}
        handlePageChange={handlePageChange}
        handlePerPageChange={handlePerPageChange}
        handleRowClick={handleRowClick}
        armRestore={armRestore}
        deleteModalhandler={openDeleteModal}
        submitdeletehandler={submitDelete}
        isLoading={isSubmitting}
        closeModal={closeDeleteModal}
        noSearchResultMessage={'Your search did not match any results.'}
        noUserMessage={'There are no vehicle listings available.'}
        status='sold'
        totalRecords={totalRecords}
        sortServer
        serverSortColumnId='dateSold'
        onServerSort={handleServerSort}
      />
    </LoadingSection>
  )
}

export default SoldVehicle
