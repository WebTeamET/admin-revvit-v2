import React, { Fragment, useState } from 'react'
import DataTable from 'react-data-table-component'
import { NavLink } from 'react-router-dom'
import PropTypes from 'prop-types'

import NoDataComponent from 'ui/NoDataComponent'
import DeleteUpdateModal from 'ui/DeleteUpdateModal'
import ToolTip from 'ui/ToolTip'
import EditModal from 'ui/EditModal'

import { Icons } from 'ui/Icons'
import ToggleSwitch from 'ui/ToggleSwitch'

const {
  FiChevronDown,
  FiTrash,
  FaRegEdit,
  FaRegEye,
  FaSignInAlt,
  FaMoneyBillWave,
} = Icons

const customTableStyles = {
  table: {
    style: {
      backgroundColor: 'transparent',
    },
  },
  header: {
    style: {
      display: 'none',
    },
  },
  headCells: {
    style: {
      paddingLeft: '16px',
      paddingRight: '16px',
      fontSize: '12px',
      fontWeight: '700',
      color: '#3b3b3b',
      textTransform: 'uppercase',
      letterSpacing: '0.05em',
    },
  },
  rows: {
    style: {
      backgroundColor: '#ffffff',
      borderBottomWidth: '1px',
      borderBottomColor: '#f1f5f9',
      minHeight: '60px',
      transitionProperty: 'all',
      transitionDuration: '200ms',
      '&:hover': {
        backgroundColor: '#fff1f2', // Soft primary hover
        cursor: 'pointer',
      },
    },
  },
  cells: {
    style: {
      paddingLeft: '16px',
      paddingRight: '16px',
      color: '#3b3b3b',
      fontSize: '14px',
    },
  },
  pagination: {
    style: {
      backgroundColor: '#ffffff',
      borderTopWidth: '1px',
      borderTopColor: '#f1f5f9',
      color: '#3b3b3b',
      fontSize: '13px',
      minHeight: '52px',
    },
    pageButtonsStyle: {
      color: '#3b3b3b',
      fill: '#3b3b3b',
      borderRadius: '6px',
      padding: '4px',
      margin: '0 2px',
      transition: 'all 200ms ease',
      '&:hover:not(:disabled)': {
        backgroundColor: '#e92063',
        color: '#ffffff',
        fill: '#ffffff',
      },
      '&:focus': {
        outline: 'none',
      },
    },
  },
}

const UserTable = ({
  loading,
  columns,
  userList,
  searchText,
  pageSize,
  currentPage,
  searchLoading,
  updateUserModel,
  deleteUserModel,
  handlePageChange,
  handlePerPageChange,
  handleRowClick,
  editModalhandler,
  deleteModalhandler,
  submitedithandler,
  submitdeletehandler,
  isLoading,
  closeModal,
  noSearchResultMessage,
  noUserMessage,
  loginAsUserHandler,
  roleChangeRequestPage,
  totalRecords,
  shareInventoryPage,

  buyerFeeModel = false,
  submitBuyerFees = () => {},
  buyFeesModalHandler = () => {},
  dualMarketHandler = () => {},
  armRestore = () => {},
  hideFinancials = false,
}) => {
  const [buyingFee, setBuyingFee] = useState(0)

  const data = userList?.map((data) => {
    const isApprove = shareInventoryPage
      ? data.sharing_inventory_requested && !data.sharing_inventory_approved
      : roleChangeRequestPage
        ? data.switch_role_request
        : !data.is_admin_verified

    const actionText = isApprove ? 'Approve' : 'Reject'

    return {
      ...data,
      action: (
        <div className='flex items-center gap-[6px] mt-[4px]' role='group'>
          {loginAsUserHandler && (
            <ToolTip label='Login'>
              <button
                onClick={() =>
                  loginAsUserHandler(
                    shareInventoryPage ? data.user._id : data._id,
                  )
                }
                className='px-1 py-1 w-7 h-7 duration-300 flex items-center justify-center ease-linear delay-150 rounded-full'
              >
                <FaSignInAlt />
              </button>
            </ToolTip>
          )}
          <ToolTip label='View'>
            <NavLink
              to={`/user/view/${shareInventoryPage ? data.user._id : data._id}`}
              onClick={() =>
                armRestore(shareInventoryPage ? data.user._id : data._id)
              }
              className='px-1 py-1 w-7 h-7 duration-300 flex items-center justify-center ease-linear delay-150 rounded-full'
            >
              <FaRegEye />
            </NavLink>
          </ToolTip>
          <ToolTip label='Edit'>
            <NavLink
              to={`/user/edit/${shareInventoryPage ? data.user._id : data._id}`}
              onClick={() =>
                armRestore(shareInventoryPage ? data.user._id : data._id)
              }
              className='px-1 py-1 w-7 h-7 duration-300 flex items-center justify-center ease-linear delay-150 rounded-full'
            >
              <FaRegEdit />
            </NavLink>
          </ToolTip>
          {!hideFinancials && (
            <ToolTip label='Financials'>
              <NavLink
                to={`/user/financials/${shareInventoryPage ? data.user._id : data._id}`}
                onClick={() =>
                  armRestore(shareInventoryPage ? data.user._id : data._id)
                }
                className='px-1 py-1 w-7 h-7 duration-300 flex items-center justify-center ease-linear delay-150 rounded-full'
              >
                <FaMoneyBillWave />
              </NavLink>
            </ToolTip>
          )}
          <ToolTip label='Delete'>
            <button
              onClick={() =>
                deleteModalhandler(
                  shareInventoryPage ? data.user._id : data._id,
                )
              }
              className='px-1 py-1 w-7 h-7 duration-300 flex items-center justify-center ease-linear delay-150 rounded-full'
            >
              <FiTrash />
            </button>
          </ToolTip>
        </div>
      ),
      approve: (
        <button
          onClick={() =>
            editModalhandler(shareInventoryPage ? data.user._id : data._id)
          }
          className={`px-[12px] py-[6px] text-[11px] font-bold tracking-[0.5px] uppercase rounded-[6px] transition-all duration-200 shadow-sm ${
            isApprove
              ? 'bg-[#e92063] text-white hover:bg-[#e92063]/90 shadow-[#e92063]/25'
              : 'bg-[#3b3b3b] text-white hover:bg-[#3b3b3b]/90 shadow-[#3b3b3b]/25'
          }`}
        >
          {actionText}
        </button>
      ),
      buying_fee: (data.role == 'buyer' ||
        data?.is_buyer_details_completed == true) && (
        <button
          onClick={() => {
            setBuyingFee(data.buying_fee)
            buyFeesModalHandler(data._id)
          }}
          className='flex items-center gap-[6px] px-[10px] py-[4px] rounded-[6px] bg-[#3b3b3b]/[0.04] hover:bg-[#e92063]/[0.08] hover:text-[#e92063] border border-[#3b3b3b]/10 hover:border-[#e92063]/20 transition-all duration-200 text-xs font-semibold text-[#3b3b3b]'
        >
          <span>${data.buying_fee || 0}</span>
          <FaRegEdit className='w-[12px] h-[12px] text-[#e92063]' />
        </button>
      ),
      dual_market: (data.role === 'buyer' ||
        data?.is_buyer_details_completed == true) && (
        <ToggleSwitch
          className='relative z-10 bg-white'
          checked={
            !!data.dual_market_access ||
            data?.user_dealer_details?.dual_market_access
          }
          onChange={() => dualMarketHandler(data._id)}
        />
      ),
      country:
        data?.user_dealer_details?.address?.find(
          (address) => address.primary === true,
        )?.country || '-',
      access_market: (() => {
        const isDualMarket =
          !!data.dual_market_access ||
          !!data?.user_dealer_details?.dual_market_access
        if (isDualMarket) {
          return (
            <div className='flex flex-wrap gap-1'>
              <span className='px-2 py-0.5 text-xs text-primary bg-primary/10 rounded'>
                Canada
              </span>
              <span className='px-2 py-0.5 text-xs text-primary bg-primary/10 rounded'>
                USA
              </span>
            </div>
          )
        }

        const primaryAddress = data?.user_dealer_details?.address?.find(
          (address) => address.primary,
        )
        const ownCountry = primaryAddress?.country
        return ownCountry ? (
          <span className='px-2 py-0.5 text-xs text-primary bg-primary/10 rounded'>
            {ownCountry}
          </span>
        ) : (
          '-'
        )
      })(),
    }
  })
  const noDataComponent = (
    <NoDataComponent
      columns={columns}
      noSearchResultMessage={noSearchResultMessage}
      noUserMessage={noUserMessage}
      loading={loading}
      searchText={searchText}
      List={userList}
      data={data}
    />
  )

  return (
    <Fragment>
      {loading ? (
        <div className='w-full flex flex-col justify-center items-center py-[48px] bg-white rounded-[12px] border border-[#f1f5f9] shadow-sm'>
          <div className='h-[48px] w-[48px] animate-spin rounded-full border-[3px] border-[#e92063]/20 border-t-[#e92063]'></div>
          <span className='mt-[16px] text-[14px] font-medium text-[#3b3b3b]/60'>
            Loading Users...
          </span>
        </div>
      ) : (
        <Fragment>
          <div className='border border-[#3b3b3b]/10 rounded-[12px] overflow-hidden shadow-sm bg-white p-[4px]'>
            <DataTable
              customStyles={customTableStyles}
              data={data}
              columns={columns}
              keyField='_id'
              sortIcon={
                <FiChevronDown size={12} className='text-[#e92063] ml-[4px]' />
              }
              fixedHeader
              fixedHeaderScrollHeight='calc(100vh - 250px)'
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
              pointerOnHover
              onRowClicked={handleRowClick}
              noHeader
              persistTableHead={true}
              progressPending={searchLoading}
              progressSkeleton={false}
              progressComponent={
                <div className='w-full flex flex-col justify-center items-center py-[32px]'>
                  <div className='h-[36px] w-[36px] animate-spin rounded-full border-[2.5px] border-[#e92063]/20 border-t-[#e92063]'></div>
                  <span className='mt-[12px] text-[13px] font-medium text-[#3b3b3b]/60'>
                    Updating list...
                  </span>
                </div>
              }
            />
          </div>
        </Fragment>
      )}

      {updateUserModel && (
        <DeleteUpdateModal
          closeModal={closeModal}
          isLoading={isLoading}
          onSubmit={submitedithandler}
          message={
            shareInventoryPage
              ? userList.find((user) => user.user._id === updateUserModel)
                  ?.sharing_inventory_requested
                ? userList.find((user) => user.user._id === updateUserModel)
                    ?.sharing_inventory_approved
                  ? 'Do you want to disapprove the inventory share request for this dealership?'
                  : 'Do you want to approve the inventory share request for this dealership?'
                : ''
              : roleChangeRequestPage
                ? userList.find((user) => user._id === updateUserModel)
                    ?.switch_role_request
                  ? 'Do you want to approve the role switch request for this user?'
                  : 'Do you want to disapprove the role switch request for this user?'
                : userList.find((user) => user._id === updateUserModel)
                      ?.is_admin_verified
                  ? 'Do you want to disapprove this user?'
                  : 'Do you want to approve this user?'
          }
        />
      )}
      {deleteUserModel && (
        <DeleteUpdateModal
          closeModal={closeModal}
          isLoading={isLoading}
          onSubmit={submitdeletehandler}
          message={'Are you sure you want to delete this user?'}
        />
      )}

      {buyerFeeModel && (
        <EditModal
          title='Update Buyer fee'
          closeModal={closeModal}
          initialFee={buyingFee}
          onSubmit={submitBuyerFees}
        />
      )}
    </Fragment>
  )
}

UserTable.propTypes = {
  loading: PropTypes.bool.isRequired,
  columns: PropTypes.array.isRequired,
  userList: PropTypes.array.isRequired,
  searchText: PropTypes.string,
  pageSize: PropTypes.number.isRequired,
  currentPage: PropTypes.number,
  searchLoading: PropTypes.bool,
  updateUserModel: PropTypes.string,
  deleteUserModel: PropTypes.string,
  handlePageChange: PropTypes.func.isRequired,
  handlePerPageChange: PropTypes.func.isRequired,
  handleRowClick: PropTypes.func.isRequired,
  editModalhandler: PropTypes.func.isRequired,
  deleteModalhandler: PropTypes.func.isRequired,
  submitedithandler: PropTypes.func.isRequired,
  submitdeletehandler: PropTypes.func.isRequired,
  isLoading: PropTypes.bool.isRequired,
  closeModal: PropTypes.func.isRequired,
  noSearchResultMessage: PropTypes.string,
  noUserMessage: PropTypes.string,
  loginAsUserHandler: PropTypes.func,
  roleChangeRequestPage: PropTypes.bool,
  shareInventoryPage: PropTypes.bool,
  totalRecords: PropTypes.number.isRequired,

  buyerFeeModel: PropTypes.bool,
  submitBuyerFees: PropTypes.func,
  buyFeesModalHandler: PropTypes.func,
  dualMarketHandler: PropTypes.func,
  armRestore: PropTypes.func,
  hideFinancials: PropTypes.bool,
}

export default UserTable
