import React from 'react'
import { ErrorMessage } from 'formik'
import PropTypes from 'prop-types'

const RadioInput = ({
  field,
  form: { touched, errors },
  label,
  options,
  required,
  disabled,
  ...props
}) => {
  const isInvalid = !!touched[field.name] && !!errors[field.name]

  return (
    <div className='w-full space-y-2'>
      <label className='text-sm font-[700] text-muted-foreground flex items-center gap-1'>
        {label}
        {required && <span className='text-primary'>*</span>}
      </label>
      <div className='flex items-center sm:justify-start flex-wrap gap-2'>
        {options.map((option) => (
          <div key={option.value}>
            <input
              type='radio'
              {...field}
              {...props}
              value={option.value}
              checked={field.value === option.value}
              className='hidden'
              id={`radio-${field.name}-${option.value}`}
              disabled={disabled}
              aria-invalid={isInvalid ? 'true' : 'false'}
            />
            <label
              htmlFor={`radio-${field.name}-${option.value}`}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all cursor-pointer inline-flex items-center justify-center ${
                field.value === option.value
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-card text-foreground border-border hover:bg-muted'
              }`}
            >
              <span>{option.label}</span>
            </label>
          </div>
        ))}
      </div>
      <ErrorMessage
        name={field.name}
        component='div'
        className='text-xs font-normal text-danger'
      />
    </div>
  )
}

RadioInput.propTypes = {
  field: PropTypes.shape({
    name: PropTypes.string.isRequired,
    value: PropTypes.string.isRequired,
  }).isRequired,
  form: PropTypes.shape({
    touched: PropTypes.object.isRequired,
    errors: PropTypes.object.isRequired,
  }).isRequired,
  label: PropTypes.string,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    }),
  ).isRequired,
  required: PropTypes.bool,
  disabled: PropTypes.bool,
}

export default RadioInput
