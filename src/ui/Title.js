import React, { Fragment, useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate, useParams } from 'react-router-dom'
import PropTypes from 'prop-types'

import { LuSearch, LuPen, LuArrowLeft } from 'react-icons/lu'

const Title = ({
  Serchbox,
  handleAddClick, //eslint-disable-line no-unused-vars
  backBtn,
  customTitle,
  backBtncount,
  createLink,
  showCreateLink,
  beforeSearch,
  onCreate,
  titleClassName = '',
}) => {
  let searchText, setSearchText, handleSearch, placeholder
  if (Serchbox) {
    ;({ searchText, setSearchText, handleSearch, placeholder } = Serchbox)
  }

  const navigate = useNavigate()
  const location = useLocation()
  const params = useParams()
  const [heading, setHeading] = useState('')

  useEffect(() => {
    if (location.pathname) {
      const Head = location.pathname.split('/')
      const charactor = Head.some((element) => /[a-zA-Z]/.test(element))
      if (!charactor) {
        setHeading('')
      } else {
        if (Head[1].includes('-')) {
          const slug = Head[1].replace('-', ' ')
          setHeading(slug)
        } else {
          setHeading(Head[1])
        }
      }
    } else {
      setHeading('')
    }
  }, [params, location.pathname])

  const handleBackNavigation = () => {
    if (backBtncount) {
      navigate(-backBtncount)
    } else {
      navigate(-1)
    }
  }

  // Button base style to match "rounded-lg h-10 px-4"
  const btnBaseClass =
    'inline-flex items-center justify-center whitespace-nowrap text-[14px] font-[500] transition-[all] duration-[200ms] h-[40px] px-[16px] gap-[8px] rounded-[8px] disabled:opacity-50 disabled:pointer-events-none'

  return (
    <Fragment>
      <div className='flex w-full items-center justify-between flex-wrap gap-[12px] mb-[20px]'>
        {/* Title Section */}
        <h1
          className={`text-[24px] text-[#0f172a] capitalize ${titleClassName}`}
        >
          {customTitle ? customTitle : heading}
        </h1>

        {/* Actions Section */}
        <div className='flex items-center flex-wrap gap-[12px]'>
          {beforeSearch}

          {/* Search Box Logic */}
          {Serchbox && (
            <div className='relative'>
              <LuSearch className='absolute left-[12px] top-1/2 -translate-y-1/2 h-[16px] w-[16px] text-[#64748b]' />
              <input
                type='text'
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className='flex border border-[#e2e8f0] px-[12px] py-[8px] pl-[40px] w-[240px] h-[40px] bg-white text-[14px] rounded-[8px] placeholder:text-[#64748b]/[0.6] focus:outline-none focus:ring-[2px] focus:ring-[#ef4444]/[0.1] transition-[all] duration-[200ms]'
                placeholder={placeholder || 'Search...'}
              />
            </div>
          )}

          {/* Action Buttons */}
          <div className='flex items-center gap-[12px]'>
            {showCreateLink &&
              (onCreate ? (
                <button
                  onClick={onCreate}
                  className={`${btnBaseClass} bg-primary text-white hover:bg-primary/[0.9] shadow-[0_4px_6px_-1px_rgba(239,68,68,0.2)]`}
                >
                  <LuPen className='w-[16px] h-[16px]' />
                  Create
                </button>
              ) : (
                <NavLink
                  to={createLink}
                  className={`${btnBaseClass} bg-primary text-white hover:bg-primary/[0.9] shadow-[0_4px_6px_-1px_rgba(239,68,68,0.2)]`}
                >
                  <LuPen className='w-[16px] h-[16px]' />
                  Create
                </NavLink>
              ))}

            {backBtn && (
              <button
                onClick={handleBackNavigation}
                className={`${btnBaseClass} border border-[#e2e8f0] bg-white text-[#0f172a] hover:bg-[#f1f5f9]`}
              >
                <LuArrowLeft className='w-[16px] h-[16px]' />
                <span>Go Back</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </Fragment>
  )
}

Title.propTypes = {
  Serchbox: PropTypes.shape({
    searchText: PropTypes.string.isRequired,
    setSearchText: PropTypes.func.isRequired,
    handleSearch: PropTypes.func.isRequired,
    placeholder: PropTypes.string,
  }),
  handleAddClick: PropTypes.func,
  backBtn: PropTypes.bool,
  customTitle: PropTypes.string,
  backBtncount: PropTypes.number,
  createLink: PropTypes.string,
  showCreateLink: PropTypes.bool,
  beforeSearch: PropTypes.node,
  onCreate: PropTypes.any,
  titleClassName: PropTypes.string,
}

export default Title
