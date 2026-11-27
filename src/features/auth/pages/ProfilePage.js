import React, { useEffect, useState } from 'react'
import { LuUser, LuMail, LuCalendar, LuShieldCheck } from 'react-icons/lu'

import { authApi } from 'features/auth/api/authApi'
import { handleRequestError } from 'utils/handleRequestError'

import LoadingSection from 'ui/LoadingSection'
import Title from 'ui/Title'

const Profile = () => {
  const [isLoading, setIsLoading] = useState(true)
  const [userDetails, setUserDetails] = useState(null)

  const fetchData = async () => {
    try {
      const response = await authApi.profile()
      if (response.data.success) {
        setUserDetails(response.data.adminDetails)
        setIsLoading(false)
      }
    } catch (error) {
      setIsLoading(false)
      handleRequestError(error)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  // Helper to get initials for the avatar
  const getInitials = (name) => {
    if (!name) return 'AD'
    return name.slice(0, 2).toUpperCase()
  }

  return (
    <div className='animate-in fade-in duration-500'>
      <LoadingSection isLoading={isLoading}>
        <div className='mb-6'>
          <Title backBtn customTitle='Account Profile' />
        </div>

        <div className='w-full'>
          <div className='bg-card border border-border rounded-2xl shadow-sm overflow-hidden'>
            {/* Header Banner */}
            <div className='h-32 bg-gradient-to-r from-primary/20 to-primary/5 border-b border-border relative'>
              {/* Profile Avatar Container */}
              <div className='absolute -bottom-12 left-8 p-1 bg-card rounded-2xl border border-border'>
                <div className='h-24 w-24 rounded-xl bg-primary flex items-center justify-center text-primary-foreground text-3xl font-bold shadow-lg shadow-primary/20'>
                  {getInitials(userDetails?.username)}
                </div>
              </div>
            </div>

            {/* Content Area */}
            <div className='pt-16 pb-10 px-8'>
              <div className='mb-10'>
                <h1 className='text-2xl font-bold text-foreground capitalize'>
                  {userDetails?.username}
                </h1>
                <p className='text-sm text-muted-foreground flex items-center gap-2 mt-1'>
                  <LuShieldCheck className='text-primary' /> Administrator
                  Account
                </p>
              </div>

              {/* Information Grid */}
              <div className='grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10'>
                {/* Username Item */}
                <div className='flex items-center gap-4 group'>
                  <div className='flex-shrink-0 w-11 h-11 rounded-xl bg-background border border-border flex items-center justify-center text-muted-foreground group-hover:text-primary group-hover:border-primary/30 transition-all'>
                    <LuUser size={20} />
                  </div>
                  <div className='flex-1 min-w-0'>
                    <h5 className='text-[11px] font-bold uppercase tracking-widest text-muted-foreground/60 mb-1'>
                      Account Username
                    </h5>
                    <div className='text-sm font-semibold text-foreground capitalize'>
                      {userDetails?.username}
                    </div>
                  </div>
                </div>

                {/* Email Item */}
                <div className='flex items-center gap-4 group'>
                  <div className='flex-shrink-0 w-11 h-11 rounded-xl bg-background border border-border flex items-center justify-center text-muted-foreground group-hover:text-primary group-hover:border-primary/30 transition-all'>
                    <LuMail size={20} />
                  </div>
                  <div className='flex-1 min-w-0'>
                    <h5 className='text-[11px] font-bold uppercase tracking-widest text-muted-foreground/60 mb-1'>
                      Email Address
                    </h5>
                    <div className='text-sm font-semibold text-foreground'>
                      {userDetails?.email || 'N/A'}
                    </div>
                  </div>
                </div>

                {/* Registration Date Item */}
                <div className='flex items-center gap-4 group'>
                  <div className='flex-shrink-0 w-11 h-11 rounded-xl bg-background border border-border flex items-center justify-center text-muted-foreground group-hover:text-primary group-hover:border-primary/30 transition-all'>
                    <LuCalendar size={20} />
                  </div>
                  <div className='flex-1 min-w-0'>
                    <h5 className='text-[11px] font-bold uppercase tracking-widest text-muted-foreground/60 mb-1'>
                      Registered At
                    </h5>
                    <div className='text-sm font-semibold text-foreground'>
                      {userDetails?.created_at
                        ? new Date(userDetails.created_at).toLocaleString(
                            'en-US',
                            {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                              hour12: true,
                            },
                          )
                        : '-'}
                    </div>
                  </div>
                </div>

                {/* Account ID / Security Item */}
              </div>
            </div>

            {/* Footer Tip */}
            <div className='px-8 py-4 bg-muted/20 border-t border-border flex items-center gap-2'>
              <LuShieldCheck className='text-primary' size={14} />
              <p className='text-[11px] text-muted-foreground font-medium italic'>
                This account has full administrative privileges for the Revvit
                platform.
              </p>
            </div>
          </div>
        </div>
      </LoadingSection>
    </div>
  )
}

export default Profile
