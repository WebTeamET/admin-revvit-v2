import React, { Fragment, useState } from 'react'
import { NavLink } from 'react-router-dom'
import PropTypes from 'prop-types'

import CardTable from 'ui/CardTable'
import NoDataComponent from 'ui/NoDataComponent'
import DeleteUpdateModal from 'ui/DeleteUpdateModal'
import ToolTip from 'ui/ToolTip'
import EditModal from 'ui/EditModal'

import { Icons } from 'ui/Icons'
import ToggleSwitch from 'ui/ToggleSwitch'

const { FiTrash, FaRegEdit, FaRegEye, FaSignInAlt, FaMoneyBillWave } = Icons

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

    const iconBtnClass =
      'w-7 h-7 rounded-md text-[#e92063] hover:bg-[#e92063]/10 flex items-center justify-center transition-colors'
    const targetUserId = shareInventoryPage ? data.user._id : data._id

    return {
      ...data,
      action: (
        <div className='flex items-center justify-end gap-1' role='group'>
          {loginAsUserHandler && (
            <ToolTip label='Login'>
              <button
                type='button'
                onClick={(e) => {
                  e.stopPropagation()
                  loginAsUserHandler(targetUserId)
                }}
                className={iconBtnClass}
              >
                <FaSignInAlt className='w-3.5 h-3.5' />
              </button>
            </ToolTip>
          )}
          <ToolTip label='View'>
            <NavLink
              to={`/user/view/${targetUserId}`}
              onClick={(e) => {
                e.stopPropagation()
                armRestore(targetUserId)
              }}
              className={iconBtnClass}
            >
              <FaRegEye className='w-3.5 h-3.5' />
            </NavLink>
          </ToolTip>
          <ToolTip label='Edit'>
            <NavLink
              to={`/user/edit/${targetUserId}`}
              onClick={(e) => {
                e.stopPropagation()
                armRestore(targetUserId)
              }}
              className={iconBtnClass}
            >
              <FaRegEdit className='w-3.5 h-3.5' />
            </NavLink>
          </ToolTip>
          {!hideFinancials && (
            <ToolTip label='Financials'>
              <NavLink
                to={`/user/financials/${targetUserId}`}
                onClick={(e) => {
                  e.stopPropagation()
                  armRestore(targetUserId)
                }}
                className={iconBtnClass}
              >
                <FaMoneyBillWave className='w-3.5 h-3.5' />
              </NavLink>
            </ToolTip>
          )}
          <ToolTip label='Delete'>
            <button
              type='button'
              onClick={(e) => {
                e.stopPropagation()
                deleteModalhandler(targetUserId)
              }}
              className={iconBtnClass}
            >
              <FiTrash className='w-3.5 h-3.5' />
            </button>
          </ToolTip>
        </div>
      ),
      approve: (
        <button
          type='button'
          onClick={(e) => {
            e.stopPropagation()
            editModalhandler(targetUserId)
          }}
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
          type='button'
          onClick={(e) => {
            e.stopPropagation()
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
        <CardTable
          columns={columns}
          data={data}
          getRowId={(row) =>
            shareInventoryPage ? row?.user?._id || row?._id : row._id
          }
          onRowClick={handleRowClick}
          searchLoading={searchLoading}
          noDataComponent={noDataComponent}
          totalRecords={totalRecords}
          currentPage={currentPage}
          pageSize={pageSize}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePerPageChange}
        />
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
