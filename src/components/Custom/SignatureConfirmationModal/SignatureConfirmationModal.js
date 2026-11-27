import React from 'react'
import PropTypes from 'prop-types'
import { Icons } from 'ui/Icons'

const { IoCloseOutline, RiAlertFill } = Icons

const SignatureConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  isLoading,
}) => {
  if (!isOpen) return null

  return (
    <div className='fixed inset-0 z-[9999] flex items-center justify-center bg-background/80 backdrop-blur-sm px-4 py-5 transition-all'>
      <div className='relative w-full max-w-[400px] overflow-hidden rounded-xl border border-border bg-card shadow-lg shadow-black/20'>
        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={isLoading}
          className='absolute right-4 top-4 rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors'
          type='button'
        >
          <IoCloseOutline className='text-xl' />
        </button>

        <div className='p-8 text-center'>
          {/* Alert Icon */}
          <div className='mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary'>
            <RiAlertFill className='text-3xl' />
          </div>

          <h3 className='mb-2 text-lg font-bold text-foreground'>
            Confirm Signature
          </h3>
          <p className='text-sm leading-relaxed text-muted-foreground font-medium'>
            By clicking{' '}
            <span className='font-bold text-foreground'>Approve</span>, your
            digital signature will be automatically applied to all bills of sale
            for transactions where you are listed as the buyer or seller.
          </p>
          <p className='mt-2 text-sm leading-relaxed text-muted-foreground font-medium'>
            Please review carefully before proceeding, as this action confirms
            your agreement to the terms of each applicable bill of sale.
          </p>

          {/* Buttons */}
          <div className='mt-8 flex items-center justify-center gap-3'>
            <button
              disabled={isLoading}
              onClick={onClose}
              type='button'
              className='inline-flex h-10 flex-1 items-center justify-center rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted transition-all duration-200 disabled:opacity-50'
            >
              Cancel
            </button>

            <button
              disabled={isLoading}
              onClick={onConfirm}
              type='button'
              className='inline-flex h-10 flex-1 items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/25 hover:bg-primary/90 transition-all duration-200 disabled:opacity-50'
            >
              {isLoading ? (
                <div className='h-4 w-4 animate-spin rounded-full border-2 border-solid border-primary-foreground border-t-transparent' />
              ) : (
                'Approve & Save'
              )}
            </button>
          </div>
        </div>

        {/* Bottom accent line */}
        <div className='h-1 w-full bg-primary/10' />
      </div>
    </div>
  )
}

SignatureConfirmationModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
  isLoading: PropTypes.bool,
}

export default SignatureConfirmationModal
