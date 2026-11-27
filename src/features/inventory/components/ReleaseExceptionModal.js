import React, { useState } from 'react'
import PropTypes from 'prop-types'
import { LuX } from 'react-icons/lu'

import Modal from 'ui/Modal'

const ReleaseExceptionModal = ({ item, onClose, onConfirm }) => {
  const [approver, setApprover] = useState('')
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')

  if (!item) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!approver.trim() || !reason.trim()) {
      setError('Both named approver and reason are required.')
      return
    }
    onConfirm(item.id, { approver: approver.trim(), reason: reason.trim() })
    setApprover('')
    setReason('')
    onClose()
  }

  return (
    <Modal closeModal={Boolean(item)} handleCloseModal={onClose}>
      <div className='p-5'>
        <div className='flex items-center justify-between border-b border-[#e2e8f0] pb-3'>
          <div>
            <p className='text-[11px] font-semibold uppercase tracking-wider text-[#e92063]'>
              {item.stockNumber} · {item.channel}
            </p>
            <h2 className='text-[18px] font-bold text-[#0f172a]'>
              Release exception
            </h2>
          </div>
          <button
            type='button'
            onClick={onClose}
            aria-label='Close modal'
            className='w-8 h-8 rounded-lg flex items-center justify-center text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f172a]'
          >
            <LuX className='w-4 h-4' />
          </button>
        </div>

        <form onSubmit={handleSubmit} className='mt-4 space-y-3'>
          <p className='text-[12px] text-[#64748b]'>
            Granting a release exception for{' '}
            <span className='font-medium text-[#0f172a]'>
              {item.vehicleName}
            </span>{' '}
            ({item.customer}).
          </p>

          {error && (
            <p className='text-[12px] text-[#dc2626] bg-[#fee2e2] px-3 py-2 rounded-lg'>
              {error}
            </p>
          )}

          <div>
            <label className='block text-[12px] font-medium text-[#0f172a] mb-1'>
              Named approver *
            </label>
            <input
              type='text'
              value={approver}
              onChange={(e) => {
                setApprover(e.target.value)
                if (error) setError('')
              }}
              placeholder='e.g. Liam Kelly'
              className='w-full h-9 rounded-lg border border-[#e2e8f0] bg-white px-3 text-[13px] text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#e92063]/20 focus:border-[#e92063]'
            />
          </div>

          <div>
            <label className='block text-[12px] font-medium text-[#0f172a] mb-1'>
              Reason *
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value)
                if (error) setError('')
              }}
              placeholder='Document why release is approved prior to cleared funds...'
              className='w-full rounded-lg border border-[#e2e8f0] bg-white px-3 py-2 text-[13px] text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#e92063]/20 focus:border-[#e92063]'
            />
          </div>

          <div className='flex items-center justify-end gap-2 pt-3 border-t border-[#e2e8f0]'>
            <button
              type='button'
              onClick={onClose}
              className='h-9 px-4 rounded-lg border border-[#e2e8f0] bg-white text-[13px] font-medium text-[#0f172a] hover:bg-[#f1f5f9]'
            >
              Cancel
            </button>
            <button
              type='submit'
              className='h-9 px-4 rounded-lg bg-[#e92063] text-white text-[13px] font-medium hover:bg-[#d41857]'
            >
              Approve exception
            </button>
          </div>
        </form>
      </div>
    </Modal>
  )
}

ReleaseExceptionModal.propTypes = {
  item: PropTypes.shape({
    id: PropTypes.string.isRequired,
    stockNumber: PropTypes.string.isRequired,
    channel: PropTypes.string.isRequired,
    vehicleName: PropTypes.string.isRequired,
    customer: PropTypes.string.isRequired,
  }),
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
}

export default ReleaseExceptionModal
