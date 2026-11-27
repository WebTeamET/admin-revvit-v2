import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

import LoadingSection from 'ui/LoadingSection'
import Title from 'ui/Title'

import { settingsApi } from 'features/settings/api/settingsApi'
import { handleRequestError } from 'utils/handleRequestError'

// icons
import {
  LuUser,
  LuMail,
  LuType,
  LuTag,
  LuCalendar,
  LuMonitor,
} from 'react-icons/lu'

const View = () => {
  const { id } = useParams()

  const [templateDetails, setTemplateDetails] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  const fetchTemplateDetails = async () => {
    setIsLoading(true)
    try {
      const response = await settingsApi.templateDetails(id)
      setIsLoading(false)
      if (response.data.success) {
        setTemplateDetails(response?.data?.templateDetails)
      }
    } catch (error) {
      setIsLoading(false)
      handleRequestError(error)
    }
  }

  useEffect(() => {
    fetchTemplateDetails()
  }, [id])

  // Data rows helper for the redesign
  const detailRows = [
    { label: 'From Name', value: templateDetails?.from_name, icon: <LuUser /> },
    {
      label: 'From Email',
      value: templateDetails?.from_email,
      icon: <LuMail />,
      isLink: true,
    },
    { label: 'Subject', value: templateDetails?.subject, icon: <LuType /> },
    { label: 'Type', value: templateDetails?.type, icon: <LuTag /> },
  ]

  return (
    <LoadingSection isLoading={isLoading}>
      <div className='mb-6'>
        <Title backBtn customTitle='Template Details' />
      </div>

      {/* Added lg:items-stretch to ensure children reach the same height */}
      <div className='flex flex-col lg:flex-row lg:items-stretch justify-start w-full gap-8 animate-in fade-in duration-500'>
        {/* LEFT COLUMN: INFORMATION CARD */}
        {/* Added flex flex-col to wrapper */}
        <div className='w-full lg:w-[400px] shrink-0 flex flex-col'>
          {/* Added h-full and flex-1 to fill the wrapper height */}
          <div className='bg-card border border-border rounded-2xl shadow-sm overflow-hidden h-full flex flex-col'>
            <div className='px-6 py-5 border-b border-border bg-muted/20'>
              <div className='flex items-center gap-3'>
                <div className='flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary'>
                  <LuCalendar size={18} />
                </div>
                <div>
                  <h4 className='text-sm font-bold text-foreground uppercase tracking-tight'>
                    Information
                  </h4>
                  <p className='text-[10px] text-muted-foreground font-medium uppercase tracking-widest'>
                    Created{' '}
                    {templateDetails?.created_at
                      ? new Date(templateDetails.created_at).toLocaleString(
                          'en-US',
                          {
                            month: 'short',
                            day: '2-digit',
                            year: 'numeric',
                          },
                        )
                      : '-'}
                  </p>
                </div>
              </div>
            </div>

            {/* Added flex-1 to push the bottom info box to the bottom if needed */}
            <div className='p-6 flex flex-col gap-6 flex-1'>
              {detailRows.map((row, index) => (
                <div key={index} className='flex items-start gap-4 group'>
                  <div className='mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-background border border-border text-muted-foreground group-hover:text-primary group-hover:border-primary/30 transition-colors'>
                    {row.icon}
                  </div>
                  <div className='flex-1 min-w-0'>
                    <p className='text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1'>
                      {row.label}
                    </p>
                    {row.isLink ? (
                      <a
                        href={`mailto:${row.value}`}
                        className='text-sm font-semibold text-primary hover:underline block truncate'
                      >
                        {row.value}
                      </a>
                    ) : (
                      <p className='text-sm font-semibold text-foreground truncate'>
                        {row.value || '-'}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: PREVIEW PANEL */}
        {/* Added flex flex-col to wrapper */}
        <div className='flex-1 w-full flex flex-col'>
          <div className='bg-card border border-border rounded-2xl shadow-sm overflow-hidden flex flex-col h-full min-h-[700px]'>
            <div className='px-6 py-4 border-b border-border bg-muted/20 flex items-center justify-between'>
              <div className='flex items-center gap-2'>
                <LuMonitor className='text-muted-foreground' size={16} />
                <h4 className='text-sm font-bold text-foreground uppercase tracking-tight'>
                  Template Preview
                </h4>
              </div>
            </div>

            <div className='flex-1 bg-muted/10 p-6 flex flex-col'>
              {/* Browser Mockup Frame */}
              <div className='flex-1 w-full bg-white rounded-xl shadow-2xl border border-border overflow-hidden flex flex-col'>
                <iframe
                  title='template-preview'
                  className='w-full flex-1 border-none bg-white'
                  srcDoc={templateDetails?.html}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </LoadingSection>
  )
}

export default View
