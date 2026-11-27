import React, { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import PropTypes from 'prop-types'
import { LuSmartphone, LuUploadCloud, LuLink, LuMonitor } from 'react-icons/lu'

import { settingsApi } from 'features/settings/api/settingsApi'
import Title from 'ui/Title'

const AdminAppVersion = () => {
  const [formData, setFormData] = useState({
    isActive: false,
    androidVersion: '',
    iosVersion: '',
    androidAppUrl: '',
    iosAppUrl: '',
    title: '',
    description: '',
    updateBtnText: '',
    image: '',
  })

  const [errors, setErrors] = useState({})
  const [selectedFile, setSelectedFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isUpdating, setIsUpdating] = useState(false)

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const { data } = await settingsApi.appVersion()
        if (data) {
          setFormData(data)
          if (data.image) setPreview(data.image)
        }
      } catch (error) {
        toast.error('Failed to load version settings')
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
    if (!formData.androidVersion?.trim())
      tempErrors.androidVersion = 'Version required'
    if (!formData.iosVersion?.trim()) tempErrors.iosVersion = 'Version required'

    const urlPattern = /^(https?:\/\/)/
    if (formData.androidAppUrl && !urlPattern.test(formData.androidAppUrl)) {
      tempErrors.androidAppUrl = 'Invalid URL (use http/https)'
    }
    if (formData.iosAppUrl && !urlPattern.test(formData.iosAppUrl)) {
      tempErrors.iosAppUrl = 'Invalid URL (use http/https)'
    }

    setErrors(tempErrors)
    return Object.keys(tempErrors).length === 0
  }

  const handleToggleStatus = async (e) => {
    const newStatus = e.target.checked
    try {
      setFormData((prev) => ({ ...prev, isActive: newStatus }))
      const { data } = await settingsApi.toggleAppVersionStatus(newStatus)
      toast.success(data.message)
    } catch (error) {
      setFormData((prev) => ({ ...prev, isActive: !newStatus }))
      toast.error('Failed to change status')
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    if (name === 'androidVersion' || name === 'iosVersion') {
      if (!/^\d*(?:\.\d*){0,2}$/.test(value)) return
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

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) {
      toast.error('Please fix validation errors')
      return
    }

    setIsUpdating(true)
    const data = new FormData()
    Object.keys(formData).forEach((key) => {
      if (key !== 'isActive' && key !== 'image')
        data.append(key, formData[key] || '')
    })
    data.append('isActive', formData.isActive)
    if (selectedFile) data.append('image', selectedFile)
    else data.append('image', formData.image)

    try {
      await settingsApi.updateAppVersion(data)
      toast.success('App version settings saved!')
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
          Loading Platform Settings...
        </p>
      </div>
    )

  return (
    <div className='p-6 md:p-10 bg-background min-h-screen animate-in fade-in duration-500'>
      <div className='max-w-6xl mx-auto'>
        {/* Header Section */}
        <div className='mb-8'>
          <Title customTitle='App Version' />
        </div>

        {/* TOP BAR: STATUS CONTROL */}
        <div className='flex flex-col md:flex-row md:items-center justify-between gap-6 bg-card p-6 rounded-2xl border border-border shadow-sm mb-8'>
          <div className='flex items-center gap-4'>
            <div className='h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary'>
              <LuSmartphone size={24} />
            </div>
            <div>
              <h1 className='text-lg font-bold text-foreground tracking-tight'>
                Version Control
              </h1>
              <p className='text-muted-foreground text-xs font-medium'>
                Manage mobile app mandatory update prompts and build versions
              </p>
            </div>
          </div>

          <div className='flex items-center gap-4 bg-background/50 p-3 px-5 rounded-2xl'>
            <span
              className={`text-[11px] font-bold tracking-widest ${formData.isActive ? 'text-primary' : 'text-muted-foreground'}`}
            >
              UPDATE PROMPT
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

        <form onSubmit={handleSubmit} className='space-y-8'>
          {/* SECTION 1: PLATFORM CONFIGURATION */}
          <div className='bg-card p-8 rounded-2xl border border-border shadow-sm'>
            <div className='flex items-center gap-2 mb-8 border-b border-border pb-4'>
              <LuLink className='text-primary' />
              <h2 className='text-sm font-bold uppercase tracking-wider text-foreground'>
                Platform Configuration
              </h2>
            </div>

            <div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
              {/* Android Card */}
              <div className='space-y-6 p-6 bg-background/50 rounded-2xl border border-border/50'>
                <div className='flex items-center gap-2 mb-2'>
                  <div className='h-2 w-2 rounded-full bg-success' />
                  <h3 className='text-xs font-bold text-foreground uppercase tracking-widest'>
                    Android Build
                  </h3>
                </div>
                <FormInput
                  label='Current Version'
                  name='androidVersion'
                  value={formData.androidVersion}
                  onChange={handleChange}
                  error={errors.androidVersion}
                  placeholder='e.g. 1.0.5'
                  required
                />
                <FormInput
                  label='Play Store URL'
                  name='androidAppUrl'
                  value={formData.androidAppUrl}
                  onChange={handleChange}
                  error={errors.androidAppUrl}
                  placeholder='https://play.google.com/...'
                />
              </div>

              {/* iOS Card */}
              <div className='space-y-6 p-6 bg-background/50 rounded-2xl border border-border/50'>
                <div className='flex items-center gap-2 mb-2'>
                  <div className='h-2 w-2 rounded-full bg-blue-400' />
                  <h3 className='text-xs font-bold text-foreground uppercase tracking-widest'>
                    iOS Build
                  </h3>
                </div>
                <FormInput
                  label='Current Version'
                  name='iosVersion'
                  value={formData.iosVersion}
                  onChange={handleChange}
                  error={errors.iosVersion}
                  placeholder='e.g. 1.0.5'
                  required
                />
                <FormInput
                  label='App Store URL'
                  name='iosAppUrl'
                  value={formData.iosAppUrl}
                  onChange={handleChange}
                  error={errors.iosAppUrl}
                  placeholder='https://apps.apple.com/...'
                />
              </div>
            </div>
          </div>

          {/* SECTION 2: UI CONTENT */}
          <div className='bg-card p-8 rounded-2xl border border-border shadow-sm'>
            <div className='flex items-center gap-2 mb-8 border-b border-border pb-4'>
              <LuMonitor className='text-primary' />
              <h2 className='text-sm font-bold uppercase tracking-wider text-foreground'>
                Display Content
              </h2>
            </div>

            <div className='space-y-6'>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                <FormInput
                  label='Update Modal Title'
                  name='title'
                  value={formData.title}
                  onChange={handleChange}
                  error={errors.title}
                  required
                />
                <FormInput
                  label='Call to Action Button'
                  name='updateBtnText'
                  value={formData.updateBtnText}
                  onChange={handleChange}
                  placeholder='Update Now'
                />
              </div>

              <div className='flex flex-col'>
                <label className='text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2'>
                  Detailed Description{' '}
                  <span className='text-destructive'>*</span>
                </label>
                <textarea
                  name='description'
                  rows='4'
                  value={formData.description || ''}
                  onChange={handleChange}
                  className={`w-full bg-background border ${errors.description ? 'border-destructive' : 'border-border'} p-4 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm text-foreground placeholder:text-muted-foreground/30`}
                />
                {errors.description && (
                  <p className='text-destructive text-[10px] font-bold mt-1 uppercase'>
                    {errors.description}
                  </p>
                )}
              </div>

              {/* IMAGE UPLOAD AREA */}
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
                    Update Illustration
                  </span>
                  <p className='text-[10px] text-muted-foreground mb-4'>
                    Recommended: Transparent PNG or SVG.
                  </p>
                  <input
                    type='file'
                    id='version-upload'
                    onChange={handleFileChange}
                    accept='image/*'
                    className='hidden'
                  />
                  <label
                    htmlFor='version-upload'
                    className='cursor-pointer bg-muted hover:bg-muted/80 text-foreground text-[11px] font-bold px-4 py-2 rounded-lg transition-colors border border-border'
                  >
                    Browse Media
                  </label>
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
  placeholder = '',
}) => (
  <div className='flex flex-col'>
    <label className='text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2'>
      {label} {required && <span className='text-destructive'>*</span>}
    </label>
    <input
      type={type}
      name={name}
      value={value || ''}
      onChange={onChange}
      placeholder={placeholder}
      className={`w-full bg-background border ${error ? 'border-destructive' : 'border-border'} h-11 px-4 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm text-foreground placeholder:text-muted-foreground/30`}
    />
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
  placeholder: PropTypes.string,
}

export default AdminAppVersion
