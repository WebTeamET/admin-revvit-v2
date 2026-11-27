// import React from 'react'
// import { Link } from 'react-router-dom'

// import { Icons } from '../Icons'

// const { RiMenu2Fill } = Icons

// import DropdownUser from './DropdownUser'
// import DropdownNotification from './DropdownNotification'

// // assets
// import Logo from '../../assets/logo/revvit-logo.png'
// import PropTypes from 'prop-types'

// const Header = (props) => {
//   const { setSidebarOpen, sidebarOpen } = props

//   return (
//     <header className='sticky top-0 z-[999] w-full h-[67px] flex bg-gray drop-shadow-1 border-b border-light-gray'>
//       <div className='h-[67px] flex flex-grow items-center lg:justify-end justify-between shadow-2 py-4 px-4 md:px-6 2xl:px-11'>
//         <div className='flex items-center gap-4 lg:hidden'>
//           <button
//             aria-controls='sidebar'
//             onClick={(e) => {
//               e.stopPropagation()
//               setSidebarOpen(!sidebarOpen)
//             }}
//             className='z-[99999] block lg:hidden'
//           >
//             <RiMenu2Fill className='w-6 h-6' />
//           </button>

//           <Link className='block flex-shrink-0 lg:hidden' to='/'>
//             <img src={Logo} alt='Logo' className='w-28 h-8' />
//           </Link>
//         </div>
//         <div className='flex items-center gap-2'>
//           <DropdownNotification />
//           <DropdownUser />
//         </div>
//       </div>
//     </header>
//   )
// }

// Header.propTypes = {
//   setSidebarOpen: PropTypes.func.isRequired,
//   sidebarOpen: PropTypes.bool.isRequired,
// }

// export default Header

import React from 'react'
import { useLocation } from 'react-router-dom'
import PropTypes from 'prop-types'

import { Icons } from 'ui/Icons'

const { RiMenu2Fill } = Icons

import DropdownUser from './DropdownUser'
import DropdownNotification from './DropdownNotification'

const Header = (props) => {
  const { setSidebarOpen, sidebarOpen } = props
  const { pathname } = useLocation()

  // Logic to determine the header title based on path
  const getPageTitle = () => {
    if (pathname === '/') return 'Dashboard'
    const pathParts = pathname.split('/')
    const title = pathParts[1] || ''
    return title.charAt(0).toUpperCase() + title.slice(1).replace(/-/g, ' ')
  }

  return (
    <header className='h-[64px] flex items-center justify-between gap-[16px] px-[24px] bg-white border-b border-[#e2e8f0] shrink-0 sticky top-0 z-[40]'>
      {/* Left Section: Mobile Toggle & Title */}
      <div className='flex items-center gap-[16px]'>
        <button
          aria-controls='sidebar'
          onClick={(e) => {
            e.stopPropagation()
            setSidebarOpen(!sidebarOpen)
          }}
          className='block lg:hidden p-[4px] text-[#64748b] hover:bg-[#f1f5f9] rounded-[8px] transition-[all] duration-[200ms]'
        >
          <RiMenu2Fill className='w-[24px] h-[24px]' />
        </button>

        <h2 className='text-[16px] font-[700] text-[#0f172a] hidden sm:block'>
          {getPageTitle()}
        </h2>
      </div>

      {/* Right Section: Search & Dropdowns */}
      <div className='flex items-center gap-[8px]'>
        {/* Search Bar (New Element) */}
        <div className='relative hidden md:block'>
          {/* <LuSearch className="absolute left-[12px] top-1/2 -translate-y-1/2 h-[16px] w-[16px] text-[#94a3b8]" />
          <input 
            type="text"
            className="flex px-[12px] py-[8px] pl-[36px] w-[224px] h-[36px] bg-[#f1f5f9]/[0.5] border-0 text-[14px] rounded-[12px] placeholder:text-[#94a3b8]/[0.6] focus:outline-none focus:ring-[2px] focus:ring-[#ef4444]/[0.1] transition-[all] duration-[200ms]" 
            placeholder="Search anything..."
          /> */}
        </div>

        {/* Notifications */}
        <div className='relative'>
          {/* Note: I'm keeping your component for logic, 
              but you should update the trigger inside DropdownNotification 
              to match the bell button design below if it doesn't already. */}
          <DropdownNotification />

          {/* Static design version for reference if you want to replace component content:
          <button className="relative p-[10px] rounded-[12px] hover:bg-[#f1f5f9] transition-[all] duration-[200ms] text-[#64748b] hover:text-[#0f172a]">
            <LuBell className="h-[18px] w-[18px]" />
            <span className="absolute top-[8px] right-[8px] w-[8px] h-[8px] bg-[#ef4444] rounded-full border-[2px] border-white"></span>
          </button> 
          */}
        </div>

        {/* User Profile */}
        <div className='flex items-center'>
          <DropdownUser />

          {/* Logic reference: The trigger inside DropdownUser should look like this:
          <button className="flex items-center gap-[8px] p-[6px] rounded-[12px] hover:bg-[#f1f5f9] transition-[all] duration-[200ms]">
            <div className="w-[32px] h-[32px] rounded-full bg-[#ef4444] flex items-center justify-center">
              <span className="text-[12px] font-[700] text-white">AD</span>
            </div>
          </button>
          */}
        </div>
      </div>
    </header>
  )
}

Header.propTypes = {
  setSidebarOpen: PropTypes.func.isRequired,
  sidebarOpen: PropTypes.bool.isRequired,
}

export default Header
