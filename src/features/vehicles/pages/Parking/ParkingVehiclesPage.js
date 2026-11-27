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
import { useParkingVehiclesListStore } from 'features/vehicles/store/vehicleListStore'

const fetchParkingVehicles = async ({ page, pageSize, search }) => {
  const response = await vehiclesApi.listByStatus({
    status: 'parking',
    page,
    pageSize,
    search,
  })
  return {
    rows: response.data.vehicleList,
    totalRecords: response.data.totalRecords,
    totalPages: response.data.totalPages,
    currentPage: response.data.currentPage,
  }
}

const ParkingVehicle = () => {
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
    refetch,
    armRestore,
  } = usePaginatedQuery(fetchParkingVehicles, {
    queryKey: [...queryKeys.vehicles.all, 'parking'],
    restoreStore: useParkingVehiclesListStore,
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
          placeholder: 'Search Parking Vehicles',
        }}
        customTitle='Parking'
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
        status='parking'
        totalRecords={totalRecords}
      />
    </LoadingSection>
  )
}

export default ParkingVehicle
