import React, { useRef } from 'react'
import Toast from 'ui/Toast'
import PropTypes from 'prop-types'

const CopyToClipboard = ({ children }) => {
  const textRef = useRef(null)

  const copyText = () => {
    const text = textRef.current.innerText

    navigator.clipboard
      .writeText(text)
      .then(() =>
        Toast({
          type: 'success',
          message: 'VIN copied to clipboard',
        }),
      )
      .catch(() =>
        Toast({
          type: 'error',
          message: 'Failed to copy text',
        }),
      )
  }

  return (
    <span className='cursor-pointer' onClick={copyText} ref={textRef}>
      {children}
    </span>
  )
}

CopyToClipboard.propTypes = {
  children: PropTypes.node.isRequired,
}

export default CopyToClipboard
