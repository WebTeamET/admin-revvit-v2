import React, { Fragment } from 'react'
import Loader from 'components/Loader'
import PropTypes from 'prop-types'

const LoadingSection = ({ isLoading, children }) => {
  return (
    <Fragment>
      {isLoading ? <Loader /> : <Fragment> {children}</Fragment>}
    </Fragment>
  )
}

LoadingSection.propTypes = {
  isLoading: PropTypes.bool.isRequired,
  children: PropTypes.node.isRequired,
}

export default LoadingSection
