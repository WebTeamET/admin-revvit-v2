import React from 'react'
import PropTypes from 'prop-types'

import { Icons } from 'ui/Icons'

// Using Lucide-style icons to match the dashboard's design language
const { IoCloseOutline, CiWarning } = Icons

const DeleteUpdateModal = ({ closeModal, isLoading, onSubmit, message }) => {
  return (
    <div className='fixed inset-0 z-[9999] flex items-center justify-center bg-background/80 backdrop-blur-sm px-4 py-5 transition-all'>
      {/* 
        The modal container matches the "glass-card" and "rounded-lg" 
        found in the provided HTML table container.
      */}
      <div className='relative w-full max-w-[400px] overflow-hidden rounded-xl border border-border bg-card shadow-lg shadow-black/20'>
        {/* Close Button - Styled like the Lucide buttons in the header */}
        <button
          onClick={closeModal}
          disabled={isLoading}
          className='absolute right-4 top-4 rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors'
        >
          <IoCloseOutline className='text-xl' />
        </button>

        <div className='p-8 text-center'>
          {/* Warning Icon - Using the Primary color theme from the dashboard */}
          <div className='mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary'>
            <CiWarning className='text-3xl' />
          </div>

          {/* Heading - Consistent with the text-foreground and text-sm/base weights */}
          <h3 className='mb-2 text-lg font-bold text-foreground'>
            Confirm Action
          </h3>
          <p className='text-sm leading-relaxed text-muted-foreground font-medium'>
            {message}
          </p>

          {/* Buttons - Styled exactly like the "Create" and "Pagination" buttons in the UI */}
          <div className='mt-8 flex items-center justify-center gap-3'>
            <button
              disabled={isLoading}
              onClick={closeModal}
              className='inline-flex h-10 flex-1 items-center justify-center rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted transition-all duration-200 disabled:opacity-50'
            >
              Cancel
            </button>

            <button
              disabled={isLoading}
              onClick={onSubmit}
              className='inline-flex h-10 flex-1 items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/25 hover:bg-primary/90 transition-all duration-200 disabled:opacity-50'
            >
              {isLoading ? (
                <div className='h-4 w-4 animate-spin rounded-full border-2 border-solid border-primary-foreground border-t-transparent' />
              ) : (
                "Yes, I'm sure"
              )}
            </button>
          </div>
        </div>

        {/* Subtle bottom accent line matching the dashboard style */}
        <div className='h-1 w-full bg-primary/10' />
      </div>
    </div>
  )
}

DeleteUpdateModal.propTypes = {
  closeModal: PropTypes.func.isRequired,
  isLoading: PropTypes.bool.isRequired,
  onSubmit: PropTypes.func.isRequired,
  message: PropTypes.string.isRequired,
}

export default DeleteUpdateModal
