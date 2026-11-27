import React, { Fragment, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { Field, FormikProvider, useFormik } from 'formik'

import Input from 'ui/Input'
import Modal from 'ui/Modal'

import {
  useVehicleStore,
  useVehicleData,
} from 'features/vehicles/store/vehicleStore'

import { vehiclesApi } from 'features/vehicles/api/vehiclesApi'
import { handleRequestError } from 'utils/handleRequestError'
import vehicleBrokenImage from 'utils/vehicleBrokenImage'
import carImage from 'assets/images/car.png'
import whereismyvin from 'assets/images/where-is-my-vin.png'

import { Icons } from 'ui/Icons'
import { vinDecoderSchema } from 'utils/formSchemas'

const {
  TiMediaPlayOutline,
  IoInformationCircleOutline,
  MdArrowRightAlt,
  MdOutlineClose,
} = Icons

const VinDecoder = () => {
  const navigate = useNavigate()

  const data = useVehicleData()
  const setVehicleDetails = useVehicleStore((store) => store.setVehicleDetails)

  const [isLoading, setIsLoading] = useState(false)
  const [vehicleImg, setVehicleImg] = useState(null)
  const [FetchedData, setFetchedData] = useState(false)
  const [isVINDecoderError, setIsVINDecoderError] = useState(false)
  const [whereIsMyVinModel, setWhereIsMyVinModel] = useState(false)

  const handleSubmit = async (values, { resetForm }) => {
    setIsLoading(true)
    try {
      const response = await vehiclesApi.decodeVin(values.vin_number)

      if (response.data.VehicleDetails.success) {
        setIsLoading(false)
        setVehicleDetails(response.data.VehicleDetails)
        setFetchedData(true)
        resetForm()
      }
    } catch (error) {
      setIsLoading(false)
      setIsVINDecoderError(true)
      setFetchedData(false)
      resetForm()
      handleRequestError(error)
    }
  }

  const formik = useFormik({
    validationSchema: vinDecoderSchema,
    onSubmit: (values, formikHelpers) => handleSubmit(values, formikHelpers),
    initialValues: {
      vin_number: '',
    },
  })

  const handleCloseModal = () => {
    setWhereIsMyVinModel(false)
  }
  const OpenModalss = () => {
    setWhereIsMyVinModel(true)
  }

  const [VehicleListing, setVehicleListing] = useState(null)

  const listeNewVehicleHandler = async () => {
    setIsLoading(true)
    try {
      const response = await vehiclesApi.checkVin(data.vin)
      if (response.data.success) {
        if (!response.data.isListedVin) {
          setIsLoading(false)
          navigate(`/vehicle/add`)
        }
      }
    } catch (error) {
      setIsLoading(false)
      setVehicleListing(
        'Oops, it looks like that vehicle is listed by someone else. Please double check your VIN or contact customer service at Revvit.',
      )
      setFetchedData(null)
      setFetchedData(null)
      setIsVINDecoderError(null)
    }
  }

  useEffect(() => {
    data?.photos?.length > 0
      ? setVehicleImg(data?.photos[0]?.url)
      : setVehicleImg(
          'https://res.cloudinary.com/dsxplvawm/image/upload/v1711617517/placeholder-car-image_osswep.png',
        )
  }, [data])

  return (
    <Fragment>
      <div
        className='w-full flex flex-wrap items-start gap-y-10 bg-no-repeat bg-right-bottom overflow-y-auto max-large:py-10  min-h-[calc(100vh-100px)]'
        style={{
          backgroundImage: `linear-gradient(to right, var(--background) 30%, transparent 100%), url(${carImage})`,
          backgroundSize: 'contain',
        }}
      >
        <div className='large:max-w-[calc(100%_-_20%)] mx-auto flex flex-wrap items-center justify-center w-full large:pt-16 gap-y-10 px-6'>
          {/* Left Content Section */}
          <div className='large:basis-1/3 w-full py-0'>
            <h2 className='text-5xl text-primary font-bold mb-6 tracking-tight'>
              Sell My <br />
              Vehicle
            </h2>
            <p className='text-base leading-relaxed text-muted-foreground mb-8 max-w-sm'>
              Get a secure sale when you sell your vehicle online with{' '}
              <span className='text-foreground font-semibold'>Revvit</span>. Let
              us help with the steps and paperwork while you control the price
              and sale.
            </p>
            <ul className='flex flex-col gap-4 items-start justify-start'>
              {[
                'Save time on state required forms',
                'Verified community of buyers',
                'Sell completely online',
              ].map((item, index) => (
                <li
                  key={index}
                  className='flex items-center justify-start gap-3 text-sm font-medium text-foreground/80'
                >
                  <div className='flex h-5 w-5 items-center justify-center rounded-full bg-primary/20 text-primary'>
                    <TiMediaPlayOutline className='text-xs' />
                  </div>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Right Form Card Section */}
          <div className='large:basis-1/2 w-full'>
            <div className='h-full p-8 w-full large:max-w-[480px] mx-auto flex flex-col items-center justify-center bg-card/80 backdrop-blur-xl rounded-2xl border border-border shadow-2xl shadow-black/20'>
              {/* State: VIN Registered */}
              {VehicleListing && (
                <div className='flex flex-col w-full gap-6 animate-in fade-in duration-500'>
                  <h3 className='text-xl font-bold text-foreground pb-4 border-b border-border text-center'>
                    VIN Is Registered
                  </h3>
                  <div className='space-y-4'>
                    <p className='text-muted-foreground text-sm leading-relaxed'>
                      <span className='text-primary font-bold italic'>
                        Oops,
                      </span>{' '}
                      it looks like that vehicle is listed by someone else.
                    </p>
                    <p className='text-muted-foreground text-sm leading-relaxed'>
                      Please double check your VIN or contact customer service
                      to <span className='text-primary font-bold'>Revvit</span>.
                    </p>
                    <div className='pt-4'>
                      <button
                        onClick={() => {
                          setIsVINDecoderError(false)
                          setVehicleListing(null)
                          setFetchedData(null)
                        }}
                        className='w-full h-11 flex items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all'
                      >
                        Try again
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* State: Success / Fetched Data */}
              {FetchedData ? (
                <Fragment>
                  <div className='flex flex-col w-full gap-6 animate-in zoom-in-95 duration-300'>
                    <div className='text-center pb-4 border-b border-border'>
                      <span className='text-xs font-mono font-bold text-primary bg-primary/10 px-3 py-1 rounded-full'>
                        {data.vin}
                      </span>
                    </div>

                    <div className='w-full'>
                      <div className='relative group'>
                        <img
                          className='w-full h-48 rounded-xl object-cover border border-border shadow-sm transition-transform group-hover:scale-[1.02]'
                          onError={(e) => vehicleBrokenImage(e)}
                          src={vehicleImg}
                          alt='vehicle img'
                        />
                      </div>
                    </div>

                    <div className='w-full text-center'>
                      <h1 className='mb-1 text-foreground text-xl font-bold'>
                        {data.MMYT.year} {data.MMYT.make} {data.MMYT.model}
                      </h1>
                      <p className='text-sm text-muted-foreground mb-8'>
                        {data.MMYT.trim} •{' '}
                        <span
                          onClick={() => setFetchedData(false)}
                          className='text-primary cursor-pointer hover:underline font-semibold'
                        >
                          Not my vehicle?
                        </span>
                      </p>

                      <button
                        disabled={isLoading}
                        type='button'
                        onClick={listeNewVehicleHandler}
                        className='w-full h-12 flex items-center justify-center gap-2 bg-primary text-primary-foreground rounded-xl font-bold shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all'
                      >
                        {isLoading ? (
                          <div className='h-5 w-5 animate-spin rounded-full border-2 border-solid border-primary-foreground border-t-transparent' />
                        ) : (
                          <Fragment>
                            Continue
                            <MdArrowRightAlt className='text-2xl' />
                          </Fragment>
                        )}
                      </button>
                    </div>
                  </div>
                </Fragment>
              ) : isVINDecoderError ? (
                /* State: VIN Error */
                <div className='flex flex-col w-full gap-6 text-center animate-in fade-in'>
                  <h3 className='text-xl font-bold text-foreground pb-4 border-b border-border'>
                    Search Failed
                  </h3>
                  <div className='py-4'>
                    <p className='text-muted-foreground text-sm leading-relaxed'>
                      We couldn&apos;t find that VIN in our system. Please
                      contact customer service to{' '}
                      <span className='text-primary font-bold'>Revvit</span>.
                    </p>
                  </div>
                  <button
                    onClick={() => setIsVINDecoderError(false)}
                    className='w-full h-11 flex items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all'
                  >
                    Try again
                  </button>
                </div>
              ) : (
                /* Default State: Input Form */
                !VehicleListing && (
                  <FormikProvider value={formik}>
                    <div className='text-center mb-8'>
                      <h1 className='text-2xl font-bold text-foreground mb-2'>
                        VIN <span className='text-primary'>Decoder</span>
                      </h1>
                      <p className='text-sm text-muted-foreground'>
                        Enter your 17-character VIN to identify your vehicle.
                      </p>
                    </div>
                    <form
                      onSubmit={formik.handleSubmit}
                      className='flex flex-col gap-5 w-full'
                    >
                      <div className='relative'>
                        <Field
                          name='vin_number'
                          placeholder='Enter VIN'
                          component={Input}
                          className='w-full bg-background border-border rounded-xl h-12 px-4 focus:ring-2 focus:ring-primary transition-all'
                          maxLength='17'
                        />
                      </div>
                      <div className='text-left'>
                        <button
                          type='button'
                          onClick={OpenModalss}
                          className='flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors font-medium'
                        >
                          <IoInformationCircleOutline className='text-lg' />
                          Where is my VIN?
                        </button>
                      </div>
                      <button
                        disabled={isLoading}
                        type='submit'
                        className='w-full h-12 flex items-center justify-center bg-primary text-primary-foreground rounded-xl font-bold shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all disabled:opacity-50'
                      >
                        {isLoading ? (
                          <div className='h-5 w-5 animate-spin rounded-full border-2 border-solid border-primary-foreground border-t-transparent' />
                        ) : (
                          'Look Up My Vehicle'
                        )}
                      </button>
                    </form>
                  </FormikProvider>
                )
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Custom Modal Redesign */}
      {whereIsMyVinModel && (
        <Modal
          handleCloseModal={handleCloseModal}
          closeModal={whereIsMyVinModel}
        >
          <div
            className='absolute top-4 right-4 p-2 rounded-lg hover:bg-muted text-muted-foreground transition-colors cursor-pointer z-10'
            onClick={handleCloseModal}
          >
            <MdOutlineClose className='text-2xl' />
          </div>

          <div className='p-4 lg:p-8 bg-card rounded-xl'>
            <div className='flex flex-wrap items-center justify-center gap-12'>
              <div className='flex-1 min-w-[300px]'>
                <div className='space-y-6'>
                  <h5 className='text-2xl font-bold text-foreground border-b border-border pb-4'>
                    Finding Your <span className='text-primary'>VIN</span>
                  </h5>

                  <div>
                    <h5 className='text-sm font-bold text-foreground mb-2 uppercase tracking-wider'>
                      What is a VIN?
                    </h5>
                    <p className='text-sm text-muted-foreground leading-relaxed'>
                      A Vehicle Identification Number (VIN) is a unique
                      17-character code. It&apos;s the fingerprint of your car.
                    </p>
                  </div>

                  <div className='bg-muted/50 p-4 rounded-xl border border-dashed border-border flex items-center justify-center'>
                    <h5 className='text-lg font-mono font-bold text-primary tracking-widest'>
                      JTEZT17RX58088469
                    </h5>
                  </div>

                  <div>
                    <h5 className='text-sm font-bold text-foreground mb-2 uppercase tracking-wider'>
                      Location
                    </h5>
                    <p className='text-sm text-muted-foreground leading-relaxed'>
                      Usually found on the{' '}
                      <span className='text-foreground font-medium'>
                        driver&apos;s side dashboard
                      </span>{' '}
                      (near the windshield) or the sticker inside the{' '}
                      <span className='text-foreground font-medium'>
                        driver&apos;s door jamb
                      </span>
                      .
                    </p>
                  </div>
                </div>
              </div>

              <div className='flex-1 flex justify-center'>
                <div className='relative group'>
                  <div className='absolute -inset-1 bg-gradient-to-r from-primary to-primary/20 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-1000'></div>
                  <img
                    src={whereismyvin}
                    className='relative max-w-full h-auto rounded-xl shadow-2xl bg-card'
                    alt='VIN illustration'
                    onError={(e) => vehicleBrokenImage(e)}
                  />
                </div>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </Fragment>
  )
}

export default VinDecoder
