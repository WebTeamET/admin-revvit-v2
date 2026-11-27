import React, { useState } from 'react'

import Title from 'ui/Title'
import useScrollToTop from 'hooks/useScrollToTop'

import PersonalDetails from 'features/users/components/PersonalDetails'

import FinancialDetails from 'features/users/components/FinancialDetails/FinancialDetails'

import DealerDetails from 'features/users/components/DealerDetails'

const Edit = () => {
  useScrollToTop()
  const [step, setStep] = useState(1)
  return (
    <div>
      <Title backBtn />
      <div className='mt-4'>
        <div className='add-tabs md:flex items-center lg:justify-start border-[red] border-opacity-10 border-b '>
          <div
            onClick={() => setStep(1)}
            className={`tabs text-center text-sm lg:text-base font-normal py-3 px-5 cursor-pointer ${
              step === 1 && 'active'
            }`}
          >
            Pesonal
          </div>
          <div
            onClick={() => setStep(2)}
            className={`tabs text-center text-sm lg:text-base font-normal py-3 px-5 cursor-pointer ${
              step === 2 && 'active'
            }`}
          >
            Dealer
          </div>
          <div
            onClick={() => setStep(3)}
            className={`tabs text-center text-sm lg:text-base font-normal py-3 px-5 cursor-pointer ${
              step === 3 && 'active'
            }`}
          >
            Financial
          </div>
        </div>
        <div className='border mt-5 border-gray border-opacity-10 rounded-xl glass-card p-5 md:px-8 md:py-10'>
          {step === 1 && <PersonalDetails mode='edit' setStep={setStep} />}
          {step === 2 && <DealerDetails mode='edit' setStep={setStep} />}
          {step === 3 && <FinancialDetails mode='edit' setStep={setStep} />}
        </div>
      </div>
    </div>
  )
}

export default Edit
