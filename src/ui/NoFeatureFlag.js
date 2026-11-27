import React from 'react'
import PropTypes from 'prop-types'
import { FaFlag } from 'react-icons/fa'

const NoFeatureFlag = ({
  title = 'No Feature Flags Available',
  message = 'There are currently no feature flags available.',
  onClearSearch,
  className = '',
}) => {
  return (
    <div
      className={`bg-white rounded-2xl border border-gray/10 p-8 md:p-12 text-center flex flex-col items-center justify-center shadow-sm ${className}`}
    >
      <div className='w-14 h-14 rounded-2xl bg-grey-200/70 text-grey-400 flex items-center justify-center text-2xl mb-4'>
        <FaFlag />
      </div>
      <h3 className='text-lg md:text-xl font-bold text-gray-800 mb-1'>
        {title}
      </h3>
      {message && (
        <p className='text-sm text-gray/60 max-w-md mx-auto'>{message}</p>
      )}
      {onClearSearch && (
        <button
          type='button'
          onClick={onClearSearch}
          className='mt-4 px-4 py-2 bg-primary text-white text-xs font-semibold rounded-lg hover:bg-primary/90 transition-colors'
        >
          Clear Search
        </button>
      )}
    </div>
  )
}

NoFeatureFlag.propTypes = {
  title: PropTypes.string,
  message: PropTypes.string,
  onClearSearch: PropTypes.func,
  className: PropTypes.string,
}

export default NoFeatureFlag
