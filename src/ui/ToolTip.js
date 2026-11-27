import React from 'react'
import { Tooltip } from 'react-tippy'
import PropTypes from 'prop-types'

const ToolTip = ({ children, label }) => {
  return (
    <Tooltip
      title={label}
      position='top'
      trigger='mouseenter'
      className='max-sm:w-full'
    >
      {children}
    </Tooltip>
  )
}

ToolTip.propTypes = {
  children: PropTypes.node.isRequired,
  label: PropTypes.string.isRequired,
}

export default ToolTip
