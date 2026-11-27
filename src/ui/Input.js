import React, { useEffect, useRef, useState } from 'react'
import { ErrorMessage } from 'formik'
import PropTypes from 'prop-types'

import 'react-tippy/dist/tippy.css'

import { Icons } from 'ui/Icons'

const { FaRegEye, FaRegEyeSlash } = Icons

const Input = ({
  field,
  form: { touched, errors, setFieldValue, setFieldTouched },
  label,
  required,
  placeholder,
  isDisabled,
  uppercase,
  passwords,
  showPassword,
  setShowPassword,
  passwordshint,
  autoFocus = false,
  onFocus,
  ...props
}) => {
  const [submitted, setSubmitted] = useState(false)
  const inputRef = useRef(null)

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus()
    }
  }, [autoFocus])

  const isInvalid =
    (touched[field.name] && errors[field.name]) ||
    (submitted && errors[field.name])

  const handleChange = (e) => {
    const { name, value } = e.target
    let processedValue = value

    if (uppercase) {
      processedValue = value.toUpperCase()
    }
    if (name === 'phone') {
      processedValue = processedValue.replace(/\D/g, '')

      let formattedPhoneNumber = ''

      if (processedValue.length > 0) {
        formattedPhoneNumber += '(' + processedValue.substring(0, 3)
      }

      if (processedValue.length >= 4) {
        formattedPhoneNumber += ') ' + processedValue.substring(3, 6)
      }

      if (processedValue.length >= 7) {
        formattedPhoneNumber += '-' + processedValue.substring(6, 10)
      }

      processedValue = formattedPhoneNumber
    }
    setFieldValue(name, processedValue)
  }

  const handleFocus = () => {
    setFieldTouched(field.name, true, false)
  }
  return (
    <div className='w-full space-y-2'>
      {label && (
        <label className='text-sm font-semibold text-foreground flex items-center gap-1'>
          {label}
          {required && <span className='text-primary'>*</span>}
        </label>
      )}

      <div className='relative flex gap-4 items-center '>
        <input
          ref={inputRef}
          {...field}
          {...props}
          className={`flex w-full  rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-11 ${
            props.className || ''
          }`}
          placeholder={placeholder}
          aria-invalid={isInvalid ? 'true' : 'false'}
          onBlur={() => setSubmitted(true)}
          onFocus={(e) => {
            if (passwordshint) handleFocus()
            if (onFocus) onFocus(e)
          }}
          disabled={isDisabled}
          onChange={(e) => handleChange(e)}
        />

        {passwords && (
          <div
            className='absolute right-4'
            onClick={() => {
              setShowPassword((pre) => !pre)
            }}
          >
            {showPassword ? <FaRegEyeSlash /> : <FaRegEye />}
          </div>
        )}
      </div>
      {
        <ErrorMessage
          name={field.name}
          component='div'
          className='text-xs font-normal text-danger mt-1 ml-1'
        />
      }
    </div>
  )
}

Input.propTypes = {
  field: PropTypes.object.isRequired,
  form: PropTypes.shape({
    touched: PropTypes.object.isRequired,
    errors: PropTypes.object.isRequired,
    setFieldValue: PropTypes.func.isRequired,
    setFieldTouched: PropTypes.func.isRequired,
  }).isRequired,
  label: PropTypes.string,
  required: PropTypes.bool,
  placeholder: PropTypes.string,

  isDisabled: PropTypes.bool,
  uppercase: PropTypes.bool,
  passwords: PropTypes.bool,
  showPassword: PropTypes.bool,
  setShowPassword: PropTypes.func,
  passwordshint: PropTypes.bool,
  autoFocus: PropTypes.bool,
  onFocus: PropTypes.func,
  className: PropTypes.string,
}

export default Input
