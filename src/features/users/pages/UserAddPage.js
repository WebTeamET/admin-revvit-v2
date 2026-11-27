import React, { useState } from 'react'

import Title from 'ui/Title'

import PersonalDetails from 'features/users/components/PersonalDetails'

import FinancialDetails from 'features/users/components/FinancialDetails/FinancialDetails'

import DealerDetails from 'features/users/components/DealerDetails'

const Add = () => {
  const [step, setStep] = useState(1)
  return (
    <div>
      <Title backBtn />
      <div className='mt-4'>
        <div className='add-tabs md:flex items-center lg:justify-start border-[red] border-opacity-10 border-b '>
          <div
            className={`tabs text-center text-sm lg:text-base font-normal px-5 py-2.5 cursor-pointer ${
              step === 1 && 'active text-primary-foreground'
            }`}
          >
            Pesonal
          </div>
          <div
            className={`tabs text-center text-sm lg:text-base font-normal text-muted-foreground px-5 py-2.5 cursor-pointer ${
              step === 2 && 'active'
            }`}
          >
            Dealer
          </div>
          <div
            className={`tabs text-center text-sm lg:text-base font-normal text-muted-foreground px-5 py-2.5 cursor-pointer ${
              step === 3 && 'active'
            }`}
          >
            Financial
          </div>
        </div>
        <div className='border mt-5 border-gray border-opacity-10 glass-card rounded-xl rounded-tl-none max-md:rounded-tr-none p-5 md:px-8 md:py-10'>
          {step === 1 && <PersonalDetails mode='add' setStep={setStep} />}
          {step === 2 && <DealerDetails mode='add' setStep={setStep} />}
          {step === 3 && <FinancialDetails mode='add' setStep={setStep} />}
        </div>
      </div>
    </div>
  )
}

export default Add
