import React, { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import { NavLink, useNavigate, useParams } from 'react-router-dom'

import Title from 'ui/Title'
import LoadingSection from 'ui/LoadingSection'
import useScrollToTop from 'hooks/useScrollToTop'

import userBrokenImages from 'utils/userBrokenImages'
import { handleRequestError } from 'utils/handleRequestError'
import { usersApi } from 'features/users/api/usersApi'
import { vehiclesApi } from 'features/vehicles'
import DataTable from 'react-data-table-component'
import { tableStyles } from 'utils/tableStyles/tableStyles'
import DeleteUpdateModal from 'ui/DeleteUpdateModal'
import Toast from 'ui/Toast'
import ToolTip from 'ui/ToolTip'

import { Icons } from 'ui/Icons'
import {
  LuUser,
  LuBriefcase,
  LuCreditCard,
  LuMapPin,
  LuMail,
  LuSmartphone,
  LuGlobe,
  LuCalendar,
  LuTrophy,
  LuTrash2,
  LuEye,
} from 'react-icons/lu'

const { FiChevronDown } = Icons // Removed unused FiTrash and FaRegEye

const View = () => {
  useScrollToTop()
  const navigate = useNavigate()
  const { id } = useParams()
  const [isLoading, setIsLoading] = useState(true)

  const [updateUserModel, setUpdateUserModel] = useState('')
  const [deleteUserModel, setDeleteUserModel] = useState('')
  const [deleteVehicleModel, setDeleteVehicleModel] = useState('')
  const [userDetails, setUserDetails] = useState(null)

  const [isSubmitting, setIsSubmitting] = useState(false)

  const fetchData = async () => {
    try {
      const response = await usersApi.detail(id)
      if (response.data.success) {
        setUserDetails(response.data.userdetails)
        setIsLoading(false)
      }
    } catch (error) {
      setIsLoading(false)
      handleRequestError(error)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const deleteVehicleModalhandler = (vehicleid) => {
    setDeleteVehicleModel(vehicleid)
  }

  const submitedithandler = async () => {
    setIsSubmitting(true)
    try {
      const response = await usersApi.updateVerification(updateUserModel)

      fetchData()
      Toast({
        message:
          response.data.message ||
          'User verification status updated successfully',
        type: 'success',
      })
      setIsSubmitting(false)
      setIsLoading(false)
      setUpdateUserModel(false)
    } catch (error) {
      setIsSubmitting(false)
      setIsLoading(false)
      setUpdateUserModel(false)
      handleRequestError(error)
    }
  }

  const submitdeletehandler = async () => {
    setIsSubmitting(true)

    try {
      const response = await usersApi.remove(deleteUserModel)
      Toast({
        message: response.data.message || 'User deleted successfully',
        type: 'success',
      })
      setIsSubmitting(false)
      setIsLoading(false)
      setDeleteUserModel('')
      navigate('/user/all')
    } catch (error) {
      setIsSubmitting(false)
      setIsLoading(false)
      setDeleteUserModel('')
      handleRequestError(error)
    }
  }

  const submitvehicledeletehandler = async () => {
    setIsSubmitting(true)

    try {
      const response = await vehiclesApi.remove(deleteVehicleModel)
      Toast({
        message:
          response.data.message || 'Vehicle details deleted successfully',
        type: 'success',
      })
      setIsSubmitting(false)
      setIsLoading(false)
      setDeleteVehicleModel('')
      fetchData()
    } catch (error) {
      setIsSubmitting(false)
      setIsLoading(false)
      setDeleteVehicleModel('')
      handleRequestError(error)
    }
  }

  const closeModal = () => {
    setUpdateUserModel('')
    setDeleteUserModel('')
  }
  const closeVehicleModal = () => {
    setDeleteVehicleModel('')
  }

  const columns = [
    {
      name: 'VIN',
      sortable: true,
      selector: ({ vin_number }) => vin_number,
      cell: (row) => (
        <span className='font-mono text-xs  text-primary'>
          {row.vin_number}
        </span>
      ),
    },
    {
      name: 'Make',
      sortable: true,
      selector: ({ make }) => make,
    },
    {
      name: 'Model',
      sortable: true,
      selector: ({ model }) => model,
    },
    {
      name: 'Year',
      sortable: true,
      selector: ({ year }) => year,
    },
    {
      name: 'Status',
      sortable: true,
      cell: (row) => (
        <span
          className={`px-2 py-0.5 rounded-full text-[10px]  uppercase border ${row.status === 'active' ? 'bg-success/10 text-success border-success/20' : 'bg-muted text-muted-foreground border-border'}`}
        >
          {row.status}
        </span>
      ),
    },
    {
      name: 'Actions',
      sortable: false,
      width: '120px',
      cell: (row) => (
        <div className='flex gap-2'>
          <ToolTip label='View'>
            <NavLink
              to={`/vehicle/view/${row._id}`}
              className='p-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors'
            >
              <LuEye size={16} />
            </NavLink>
          </ToolTip>
          <ToolTip label='Delete'>
            <button
              onClick={() => deleteVehicleModalhandler(row._id)}
              className='p-1.5 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors'
            >
              <LuTrash2 size={16} />
            </button>
          </ToolTip>
        </div>
      ),
    },
  ]

  return (
    <LoadingSection isLoading={isLoading}>
      <div className='flex flex-col w-full gap-8 animate-in fade-in duration-500'>
        <Title backBtn />

        <div className='grid grid-cols-1 lg:grid-cols-12 gap-8'>
          {/* Sidebar Area */}
          <div className='lg:col-span-5 space-y-8'>
            <div className='bg-card border border-border rounded-2xl shadow-sm overflow-hidden'>
              <div className='h-24 bg-gradient-to-r from-primary/20 to-transparent border-b border-border relative'>
                <div className='absolute -bottom-10 left-8 p-1 bg-card rounded-2xl border border-border'>
                  {userDetails?.profile_picture ? (
                    <img
                      src={userDetails?.profile_picture}
                      className='w-20 h-20 object-cover rounded-xl'
                      alt='profile'
                      onError={(e) => userBrokenImages(e)}
                    />
                  ) : (
                    <div className='w-20 h-20 flex items-center justify-center text-2xl  rounded-xl bg-primary/10 text-primary uppercase'>
                      {userDetails?.first_name?.substring(0, 2)}
                    </div>
                  )}
                </div>
              </div>

              <div className='pt-14 p-8'>
                <div className='flex justify-between items-start mb-6'>
                  <div>
                    <h2 className='text-xl  text-foreground capitalize'>
                      {userDetails?.first_name} {userDetails?.last_name}
                    </h2>
                    <p className='text-xs font-medium text-muted-foreground uppercase tracking-widest'>
                      {userDetails?.role}
                    </p>
                  </div>
                </div>

                <div className='space-y-4'>
                  <DetailItem
                    icon={<LuMail />}
                    label='Email'
                    value={userDetails?.email}
                    isLink
                    href={`mailto:${userDetails?.email}`}
                  />
                  <DetailItem
                    icon={<LuSmartphone />}
                    label='Phone'
                    value={userDetails?.phone}
                    isLink
                    href={`tel:${userDetails?.phone}`}
                  />
                  <DetailItem
                    icon={<LuTrophy />}
                    label='Auction Access'
                    value={userDetails?.auction_access_number}
                  />
                  <DetailItem
                    icon={<LuCalendar />}
                    label='Joined Date'
                    value={
                      userDetails?.created_at
                        ? new Date(userDetails.created_at).toLocaleDateString(
                            'en-US',
                            { month: 'long', day: 'numeric', year: 'numeric' },
                          )
                        : '-'
                    }
                  />
                </div>
              </div>
            </div>
            {userDetails?.role !== 'buyer' && (
              <div className='bg-card border border-border rounded-2xl shadow-sm overflow-hidden'>
                <div className='px-6 py-4 border-b border-border bg-muted/20 flex items-center justify-between gap-2'>
                  <div className='flex items-center gap-2'>
                    <LuUser className='text-primary' size={18} />
                    <h3 className='text-sm uppercase tracking-wider text-foreground'>
                      Payment Contact Details
                    </h3>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      userDetails?.is_payment_contact_completed
                        ? 'bg-green/10 text-green border border-green/20'
                        : 'bg-amber-100 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {userDetails?.is_payment_contact_completed
                      ? 'Completed'
                      : 'Pending Action'}
                  </span>
                </div>
                <div className='p-6 grid grid-cols-1 sm:grid-cols-2 gap-6'>
                  <MiniItem
                    label='Contact Person'
                    value={
                      userDetails?.payment_contact?.first_name ||
                      userDetails?.payment_contact?.last_name
                        ? `${userDetails?.payment_contact?.first_name || ''} ${userDetails?.payment_contact?.last_name || ''}`.trim()
                        : '-'
                    }
                  />
                  <MiniItem
                    label='Job Title / Role'
                    value={userDetails?.payment_contact?.title}
                  />
                  <MiniItem
                    label='Direct Phone'
                    value={userDetails?.payment_contact?.phone}
                  />
                  <MiniItem
                    label='Accounting Email'
                    value={userDetails?.payment_contact?.email}
                  />
                </div>
              </div>
            )}

            {userDetails?.role !== 'buyer' && (
              <div className='bg-card border border-border rounded-2xl shadow-sm overflow-hidden'>
                <div className='px-6 py-4 border-b border-border bg-muted/20 flex items-center gap-2'>
                  <LuCreditCard className='text-primary' size={18} />
                  <h3 className='text-sm  uppercase tracking-wider text-foreground'>
                    Financial Details
                  </h3>
                </div>
                <div className='p-6 grid grid-cols-1 sm:grid-cols-2 gap-6'>
                  <MiniItem
                    label='Bank Name'
                    value={
                      userDetails?.user_financial_details?.seller_bank_name
                    }
                  />
                  <MiniItem
                    label='Branch'
                    value={
                      userDetails?.user_financial_details
                        ?.seller_bank_branch_name
                    }
                  />
                  <MiniItem
                    label='Account #'
                    value={
                      userDetails?.user_financial_details?.seller_account_number
                    }
                  />
                  <MiniItem
                    label='Routing #'
                    value={
                      userDetails?.user_financial_details?.seller_routing_number
                    }
                  />
                  <MiniItem
                    label='Bank Address'
                    value={
                      userDetails?.user_financial_details?.seller_bank_address
                    }
                  />
                  <div className='col-span-full'>
                    <MiniItem
                      label='Account Holder'
                      value={
                        userDetails?.user_financial_details
                          ?.seller_account_holder_name
                      }
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Main Content Area */}
          <div className='lg:col-span-7 space-y-8'>
            <div className='bg-card border border-border rounded-2xl shadow-sm overflow-hidden h-full'>
              <div className='px-8 py-5 border-b border-border bg-muted/20 flex items-center gap-3'>
                <div className='w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-inner'>
                  <LuBriefcase size={20} />
                </div>
                <h3 className='text-base  text-foreground'>
                  Dealer Information
                </h3>
              </div>

              <div className='p-8 space-y-10'>
                <div className='flex flex-col md:flex-row gap-8 items-start'>
                  <div className='shrink-0 p-1 bg-background border border-border rounded-2xl'>
                    {userDetails?.user_dealer_details?.dealer_logo ? (
                      <img
                        src={userDetails?.user_dealer_details?.dealer_logo}
                        className='w-24 h-24 object-contain rounded-xl'
                        alt='logo'
                      />
                    ) : (
                      <div className='w-24 h-24 flex items-center justify-center bg-muted text-muted-foreground rounded-xl  text-3xl'>
                        {userDetails?.user_dealer_details?.name?.substring(
                          0,
                          1,
                        )}
                      </div>
                    )}
                  </div>
                  <div className='space-y-4 flex-1'>
                    <div>
                      <p className='text-lg  text-foreground'>
                        {userDetails?.user_dealer_details?.name || '-'}
                      </p>
                    </div>
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                      <DetailItem
                        icon={<LuUser />}
                        label='Primary Contact'
                        value={userDetails?.user_dealer_details?.contact_person}
                      />
                      <DetailItem
                        icon={<LuGlobe />}
                        label='Website'
                        value={userDetails?.user_dealer_details?.website}
                        isLink
                        href={userDetails?.user_dealer_details?.website}
                        external
                      />
                    </div>
                  </div>
                </div>

                <div className='pt-6 border-t border-border'>
                  <h4 className='text-[11px]  text-muted-foreground uppercase tracking-widest mb-6'>
                    Registered Addresses
                  </h4>
                  <div className='space-y-6'>
                    {userDetails?.user_dealer_details?.address.map(
                      (addr, idx) => (
                        <div
                          key={idx}
                          className='flex gap-4 p-4 rounded-xl bg-muted/30 border border-border group hover:border-primary/30 transition-colors'
                        >
                          <div className='w-10 h-10 rounded-lg bg-card flex items-center justify-center text-muted-foreground shrink-0 border border-border group-hover:text-primary transition-colors'>
                            <LuMapPin size={20} />
                          </div>
                          <div>
                            <p className='text-[10px]  text-muted-foreground uppercase mb-1'>
                              Address {idx + 1}
                            </p>
                            <p className='text-sm font-semibold text-foreground'>
                              {[
                                addr.street,
                                addr.city,
                                addr.province,
                                addr.postcode,
                                addr.country,
                              ]
                                .filter(Boolean)
                                .join(', ') || '-'}
                            </p>
                          </div>
                        </div>
                      ),
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {userDetails?.role === 'seller' && (
          <div className='w-full space-y-6'>
            <h3 className='text-sm  uppercase tracking-wider text-foreground px-2'>
              Listed Vehicles
            </h3>
            <div className='bg-card border border-border rounded-2xl shadow-sm overflow-hidden glass-card'>
              <DataTable
                columns={columns}
                data={userDetails?.listed_vehicles}
                customStyles={tableStyles}
                sortIcon={<FiChevronDown size={10} />}
                persistTableHead={true}
                noDataComponent={
                  <div className='py-12 text-sm text-muted-foreground font-medium'>
                    No vehicle listings available.
                  </div>
                }
                progressPending={isLoading}
              />
            </div>
          </div>
        )}
        <div className='w-full mt-2'>
          <NavLink
            to={`/user/edit/${id}`}
            className='ml-auto btn btn-primary-ico w-fit'
          >
            Edit
          </NavLink>
        </div>
      </div>

      {updateUserModel && (
        <DeleteUpdateModal
          closeModal={closeModal}
          isLoading={isSubmitting}
          onSubmit={submitedithandler}
          message={
            userDetails._id === updateUserModel && userDetails.is_admin_verified
              ? 'Do you want to disapprove this user?'
              : 'Do you want to approve this user?'
          }
        />
      )}
      {deleteUserModel && (
        <DeleteUpdateModal
          closeModal={closeModal}
          isLoading={isSubmitting}
          onSubmit={submitdeletehandler}
          message={'Are you sure you want to delete this user?'}
        />
      )}
      {deleteVehicleModel && (
        <DeleteUpdateModal
          closeModal={closeVehicleModal}
          isLoading={isSubmitting}
          onSubmit={submitvehicledeletehandler}
          message={'Are you sure you want to delete this vehicle?'}
        />
      )}
    </LoadingSection>
  )
}

const DetailItem = ({ icon, label, value, isLink, href, external }) => (
  <div className='flex items-center gap-3'>
    <div className='text-muted-foreground shrink-0'>{icon}</div>
    <div className='min-w-0'>
      <p className='text-[10px]  text-muted-foreground uppercase tracking-widest'>
        {label}
      </p>
      {isLink ? (
        <a
          href={href}
          target={external ? '_blank' : undefined}
          rel={external ? 'noreferrer' : undefined}
          className='text-sm font-semibold text-primary hover:underline truncate block'
        >
          {value || '-'}
        </a>
      ) : (
        <p className='text-sm font-semibold text-foreground truncate'>
          {value || '-'}
        </p>
      )}
    </div>
  </div>
)

DetailItem.propTypes = {
  icon: PropTypes.node,
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  isLink: PropTypes.bool,
  href: PropTypes.string,
  external: PropTypes.bool,
}

const MiniItem = ({ label, value }) => (
  <div>
    <p className='text-[10px]  text-muted-foreground uppercase tracking-widest mb-1'>
      {label}
    </p>
    <p className='text-sm font-semibold text-foreground leading-tight'>
      {value || '-'}
    </p>
  </div>
)

MiniItem.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
}

export default View
