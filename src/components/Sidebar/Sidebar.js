import React, { Fragment, useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import PropTypes from 'prop-types'

import SidebarLinkGroup from './SidebarLinkGroup'
import Logo from 'assets/logo/sidebar-logo.png'

import {
  LuHome,
  LuCar,
  LuUsers,
  LuWarehouse,
  LuSettings,
  LuMegaphone,
  LuChevronDown,
  LuChevronUp,
  LuSend,
  LuWrench,
  LuSmartphone,
  LuBarChart2,
  LuFileText,
  LuTrophy,
  LuShoppingCart,
  LuFlag,
  LuHeadphones,
} from 'react-icons/lu'

const Sidebar = ({ sidebarOpen, setSidebarOpen }) => {
  const location = useLocation()
  const { pathname } = location

  const trigger = useRef(null)
  const sidebar = useRef(null)

  const storedSidebarExpanded = localStorage.getItem('sidebar-expanded')
  const [sidebarExpanded, setSidebarExpanded] = useState(
    storedSidebarExpanded === null ? false : storedSidebarExpanded === 'true',
  )
  const closeMenu = () => {
    // setOpenMenu(null)
  }
  useEffect(() => {
    const clickHandler = ({ target }) => {
      if (!sidebar.current || !trigger.current) return
      if (
        !sidebarOpen ||
        sidebar.current.contains(target) ||
        trigger.current.contains(target)
      )
        return
      setSidebarOpen(false)
    }
    document.addEventListener('click', clickHandler)
    return () => document.removeEventListener('click', clickHandler)
  }, [sidebarOpen])

  useEffect(() => {
    const keyHandler = ({ keyCode }) => {
      if (!sidebarOpen || keyCode !== 27) return
      setSidebarOpen(false)
    }
    document.addEventListener('keydown', keyHandler)
    return () => document.removeEventListener('keydown', keyHandler)
  }, [sidebarOpen])

  useEffect(() => {
    localStorage.setItem('sidebar-expanded', sidebarExpanded.toString())
    if (sidebarExpanded) {
      document.querySelector('body')?.classList.add('sidebar-expanded')
    } else {
      document.querySelector('body')?.classList.remove('sidebar-expanded')
    }
  }, [sidebarExpanded])

  const vehicleMenuLinks = [
    { to: '/vehicle/all', label: 'All' },
    { to: '/vehicle/draft', label: 'Draft' },
    { to: '/vehicle/parking', label: 'Parking' },
    { to: '/vehicle/live', label: 'Live' },
    { to: '/vehicle/buy-it-now', label: 'Buy It Now' },
    { to: '/vehicle/schedule', label: 'Scheduled' },
    { to: '/vehicle/pending', label: 'Pending' },
    { to: '/vehicle/closed', label: 'Closed' },
    { to: '/vehicle/sold', label: 'Sold' },
  ]
  const userMenuLinks = [
    { to: '/user/all', label: 'All' },
    { to: '/user/pending', label: 'Pending' },
    { to: '/user/role-change-requests', label: 'Requests to switch roles' },
    {
      to: '/user/share-inventory-requests',
      label: 'Requests to share inventory',
    },
    { to: '/user/share-inventory-list', label: 'Shared Inventories' },
    { to: '/user/seller', label: 'Sellers' },
    { to: '/user/buyer', label: 'Buyers' },
  ]
  const inventoryMenuLinks = [
    { to: '/inventory/active', label: 'Active inventory' },
    { to: '/inventory/sold', label: 'Sold' },
    { to: '/inventory/export-pipeline', label: 'Export pipeline' },
    { to: '/inventory/canadian-sales', label: 'Canadian sales' },
    { to: '/inventory/work-approvals', label: 'Work approvals' },
    { to: '/inventory/payments-release', label: 'Payments & release' },
    { to: '/inventory/reports', label: 'Reports' },
    { to: '/inventory/settings', label: 'Settings' },
  ]
  const settingMenuLinks = [
    { to: '/setting/offer-time', label: 'Offer Timeframe' },
    { to: '/setting/tax/all', label: 'Tax Configuration' },
    { to: '/setting/template/all', label: 'Email Template' },
    { to: '/setting/default-buyer-fee', label: 'Default Buyer Fee' },
    { to: '/setting/terms/all', label: 'Terms & Conditions' },
    { to: '/setting/options/all', label: 'Options List' },
  ]

  // Helper for active class logic
  const navItemClass = (isActive) =>
    `w-full flex items-center gap-[12px] px-[14px] py-[10px] rounded-[12px] text-[14px] font-[300] transition-[all] duration-[200ms] ` +
    (isActive
      ? 'bg-[#e92063] text-[#ffffff] shadow-md shadow-[#e92063]/[0.25]'
      : 'text-[#ffffff]/[0.7] hover:bg-[#ffffff]/[0.1] hover:text-[#ffffff]')

  const subNavItemClass = (isActive) =>
    `w-full flex items-center gap-[10px] px-[12px] py-[8px] rounded-[12px] text-[14px] font-[300] transition-[all] duration-[200ms] ` +
    (isActive
      ? 'bg-[#e92063] text-[#ffffff] shadow-md shadow-[#e92063]/[0.25]'
      : 'text-[#ffffff]/[0.7] hover:bg-[#ffffff]/[0.1] hover:text-[#ffffff]')

  return (
    <aside
      ref={sidebar}
      className={`fixed lg:static left-0 top-0 z-[999] flex h-screen w-[272px] flex-col bg-[#171c26] border-r border-[#ffffff]/[0.1] transition-transform duration-300 ease-linear lg:translate-x-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className='px-6 py-4 border-b border-[#ffffff]/[0.1]'>
        <NavLink to='/'>
          <img src={Logo} alt='Revvit' className='h-8 object-contain' />
        </NavLink>
      </div>

      <nav
        className='flex-1 py-[8px] px-[10px] overflow-y-auto no-scrollbar'
        style={{ scrollbarWidth: 'none' }}
      >
        <div className='flex flex-col gap-[2px]'>
          <NavLink to='/' onClick={() => setSidebarOpen(false)}>
            {({ isActive }) => (
              <div className={navItemClass(isActive)}>
                <LuHome className='w-[18px] h-[18px] shrink-0' />
                <span className='flex-1 text-left'>Home</span>
              </div>
            )}
          </NavLink>

          <SidebarLinkGroup
            activeCondition={pathname.includes('vehicle')}
            closeMenu={closeMenu}
          >
            {(handleClick, open) => (
              <Fragment>
                <button
                  className={navItemClass(pathname.includes('vehicle'))}
                  onClick={(e) => {
                    e.preventDefault()
                    sidebarExpanded ? handleClick() : setSidebarExpanded(true)
                  }}
                >
                  <LuCar className='w-[18px] h-[18px] shrink-0' />
                  <span className='flex-1 text-left'>Vehicles</span>
                  {open ? (
                    <LuChevronUp className='w-[16px] h-[16px]' />
                  ) : (
                    <LuChevronDown className='w-[16px] h-[16px]' />
                  )}
                </button>
                <div
                  className={`overflow-hidden transition-all duration-200 ${!open && 'max-h-0'}`}
                >
                  <div className='ml-[20px] mt-[4px] mb-[4px] space-y-[1px] border-l-[2px] border-[#ffffff]/[0.15] pl-[12px]'>
                    {vehicleMenuLinks.map((link, i) => (
                      <NavLink
                        key={i}
                        to={link.to}
                        onClick={() => setSidebarOpen(false)}
                      >
                        {({ isActive }) => (
                          <div className={subNavItemClass(isActive)}>
                            <span
                              className={`w-[6px] h-[6px] rounded-full shrink-0 ${isActive ? 'bg-[#ffffff]' : 'bg-[#e92063]'}`}
                            ></span>
                            <span>{link.label}</span>
                          </div>
                        )}
                      </NavLink>
                    ))}
                  </div>
                </div>
              </Fragment>
            )}
          </SidebarLinkGroup>

          {/* Users Group */}
          <SidebarLinkGroup
            activeCondition={pathname.includes('user')}
            closeMenu={closeMenu}
          >
            {(handleClick, open) => (
              <Fragment>
                <button
                  className={navItemClass(pathname.includes('user'))}
                  onClick={(e) => {
                    e.preventDefault()
                    sidebarExpanded ? handleClick() : setSidebarExpanded(true)
                  }}
                >
                  <LuUsers className='w-[18px] h-[18px] shrink-0' />
                  <span className='flex-1 text-left'>Users</span>
                  {open ? (
                    <LuChevronUp className='w-[16px] h-[16px]' />
                  ) : (
                    <LuChevronDown className='w-[16px] h-[16px]' />
                  )}
                </button>
                <div className={`overflow-hidden ${!open && 'hidden'}`}>
                  <div className='ml-[20px] mt-[4px] mb-[4px] space-y-[1px] border-l-[2px] border-[#ffffff]/[0.15] pl-[12px]'>
                    {userMenuLinks.map((link, i) => (
                      <NavLink
                        key={i}
                        to={link.to}
                        onClick={() => setSidebarOpen(false)}
                      >
                        {({ isActive }) => (
                          <div className={subNavItemClass(isActive)}>
                            <span
                              className={`w-[6px] h-[6px] rounded-full shrink-0 ${isActive ? 'bg-[#ffffff]' : 'bg-[#e92063]'}`}
                            ></span>
                            <span>{link.label}</span>
                          </div>
                        )}
                      </NavLink>
                    ))}
                  </div>
                </div>
              </Fragment>
            )}
          </SidebarLinkGroup>

          {/* Inventory Group */}
          <SidebarLinkGroup
            activeCondition={pathname.startsWith('/inventory')}
            closeMenu={closeMenu}
          >
            {(handleClick, open) => (
              <Fragment>
                <button
                  className={navItemClass(pathname.startsWith('/inventory'))}
                  onClick={(e) => {
                    e.preventDefault()
                    if (!sidebarExpanded) {
                      setSidebarExpanded(true)
                    }
                    handleClick()
                  }}
                >
                  <LuWarehouse className='w-[18px] h-[18px] shrink-0' />
                  <span className='flex-1 text-left'>Inventory</span>
                  {open ? (
                    <LuChevronUp className='w-[16px] h-[16px]' />
                  ) : (
                    <LuChevronDown className='w-[16px] h-[16px]' />
                  )}
                </button>
                <div className={`overflow-hidden ${!open && 'hidden'}`}>
                  <div className='ml-[20px] mt-[4px] mb-[4px] space-y-[1px] border-l-[2px] border-[#ffffff]/[0.15] pl-[12px]'>
                    {inventoryMenuLinks.map((link, i) => (
                      <NavLink
                        key={i}
                        to={link.to}
                        onClick={() => setSidebarOpen(false)}
                      >
                        {({ isActive }) => (
                          <div className={subNavItemClass(isActive)}>
                            <span
                              className={`w-[6px] h-[6px] rounded-full shrink-0 ${isActive ? 'bg-[#ffffff]' : 'bg-[#e92063]'}`}
                            ></span>
                            <span>{link.label}</span>
                          </div>
                        )}
                      </NavLink>
                    ))}
                  </div>
                </div>
              </Fragment>
            )}
          </SidebarLinkGroup>

          {/* Settings Group */}
          <SidebarLinkGroup
            activeCondition={pathname.startsWith('/setting')}
            closeMenu={closeMenu}
          >
            {(handleClick, open) => (
              <Fragment>
                <button
                  className={navItemClass(pathname.startsWith('/setting'))}
                  onClick={(e) => {
                    e.preventDefault()
                    sidebarExpanded ? handleClick() : setSidebarExpanded(true)
                  }}
                >
                  <LuSettings className='w-[18px] h-[18px] shrink-0' />
                  <span className='flex-1 text-left'>Settings</span>
                  {open ? (
                    <LuChevronUp className='w-[16px] h-[16px]' />
                  ) : (
                    <LuChevronDown className='w-[16px] h-[16px]' />
                  )}
                </button>
                <div className={`overflow-hidden ${!open && 'hidden'}`}>
                  <div className='ml-[20px] mt-[4px] mb-[4px] space-y-[1px] border-l-[2px] border-[#ffffff]/[0.15] pl-[12px]'>
                    {settingMenuLinks.map((link, i) => (
                      <NavLink
                        key={i}
                        to={link.to}
                        onClick={() => setSidebarOpen(false)}
                      >
                        {({ isActive }) => (
                          <div className={subNavItemClass(isActive)}>
                            <span
                              className={`w-[6px] h-[6px] rounded-full shrink-0 ${isActive ? 'bg-[#ffffff]' : 'bg-[#e92063]'}`}
                            ></span>
                            <span>{link.label}</span>
                          </div>
                        )}
                      </NavLink>
                    ))}
                  </div>
                </div>
              </Fragment>
            )}
          </SidebarLinkGroup>

          {/* Single Links */}
          <NavLink to='/announcement/all' onClick={() => setSidebarOpen(false)}>
            {({ isActive }) => (
              <div className={navItemClass(isActive)}>
                <LuMegaphone className='w-[18px] h-[18px] shrink-0' />
                <span className='flex-1 text-left'>Announcements</span>
              </div>
            )}
          </NavLink>

          <NavLink to='/sales-report' onClick={() => setSidebarOpen(false)}>
            {({ isActive }) => (
              <div className={navItemClass(isActive)}>
                <LuBarChart2 className='w-[18px] h-[18px] shrink-0' />
                <span className='flex-1 text-left'>Sales Reports</span>
              </div>
            )}
          </NavLink>

          <NavLink to='/vehicle-report' onClick={() => setSidebarOpen(false)}>
            {({ isActive }) => (
              <div className={navItemClass(isActive)}>
                <LuFileText className='w-[18px] h-[18px] shrink-0' />
                <span className='flex-1 text-left'>Car Reports</span>
              </div>
            )}
          </NavLink>

          <NavLink to='/top-sellers' onClick={() => setSidebarOpen(false)}>
            {({ isActive }) => (
              <div className={navItemClass(isActive)}>
                <LuTrophy className='w-[18px] h-[18px] shrink-0' />
                <span className='flex-1 text-left'>Top Sellers</span>
              </div>
            )}
          </NavLink>

          <NavLink to='/top-buyers' onClick={() => setSidebarOpen(false)}>
            {({ isActive }) => (
              <div className={navItemClass(isActive)}>
                <LuShoppingCart className='w-[18px] h-[18px] shrink-0' />
                <span className='flex-1 text-left'>Top Buyers</span>
              </div>
            )}
          </NavLink>

          <NavLink
            to='/send-notification'
            onClick={() => setSidebarOpen(false)}
          >
            {({ isActive }) => (
              <div className={navItemClass(isActive)}>
                <LuSend className='w-[18px] h-[18px] shrink-0' />
                <span className='flex-1 text-left'>Send Notifications</span>
              </div>
            )}
          </NavLink>

          <NavLink to='/maintenance' onClick={() => setSidebarOpen(false)}>
            {({ isActive }) => (
              <div className={navItemClass(isActive)}>
                <LuWrench className='w-[18px] h-[18px] shrink-0' />
                <span className='flex-1 text-left'>Maintenance</span>
              </div>
            )}
          </NavLink>

          <NavLink to='/app-version' onClick={() => setSidebarOpen(false)}>
            {({ isActive }) => (
              <div className={navItemClass(isActive)}>
                <LuSmartphone className='w-[18px] h-[18px] shrink-0' />
                <span className='flex-1 text-left'>App Version</span>
              </div>
            )}
          </NavLink>

          <NavLink to='/feature-flags' onClick={() => setSidebarOpen(false)}>
            {({ isActive }) => (
              <div className={navItemClass(isActive)}>
                <LuFlag className='w-[18px] h-[18px] shrink-0' />
                <span className='flex-1 text-left'>Feature Flags</span>
              </div>
            )}
          </NavLink>

          <NavLink to='/contact-support' onClick={() => setSidebarOpen(false)}>
            {({ isActive }) => (
              <div
                className={navItemClass(
                  isActive || pathname.startsWith('/contact-support'),
                )}
              >
                <LuHeadphones className='w-[18px] h-[18px] shrink-0' />
                <span className='flex-1 text-left'>Contact Support</span>
              </div>
            )}
          </NavLink>
        </div>
      </nav>
    </aside>
  )
}

Sidebar.propTypes = {
  sidebarOpen: PropTypes.bool.isRequired,
  setSidebarOpen: PropTypes.func.isRequired,
}

export default Sidebar
