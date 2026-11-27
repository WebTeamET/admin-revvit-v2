import React, { useState } from 'react'
import PropTypes from 'prop-types'
import { LuX } from 'react-icons/lu'

import Modal from 'ui/Modal'
import { INVENTORY_BUYERS, getSaleCaption } from '../data/inventoryMockData'

const INITIAL_FORM = {
  year: '2023',
  make: '',
  model: '',
  trim: '',
  vin: '',
  seller: '',
  mileageKm: '',
  purchasePriceCad: '',
  buyerInitials: 'LK',
  location: 'Montreal',
  operationsStatus: 'Available',
  saleStatus: 'Draft',
  titleStatus: 'Received',
}

const AddPurchaseModal = ({ isOpen, onClose, onAdd, nextStockNumber }) => {
  const [form, setForm] = useState(INITIAL_FORM)
  const [error, setError] = useState('')

  if (!isOpen) return null

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (error) setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.make.trim() || !form.model.trim()) {
      setError('Make and model are required.')
      return
    }

    const buyer =
      INVENTORY_BUYERS.find((b) => b.initials === form.buyerInitials) ||
      INVENTORY_BUYERS[0]

    const newItem = {
      id: `inv-${Date.now()}`,
      stockNumber: nextStockNumber,
      year: Number(form.year) || new Date().getFullYear(),
      make: form.make.trim(),
      model: form.model.trim(),
      trim: form.trim.trim(),
      vin: form.vin.trim().toUpperCase(),
      seller: form.seller.trim() || 'Direct Purchase',
      mileageKm: Number(form.mileageKm) || 0,
      photosCount: 0,
      buyerInitials: buyer.initials,
      buyerName: buyer.name,
      market: buyer.market,
      location: form.location.trim() || 'Montreal',
      operationsStatus: form.operationsStatus,
      saleStatus: form.saleStatus,
      saleCaption: getSaleCaption(form.saleStatus),
      paymentStatus: form.saleStatus === 'Pending' ? 'Awaiting' : 'Not due',
      titleStatus: form.titleStatus,
      ageDays: 0,
      purchasePriceCad: Number(form.purchasePriceCad) || 0,
    }

    onAdd(newItem)
    setForm(INITIAL_FORM)
    onClose()
  }

  const inputClass =
    'w-full h-9 rounded-lg border border-[#e2e8f0] bg-white px-3 text-[13px] text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#e92063]/20 focus:border-[#e92063]'
  const labelClass = 'block text-[12px] font-medium text-[#0f172a] mb-1'

  return (
    <Modal closeModal={isOpen} handleCloseModal={onClose}>
      <div className='p-5'>
        <div className='flex items-center justify-between border-b border-[#e2e8f0] pb-3'>
          <div>
            <p className='text-[11px] font-semibold uppercase tracking-wider text-[#e92063]'>
              {nextStockNumber}
            </p>
            <h2 className='text-[18px] font-bold text-[#0f172a]'>
              Add purchase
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
          {error && (
            <p className='text-[12px] text-[#dc2626] bg-[#fee2e2] px-3 py-2 rounded-lg'>
              {error}
            </p>
          )}

          <div className='grid grid-cols-2 sm:grid-cols-4 gap-3'>
            <div>
              <label className={labelClass}>Year</label>
              <input
                type='number'
                value={form.year}
                onChange={(e) => updateField('year', e.target.value)}
                className={inputClass}
                placeholder='2023'
              />
            </div>
            <div>
              <label className={labelClass}>Make *</label>
              <input
                type='text'
                value={form.make}
                onChange={(e) => updateField('make', e.target.value)}
                className={inputClass}
                placeholder='Ford'
              />
            </div>
            <div>
              <label className={labelClass}>Model *</label>
              <input
                type='text'
                value={form.model}
                onChange={(e) => updateField('model', e.target.value)}
                className={inputClass}
                placeholder='F-150'
              />
            </div>
            <div>
              <label className={labelClass}>Trim</label>
              <input
                type='text'
                value={form.trim}
                onChange={(e) => updateField('trim', e.target.value)}
                className={inputClass}
                placeholder='XLT'
              />
            </div>
          </div>

          <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
            <div>
              <label className={labelClass}>VIN</label>
              <input
                type='text'
                value={form.vin}
                onChange={(e) => updateField('vin', e.target.value)}
                className={inputClass}
                placeholder='1FTFW1E84PFA...'
              />
            </div>
            <div>
              <label className={labelClass}>Seller / Source</label>
              <input
                type='text'
                value={form.seller}
                onChange={(e) => updateField('seller', e.target.value)}
                className={inputClass}
                placeholder='Manheim Toronto'
              />
            </div>
          </div>

          <div className='grid grid-cols-1 sm:grid-cols-3 gap-3'>
            <div>
              <label className={labelClass}>Mileage (km)</label>
              <input
                type='number'
                min='0'
                value={form.mileageKm}
                onChange={(e) => updateField('mileageKm', e.target.value)}
                className={inputClass}
                placeholder='65000'
              />
            </div>
            <div>
              <label className={labelClass}>Purchase price (C$)</label>
              <input
                type='number'
                min='0'
                value={form.purchasePriceCad}
                onChange={(e) =>
                  updateField('purchasePriceCad', e.target.value)
                }
                className={inputClass}
                placeholder='38000'
              />
            </div>
            <div>
              <label className={labelClass}>Buyer / Market</label>
              <select
                value={form.buyerInitials}
                onChange={(e) => updateField('buyerInitials', e.target.value)}
                className={inputClass}
              >
                {INVENTORY_BUYERS.map((buyer) => (
                  <option key={buyer.initials} value={buyer.initials}>
                    {buyer.initials} — {buyer.name} ({buyer.market})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className='grid grid-cols-1 sm:grid-cols-3 gap-3'>
            <div>
              <label className={labelClass}>Location</label>
              <input
                type='text'
                value={form.location}
                onChange={(e) => updateField('location', e.target.value)}
                className={inputClass}
                placeholder='Montreal'
              />
            </div>
            <div>
              <label className={labelClass}>Operations</label>
              <select
                value={form.operationsStatus}
                onChange={(e) =>
                  updateField('operationsStatus', e.target.value)
                }
                className={inputClass}
              >
                <option value='Available'>Available</option>
                <option value='Titling'>Titling</option>
                <option value='Transport'>Transport</option>
                <option value='Repair hold'>Repair hold</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Title status</label>
              <select
                value={form.titleStatus}
                onChange={(e) => updateField('titleStatus', e.target.value)}
                className={inputClass}
              >
                <option value='Received'>Received</option>
                <option value='Verified'>Verified</option>
                <option value='Not received'>Not received</option>
              </select>
            </div>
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
              Add to inventory
            </button>
          </div>
        </form>
      </div>
    </Modal>
  )
}

AddPurchaseModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onAdd: PropTypes.func.isRequired,
  nextStockNumber: PropTypes.string.isRequired,
}

export default AddPurchaseModal
