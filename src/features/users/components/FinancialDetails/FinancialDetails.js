import React, { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import PropTypes from 'prop-types'

import { handleRequestError } from 'utils/handleRequestError'
import { usersApi } from 'features/users/api/usersApi'

import BuyerFinancialDetails from './BuyerFinancialDetails'
import SellerFinancialDetails from './SellerFinancialDetails'
import SellerPaymentContact from './SellerPaymentContact'

import LoadingSection from 'ui/LoadingSection'

const FinancialDetails = ({ mode, setStep }) => {
  const [searchParams] = useSearchParams()
  const { id } = useParams()
  const userId = mode === 'add' ? searchParams.get('user') : id

  const [userDetails, setUserDetails] = useState()
  const [userFinancialDetails, setUserFinancialDetails] = useState() //eslint-disable-line no-unused-vars
  const [isLoading, setIsLoading] = useState(false)
  const [subTab, setSubTab] = useState('payment_contact') // 'payment_contact' | 'bank_details'

  const fetchData = async () => {
    setIsLoading(true)
    try {
      const response = await usersApi.detail(userId)
      if (response.data.success) {
        setUserDetails(response.data.userdetails)
        if (
          response.data.userdetails.is_financial_details_completed &&
          response.data.userdetails.user_financial_details
        ) {
          setUserFinancialDetails(
            response.data.userdetails?.user_financial_details,
          )
        }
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

  return (
    <LoadingSection isLoading={isLoading}>
      {userDetails?.role === 'buyer' ? (
        <BuyerFinancialDetails mode={mode} setStep={setStep} />
      ) : (
        <div>
          {/* Sub tabs for Seller: Payment Contact vs Legacy Bank Details */}
          <div className='flex items-center gap-3 mb-6 pb-3 border-b border-gray/10'>
            <button
              type='button'
              onClick={() => setSubTab('payment_contact')}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
                subTab === 'payment_contact'
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Payment Contact Details
            </button>
            <button
              type='button'
              onClick={() => setSubTab('bank_details')}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
                subTab === 'bank_details'
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Bank Details (Legacy)
            </button>
          </div>

          {subTab === 'payment_contact' ? (
            <SellerPaymentContact mode={mode} setStep={setStep} />
          ) : (
            <SellerFinancialDetails mode={mode} setStep={setStep} />
          )}
        </div>
      )}
    </LoadingSection>
  )
}

FinancialDetails.propTypes = {
  mode: PropTypes.oneOf(['add', 'edit']).isRequired,
  setStep: PropTypes.func.isRequired,
}

export default FinancialDetails
