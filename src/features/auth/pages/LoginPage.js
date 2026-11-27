import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Field, FormikProvider, useFormik } from 'formik'

import Input from 'ui/Input'

import { setToken } from 'utils/cookies'
import { authApi } from 'features/auth/api/authApi'
import { loginSchema } from 'utils/formSchemas'
import revvitLogo from 'assets/logo/revvit-logo.png'

const isStaticMode = import.meta.env.REACT_APP_STATIC_MODE !== 'false'

const Login = () => {
  const navigate = useNavigate()

  const [isLoading, setIsLoading] = useState(false)
  const [isError, setIsError] = useState('')

  const handleSubmit = async (values, { resetForm }) => {
    setIsLoading(true)
    try {
      const response = await authApi.login(values)
      if (response.data.success) {
        setToken(response.data.token)
        setIsLoading(false)
        navigate('/')
      }
    } catch (error) {
      if (error?.response?.data?.message) {
        setIsError(error.response.data.message)
      } else {
        setIsError('Server Error')
      }
      setIsLoading(false)
      resetForm()
    }
  }

  const formik = useFormik({
    validationSchema: loginSchema,
    onSubmit: (values, formikHelpers) => handleSubmit(values, formikHelpers),
    initialValues: {
      username: isStaticMode ? 'admin@revvit.ca' : '',
      password: isStaticMode ? 'demo1234' : '',
    },
  })

  const focusHandler = () => {
    isError && setIsError('')
  }

  return (
    <div className='min-h-screen flex font-sans'>
      {/* Left Side: Branding and Decoration */}
      <div className='hidden lg:flex w-1/2  bg-gradient-to-br from-primary via-primary to-primary/[0.8] via-primary to-primary/[0.8] items-center justify-center relative overflow-hidden'>
        {/* Decorative Concentric Circles */}
        <div className='absolute inset-0 opacity-10'>
          <div className='absolute rounded-full border border-white/[0.2] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[180px] h-[180px]'></div>
          <div className='absolute rounded-full border border-white/[0.2] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] h-[320px]'></div>
          <div className='absolute rounded-full border border-white/[0.2] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[460px] h-[460px]'></div>
          <div className='absolute rounded-full border border-white/[0.2] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px]'></div>
          <div className='absolute rounded-full border border-white/[0.2] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[740px] h-[740px]'></div>
        </div>
        <div className='text-center z-10'>
          <img src={revvitLogo} alt='Revvit' className='h-[56px] mx-auto ' />
          <p className='mt-[16px] text-white/[0.8] text-[18px] font-[300]'>
            Vehicle Marketplace Admin
          </p>
        </div>
      </div>

      {/* Right Side: Login Form */}
      <div className='flex-1 flex items-center justify-center bg-[#171c26] p-[32px]'>
        <div className='w-full max-w-[448px] space-y-[32px]'>
          <div className='text-center'>
            <h2 className='text-[24px] font-[700] text-white'>
              Welcome To Admin
            </h2>
            <p className='mt-[8px] text-white/[0.6] text-[14px]'>
              Sign in to continue
            </p>
          </div>

          <FormikProvider value={formik}>
            <form onSubmit={formik.handleSubmit} className='space-y-[20px]'>
              {/* Username/Email Field */}
              <div className='space-y-[1px]'>
                <label className='font-[500] text-white/[0.7] text-[14px]'>
                  Username or Email
                </label>
                <Field
                  type='text'
                  name='username'
                  placeholder='admin@revvit.ca'
                  component={Input}
                  className='flex w-full h-[48px] px-[12px] py-[8px] bg-white text-[#0f172a] border border-[#e2e8f0] rounded-[8px] text-[14px] placeholder:text-[#94a3b8]/[0.6] focus:outline-none focus:ring-[2px] focus:ring-[#ef4444]/[0.2] transition-all'
                  onFocus={focusHandler}
                />
              </div>

              {/* Password Field */}
              <div className='space-y-[8px]'>
                <label className='font-[500] text-white/[0.7] text-[14px]'>
                  Password
                </label>
                <Field
                  type='password'
                  name='password'
                  placeholder='••••••••'
                  component={Input}
                  className='flex w-full h-[48px] px-[12px] py-[8px] bg-white text-[#0f172a] border border-[#e2e8f0] rounded-[8px] text-[14px] placeholder:text-[#94a3b8]/[0.6] focus:outline-none focus:ring-[2px] focus:ring-[#ef4444]/[0.2] transition-all'
                  onFocus={focusHandler}
                />
              </div>

              {/* Error Message */}
              {isError && (
                <div className='text-center text-[#ef4444] text-[14px] font-[500] bg-[#ef4444]/[0.1] py-[8px] rounded-[6px]'>
                  {isError}
                </div>
              )}

              {/* Login Button */}
              <button
                disabled={isLoading}
                type='submit'
                className='inline-flex items-center justify-center gap-[8px] w-full h-[48px] px-[16px] py-[8px] bg-primary text-white hover:bg-[#ef4444]/[0.9] text-[16px] font-[600] rounded-[8px] transition-all duration-[200ms] shadow-lg shadow-[#ef4444]/[0.2] disabled:opacity-50 disabled:cursor-not-allowed'
              >
                {isLoading ? (
                  <div className='h-[20px] w-[20px] animate-spin rounded-full border-[2px] border-solid border-white border-t-transparent' />
                ) : (
                  'LOGIN'
                )}
              </button>
            </form>
          </FormikProvider>
        </div>
      </div>
    </div>
  )
}

export default Login
