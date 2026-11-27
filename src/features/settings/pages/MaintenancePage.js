import React, { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import PropTypes from 'prop-types'
import {
  LuUploadCloud,
  LuInfo,
  LuActivity,
  LuMail,
  LuPhone,
  LuLayout,
} from 'react-icons/lu'

import { settingsApi } from 'features/settings/api/settingsApi'
import DeleteUpdateModal from 'ui/DeleteUpdateModal'
import Title from 'ui/Title'

const ACTIVATE_WARNING =
  'Turning maintenance on will pause all live and scheduled auctions. Continue?'

const maintenanceMessage = (isActive, auctions) => {
  const base = isActive ? 'Maintenance activated' : 'Maintenance deactivated'
  const count = isActive ? auctions?.paused : auctions?.resumed
  if (typeof count !== 'number') return base
  const verb = isActive ? 'paused' : 'resumed'
  return `${base} - ${count} auction${count === 1 ? '' : 's'} ${verb}`
}

const AdminMaintenance = () => {
  const [formData, setFormData] = useState({
    isActive: false,
    heading: '',
    title: '',
    description: '',
    backOnlineText: '',
    thankYouText: '',
    contactUsText: '',
    email: '',
    phone: '',
    image: '',
  })

  const [errors, setErrors] = useState({})
  const [selectedFile, setSelectedFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isUpdating, setIsUpdating] = useState(false)
  // last value the server is known to hold, so we only warn when a save actually turns it on
  const [savedActive, setSavedActive] = useState(false)
  const [confirmAction, setConfirmAction] = useState(null)

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const { data } = await settingsApi.maintenanceConfig()
        if (data) {
          setFormData(data)
          setSavedActive(!!data.isActive)
          if (data.image) setPreview(data.image)
        }
      } catch (error) {
        toast.error('Failed to load maintenance settings')
      } finally {
        setLoading(false)
      }
    }
    fetchSettings()
  }, [])

  const validate = () => {
    let tempErrors = {}
    if (!formData.title?.trim()) tempErrors.title = 'Title is required'
    if (!formData.description?.trim())
      tempErrors.description = 'Description is required'

    if (formData.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(formData.email))
        tempErrors.email = 'Valid email required'
    }

    if (formData.phone) {
      const phoneRegex = /^\+?[0-9\s-]{8,15}$/
      if (
        !phoneRegex.test(formData.phone) ||
        formData.phone?.toString()?.length < 10
      ) {
        tempErrors.phone = 'Valid phone required (min 10 digits)'
      }
    }

    setErrors(tempErrors)
    return Object.keys(tempErrors).length === 0
  }

  const applyToggle = async (newStatus) => {
    setConfirmAction(null)
    try {
      setFormData((prev) => ({ ...prev, isActive: newStatus }))
      const { data } = await settingsApi.toggleMaintenanceStatus(newStatus)
      setSavedActive(newStatus)
      toast.success(maintenanceMessage(newStatus, data?.auctions))
    } catch (error) {
      setFormData((prev) => ({ ...prev, isActive: !newStatus }))
      toast.error('Failed to change status')
    }
  }

  const handleToggleStatus = (e) => {
    const newStatus = e.target.checked
    if (newStatus && !savedActive) {
      setConfirmAction(() => () => applyToggle(true))
      return
    }
    applyToggle(newStatus)
  }

  const PHONE_MAX_LENGTH = 10

  const handleChange = (e) => {
    let { name, value, type } = e.target
    if (type === 'number' && name === 'phone') {
      value = value.replace(/\D/g, '').slice(0, PHONE_MAX_LENGTH)
    }
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setSelectedFile(file)
      setPreview(URL.createObjectURL(file))
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) {
      toast.error('Please fix validation errors')
      return
    }

    if (formData.isActive && !savedActive) {
      setConfirmAction(() => submitSettings)
      return
    }
    submitSettings()
  }

  const submitSettings = async () => {
    setConfirmAction(null)
    setIsUpdating(true)
    const data = new FormData()
    Object.keys(formData).forEach((key) => {
      if (key !== 'isActive') data.append(key, formData[key] || '')
    })
    data.append('isActive', formData.isActive)
    if (selectedFile) data.append('image', selectedFile)

    try {
      const { data: responseData } = await settingsApi.updateMaintenance(data)
      const flipped = !!formData.isActive !== savedActive
      setSavedActive(!!formData.isActive)
      toast.success(
        flipped
          ? maintenanceMessage(formData.isActive, responseData?.auctions)
          : 'Maintenance settings saved!',
      )
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Error updating settings')
    } finally {
      setIsUpdating(false)
    }
  }

  if (loading)
    return (
      <div className='flex flex-col justify-center items-center h-96 gap-4'>
        <div className='animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent'></div>
        <p className='text-xs font-bold text-muted-foreground uppercase tracking-widest'>
          Loading Settings...
        </p>
      </div>
    )

  return (
    <div className='p-6 md:p-10 bg-background min-h-screen animate-in fade-in duration-500'>
      <div className='max-w-6xl mx-auto'>
        {/* Header Title Section */}
        <div className='mb-8'>
          <Title customTitle='Maintenance' />
        </div>

        <form onSubmit={handleSubmit} className='space-y-8'>
          {/* TOP BAR: CONTROL CARD */}
          <div className='flex flex-col md:flex-row md:items-center justify-between gap-6 bg-card p-6 rounded-2xl border border-border shadow-sm'>
            <div className='flex items-center gap-4'>
              <div className='h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary'>
                <LuActivity size={24} />
              </div>
              <div>
                <h1 className='text-lg font-bold text-foreground'>
                  Maintenance Mode
                </h1>
                <p className='text-muted-foreground text-xs font-medium'>
                  Toggle system visibility during server updates
                </p>
              </div>
            </div>

            <div className='flex items-center gap-4 bg-background/50  p-3 px-5 rounded-2xl'>
              <span
                className={`text-[11px] font-bold tracking-widest ${formData.isActive ? 'text-primary' : 'text-muted-foreground'}`}
              >
                {formData.isActive ? 'SYSTEM OFFLINE' : 'SYSTEM ONLINE'}
              </span>
              <label className='relative inline-flex items-center cursor-pointer'>
                <input
                  type='checkbox'
                  checked={formData.isActive || false}
                  onChange={handleToggleStatus}
                  className='sr-only peer'
                />
                <div className="w-12 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-6 peer-checked:after:bg-primary-foreground after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-muted-foreground after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary transition-colors"></div>
              </label>
            </div>
          </div>

          <div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
            {/* LEFT: Content & Branding (Col 2) */}
            <div className='lg:col-span-2 space-y-8'>
              <div className='bg-card p-8 rounded-2xl border border-border shadow-sm'>
                <div className='flex items-center gap-2 mb-8 border-b border-border pb-4'>
                  <LuLayout className='text-primary' />
                  <h2 className='text-sm font-bold uppercase tracking-wider text-foreground'>
                    Display Content
                  </h2>
                </div>

                <div className='space-y-6'>
                  <FormInput
                    label='Page Title'
                    name='title'
                    placeholder='Maintenance in progress...'
                    value={formData.title}
                    onChange={handleChange}
                    error={errors.title}
                    required
                  />

                  <div className='flex flex-col'>
                    <label className='text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2'>
                      Detailed Description{' '}
                      <span className='text-destructive'>*</span>
                    </label>
                    <textarea
                      name='description'
                      rows='4'
                      placeholder="We'll be back shortly..."
                      value={formData.description || ''}
                      onChange={handleChange}
                      className={`w-full bg-background border ${errors.description ? 'border-destructive' : 'border-border'} p-4 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm leading-relaxed text-foreground`}
                    />
                    {errors.description && (
                      <p className='text-destructive text-[10px] font-bold mt-1 uppercase'>
                        {errors.description}
                      </p>
                    )}
                  </div>

                  <div className='mt-8 p-6 border border-dashed border-border rounded-2xl bg-background/30 flex flex-col md:flex-row items-center gap-6'>
                    <div className='w-24 h-24 bg-card border border-border rounded-xl overflow-hidden flex items-center justify-center shadow-inner shrink-0'>
                      {preview ? (
                        <img
                          src={preview}
                          alt='preview'
                          className='object-cover w-full h-full'
                        />
                      ) : (
                        <LuUploadCloud className='text-muted-foreground text-3xl' />
                      )}
                    </div>
                    <div className='flex flex-col items-center md:items-start text-center md:text-left'>
                      <span className='text-xs font-bold text-foreground mb-1'>
                        Featured Maintenance Artwork
                      </span>
                      <p className='text-[10px] text-muted-foreground mb-4'>
                        Recommended: 1200x800px. Max 2MB.
                      </p>
                      <input
                        type='file'
                        id='file-upload'
                        onChange={handleFileChange}
                        accept='image/jpeg,image/png,image/webp'
                        className='hidden'
                      />
                      <label
                        htmlFor='file-upload'
                        className='cursor-pointer bg-muted hover:bg-muted/80 text-foreground text-[11px] font-bold px-4 py-2 rounded-lg transition-colors border border-border'
                      >
                        Browse Media
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT: Contact Information (Col 1) */}
            <div className='lg:col-span-1 space-y-8'>
              <div className='bg-card p-8 rounded-2xl border border-border shadow-sm h-full'>
                <div className='flex items-center gap-2 mb-8 border-b border-border pb-4'>
                  <LuPhone className='text-primary' />
                  <h2 className='text-sm font-bold uppercase tracking-wider text-foreground'>
                    Support Channels
                  </h2>
                </div>

                <div className='space-y-6'>
                  <FormInput
                    label='Contact Label'
                    name='contactUsText'
                    placeholder='Reach our team'
                    value={formData.contactUsText}
                    onChange={handleChange}
                  />
                  <FormInput
                    label='Support Email'
                    name='email'
                    placeholder='admin@revvit.ca'
                    icon={<LuMail />}
                    value={formData.email}
                    onChange={handleChange}
                    error={errors.email}
                  />
                  <FormInput
                    label='Support Phone'
                    name='phone'
                    placeholder='416-000-0000'
                    icon={<LuPhone />}
                    value={formData.phone}
                    onChange={handleChange}
                    error={errors.phone}
                    type='number'
                    maxLength={10}
                  />
                </div>

                <div className='mt-10 p-4 rounded-xl bg-primary/5 border border-primary/10 flex items-start gap-3'>
                  <LuInfo className='text-primary mt-0.5 shrink-0' size={16} />
                  <p className='text-[10px] text-muted-foreground leading-relaxed'>
                    Changes to contact details will reflect instantly on the
                    public maintenance splash page.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className='flex justify-end pt-4'>
            <button
              type='submit'
              className='inline-flex items-center justify-center px-12 h-12 bg-primary text-primary-foreground font-bold rounded-xl shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all disabled:opacity-50 min-w-[200px]'
              disabled={isUpdating}
            >
              {isUpdating ? (
                <div className='h-5 w-5 animate-spin rounded-full border-2 border-solid border-primary-foreground border-t-transparent' />
              ) : (
                'Save Settings'
              )}
            </button>
          </div>
        </form>

        {confirmAction && (
          <DeleteUpdateModal
            closeModal={() => setConfirmAction(null)}
            isLoading={isUpdating}
            onSubmit={confirmAction}
            message={ACTIVATE_WARNING}
          />
        )}
      </div>
    </div>
  )
}

const FormInput = ({
  label,
  name,
  value,
  onChange,
  error,
  required,
  type = 'text',
  maxLength = null,
  placeholder,
}) => (
  <div className='flex flex-col'>
    <label className='text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2'>
      {label} {required && <span className='text-destructive'>*</span>}
    </label>
    <div className='relative'>
      <input
        type={type}
        name={name}
        value={value || ''}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full bg-background border ${error ? 'border-destructive' : 'border-border'} h-11 px-4 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm text-foreground placeholder:text-muted-foreground/40`}
        maxLength={maxLength}
      />
    </div>
    {error && (
      <p className='text-destructive text-[10px] font-bold mt-1 uppercase'>
        {error}
      </p>
    )}
  </div>
)

FormInput.propTypes = {
  label: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  error: PropTypes.string,
  required: PropTypes.bool,
  type: PropTypes.string,
  maxLength: PropTypes.number,
  placeholder: PropTypes.string,
  icon: PropTypes.node,
}

export default AdminMaintenance
