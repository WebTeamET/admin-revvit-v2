import React, { Fragment } from 'react'
import { FormikProvider, useFormik, Field } from 'formik'
import * as Yup from 'yup'
import PropTypes from 'prop-types'
import Input from 'ui/Input'
import Modal from 'ui/Modal'
import { Icons } from 'ui/Icons'

const { MdOutlineClose } = Icons

function EditModal({
  title = '',
  initialFee = 0,
  onSubmit,
  closeModal = () => {},
}) {
  const formik = useFormik({
    initialValues: {
      fee: initialFee,
    },
    validationSchema: Yup.object({
      fee: Yup.number()
        .typeError('Must be a number')
        .required('fee is required'),
    }),
    onSubmit: async (values, { setSubmitting }) => {
      try {
        if (onSubmit) {
          await onSubmit(values)
          closeModal()
        }
      } catch (error) {
        console.error('Error submitting default fee:', error)
      } finally {
        setSubmitting(false)
      }
    },
  })

  const { isSubmitting } = formik

  return (
    <Modal handleCloseModal={() => closeModal()} closeModal={true}>
      <Fragment>
        <FormikProvider value={formik}>
          <form onSubmit={formik.handleSubmit} className='w-full'>
            {/* Modal Header */}
            <div className='flex items-center justify-between px-[24px] py-[18px] border-b border-[#3b3b3b]/10'>
              <h2 className='text-[18px] font-bold text-[#3b3b3b] tracking-[0.2px] m-0 p-0'>
                {title || 'Edit Value'}
              </h2>
              <button
                type='button'
                onClick={closeModal}
                className='w-[32px] h-[32px] flex items-center justify-center rounded-full hover:bg-[#3b3b3b]/[0.08] text-[#3b3b3b]/60 hover:text-[#e92063] transition-all duration-200'
              >
                <MdOutlineClose className='w-[18px] h-[18px]' />
              </button>
            </div>

            {/* Modal Body */}
            <div className='px-[24px] py-[24px] flex flex-col gap-[20px]'>
              <Field
                name='fee'
                type='number'
                label='Default Buyer Fee'
                required
                placeholder='Enter buyer fees (in CA $)'
                component={Input}
                className='!bg-white !w-full !text-gray !text-sm border border-[#3b3b3b]/10 focus:border-[#e92063] rounded-md py-3 px-5 outline-0 transition-colors'
              />
            </div>

            {/* Modal Footer */}
            <div className='flex items-center justify-end gap-[12px] px-[24px] py-[18px] border-t border-[#3b3b3b]/10 bg-[#3b3b3b]/[0.02] rounded-b-2xl'>
              <button
                type='button'
                onClick={closeModal}
                className='px-[16px] py-[8px] rounded-[6px] text-[#3b3b3b] bg-[#3b3b3b]/[0.06] hover:bg-[#3b3b3b]/[0.12] transition-all duration-200 text-[13px] font-semibold'
              >
                Cancel
              </button>
              <button
                type='submit'
                disabled={isSubmitting}
                className='px-[20px] py-[8px] rounded-[6px] text-white bg-[#e92063] hover:bg-[#e92063]/90 transition-all duration-200 text-[13px] font-semibold shadow-sm shadow-[#e92063]/20 flex items-center justify-center min-w-[76px]'
              >
                {isSubmitting ? (
                  <div className='animate-spin rounded-full h-[18px] w-[18px] border-[2px] border-solid border-white border-t-transparent' />
                ) : (
                  'Save'
                )}
              </button>
            </div>
          </form>
        </FormikProvider>
      </Fragment>
    </Modal>
  )
}

EditModal.propTypes = {
  initialFee: PropTypes.number,
  onSubmit: PropTypes.any,
  closeModal: PropTypes.func,
  title: PropTypes.string,
}

export default EditModal
