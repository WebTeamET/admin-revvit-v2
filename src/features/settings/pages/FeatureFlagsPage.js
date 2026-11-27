import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import moment from 'moment'
import {
  FaCheck,
  FaInfoCircle,
  FaExclamationTriangle,
  FaCreditCard,
  FaFlag,
} from 'react-icons/fa'

import { settingsApi } from 'features/settings/api/settingsApi'
import queryKeys from 'constants/queryKeys'
import Title from 'ui/Title'
import Toast from 'ui/Toast'
import ToggleSwitch from 'ui/ToggleSwitch'
import LoadingSection from 'ui/LoadingSection'
import NoFeatureFlag from 'ui/NoFeatureFlag'

const FeatureFlagsPage = () => {
  const queryClient = useQueryClient()
  const [searchText, setSearchText] = useState('')

  const handleSearch = (e) => {
    setSearchText(e.target.value)
  }

  // Fetch all feature flags
  const {
    data: flagsData,
    isLoading,
    isError,
    error: fetchError,
  } = useQuery({
    queryKey: queryKeys.featureFlags.list(),
    queryFn: async () => {
      const res = await settingsApi.getFeatureFlags()
      return res.data?.flags || res.data || []
    },
    staleTime: 10000,
  })

  // Mutation for updating a feature flag
  const toggleMutation = useMutation({
    mutationFn: async ({ key, enabled }) => {
      const res = await settingsApi.toggleFeatureFlag(key, { enabled })
      return res.data
    },
    onSuccess: (data) => {
      Toast({
        message: data?.message || 'Feature flag updated successfully',
        type: 'success',
      })
      queryClient.invalidateQueries({ queryKey: queryKeys.featureFlags.all })
    },
    onError: (err) => {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        'Failed to update feature flag'
      Toast({
        message,
        type: 'error',
      })
    },
  })

  const flagsList = Array.isArray(flagsData) ? flagsData : []

  const filteredFlags = flagsList.filter((flag) => {
    if (!searchText.trim()) return true
    const query = searchText.toLowerCase().trim()
    return (
      flag.key?.toLowerCase().includes(query) ||
      flag.label?.toLowerCase().includes(query) ||
      flag.description?.toLowerCase().includes(query)
    )
  })

  return (
    <div className='p-2 md:p-4'>
      <Title
        customTitle='Feature Flags Control Center'
        Serchbox={{
          searchText,
          setSearchText,
          handleSearch,
          placeholder: 'Search Feature Flags',
        }}
      />

      {/* Info / Notice Banner */}
      <div className='mt-4 p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 flex items-start gap-3'>
        <FaInfoCircle className='text-xl text-blue-600 mt-0.5 shrink-0' />
        <div className='text-sm leading-relaxed'>
          <p className='font-semibold'>Platform Runtime Configuration</p>
          <p className='text-blue-700 mt-0.5'>
            Toggle the switch below to immediately configure features across
            Web, Mobile, and Backend services in real-time without requiring
            server restarts.
          </p>
        </div>
      </div>

      <LoadingSection isLoading={isLoading}>
        {isError ? (
          <div className='mt-6 p-6 rounded-xl bg-red-50 border border-red-200 text-red-700 text-center'>
            <FaExclamationTriangle className='text-3xl mx-auto mb-2 text-red-500' />
            <p className='font-semibold'>Failed to load feature flags</p>
            <p className='text-sm mt-1'>
              {fetchError?.message || 'Please check your connection and retry.'}
            </p>
          </div>
        ) : filteredFlags.length === 0 ? (
          <div className='mt-6'>
            <NoFeatureFlag
              title={
                searchText
                  ? 'No Feature Flags Found'
                  : 'No Feature Flags Available'
              }
              message={
                searchText
                  ? `No feature flags match "${searchText}". Try searching for another keyword.`
                  : 'There are currently no feature flags configured in the system.'
              }
              onClearSearch={searchText ? () => setSearchText('') : undefined}
            />
          </div>
        ) : (
          <div className='mt-6 space-y-4'>
            {filteredFlags.map((flag) => {
              const isUpdatingThis =
                toggleMutation.isPending &&
                toggleMutation.variables?.key === flag.key
              const isEnabled = Boolean(flag.enabled)
              const updatedDate = flag.updated_at || flag.updatedAt
              const updatedBy =
                flag.updated_by?.name ||
                flag.updated_by?.username ||
                (flag.updated_by?.firstName
                  ? `${flag.updated_by.firstName} ${flag.updated_by.lastName || ''}`.trim()
                  : null) ||
                flag.updated_by?.email ||
                null

              return (
                <div
                  key={flag.key}
                  className={`bg-white rounded-2xl border p-5 md:p-6 transition-all shadow-sm ${
                    isEnabled
                      ? 'border-primary/25 ring-1 ring-primary/20'
                      : 'border-gray/10'
                  }`}
                >
                  {/* Header: Title, Status Badge & Toggle */}
                  <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray/10'>
                    <div className='flex items-start gap-3.5'>
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center text-lg shrink-0 mt-0.5 ${
                          isEnabled
                            ? 'bg-primary/10 text-primary'
                            : 'bg-grey-200 text-grey-500'
                        }`}
                      >
                        {flag.key === 'payment_contact' ? (
                          <FaCreditCard />
                        ) : (
                          <FaFlag />
                        )}
                      </div>
                      <div>
                        <div className='flex items-center gap-2.5 flex-wrap'>
                          <h2 className='text-lg font-bold text-gray-900'>
                            {flag.label || flag.key}
                          </h2>
                          <span className='px-2.5 py-0.5 text-xs font-mono rounded bg-grey-200 text-gray-700 border border-gray/15'>
                            {flag.key}
                          </span>
                          {isEnabled ? (
                            <span className='px-2.5 py-0.5 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-700 flex items-center gap-1'>
                              <FaCheck className='text-[10px]' /> ACTIVE
                            </span>
                          ) : (
                            <span className='px-2.5 py-0.5 text-xs font-semibold rounded-full bg-grey-200 text-grey-500'>
                              DISABLED
                            </span>
                          )}
                        </div>
                        <p className='text-sm text-gray/70 mt-1'>
                          {flag.description || 'No description provided.'}
                        </p>
                      </div>
                    </div>

                    {/* Direct Toggle */}
                    <div className='flex items-center gap-3 shrink-0 self-end sm:self-center bg-grey-200/50 px-4 py-2 rounded-xl border border-gray/10'>
                      <span
                        className={`text-xs font-bold uppercase tracking-wider ${
                          isEnabled ? 'text-primary' : 'text-gray/50'
                        }`}
                      >
                        {isEnabled ? 'Enabled' : 'Disabled'}
                      </span>
                      <ToggleSwitch
                        checked={isEnabled}
                        disabled={isUpdatingThis}
                        onChange={(nextVal) =>
                          toggleMutation.mutate({
                            key: flag.key,
                            enabled: nextVal,
                          })
                        }
                      />
                    </div>
                  </div>

                  {/* Status Banner for payment_contact */}
                  {flag.key === 'payment_contact' && (
                    <div className='mt-4'>
                      {isEnabled ? (
                        <div className='p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs leading-relaxed flex items-center gap-3'>
                          <span className='w-2 h-2 rounded-full bg-emerald-500 shrink-0 animate-pulse' />
                          <span>
                            <strong>Active Platform Status:</strong> Payment
                            Contact is active. Sellers without completed payment
                            contact details are gated upon login, and wholesale
                            instructions are automatically generated on Bills of
                            Sale.
                          </span>
                        </div>
                      ) : (
                        <div className='p-3.5 rounded-xl bg-gray/5 border border-gray/15 text-gray/80 text-xs leading-relaxed flex items-center gap-3'>
                          <span className='w-2 h-2 rounded-full bg-gray/40 shrink-0' />
                          <span>
                            <strong>Inactive Platform Status:</strong> Payment
                            Contact is disabled. The platform is running on
                            standard legacy banking information with no login
                            blocking.
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Card Footer: Metadata */}
                  {(updatedDate || updatedBy) && (
                    <div className='mt-4 flex items-center justify-between text-xs text-gray/60 flex-wrap gap-2'>
                      {updatedDate && (
                        <div>
                          <span className='font-medium text-gray-700'>
                            Last Changed:{' '}
                          </span>
                          <span>
                            {moment(updatedDate).format(
                              'MMM DD, YYYY · hh:mm A',
                            )}
                          </span>
                        </div>
                      )}
                      {updatedBy && (
                        <div>
                          <span className='font-medium text-gray-700'>
                            By:{' '}
                          </span>
                          <span>{updatedBy}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </LoadingSection>
    </div>
  )
}

export default FeatureFlagsPage
