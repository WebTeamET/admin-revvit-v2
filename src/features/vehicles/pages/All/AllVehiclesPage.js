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
import { useAllVehiclesListStore } from 'features/vehicles/store/vehicleListStore'

const fetchAllVehicles = async ({ page, pageSize, search }) => {
  const response = await vehiclesApi.list({ page, pageSize, search })
  return {
    rows: response.data.vehicleDetailsList,
    totalRecords: response.data.totalRecords,
    totalPages: response.data.totalPages,
    currentPage: response.data.currentPage,
  }
}

const AllVehicle = () => {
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
  } = usePaginatedQuery(fetchAllVehicles, {
    queryKey: [...queryKeys.vehicles.all, 'all'],
    restoreStore: useAllVehiclesListStore,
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
    if (row.status === 'live' && row.launchToBuy) {
      navigate(`/vehicle/buy-it-now/view/${row._id}`)
    } else {
      navigate(`/vehicle/view/${row._id}`)
    }
  }

  return (
    <LoadingSection isLoading={loading}>
      <Title
        Serchbox={{
          searchText,
          setSearchText,
          handleSearch,
          placeholder: 'Search Vehicles',
        }}
        customTitle='Vehicles'
        titleClassName='font-bold'
        createLink={'/vin/decoder'}
        showCreateLink={true}
      />

      <VehicleTable
        variant='card'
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
        status='all'
        totalRecords={totalRecords}
      />
    </LoadingSection>
  )
}

export default AllVehicle
