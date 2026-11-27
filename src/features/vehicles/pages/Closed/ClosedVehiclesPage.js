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
import { useClosedVehiclesListStore } from 'features/vehicles/store/vehicleListStore'

const fetchClosedVehicles = async ({ page, pageSize, search, sortOrder }) => {
  const response = await vehiclesApi.listByStatus({
    status: 'closed',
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

const ClosedVehicle = () => {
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
  } = usePaginatedQuery(fetchClosedVehicles, {
    queryKey: [...queryKeys.vehicles.all, 'closed'],
    restoreStore: useClosedVehiclesListStore,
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
          placeholder: 'Search Closed Vehicles',
        }}
        customTitle='Closed'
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
        status='closed'
        totalRecords={totalRecords}
        sortServer
        serverSortColumnId='dateClosed'
        onServerSort={handleServerSort}
      />
    </LoadingSection>
  )
}

export default ClosedVehicle
