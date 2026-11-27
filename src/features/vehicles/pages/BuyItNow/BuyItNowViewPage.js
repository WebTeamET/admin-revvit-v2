import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import moment from 'moment'

import { vehiclesApi } from 'features/vehicles/api/vehiclesApi'
import { handleRequestError } from 'utils/handleRequestError'
import getCurrencySymbol from 'utils/getCurrencySymbol'

import Fancybox from 'features/vehicles/components/ImageViewer'
import Title from 'ui/Title'
import CarDetails from 'features/vehicles/components/CarDetails'
import LoadingSection from 'ui/LoadingSection'
import useScrollToTop from 'hooks/useScrollToTop'

const BuyItNowVehicleView = () => {
  useScrollToTop()
  const { id } = useParams()

  const [isLoading, setIsLoading] = useState(true)
  const [carDetails, setCarDetails] = useState()

  const fetchData = async () => {
    try {
      const response = await vehiclesApi.buyItNowDetails(id)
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

  const vehicleAuction = carDetails?.vehicle_auction
  const currencySymbol = getCurrencySymbol(vehicleAuction?.address?.country)

  const formatCurrency = (amount) => {
    const numeric = Number(amount)
    if (isNaN(numeric) || !numeric) return `${currencySymbol}0`
    return `${currencySymbol}${numeric.toLocaleString()}`
  }

  const counterOffers = vehicleAuction?.counterOffers || []
  const buyNowPrice = vehicleAuction?.buyNowPrice || carDetails?.buyNowPrice

  return (
    <LoadingSection isLoading={isLoading}>
      <section className='details-single lg:pb-0'>
        <Title backBtn customTitle='Buy It Now Vehicle Details' />

        <div className='flex flex-wrap items-center justify-start m-0 p-0 w-full gap-8 mb-6'>
          <div className='md:flex-2'>
            <div className='listing-detail-title flex flex-wrap items-center gap-3'>
              <h2 className='text-3xl text-gray font-bold'>
                {carDetails?.year}&nbsp;
                {carDetails?.make}&nbsp;
                {carDetails?.model}
              </h2>
            </div>
          </div>
        </div>

        <div className='grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8'>
          <div className='bg-white p-6 rounded-2xl border border-[#e2e8f0] shadow-sm flex flex-col justify-between'>
            <div>
              <span className='text-sm font-semibold text-[#64748b] uppercase tracking-wider block mb-1'>
                {"Seller's Buy It Now Price"}
              </span>
              <div className='text-4xl font-extrabold text-emerald-600 my-2'>
                {formatCurrency(buyNowPrice)}
              </div>
              <p className='text-xs text-[#94a3b8] mt-1'>
                Fixed price set by seller. Instant purchase available.
              </p>
            </div>

            <div className='border-t border-[#f1f5f9] pt-4 mt-6'>
              <span className='text-xs font-semibold text-[#64748b] block mb-2'>
                Seller Details
              </span>
              {carDetails?.user ? (
                <div className='flex flex-col gap-1'>
                  <Link
                    to={`/user/view/${carDetails.user._id}`}
                    className='text-sm font-semibold text-primary hover:underline capitalize'
                  >
                    {carDetails.user.first_name} {carDetails.user.last_name}
                  </Link>
                  <span className='text-xs text-[#64748b]'>
                    {carDetails.user.email}
                  </span>
                </div>
              ) : (
                <span className='text-sm text-[#94a3b8]'>
                  Seller info not available
                </span>
              )}
            </div>
          </div>

          <div className='bg-white p-6 rounded-2xl border border-[#e2e8f0] shadow-sm lg:col-span-2 flex flex-col'>
            <div className='flex items-center justify-between mb-4 border-b border-[#f1f5f9] pb-3'>
              <div>
                <h3 className='text-lg font-bold text-[#0f172a]'>
                  Counter Offers
                </h3>
                <p className='text-xs text-[#64748b]'>
                  Review negotiation activity for this vehicle
                </p>
              </div>
              <span className='bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-semibold'>
                {counterOffers.length}{' '}
                {counterOffers.length === 1 ? 'Offer' : 'Offers'}
              </span>
            </div>

            <div
              className='flex-1 overflow-y-auto max-h-[220px] pr-2 no-scrollbar'
              style={{ scrollbarWidth: 'none' }}
            >
              {counterOffers.length === 0 ? (
                <div className='h-full flex flex-col items-center justify-center py-6 text-center'>
                  <div className='w-12 h-12 rounded-full bg-[#f8fafc] flex items-center justify-center mb-2'>
                    <svg
                      className='w-6 h-6 text-[#94a3b8]'
                      fill='none'
                      stroke='currentColor'
                      strokeWidth='2'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        d='M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'
                      />
                    </svg>
                  </div>
                  <span className='text-sm font-semibold text-[#64748b]'>
                    No Counter Offers Received
                  </span>
                  <span className='text-xs text-[#94a3b8] mt-0.5'>
                    Offers submitted by buyers will list here.
                  </span>
                </div>
              ) : (
                <div className='space-y-3'>
                  {counterOffers.map((offer, idx) => {
                    const buyer = offer.buyer_id
                    const initials =
                      buyer?.first_name && buyer?.last_name
                        ? `${buyer.first_name[0]}${buyer.last_name[0]}`.toUpperCase()
                        : buyer?.first_name
                          ? buyer.first_name[0].toUpperCase()
                          : 'U'

                    return (
                      <div
                        key={offer._id || idx}
                        className={`flex items-center justify-between p-3 rounded-xl border transition-all duration-200 ${
                          offer.is_rejected
                            ? 'bg-rose-50/30 border-rose-100'
                            : offer.is_same_as_buyer_price
                              ? 'bg-emerald-50/30 border-emerald-100'
                              : 'bg-[#f8fafc] border-[#e2e8f0] hover:border-primary/20'
                        }`}
                      >
                        <div className='flex items-center gap-3'>
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                              offer.is_rejected
                                ? 'bg-rose-100 text-rose-700'
                                : offer.is_same_as_buyer_price
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-primary/10 text-primary'
                            }`}
                          >
                            {initials}
                          </div>
                          <div>
                            {buyer ? (
                              <Link
                                to={`/user/view/${buyer._id}`}
                                className='text-sm font-semibold text-[#0f172a] hover:underline hover:text-primary capitalize block'
                              >
                                {buyer.first_name} {buyer.last_name}
                              </Link>
                            ) : (
                              <span className='text-sm font-semibold text-[#64748b] block'>
                                Unknown Buyer
                              </span>
                            )}
                            <span className='text-[10px] text-[#94a3b8] block'>
                              {moment(offer.created_at).format(
                                'MMM D, YYYY • h:mm A',
                              )}
                            </span>
                          </div>
                        </div>

                        <div className='text-right'>
                          <span className='text-base font-bold text-[#0f172a] block'>
                            {formatCurrency(offer.counter_offer)}
                          </span>
                          <div className='mt-0.5'>
                            {offer.is_rejected ? (
                              <span className='bg-rose-100 text-rose-700 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider'>
                                Rejected
                              </span>
                            ) : offer.is_same_as_buyer_price ? (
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
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className='m-0 p-0 w-full border-b border-gray border-opacity-10 pb-10 mb-[40px] last:mb-0'>
          <Fancybox vehicleImages={carDetails?.vehicle_image} />
        </div>
        <CarDetails carDetails={carDetails} />
      </section>
    </LoadingSection>
  )
}

export default BuyItNowVehicleView
