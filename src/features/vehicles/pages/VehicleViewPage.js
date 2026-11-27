import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import PropTypes from 'prop-types' // Added for prop validation

import { vehiclesApi } from 'features/vehicles/api/vehiclesApi'
import { handleRequestError } from 'utils/handleRequestError'

import Fancybox from 'features/vehicles/components/ImageViewer'
import LoadingSection from 'ui/LoadingSection'
import StopWatch from 'ui/StopWatch'
import useScrollToTop from 'hooks/useScrollToTop'
import moment from 'moment'

// Icons
import {
  HiOutlineArrowLeft,
  HiOutlineMail,
  HiOutlineUserCircle,
} from 'react-icons/hi'
import { IoDocumentTextOutline, IoColorPaletteOutline } from 'react-icons/io5'
import {
  MdOutlineDirectionsCar,
  MdOutlineSettingsInputComponent,
} from 'react-icons/md'
import { FiCalendar, FiDroplet } from 'react-icons/fi' // Removed FiType
import { RiDashboard3Line, RiSteering2Line } from 'react-icons/ri'
import { TbEngine, TbDoor, TbArmchair } from 'react-icons/tb'
import { BsCheckCircleFill } from 'react-icons/bs'

// --- Helper Components defined outside to keep main component clean ---

const InfoCard = ({ icon: Icon, label, value }) => (
  <div className='flex items-center gap-[16px]'>
    <div className='w-[40px] h-[40px] shrink-0 flex items-center justify-center bg-[#ffd9de] rounded-[12px]'>
      <Icon className='text-[#E31B54] text-[20px]' />
    </div>
    <div className='overflow-hidden'>
      <p className='text-[10px] font-medium tracking-[0.15em] text-[#7B7B7B] uppercase mb-[4px]'>
        {label}
      </p>
      <div className='text-[#000000] font-medium text-[14px] truncate'>
        {value || 'N/A'}
      </div>
    </div>
  </div>
)

InfoCard.propTypes = {
  icon: PropTypes.elementType.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
}

const ConditionRow = ({ label, value, isLast }) => (
  <div
    className={`flex justify-between py-[16px] items-center ${!isLast ? 'border-b border-[#EEEEEE]' : ''}`}
  >
    <div className='items-center flex gap-[12px]'>
      <BsCheckCircleFill className='text-[#E31B54]' size={16} />
      <p className='text-[14px] text-gray-700'>{label}</p>
    </div>
    <div className='text-[#000000] font-medium text-[14px]'>{value}</div>
  </div>
)

ConditionRow.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.string,
  isLast: PropTypes.bool,
}

// --- Main Component ---

const View = () => {
  useScrollToTop()
  const { id } = useParams()
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(true)
  const [carDetails, setCarDetails] = useState()

  const fetchData = async () => {
    try {
      const response = await vehiclesApi.details(id)
      if (response.data.success) {
        setCarDetails(response.data.vehicleDetails)
        setIsLoading(false)
      }
    } catch (error) {
      setIsLoading(false)
      handleRequestError(error)
    }
  }

  useEffect(() => {
    fetchData()
  }, [id])

  const getAwardedData = () => {
    const auction = carDetails?.vehicle_auction
    if (!auction || (auction.status !== 'closed' && auction.status !== 'sold'))
      return null
    // If it was a "Buy It Now" purchase
    if (auction.launchToBuy) {
      const winningCounter = auction.counterOffers?.find(
        (o) => o._id === auction.awarded_buy_it_now_offer_id,
      )
      return winningCounter
        ? {
            buyer: winningCounter.buyer_id,
            amount: winningCounter.counter_offer,
            date: auction.awarded_at,
            method: 'Buy It Now',
          }
        : null
    }

    // Standard Auction Award
    const winningOffer = auction.offers?.find(
      (o) => o._id === auction.awarded_offer_id,
    )
    return winningOffer
      ? {
          buyer: winningOffer.buyer_id,
          amount: winningOffer.amount,
          date: auction.awarded_at,
          method: 'Auction Bid',
        }
      : null
  }

  const awardedData = getAwardedData()

  return (
    <LoadingSection isLoading={isLoading}>
      <div className='relative flex flex-col flex-1 w-full bg-white h-screen overflow-y-auto'>
        <main className='flex flex-col bg-white w-full lg:rounded-tl-3xl'>
          <div className='w-full mx-auto p-4 md:p-8'>
            {/* 1. Header Section */}
            <section className='details-view-single'>
              <div className='w-full  pb-4'>
                <div className='flex justify-between items-center gap-6'>
                  <div className='title'>
                    <div className='flex flex-wrap items-center justify-between w-full gap-y-4'>
                      <div className='flex flex-wrap items-center gap-y-2 gap-x-8'>
                        <h2 className='text-2xl md:text-3xl font-bold text-gray-800 pr-4 sm:border-r border-[#EEEEEE]'>
                          {carDetails?.year} {carDetails?.make}{' '}
                          {carDetails?.model}
                        </h2>
                        <h5 className='text-gray-500 font-medium'>
                          VIN :{' '}
                          <span className='text-gray-800'>
                            {carDetails?.vin_number}
                          </span>
                        </h5>
                        {carDetails?.vehicle_auction?.is_paused ? (
                          <span className='bg-yellow-100 text-yellow-700 py-1.5 px-4 text-center text-xs font-medium rounded-full'>
                            Paused
                          </span>
                        ) : (
                          carDetails?.vehicle_auction?.status === 'live' && (
                            <span className='bg-primary bg-opacity-10 text-primary py-1.5 px-4 text-center text-xs font-medium rounded-full'>
                              <StopWatch
                                end_date={
                                  carDetails?.vehicle_auction?.end_auction_time
                                }
                              />{' '}
                              min left
                            </span>
                          )
                        )}
                        {carDetails?.vehicle_auction?.status === 'scheduled' &&
                          carDetails?.vehicle_auction?.launch_auction_date && (
                            <span className='flex flex-wrap items-center px-4 py-1.5 text-xs font-medium text-center rounded-full bg-primary bg-opacity-10 text-primary'>
                              {moment(
                                carDetails?.vehicle_auction
                                  ?.launch_auction_date,
                                'YYYY-MM-DDTHH:mm:ss',
                              ).format('MMM D, YYYY')}
                              <span className='mx-2 w-[1px] h-[14px] bg-primary/40 block'></span>
                              {moment(
                                carDetails?.vehicle_auction
                                  ?.launch_auction_date,
                                'YYYY-MM-DDTHH:mm:ss',
                              ).format('h:mm A')}
                            </span>
                          )}
                      </div>
                    </div>
                  </div>
                  <div className='flex gap-3'>
                    <button
                      onClick={() => navigate(-1)}
                      className='flex items-center gap-2 px-4 py-2 bg-[#E31B54] text-white rounded-lg hover:bg-[#c41648] transition-colors'
                    >
                      <HiOutlineArrowLeft />
                      <span className='hidden xl:block text-sm font-medium'>
                        Go Back
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Vehicle Title & VIN */}
            </section>

            {/* 2. Image Grid Section */}
            <div className='w-full mb-10'>
              <Fancybox vehicleImages={carDetails?.vehicle_image} />
            </div>

            {carDetails?.vehicle_auction?.status === 'live' &&
              !carDetails?.launchToBuy && (
                <div className='w-full mb-12'>
                  {/* Section Title */}
                  <div className='flex flex-row items-center gap-2 mb-6'>
                    <span className='w-10 h-1 bg-[#E31B54] rounded-full'></span>
                    <h3 className='text-xl md:text-2xl font-semibold text-gray-800'>
                      Auction Dashboard
                    </h3>
                  </div>

                  <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
                    {/* 1. Recent Offers Box */}
                    <div className='bg-white border border-[#EEEEEE] rounded-[20px] p-6 shadow-sm'>
                      {/* Header */}
                      <div className='flex justify-between items-start mb-6'>
                        <div>
                          <h3 className='text-xl font-bold text-[#1f2937]'>
                            Offers
                          </h3>
                          <p className='text-sm text-[#7B7B7B] mt-1'>
                            bidding activity
                          </p>
                        </div>
                        <span className='bg-[#ffd9de] text-[#E31B54] text-[12px] font-bold px-3 py-1 rounded-full'>
                          {carDetails?.vehicle_auction?.offers?.length || 0}{' '}
                          Offers
                        </span>
                      </div>

                      {/* List of Offers */}
                      <div className='flex flex-col gap-4'>
                        {carDetails?.vehicle_auction?.offers?.map(
                          (offer, idx) => {
                            // Using the populated buyer_id object from your new backend response
                            const buyerObj = offer?.buyer_id
                            const firstName = buyerObj?.first_name || 'Buyer'
                            const lastName = buyerObj?.last_name || ''
                            const fullName = `${firstName} ${lastName}`
                            const initials =
                              firstName[0] + (lastName ? lastName[0] : '')

                            return (
                              <div
                                key={idx}
                                className='border border-[#EEEEEE] rounded-[16px] p-4 flex justify-between items-center bg-white hover:shadow-md transition-shadow'
                              >
                                <div className='flex items-center gap-4'>
                                  {/* Avatar */}
                                  <div className='w-12 h-12 rounded-full bg-[#ffd9de] flex items-center justify-center text-[#E31B54] font-bold text-sm shrink-0'>
                                    {initials}
                                  </div>
                                  {/* Name and Date */}
                                  <div>
                                    <h4 className='font-bold text-gray-800'>
                                      {fullName}
                                    </h4>
                                    <p className='text-[12px] text-[#7B7B7B]'>
                                      {new Date(
                                        offer.created_at,
                                      ).toLocaleDateString('en-US', {
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric',
                                      })}{' '}
                                      •{' '}
                                      {new Date(
                                        offer.created_at,
                                      ).toLocaleTimeString([], {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                      })}
                                    </p>
                                  </div>
                                </div>

                                {/* Amount and Status */}
                                <div className='text-right'>
                                  <div className='text-xl font-bold text-gray-900'>
                                    ${offer.amount.toLocaleString()}
                                  </div>
                                  <div className='text-[10px] font-bold text-gray-400 uppercase tracking-tighter mt-1'>
                                    OFFER RECEIVED
                                  </div>
                                </div>
                              </div>
                            )
                          },
                        )}

                        {(!carDetails?.vehicle_auction?.offers ||
                          carDetails.vehicle_auction.offers.length === 0) && (
                          <div className='text-center py-10 border border-dashed border-gray-200 rounded-xl text-gray-400 text-sm'>
                            No offers received yet.
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 2. Invited Buyers Box */}
                    <div className='bg-white border border-[#EEEEEE] rounded-[20px] p-6 shadow-sm'>
                      {/* Header */}
                      <div className='flex justify-between items-start mb-6'>
                        <div>
                          <h3 className='text-xl font-bold text-[#1f2937]'>
                            Invited Buyers
                          </h3>
                          <p className='text-sm text-[#7B7B7B] mt-1'>
                            Authorized participants
                          </p>
                        </div>
                        <span className='bg-[#ffd9de] text-[#E31B54] text-[12px] font-bold px-3 py-1 rounded-full'>
                          {carDetails?.vehicle_auction?.invited_buyers
                            ?.length || 0}{' '}
                          Total
                        </span>
                      </div>

                      {/* List of Buyers */}
                      <div className='flex flex-col gap-4'>
                        {carDetails?.vehicle_auction?.invited_buyers?.map(
                          (buyer, idx) => (
                            <div
                              key={idx}
                              className='border border-[#EEEEEE] rounded-[16px] p-4 flex justify-between items-center bg-white hover:shadow-md transition-shadow'
                            >
                              <div className='flex items-center gap-4'>
                                {/* Avatar with Initials */}
                                <div className='w-12 h-12 rounded-full bg-[#ffd9de] flex items-center justify-center text-[#E31B54] font-bold text-sm shrink-0'>
                                  {buyer?.first_name?.[0]}
                                  {buyer?.last_name?.[0]}
                                </div>
                                {/* Name and Email */}
                                <div>
                                  <h4 className='font-bold text-gray-800'>
                                    {buyer?.first_name} {buyer?.last_name}
                                  </h4>
                                  <p className='text-[12px] text-[#7B7B7B] truncate max-w-[150px] md:max-w-none'>
                                    {buyer?.email}
                                  </p>
                                </div>
                              </div>

                              {/* Status on Right */}
                              <div className='text-right hidden sm:block'>
                                <span className='text-[10px] font-bold text-green-500 bg-green-50 px-2 py-1 rounded uppercase'>
                                  Active
                                </span>
                              </div>
                            </div>
                          ),
                        )}

                        {(!carDetails?.vehicle_auction?.invited_buyers ||
                          carDetails.vehicle_auction.invited_buyers.length ===
                            0) && (
                          <div className='text-center py-10 border border-dashed border-gray-200 rounded-xl text-gray-400 text-sm'>
                            No buyers invited yet.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

            {/* --- BUY IT NOW & COUNTER OFFERS SECTION --- */}
            {carDetails?.vehicle_auction?.status === 'live' &&
              carDetails?.launchToBuy && (
                <div className='w-full mb-12'>
                  <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
                    {/* Left Box: Buy It Now Price & Seller Details */}
                    <div className='lg:col-span-1 bg-white border border-[#EEEEEE] rounded-[20px] p-8 flex flex-col shadow-sm min-h-[350px]'>
                      <div>
                        <p className='text-[11px] font-bold text-[#7B7B7B] uppercase tracking-wider mb-2'>
                          SELLER&apos;S BUY IT NOW PRICE
                        </p>
                        <h2 className='text-[48px] font-black text-gray-900 leading-none'>
                          $
                          {Number(
                            carDetails?.buyNowPrice || 0,
                          ).toLocaleString()}
                        </h2>
                        <p className='text-[13px] text-gray-400 mt-4 leading-relaxed'>
                          Fixed price set by seller. Instant purchase available.
                        </p>
                      </div>

                      <div className='mt-auto pt-8 border-t border-[#f3f4f6]'>
                        <p className='text-[11px] font-bold text-[#7B7B7B] uppercase mb-2'>
                          Seller Details
                        </p>
                        <h4 className='text-[16px] font-bold text-[#E31B54]'>
                          {carDetails?.user?.first_name}{' '}
                          {carDetails?.user?.last_name}
                        </h4>
                        <p className='text-[13px] text-gray-500'>
                          {carDetails?.user?.email}
                        </p>
                      </div>
                    </div>

                    {/* Right Box: Counter Offers List */}
                    <div className='lg:col-span-2 bg-white border border-[#EEEEEE] rounded-[20px] p-8 shadow-sm'>
                      {/* Header */}
                      <div className='flex justify-between items-start mb-8'>
                        <div>
                          <h3 className='text-[22px] font-bold text-[#1f2937]'>
                            Counter Offers
                          </h3>
                          <p className='text-sm text-[#7B7B7B] mt-1'>
                            Review negotiation activity for this vehicle
                          </p>
                        </div>
                        <span className='bg-[#ffd9de] text-[#E31B54] text-[12px] font-bold px-4 py-1 rounded-full'>
                          {carDetails?.vehicle_auction?.counterOffers?.length ||
                            0}{' '}
                          Offers
                        </span>
                      </div>

                      {/* Counter Offers Mapping based on your new JSON structure */}
                      <div className='flex flex-col gap-4'>
                        {carDetails?.vehicle_auction?.counterOffers?.map(
                          (offer, idx) => {
                            // Using the populated buyer_id object from your new JSON
                            const buyerObj = offer?.buyer_id
                            const firstName = buyerObj?.first_name || 'Buyer'
                            const lastName = buyerObj?.last_name || ''
                            const initials =
                              firstName[0] + (lastName ? lastName[0] : '')

                            return (
                              <div
                                key={idx}
                                className='border border-[#EEEEEE] rounded-[16px] p-5 flex justify-between items-center bg-white hover:bg-gray-50/30 transition-all'
                              >
                                <div className='flex items-center gap-4'>
                                  {/* Avatar with initials */}
                                  <div className='w-12 h-12 rounded-full bg-[#ffd9de] flex items-center justify-center text-[#E31B54] font-bold text-sm shrink-0'>
                                    {initials}
                                  </div>
                                  <div>
                                    <h4 className='font-bold text-gray-800 text-[16px]'>
                                      {firstName} {lastName}
                                    </h4>
                                    <p className='text-[12px] text-[#7B7B7B]'>
                                      {new Date(
                                        offer.created_at,
                                      ).toLocaleDateString('en-US', {
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric',
                                      })}{' '}
                                      •{' '}
                                      {new Date(
                                        offer.created_at,
                                      ).toLocaleTimeString([], {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                      })}
                                    </p>
                                  </div>
                                </div>

                                <div className='text-right'>
                                  <div className='text-[20px] font-bold text-gray-900'>
                                    {/* Accessing "counter_offer" key from your new JSON */}
                                    $
                                    {Number(
                                      offer.counter_offer || 0,
                                    ).toLocaleString()}
                                  </div>
                                  <div className='text-[10px] font-bold text-gray-400 uppercase tracking-tighter mt-1'>
                                    COUNTER OFFERED
                                  </div>
                                </div>
                              </div>
                            )
                          },
                        )}

                        {/* Empty State */}
                        {(!carDetails?.vehicle_auction?.counterOffers ||
                          carDetails?.vehicle_auction?.counterOffers?.length ===
                            0) && (
                          <div className='text-center py-12 border border-dashed border-gray-200 rounded-[16px] text-gray-400 text-sm'>
                            No counter negotiation activity recorded yet.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

            {carDetails?.vehicle_auction?.status === 'pending' && (
              <div className='w-full mb-12'>
                {/* Section Title */}
                <div className='flex flex-row items-center gap-2 mb-6'>
                  <span className='w-10 h-1 bg-[#E31B54] rounded-full'></span>
                  <h3 className='text-xl md:text-2xl font-semibold text-gray-800'>
                    Pending Review Dashboard
                  </h3>
                </div>

                <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
                  {/* 1. Seller Information (Left Column - 1/3 Width) */}
                  <div className='lg:col-span-1 bg-white border border-[#BBBBBB] rounded-[20px] p-8 shadow-sm flex flex-col h-fit'>
                    <h4 className='text-sm font-bold text-gray-400 uppercase tracking-widest mb-6'>
                      Seller Details
                    </h4>

                    <div className='flex flex-col gap-8'>
                      {/* Name Row */}
                      <div className='flex items-center gap-4'>
                        <div className='w-12 h-12 rounded-full bg-[#ffd9de] flex items-center justify-center text-[#E31B54] shrink-0'>
                          <HiOutlineUserCircle size={28} />
                        </div>
                        <div>
                          <p className='text-[10px] text-[#7B7B7B] uppercase font-bold'>
                            Contact Person
                          </p>
                          <p className='text-[16px] font-bold text-gray-800'>
                            {carDetails?.user?.first_name}{' '}
                            {carDetails?.user?.last_name}
                          </p>
                        </div>
                      </div>

                      {/* Email Row */}
                      <div className='flex items-center gap-4'>
                        <div className='w-12 h-12 rounded-full bg-[#ffd9de] flex items-center justify-center text-[#E31B54] shrink-0'>
                          <HiOutlineMail size={24} />
                        </div>
                        <div>
                          <p className='text-[10px] text-[#7B7B7B] uppercase font-bold'>
                            Email Address
                          </p>
                          <p className='text-[14px] font-bold text-gray-800 break-all'>
                            {carDetails?.user?.email}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Status Badge at Bottom */}
                    <div className='mt-10 pt-6 border-t border-[#f3f4f6]'>
                      <span className='inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-amber-600 text-[10px] font-black uppercase tracking-tighter'>
                        <span className='w-2 h-2 rounded-full bg-amber-500 animate-pulse'></span>
                        Auction Pending Review
                      </span>
                    </div>
                  </div>

                  {/* 2. Offers History (Right Column - 2/3 Width) */}
                  <div className='lg:col-span-2 bg-white border border-[#EEEEEE] rounded-[20px] p-6 md:p-8 shadow-sm'>
                    <div className='flex justify-between items-start mb-8'>
                      <div>
                        <h3 className='text-xl font-bold text-[#1f2937]'>
                          Offers History
                        </h3>
                        <p className='text-sm text-[#7B7B7B] mt-1'>
                          Final bidding activity recorded
                        </p>
                      </div>
                      <span className='bg-[#ffd9de] text-[#E31B54] text-[12px] font-bold px-4 py-2 rounded-full'>
                        {carDetails?.vehicle_auction?.offers?.length || 0}{' '}
                        Offers
                      </span>
                    </div>

                    <div className='flex flex-col gap-4'>
                      {carDetails?.vehicle_auction?.offers?.map(
                        (offer, idx) => {
                          const buyer = offer?.buyer_id
                          const fullName = buyer
                            ? `${buyer.first_name} ${buyer.last_name}`
                            : 'Buyer Participant'
                          const initials = buyer
                            ? `${buyer.first_name[0]}${buyer.last_name[0]}`
                            : 'BP'

                          return (
                            <div
                              key={idx}
                              className='border border-[#EEEEEE] rounded-[16px] p-5 flex justify-between items-center hover:bg-gray-50/50 transition-all'
                            >
                              <div className='flex items-center gap-4'>
                                <div className='w-12 h-12 rounded-full bg-[#ffd9de] flex items-center justify-center text-[#E31B54] font-bold text-sm shrink-0'>
                                  {initials}
                                </div>
                                <div>
                                  <h4 className='font-bold text-gray-800 text-[16px]'>
                                    {fullName}
                                  </h4>
                                  <p className='text-[12px] text-[#7B7B7B]'>
                                    {new Date(
                                      offer.created_at,
                                    ).toLocaleDateString('en-US', {
                                      month: 'short',
                                      day: 'numeric',
                                      year: 'numeric',
                                    })}{' '}
                                    •{' '}
                                    {new Date(
                                      offer.created_at,
                                    ).toLocaleTimeString([], {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })}
                                  </p>
                                </div>
                              </div>

                              <div className='text-right'>
                                <div className='text-[22px] font-black text-gray-900'>
                                  ${offer.amount.toLocaleString()}
                                </div>
                                <div className='text-[10px] font-bold text-gray-400 uppercase tracking-tighter mt-1'>
                                  FINAL BID
                                </div>
                              </div>
                            </div>
                          )
                        },
                      )}

                      {(!carDetails?.vehicle_auction?.offers ||
                        carDetails.vehicle_auction.offers.length === 0) && (
                        <div className='text-center py-16 border border-dashed border-gray-200 rounded-[16px] text-gray-400 text-sm'>
                          No offers were placed on this vehicle.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {(carDetails?.vehicle_auction?.status === 'closed' ||
              carDetails?.vehicle_auction?.status === 'sold') &&
              awardedData && (
                <div className='w-full mb-12'>
                  <div className='flex flex-row items-center gap-2 mb-6'>
                    <span className='w-10 h-1 bg-[#E31B54] rounded-full'></span>
                    <h3 className='text-xl md:text-2xl font-semibold text-gray-800'>
                      Sale Summary
                    </h3>
                  </div>

                  <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
                    {/* 1. Seller Info Box */}
                    <div className='lg:col-span-1 bg-white border border-[#EEEEEE] rounded-[20px] p-8 shadow-sm flex flex-col justify-between'>
                      <div>
                        <p className='text-[11px] font-bold text-[#7B7B7B] uppercase tracking-widest mb-6'>
                          Seller Details
                        </p>
                        <div className='flex items-center gap-4 mb-6'>
                          <div className='w-12 h-12 rounded-full bg-[#ffd9de] flex items-center justify-center text-[#E31B54] shrink-0'>
                            <HiOutlineUserCircle size={28} />
                          </div>
                          <div>
                            <h4 className='font-bold text-gray-800'>
                              {carDetails?.user?.first_name}{' '}
                              {carDetails?.user?.last_name}
                            </h4>
                            <p className='text-xs text-gray-400'>
                              {carDetails?.user?.email}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className='lg:col-span-2 bg-white border border-[#EEEEEE] rounded-[20px] overflow-hidden shadow-sm flex flex-col md:flex-row'>
                      <div className='p-8 bg-[#fdfdfd] border-b md:border-b-0 md:border-r border-[#EEEEEE] flex-1 flex flex-col justify-center'>
                        <p className='text-[11px] font-bold text-[#E31B54] uppercase tracking-widest mb-2'>
                          Awarded Amount
                        </p>
                        <h2 className='text-[42px] font-black text-gray-900 leading-none'>
                          ${Number(awardedData.amount).toLocaleString()}
                        </h2>
                        <p className='text-[12px] text-gray-400 mt-3 italic'>
                          Sold via {awardedData.method} on{' '}
                          {new Date(awardedData.date).toLocaleDateString()}
                        </p>
                      </div>

                      {/* Awarded Buyer Section */}
                      <div className='p-8 flex-1 flex flex-col justify-center'>
                        <p className='text-[11px] font-bold text-[#7B7B7B] uppercase tracking-widest mb-4'>
                          Winning Buyer
                        </p>
                        <div className='flex items-center gap-4'>
                          <div className='w-14 h-14 rounded-full bg-[#ffd9de] flex items-center justify-center text-[#E31B54] font-bold text-lg shrink-0'>
                            {awardedData.buyer?.first_name?.[0]}
                            {awardedData.buyer?.last_name?.[0]}
                          </div>
                          <div>
                            <h4 className='text-[18px] font-bold text-gray-800'>
                              {awardedData.buyer?.first_name}{' '}
                              {awardedData.buyer?.last_name}
                            </h4>
                            <p className='text-[13px] text-gray-500'>
                              {awardedData.buyer?.email}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            {/* 3. Detailed Information Section */}
            <div className='w-full'>
              <div className='flex flex-row items-center gap-2 mb-8'>
                <span className='w-10 h-1 bg-[#E31B54] rounded-full'></span>
                <h3 className='text-xl md:text-2xl font-semibold text-gray-800'>
                  Get to know this{' '}
                  <span className='text-[#E31B54]'>
                    {carDetails?.make} {carDetails?.model}
                  </span>
                </h3>
              </div>

              <section className='mb-12'>
                <div className='bg-white rounded-[12px] p-6 md:p-8 border border-[#EEEEEE] shadow-sm'>
                  <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-y-10 gap-x-8'>
                    <InfoCard
                      icon={IoDocumentTextOutline}
                      label='VIN'
                      value={carDetails?.vin_number}
                    />
                    <InfoCard
                      icon={MdOutlineDirectionsCar}
                      label='Make'
                      value={carDetails?.make}
                    />
                    <InfoCard
                      icon={RiDashboard3Line}
                      label='Model'
                      value={carDetails?.model}
                    />
                    <InfoCard
                      icon={MdOutlineSettingsInputComponent}
                      label='Trim'
                      value={carDetails?.trim}
                    />
                    <InfoCard
                      icon={FiCalendar}
                      label='Year'
                      value={carDetails?.year}
                    />
                    <InfoCard
                      icon={TbEngine}
                      label='Engine'
                      value={carDetails?.engine_size}
                    />
                    <InfoCard
                      icon={FiDroplet}
                      label='Fuel Type'
                      value={carDetails?.fuel_type}
                    />
                    <InfoCard
                      icon={RiDashboard3Line}
                      label='Odometer'
                      value={`${carDetails?.odometer} ${carDetails?.odometer_unit}`}
                    />
                    <InfoCard
                      icon={MdOutlineSettingsInputComponent}
                      label='Transmission'
                      value={carDetails?.transmission}
                    />
                    <InfoCard
                      icon={RiSteering2Line}
                      label='Drive Type'
                      value={carDetails?.drive_type}
                    />
                    <InfoCard
                      icon={TbEngine}
                      label='Cylinders'
                      value={carDetails?.cylinders}
                    />
                    <InfoCard
                      icon={TbDoor}
                      label='Doors'
                      value={carDetails?.doors}
                    />
                    <InfoCard
                      icon={TbArmchair}
                      label='Seating'
                      value={carDetails?.seating_capacity}
                    />
                    <InfoCard
                      icon={IoColorPaletteOutline}
                      label='Exterior Color'
                      value={carDetails?.exterior_color}
                    />
                    <InfoCard
                      icon={IoColorPaletteOutline}
                      label='Interior Color'
                      value={carDetails?.interior_color}
                    />
                  </div>
                </div>
              </section>

              {/* 4. Vehicle Conditions Section */}
              <div className='flex flex-row items-center gap-2 mb-6'>
                <span className='w-10 h-1 bg-[#E31B54] rounded-full'></span>
                <h3 className='text-xl md:text-2xl font-semibold text-gray-800'>
                  Vehicle conditions
                </h3>
              </div>

              <div className='flex flex-wrap border border-[#EEEEEE] rounded-2xl overflow-hidden mb-12'>
                <div className='flex-1 min-w-[300px] px-6 py-2'>
                  <ConditionRow
                    label='ABS Brakes'
                    value={carDetails?.abs_brakes ? 'Yes' : 'No'}
                  />
                  <ConditionRow
                    label='Air Conditioning'
                    value={carDetails?.air_conditioning ? 'Yes' : 'No'}
                  />
                  <ConditionRow
                    label='Cruise Control'
                    value={carDetails?.cruise_control ? 'Yes' : 'No'}
                  />
                  <ConditionRow
                    label='Child Safety Locks'
                    value={carDetails?.child_safety_door_locks ? 'Yes' : 'No'}
                  />
                  <ConditionRow
                    label='Fog Lights'
                    value={carDetails?.fog_lights ? 'Yes' : 'No'}
                    isLast={true}
                  />
                </div>
                <div className='flex-1 min-w-[300px] px-6 py-2 bg-gray-50/50 border-l border-[#EEEEEE]'>
                  <ConditionRow
                    label='Front Brake Type'
                    value={carDetails?.front_brake_type || 'Disc'}
                  />
                  <ConditionRow
                    label='Suspension'
                    value={carDetails?.suspension || 'Standard'}
                  />
                  <ConditionRow
                    label='Tires'
                    value={carDetails?.tire_size || 'Standard'}
                  />
                  <ConditionRow
                    label='Sunroof'
                    value={carDetails?.sunroof ? 'Yes' : 'No'}
                    isLast={true}
                  />
                </div>
              </div>
            </div>
          </div>

          <footer className='p-8 border-t border-gray-100 mt-auto'>
            <div className='text-center'>
              <p className='text-sm text-gray-400'>
                Copyright © {new Date().getFullYear()}. Revvit® is a trademark.
                All rights reserved.
              </p>
            </div>
          </footer>
        </main>
      </div>
    </LoadingSection>
  )
}

export default View
