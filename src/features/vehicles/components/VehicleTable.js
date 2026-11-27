import React, { Fragment, useState } from 'react'
import DataTable from 'react-data-table-component'
import { tableStyles } from 'utils/tableStyles/tableStyles'
import { NavLink, useNavigate } from 'react-router-dom'

import CardTable from 'ui/CardTable'
import NoDataComponent from 'ui/NoDataComponent'
import DeleteUpdateModal from 'ui/DeleteUpdateModal'
import ToolTip from 'ui/ToolTip'
import getCurrencySymbol from 'utils/getCurrencySymbol'

import PropTypes from 'prop-types'

import { Icons } from 'ui/Icons'

const {
  FiChevronDown,
  FiTrash,
  FaRegEdit,
  FaRegEye,
  FaMoneyBillWave,
  FaExchangeAlt,
} = Icons

const compareValues = (a, b) => {
  if (a === b) return 0
  if (a === null || a === undefined) return -1
  if (b === null || b === undefined) return 1
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a).localeCompare(String(b), undefined, {
    numeric: true,
    sensitivity: 'base',
  })
}

const VehicleTable = ({
  loading,
  columns,
  vehicleList,
  searchText,
  pageSize,
  currentPage,
  searchLoading,
  deleteUserModel,
  handlePageChange,
  handlePerPageChange,
  handleRowClick,
  deleteModalhandler,
  submitdeletehandler,
  isLoading,
  closeModal,
  noSearchResultMessage,
  noUserMessage,
  status,
  totalRecords,
  sortServer,
  serverSortColumnId,
  onServerSort,
  armRestore = () => {},
  variant = 'card',
}) => {
  const navigate = useNavigate()
  const handleEditClick = (userId, vehicleId) => {
    armRestore(vehicleId)
    navigate(`/vehicle/edit/${userId}/${vehicleId}`)
  }

  const [selectedOffers, setSelectedOffers] = useState(null)
  const [selectedOffersCountry, setSelectedOffersCountry] = useState(null)
  const [showOffersModal, setShowOffersModal] = useState(false)
  const [selectedCounterOffers, setSelectedCounterOffers] = useState(null)
  const [selectedCounterOffersCountry, setSelectedCounterOffersCountry] =
    useState(null)
  const [showCounterOffersModal, setShowCounterOffersModal] = useState(false)
  const [localSort, setLocalSort] = useState({ column: null, direction: 'asc' })

  const handleViewOffers = (offers, country) => {
    setSelectedOffers(offers)
    setSelectedOffersCountry(country)
    setShowOffersModal(true)
  }

  const handleViewCounterOffers = (counterOffers, country) => {
    setSelectedCounterOffers(counterOffers)
    setSelectedCounterOffersCountry(country)
    setShowCounterOffersModal(true)
  }

  const handleSort = (column, sortDirection) => {
    if (sortServer && column.id === serverSortColumnId) {
      setLocalSort({ column: null, direction: 'asc' })
      onServerSort?.(sortDirection)
    } else {
      setLocalSort({ column, direction: sortDirection })
    }
  }

  const isCardVariant = variant === 'card'
  const iconBtnClass = isCardVariant
    ? 'w-7 h-7 rounded-md text-[#e92063] hover:bg-[#e92063]/10 flex items-center justify-center transition-colors'
    : 'px-1 py-1 w-7 h-7 duration-300 flex items-center justify-center ease-linear delay-150 rounded-full'

  let data = vehicleList?.map((data) => {
    return {
      ...data,

      action: (
        <div
          className={`flex items-center ${isCardVariant ? 'justify-end gap-1' : 'flex-wrap gap-2 mt-1'}`}
          role='group'
        >
          {(status === 'all' || status === 'draft' || status === 'parking') &&
            data.status !== 'live' && (
              <ToolTip label='Edit'>
                <button
                  type='button'
                  onClick={(e) => {
                    e.stopPropagation()
                    handleEditClick(data?.user?._id, data._id)
                  }}
                  className={iconBtnClass}
                >
                  <FaRegEdit className={isCardVariant ? 'w-3.5 h-3.5' : ''} />
                </button>
              </ToolTip>
            )}
          <ToolTip label='View'>
            <NavLink
              to={
                data.status === 'live' && data.launchToBuy
                  ? `/vehicle/buy-it-now/view/${data._id}`
                  : `/vehicle/view/${data._id}`
              }
              onClick={(e) => {
                e.stopPropagation()
                armRestore(data._id)
              }}
              className={iconBtnClass}
            >
              <FaRegEye className={isCardVariant ? 'w-3.5 h-3.5' : ''} />
            </NavLink>
          </ToolTip>
          {(status === 'all' || status === 'draft' || status === 'parking') &&
            data.status !== 'live' && (
              <ToolTip label='Delete'>
                <button
                  type='button'
                  onClick={(e) => {
                    e.stopPropagation()
                    deleteModalhandler(data?._id)
                  }}
                  className={iconBtnClass}
                >
                  <FiTrash className={isCardVariant ? 'w-3.5 h-3.5' : ''} />
                </button>
              </ToolTip>
            )}

          {(['closed', 'sold'].includes(data?.status) ||
            data?.vehicle_auction?.launchToBuy) &&
            data?.vehicle_auction?.offers?.length > 0 && (
              <ToolTip label='View Offers'>
                <button
                  type='button'
                  className={iconBtnClass}
                  onClick={(e) => {
                    e.stopPropagation()
                    handleViewOffers(
                      data?.vehicle_auction?.offers,
                      data?.vehicle_auction?.address?.country,
                    )
                  }}
                >
                  <FaMoneyBillWave
                    className={isCardVariant ? 'w-3.5 h-3.5' : 'w-4 h-4'}
                  />
                </button>
              </ToolTip>
            )}

          {data?.vehicle_auction?.launchToBuy &&
            data?.vehicle_auction?.counterOffers?.length > 0 && (
              <ToolTip label='View Counter Offers'>
                <button
                  type='button'
                  className={iconBtnClass}
                  onClick={(e) => {
                    e.stopPropagation()
                    handleViewCounterOffers(
                      data?.vehicle_auction?.counterOffers,
                      data?.vehicle_auction?.address?.country,
                    )
                  }}
                >
                  <FaExchangeAlt
                    className={isCardVariant ? 'w-3.5 h-3.5' : 'w-4 h-4'}
                  />
                </button>
              </ToolTip>
            )}
        </div>
      ),
    }
  })

  if (!isCardVariant && sortServer && localSort.column) {
    if (localSort.column.sortFunction) {
      data = [...data].sort((a, b) => localSort.column.sortFunction(a, b))
    } else if (localSort.column.selector) {
      const selector = localSort.column.selector
      data = [...data].sort((a, b) => compareValues(selector(a), selector(b)))
    }
    if (localSort.direction === 'desc') data.reverse()
  }

  const noDataComponent = (
    <NoDataComponent
      columns={columns}
      noSearchResultMessage={noSearchResultMessage}
      noUserMessage={noUserMessage}
      loading={loading}
      searchText={searchText}
      List={vehicleList}
      data={data}
    />
  )

  return (
    <Fragment>
      {loading ? (
        <div className='w-full flex justify-center items-center'>
          <div className='h-16 w-16 animate-spin rounded-full border-4 border-solid border-primary border-t-transparent'></div>
        </div>
      ) : isCardVariant ? (
        <CardTable
          columns={columns}
          data={data}
          getRowId={(row) => row._id}
          onRowClick={handleRowClick}
          searchLoading={searchLoading}
          noDataComponent={noDataComponent}
          totalRecords={totalRecords}
          currentPage={currentPage}
          pageSize={pageSize}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePerPageChange}
          sortServer={sortServer}
          serverSortColumnId={serverSortColumnId}
          onServerSort={onServerSort}
        />
      ) : (
        <Fragment>
          <DataTable
            customStyles={tableStyles}
            data={data}
            columns={columns}
            keyField='_id'
            sortIcon={<FiChevronDown size={10} />}
            sortServer={sortServer}
            onSort={sortServer ? handleSort : undefined}
            fixedHeader
            fixedHeaderScrollHeight='calc(100vh - 230px)'
            pagination
            paginationServer
            paginationTotalRows={totalRecords}
            paginationPerPage={pageSize}
            paginationDefaultPage={currentPage}
            paginationRowsPerPageOptions={[10, 20, 30, 40, 60, 80, 100]}
            onChangePage={handlePageChange}
            onChangeRowsPerPage={handlePerPageChange}
            highlightOnHover
            noDataComponent={noDataComponent}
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
          message={'Are you sure you want to delete this vehicle?'}
        />
      )}

      {showOffersModal && (
        <div className='fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50'>
          <div className='bg-white rounded-xl shadow-lg p-6 w-[95%] max-w-lg max-h-[80vh] overflow-auto'>
            <h2 className='text-xl font-semibold mb-4'>Offers Received</h2>

            {selectedOffers?.length > 0 ? (
              selectedOffers.map((offer, index) => {
                const buyer = offer?.buyer_id || {}
                const name =
                  buyer.first_name && buyer.last_name
                    ? `${buyer.first_name} ${buyer.last_name}`
                    : offer?.buyer_id

                const initials =
                  buyer.first_name && buyer.last_name
                    ? `${buyer.first_name[0]}${buyer.last_name[0]}`
                    : offer?.buyer_id?.slice(0, 2)?.toUpperCase()

                const profilePicture = buyer.profile_picture

                const formattedDate = new Date(
                  offer?.created_at,
                ).toLocaleString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                  second: '2-digit',
                })

                return (
                  <div
                    key={index}
                    className='flex items-center justify-between bg-gray/20 rounded-xl px-4 py-3 mb-3 shadow-sm'
                  >
                    <div className='flex items-center gap-3'>
                      {profilePicture ? (
                        <img
                          src={profilePicture}
                          alt={name}
                          className='w-10 h-10 rounded-full object-cover'
                        />
                      ) : (
                        <div className='w-10 h-10 rounded-full bg-light-gray flex items-center justify-center text-primary uppercase font-semibold text-sm'>
                          {initials}
                        </div>
                      )}

                      <p className='text-base font-medium text-gray-800'>
                        {getCurrencySymbol(selectedOffersCountry)}
                        {offer?.amount?.toLocaleString?.() ?? offer?.amount}
                      </p>
                    </div>

                    <div className='text-xs text-gray-500'>{formattedDate}</div>
                  </div>
                )
              })
            ) : (
              <p className='text-gray-500 text-sm'>No offers received.</p>
            )}

            <div className='mt-6 text-right'>
              <button
                className='px-4 py-2 bg-gray-700 text-black rounded hover:bg-gray-800'
                onClick={() => setShowOffersModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showCounterOffersModal && (
        <div className='fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50'>
          <div className='bg-white rounded-xl shadow-lg p-6 w-[95%] max-w-lg max-h-[80vh] overflow-auto'>
            <h2 className='text-xl font-semibold mb-4'>Counter Offers</h2>

            {selectedCounterOffers?.length > 0 ? (
              selectedCounterOffers.map((offer, index) => {
                const buyer = offer?.buyer_id || {}
                const name =
                  buyer.first_name && buyer.last_name
                    ? `${buyer.first_name} ${buyer.last_name}`
                    : offer?.buyer_id

                const initials =
                  buyer.first_name && buyer.last_name
                    ? `${buyer.first_name[0]}${buyer.last_name[0]}`
                    : offer?.buyer_id?.slice?.(0, 2)?.toUpperCase()

                const profilePicture = buyer.profile_picture

                const formattedDate = new Date(
                  offer?.created_at,
                ).toLocaleString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                  second: '2-digit',
                })

                return (
                  <div
                    key={offer._id || index}
                    className='flex items-center justify-between bg-gray/20 rounded-xl px-4 py-3 mb-3 shadow-sm'
                  >
                    <div className='flex items-center gap-3'>
                      {profilePicture ? (
                        <img
                          src={profilePicture}
                          alt={name}
                          className='w-10 h-10 rounded-full object-cover'
                        />
                      ) : (
                        <div className='w-10 h-10 rounded-full bg-light-gray flex items-center justify-center text-primary uppercase font-semibold text-sm'>
                          {initials}
                        </div>
                      )}

                      <div>
                        <p className='text-base font-medium text-gray-800'>
                          {getCurrencySymbol(selectedCounterOffersCountry)}
                          {offer?.counter_offer?.toLocaleString?.() ??
                            offer?.counter_offer}
                        </p>
                        <div className='mt-0.5'>
                          {offer?.is_rejected ? (
                            <span className='bg-rose-100 text-rose-700 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider'>
                              Rejected
                            </span>
                          ) : offer?.is_same_as_buyer_price ? (
                            <span className='bg-emerald-100 text-emerald-700 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider'>
                              Same as Buyer Price
                            </span>
                          ) : (
                            <span className='bg-blue-100 text-blue-700 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider'>
                              Counter Offered
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className='text-xs text-gray-500'>{formattedDate}</div>
                  </div>
                )
              })
            ) : (
              <p className='text-gray-500 text-sm'>
                No counter offers received.
              </p>
            )}

            <div className='mt-6 text-right'>
              <button
                className='px-4 py-2 bg-gray-700 text-black rounded hover:bg-gray-800'
                onClick={() => setShowCounterOffersModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </Fragment>
  )
}

VehicleTable.propTypes = {
  loading: PropTypes.bool.isRequired,
  columns: PropTypes.array.isRequired,
  vehicleList: PropTypes.array.isRequired,
  searchText: PropTypes.string.isRequired,
  pageSize: PropTypes.number.isRequired,
  currentPage: PropTypes.number,
  searchLoading: PropTypes.bool.isRequired,
  deleteUserModel: PropTypes.string.isRequired,
  handlePageChange: PropTypes.func.isRequired,
  handlePerPageChange: PropTypes.func.isRequired,
  handleRowClick: PropTypes.func.isRequired,
  deleteModalhandler: PropTypes.func.isRequired,
  submitdeletehandler: PropTypes.func.isRequired,
  isLoading: PropTypes.bool.isRequired,
  closeModal: PropTypes.func.isRequired,
  noSearchResultMessage: PropTypes.string.isRequired,
  noUserMessage: PropTypes.string.isRequired,
  status: PropTypes.string.isRequired,
  totalRecords: PropTypes.number.isRequired,
  sortServer: PropTypes.bool,
  serverSortColumnId: PropTypes.string,
  onServerSort: PropTypes.func,
  armRestore: PropTypes.func,
  variant: PropTypes.oneOf(['default', 'card']),
}

export default VehicleTable
