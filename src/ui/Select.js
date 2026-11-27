import React from 'react'
import { ErrorMessage } from 'formik'
import ReactSelect from 'react-select'
import PropTypes from 'prop-types'

const Select = ({
  field,
  form: { touched, errors, setFieldValue },
  onChange,
  placeholder,
  required,
  label,
  className,
  ParentComponentEvent,

  ...props
}) => {
  const onChangeHandlaer = (event) => {
    setFieldValue(field.name, event?.value ?? null)
    if (onChange) {
      onChange(event)
    }
  }

  const onChangeHandlaerForCustom = (event) => {
    ParentComponentEvent(event)
  }

  const colourStyles = {
    control: (base, state) => ({
      ...base,
      background: '#FFFFFF',
      color: '#0f172a',
      borderRadius: '6px',
      borderColor: state.isFocused ? '#e92063' : '#e2e8f0',
      boxShadow: state.isFocused ? '0 0 0 2px rgba(233,32,99,0.2)' : null,
      height: '44px',
      minHeight: '44px',
      fontSize: '14px',
      fontWeight: '400',
      '&:hover': {
        borderColor: '#e92063',
      },
      '@media (max-width: 639px)': {
        height: '44px',
        fontSize: '14px',
      },
    }),
    placeholder: (defaultStyles) => {
      return {
        ...defaultStyles,
        fontSize: '14px',
        fontWeight: 400,
        color: '#64748b',
      }
    },
    option: (styles, { isDisabled, isFocused, isSelected }) => {
      return {
        ...styles,
        borderBottom: 'none',
        borderRadius: 0,
        cursor: 'pointer',
        color: isSelected ? '#FFFFFF' : '#0f172a',
        backgroundColor: isDisabled
          ? '#e92063'
          : isSelected
            ? '#e92063'
            : isFocused
              ? '#f1f5f9'
              : '#FFFFFF',
        '@media (max-width: 639px)': {
          fontSize: '13px',
        },
      }
    },
    menu: (provided) => ({
      ...provided,
      zIndex: 9999,
    }),
    menuPortal: (provided) => ({
      ...provided,
      zIndex: 9999,
    }),
    menuList: (provided) => ({
      ...provided,
      paddingTop: 0,
      paddingBottom: 0,
    }),
    singleValue: (styles) => ({ ...styles, color: '#0f172a' }),
  }

  return (
    <div className={`${className} space-y-2`}>
      {label && (
        <label className='text-sm font-semibold text-foreground flex items-center gap-1'>
          {label}
          {required && <span className='text-primary'>*</span>}
        </label>
      )}
      <ReactSelect
        {...field}
        {...props}
        styles={colourStyles}
        menuPortalTarget={
          typeof document !== 'undefined' ? document.body : null
        }
        placeholder={placeholder}
        classNamePrefix='select'
        onChange={
          field?.name !== 'Province'
            ? (e) => onChangeHandlaer(e)
            : (e) => onChangeHandlaerForCustom(e)
        }
        className={`react-select text-sm font-normal ${
          !!touched[field.name] && !!errors[field.name]
        } ${touched[field.name] && !errors[field.name]} `}
      />
      <ErrorMessage
        name={field.name}
        component='div'
        className='text-xs font-normal text-danger'
      />
    </div>
  )
}

Select.propTypes = {
  field: PropTypes.shape({
    name: PropTypes.string.isRequired,
    value: PropTypes.string,
  }).isRequired,
  form: PropTypes.shape({
    touched: PropTypes.object.isRequired,
    errors: PropTypes.object.isRequired,
    setFieldValue: PropTypes.func.isRequired,
  }).isRequired,
  onChange: PropTypes.func,
  placeholder: PropTypes.string,
  required: PropTypes.bool,
  label: PropTypes.string,
  className: PropTypes.string,
  ParentComponentEvent: PropTypes.func,
}

export default Select
