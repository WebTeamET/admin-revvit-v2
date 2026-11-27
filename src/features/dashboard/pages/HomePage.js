import React, { Fragment, useEffect, useState } from 'react'
import DataTable from 'react-data-table-component'
import { NavLink, useNavigate } from 'react-router-dom'

import { usersApi } from 'features/users'
import { vehiclesApi } from 'features/vehicles'
import { handleRequestError } from 'utils/handleRequestError'

import Toast from 'ui/Toast'
import DeleteUpdateModal from 'ui/DeleteUpdateModal'
import ToolTip from 'ui/ToolTip'
import LoadingSection from 'ui/LoadingSection'
import CopyToClipboard from 'utils/copyVinToClipboard'

import { Icons } from 'ui/Icons'
import {
  LuActivity,
  LuArrowUpRight,
  LuCar,
  LuCircle,
  LuClock,
  LuPencil,
  LuShoppingCart,
  LuUsers,
  LuUserCheck,
  LuRepeat,
  LuShare2,
  LuLayers,
  LuDollarSign,
  LuZap,
  LuArrowDownRight,
} from 'react-icons/lu'
import { renderStatusPill } from 'utils/statusStyles/statusStyles'
import DashboardChart from 'components/chart/chart'
import DashboardHeader from '../../../pages/Home/views/DashboardHeader'
import { exportDashboardData } from 'utils/exportUtils/exportUtils'

const { FaCar, FaRegEye, FiChevronDown } = Icons

const Home = () => {
  const navigate = useNavigate()

  const columnsPendingUsers = [
    {
      name: 'Email',
      sortable: true,
      selector: ({ email }) => email,
      cell: ({ email }) => (
        <ToolTip label={email}>
          <span title={email} className='lowercase text-xs truncate'>
            {email}
          </span>
        </ToolTip>
      ),
    },
    {
      name: 'Phone',
      sortable: true,
      selector: ({ phone }) => phone,
      cell: ({ phone }) => (
        <span title={phone} className='text-xs'>
          {phone}
        </span>
      ),
    },
    {
      name: 'Date',
      selector: (row) => row.created_at,
      sortable: true,
      cell: (row) => (
        <span className='text-[#64748b] text-xs'>
          {formatTableDate(row.created_at)}
        </span>
      ),
    },
    {
      name: 'Actions',
      sortable: false,
      cell: (row) => (
        <div className='flex flex-wrap justify-center items-center gap-2'>
          <button
            onClick={() => userEditModalhandler(row._id)}
            className='btn-primary-a'
          >
            {row.is_admin_verified ? 'Reject' : 'Approve'}
          </button>
          <ToolTip label='View'>
            <NavLink
              to={`/user/view/${row._id}`}
              className='inline-block px-1 py-1 duration-300 ease-linear delay-150 rounded-full'
            >
              <FaRegEye size={16} />
            </NavLink>
          </ToolTip>
        </div>
      ),
    },
  ]

  const columnsLatestVehicles = [
    {
      name: 'VIN',
      sortable: true,
      selector: ({ vin_number }) => vin_number,
      cell: ({ vin_number }) => (
        <ToolTip label={vin_number}>
          <CopyToClipboard>
            <span className='text-xs truncate'>{vin_number}</span>
          </CopyToClipboard>
        </ToolTip>
      ),
    },

    {
      name: 'Make',
      sortable: true,
      selector: ({ make }) => make,
      cell: ({ make }) => <span className='text-xs'>{make}</span>,
    },
    {
      name: 'Model',
      sortable: true,
      cell: ({ model }) => <span className='text-xs'>{model}</span>,
    },
    {
      name: 'Year',
      sortable: true,
      cell: ({ year }) => <span className='text-xs'>{year}</span>,
    },
    {
      name: 'Status',
      sortable: true,
      cell: (row) => renderStatusPill(row.status),
    },

    {
      name: 'Actions',
      sortable: false,
      cell: (row) => (
        <ToolTip label='View'>
          <NavLink
            to={`/vehicle/view/${row._id}`}
            className='px-1 py-1 w-7 h-7 duration-300 flex items-center justify-center ease-linear delay-150 rounded-full'
          >
            <FaRegEye />
          </NavLink>
        </ToolTip>
      ),
    },
  ]

  const [loading, setLoading] = useState(true)
  const [deskBordDetais, setDeskBordDetais] = useState({})
  const [userCount, setUserCount] = useState(0)
  const [userList, setUserList] = useState([])
  const [vehicleList, setVehicleList] = useState([])
  const [updateUserModel, setUpdateUserModel] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [userDataLoading, setUserDataLoading] = useState(true)
  const [vehicleDataLoading, setVehicleDataLoading] = useState(true)
  const [kpis, setKpis] = useState(null)

  const [toDate, setToDate] = useState(null)
  const [fromDate, setFromDate] = useState(null)
  const [systemRevenue, setSystemRevenue] = useState(null)
  const [systemRevenueLoading, setSystemRevenueLoading] = useState(true)

  const formatTableDate = (dateString) => {
    if (!dateString) return ''

    const date = new Date(dateString)

    // Returns format: "Apr 1, 2026"
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const [statusData, setStatusData] = useState([])

  useEffect(() => {
    const fetchStatusStats = async () => {
      try {
        const response = await vehiclesApi.statusStats(fromDate, toDate)
        if (response.data.success) {
          setStatusData(response.data.data)
        }
      } catch (error) {
        console.error('Error fetching status stats', error)
      } finally {
        setLoading(false)
      }
    }

    fetchStatusStats()
  }, [fromDate, toDate])

  const [weeklyData, setWeeklyData] = useState([])

  useEffect(() => {
    const fetchWeeklyStats = async () => {
      try {
        const response = await vehiclesApi.weeklyCompare()
        if (response.data.success) {
          setWeeklyData(response.data.data)
        }
      } catch (error) {
        console.error('Error fetching weekly stats', error)
      } finally {
        setLoading(false)
      }
    }

    fetchWeeklyStats()
  }, [])

  const [chartData, setChartData] = useState([])
  const [trend, setTrend] = useState('')

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await vehiclesApi.revenue(fromDate, toDate)
        if (response.data.success) {
          setChartData(response.data.data)
          setTrend(response.data.trend)
        }
      } catch (error) {
        console.error('Error fetching stats', error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [fromDate, toDate])

  const [sellers, setSellers] = useState([])

  useEffect(() => {
    const fetchTopSellers = async () => {
      try {
        const response = await vehiclesApi.topSeller(fromDate, toDate)
        if (response.data.success) {
          setSellers(response.data.data)
        }
      } catch (error) {
        console.error('Error fetching top sellers', error)
      } finally {
        setLoading(false)
      }
    }
    fetchTopSellers()
  }, [toDate, fromDate])

  const fetchVehiclelist = async () => {
    try {
      const response = await vehiclesApi.dashboardDetails(fromDate, toDate)

      if (response.data.success) {
        setDeskBordDetais(response.data.vehicleDetails)
        setKpis(response.data.kpis)
      }
      setLoading(false)
    } catch (error) {
      setLoading(false)
      handleRequestError(error)
    }
  }

  const fetchUserlist = async () => {
    try {
      const response = await usersApi.count(fromDate, toDate)

      if (response.data.success) {
        setUserCount(response.data.count)
      }

      setLoading(false)
    } catch (error) {
      setLoading(false)
      handleRequestError(error)
    }
  }
  const latestPendingUsersData = async () => {
    setUserDataLoading(true)
    try {
      const response = await usersApi.latest()
      setUserList(response.data.userList)

      setUserDataLoading(false)
    } catch (error) {
      setUserDataLoading(false)
      handleRequestError(error)
    }
  }
  const latestVehiclesData = async () => {
    setVehicleDataLoading(true)
    try {
      const response = await vehiclesApi.latest()
      setVehicleList(response.data.vehicleList)

      setVehicleDataLoading(false)
    } catch (error) {
      setVehicleDataLoading(false)
      handleRequestError(error)
    }
  }
  useEffect(() => {
    fetchVehiclelist()
    fetchUserlist()
    latestPendingUsersData()
    latestVehiclesData()
  }, [fromDate, toDate])

  const userEditModalhandler = async (userid) => {
    setUpdateUserModel(userid)
  }
  const closeModal = () => {
    setUpdateUserModel('')
  }
  const submitedithandler = async () => {
    setIsLoading(true)
    try {
      const response = await usersApi.updateVerification(updateUserModel)

      latestPendingUsersData()
      Toast({
        message:
          response.data.message ||
          'User verification status updated successfully',
        type: 'success',
      })
      setIsLoading(false)
      setLoading(false)
      setUpdateUserModel(false)
    } catch (error) {
      setIsLoading(false)
      setLoading(false)
      setUpdateUserModel(false)
      handleRequestError(error)
    }
  }

  const userItemsData = [
    {
      icon: <LuUsers color='white' />,
      iconBackground: 'white',
      value:
        userCount?.totalCount ??
        (userCount?.buyerCount || 0) + (userCount?.sellerCount || 0),
      label: 'All Users',
      to: '/user/all',
      highlight: true,
    },
    {
      icon: <LuUsers />,
      iconBackground: '',
      value: userCount?.sellerCount || 0,
      label: 'Sellers',
      to: '/user/seller',
    },
    {
      icon: <LuUsers />,
      iconBackground: '',
      value: userCount?.buyerCount || 0,
      label: 'Buyers',
      to: '/user/buyer',
    },
    {
      icon: <LuUserCheck />,
      iconBackground: '',
      value: userCount?.pendingCount ?? userList?.length ?? 0,
      label: 'Pending Users',
      to: '/user/pending',
    },
    {
      icon: <LuRepeat />,
      iconBackground: '',
      value: userCount?.roleSwitchCount || 0,
      label: 'Role Switch',
      to: '/user/role-change-requests',
    },
    {
      icon: <LuShare2 />,
      iconBackground: '',
      value: userCount?.shareInventoryCount || 0,
      label: 'Share Inventory Req',
      to: '/user/share-inventory-requests',
    },
    {
      icon: <LuLayers />,
      iconBackground: '',
      value: userCount?.sharedInventoryCount || 0,
      label: 'Shared Inventories',
      to: '/user/share-inventory-list',
    },
  ]

  const vehicleItemsData = [
    {
      icon: <LuCar color='white' />,
      iconBackground: 'white',
      value: deskBordDetais?.total || 0,
      label: 'All Vehicles',
      to: '/vehicle/all',
      highlight: true,
    },
    {
      icon: <LuPencil />,
      iconBackground: '',
      value:
        deskBordDetais?.statuses?.find((status) => status.status === 'draft')
          ?.count || 0,
      label: 'Draft Vehicles',
      to: '/vehicle/draft',
    },
    {
      icon: <LuCar />,
      iconBackground: '',
      value:
        deskBordDetais?.statuses?.find((status) => status.status === 'parking')
          ?.count || 0,
      label: 'Parking Vehicles',
      to: '/vehicle/parking',
    },
    {
      icon: <LuActivity />,
      iconBackground: '',
      value:
        deskBordDetais?.statuses?.find((status) => status.status === 'live')
          ?.count || 0,
      label: 'Live Vehicles',
      to: '/vehicle/live',
    },
    {
      icon: <LuClock />,
      iconBackground: '',
      value:
        deskBordDetais?.statuses?.find(
          (status) => status.status === 'buy_it_now',
        )?.count || 0,
      label: 'Buy It Now Vehicles',
      to: '/vehicle/buy-it-now',
    },
    {
      icon: <FaCar />,
      iconBackground: '',
      value:
        deskBordDetais?.statuses?.find(
          (status) => status.status === 'scheduled',
        )?.count || 0,
      label: 'Scheduled Vehicles',
      to: '/vehicle/schedule',
    },
    {
      icon: <LuClock />,
      iconBackground: '',
      value:
        deskBordDetais?.statuses?.find((status) => status.status === 'pending')
          ?.count || 0,
      label: 'Pending Vehicles',
      to: '/vehicle/pending',
    },
    {
      icon: <LuCircle />,
      iconBackground: '',
      value:
        deskBordDetais?.statuses?.find((status) => status.status === 'closed')
          ?.count || 0,
      label: 'Closed Vehicles',
      to: '/vehicle/closed',
    },
    {
      icon: <LuShoppingCart color='white' />,
      iconBackground: '',
      value:
        deskBordDetais?.statuses?.find((status) => status.status === 'sold')
          ?.count || 0,
      label: 'Sold Vehicles',
      to: '/vehicle/sold',
      highlight: true,
    },
  ]

  const itemsData = [...userItemsData, ...vehicleItemsData]

  const renderStatCard = (item, index) => (
    <div
      key={index}
      onClick={() => item.to && navigate(item.to)}
      className={`p-[20px] border border-[#fbeff3] rounded-[16px] ${item.highlight ? 'bg-[#ea3570]' : 'bg-[#fdf7f9]'} ${item.to ? 'cursor-pointer' : ''} transition-[all] duration-[300ms] hover:shadow-[0_10px_25px_-5px_rgba(0,0,0,0.1)] hover:translate-y-[-4px]`}
    >
      <div className='flex items-center justify-between mb-[12px]'>
        <div
          className={`w-[36px] h-[36px] rounded-[12px] flex items-center justify-center bg-[#ef4444]/[0.1] text-[#ef4444] ${item.iconBackground}`}
        >
          <span className='text-[18px]'>{item.icon}</span>
        </div>
      </div>

      <div className='flex flex-col'>
        <p
          className={`text-[24px] font-[800] ${item.highlight ? 'text-white' : 'text-[#0f172a]'} leading-[1.1]`}
        >
          {item.value}
        </p>
        <p
          className={`text-[11px] font-[500] mt-[2px] uppercase tracking-[0.05em] ${item?.highlight ? 'text-white' : 'text-[#64748b]'}`}
        >
          {item.label}
        </p>
      </div>
    </div>
  )

  const kpiCards = [
    {
      label: 'REVENUE (MTD)',
      value: kpis?.revenue?.value || '$0.0',
      // trend: kpis?.revenue?.trend || '0%',
      icon: <LuDollarSign />,
      isDollar: true,
    },
    {
      label: 'CONVERSION RATE',
      value: kpis?.conversionRate?.value || '0.0%',
      // trend: kpis?.conversionRate?.trend || '0%',
      icon: <LuActivity />,
      isConversion: true,
    },
    {
      label: 'AVG DAYS TO SELL',
      value: kpis?.avgDaysToSell?.value || '0.0',
      // trend: kpis?.avgDaysToSell?.trend || '0%',
      icon: <LuClock />,
      isDays: true,
    },
    {
      label: 'AVG SALE PRICE',
      value: kpis?.avgSalePrice?.value || '$0.0',
      // trend: kpis?.avgSalePrice?.trend || '0%',
      icon: <LuZap />,
      isAvgPrice: true,
    },
  ]

  const renderTrend = (trendStr) => {
    if (!trendStr) return null
    const isNegative = trendStr.startsWith('-')
    const isZero =
      trendStr === '0.0%' || trendStr === '0%' || trendStr.startsWith('0')

    if (isZero) {
      return <span className='text-[11px] font-[600] text-slate-400'>0%</span>
    }

    return (
      <span
        className={`text-[11px] font-[600] flex items-center gap-[2px] ${isNegative ? 'text-rose-500' : 'text-emerald-500'}`}
      >
        {isNegative ? (
          <LuArrowDownRight className='h-[12px] w-[12px]' />
        ) : (
          <LuArrowUpRight className='h-[12px] w-[12px]' />
        )}
        {trendStr.replace(/[+-]/g, '')}
      </span>
    )
  }

  useEffect(() => {
    const fetchSystemRevenue = async () => {
      setSystemRevenueLoading(true)
      try {
        const response = await usersApi.financialRevenue()
        if (response.data.success) {
          setSystemRevenue(response.data.data)
        }
      } catch (error) {
        console.error('Error fetching system revenue', error)
      } finally {
        setSystemRevenueLoading(false)
      }
    }
    fetchSystemRevenue()
  }, [])

  const handleUserRowClick = (row) => {
    navigate(`/user/view/${row._id}`)
  }
  const handleVehicleRowClick = (row) => {
    navigate(`/vehicle/view/${row._id}`)
  }

  const TableStyle = {
    table: {
      style: {
        backgroundColor: '#fff',
        borderTopLeftRadius: '20px',
        borderTopRightRadius: '20px',
      },
    },
    header: {
      style: {
        display: 'none', // Usually you'll have your own header
      },
    },
    headRow: {
      style: {
        backgroundColor: 'transparent',
        borderBottomWidth: '1px',
        borderBottomColor: '#e2e8f0', // border-border
        minHeight: '48px', // h-12
      },
    },
    headCells: {
      style: {
        paddingLeft: '16px', // px-4
        paddingRight: '16px',
        fontSize: '14px',
        fontWeight: '600',
        color: '#64748b', // text-muted-foreground
      },
    },
    rows: {
      style: {
        backgroundColor: 'transparent',
        borderBottomWidth: '1px',
        borderBottomColor: '#e2e8f0',
        minHeight: '56px', // Adjusted for p-4
        transitionProperty: 'all',
        transitionDuration: '200ms',
        '&:hover': {
          backgroundColor: '#f1f5f9', // hover:bg-muted/50
          cursor: 'pointer',
        },
      },
    },
    cells: {
      style: {
        paddingLeft: '16px', // px-4
        paddingRight: '16px',
        color: '#0f172a', // text-foreground
        fontSize: '14px',
      },
    },
  }

  const handleDateChange = (from, to) => {
    setFromDate(from)
    setToDate(to)
  }

  const buildExportPayload = () => ({
    itemsData,
    kpiCards,
    systemRevenue,
    sellers,
    userList,
    vehicleList,
  })

  const handleExportCSV = () => {
    exportDashboardData('csv', buildExportPayload(), 'Revvit-Dashboard-Stats')
  }

  const handleExportPDF = () => {
    exportDashboardData('pdf', buildExportPayload(), 'Revvit-Dashboard-Stats')
  }

  return (
    <Fragment>
      <LoadingSection isLoading={loading}>
        <Fragment>
          <DashboardHeader
            title='Dashboard'
            placeholder={'d'}
            onDateChange={handleDateChange}
            onExportCSV={handleExportCSV}
            onExportPDF={handleExportPDF}
          />
          <div className='flex flex-wrap items-start m-0 mb-10 p-0 gap-[30px] w-full relative'>
            <div className='flex-auto gap-[30px]'>
              {/* KPI Cards Section */}
              <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4 mb-[30px]'>
                {kpiCards.map((card, idx) => (
                  <div
                    key={idx}
                    className='p-[20px] bg-white border border-[#fbeff3] rounded-[16px] transition-[all] duration-[300ms] hover:shadow-[0_10px_25px_-5px_rgba(0,0,0,0.05)] hover:translate-y-[-4px]'
                  >
                    <div className='flex items-center justify-between mb-[12px]'>
                      <div
                        className={`w-[36px] h-[36px] rounded-[12px] flex items-center justify-center text-[18px] ${
                          card.isDollar
                            ? 'bg-[#ea3570]/[0.1] text-[#ea3570]'
                            : card.isConversion
                              ? 'bg-[#22c55e]/[0.1] text-[#22c55e]'
                              : card.isDays
                                ? 'bg-[#64748b]/[0.1] text-[#64748b]'
                                : 'bg-[#f59e0b]/[0.1] text-[#f59e0b]'
                        }`}
                      >
                        {card.icon}
                      </div>
                      {renderTrend(card.trend)}
                    </div>
                    <div className='flex flex-col'>
                      <p className='text-[24px] font-[800] text-[#0f172a] leading-[1.1]'>
                        {card.value}
                      </p>
                      <p className='text-[11px] font-[500] mt-[4px] uppercase tracking-[0.05em] text-[#64748b]'>
                        {card.label}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* System Revenue Card */}
              <div className='p-[24px] bg-white border border-[#fbeff3] rounded-[16px] mb-[30px] shadow-sm'>
                <div className='flex items-center justify-between mb-[20px]'>
                  <h3 className='text-[18px] font-[600] text-[#0f172a] flex items-center gap-[8px]'>
                    <span className='w-[4px] h-[20px] rounded-full bg-[#ea3570]'></span>
                    System Revenue
                    <span className='text-[11px] font-[500] text-[#64748b] normal-case tracking-normal ml-1'>
                      (Stripe service fees collected)
                    </span>
                  </h3>
                  {!systemRevenueLoading && systemRevenue && (
                    <span className='text-[11px] font-[500] text-[#64748b] bg-[#f8fafc] px-[10px] py-[4px] rounded-full border border-[#e2e8f0]'>
                      {systemRevenue.allTime.transactions} total transactions
                    </span>
                  )}
                </div>

                {systemRevenueLoading ? (
                  <div className='flex items-center justify-center py-[30px]'>
                    <div className='w-[36px] h-[36px] border-[3px] border-solid rounded-full animate-spin border-[#ea3570] border-t-transparent'></div>
                  </div>
                ) : systemRevenue ? (
                  <div className='grid grid-cols-1 md:grid-cols-3 gap-[16px]'>
                    {/* All-Time Gross */}
                    <div className='p-[20px] bg-[#ea3570] rounded-[14px]'>
                      <div className='flex items-center gap-[10px] mb-[12px]'>
                        <div className='w-[32px] h-[32px] rounded-[10px] bg-white/20 flex items-center justify-center text-white text-[16px]'>
                          <LuDollarSign />
                        </div>
                        <p className='text-[11px] font-[600] uppercase tracking-[0.05em] text-white/80'>
                          All-Time Gross
                        </p>
                      </div>
                      <p className='text-[28px] font-[800] text-white leading-[1.1]'>
                        $
                        {systemRevenue.allTime.gross.toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </p>
                      <p className='text-[11px] text-white/70 mt-[4px]'>
                        Net: $
                        {systemRevenue.allTime.net.toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </p>
                    </div>

                    {/* This Month */}
                    <div className='p-[20px] bg-[#fdf7f9] border border-[#fbeff3] rounded-[14px]'>
                      <div className='flex items-center gap-[10px] mb-[12px]'>
                        <div className='w-[32px] h-[32px] rounded-[10px] bg-[#ea3570]/10 flex items-center justify-center text-[#ea3570] text-[16px]'>
                          <LuActivity />
                        </div>
                        <p className='text-[11px] font-[600] uppercase tracking-[0.05em] text-[#64748b]'>
                          This Month
                        </p>
                      </div>
                      <p className='text-[28px] font-[800] text-[#0f172a] leading-[1.1]'>
                        $
                        {systemRevenue.thisMonth.gross.toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </p>
                      <p className='text-[11px] text-[#64748b] mt-[4px]'>
                        {systemRevenue.thisMonth.transactions} transaction
                        {systemRevenue.thisMonth.transactions !== 1 ? 's' : ''}
                      </p>
                    </div>

                    {/* Stripe Fees Paid */}
                    <div className='p-[20px] bg-[#fdf7f9] border border-[#fbeff3] rounded-[14px]'>
                      <div className='flex items-center gap-[10px] mb-[12px]'>
                        <div className='w-[32px] h-[32px] rounded-[10px] bg-[#64748b]/10 flex items-center justify-center text-[#64748b] text-[16px]'>
                          <LuZap />
                        </div>
                        <p className='text-[11px] font-[600] uppercase tracking-[0.05em] text-[#64748b]'>
                          Stripe Fees (All-Time)
                        </p>
                      </div>
                      <p className='text-[28px] font-[800] text-[#0f172a] leading-[1.1]'>
                        $
                        {systemRevenue.allTime.fees.toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </p>
                      <p className='text-[11px] text-[#64748b] mt-[4px]'>
                        Net kept: $
                        {systemRevenue.allTime.net.toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className='text-[14px] text-[#64748b] text-center py-[20px]'>
                    No revenue data available.
                  </p>
                )}
              </div>

              {/* Users Section: All User Cards in One Place */}
              <div className='p-5 bg-white rounded-[16px] mb-[30px] drop-shadow'>
                <h3 className='text-[16px] font-[600] text-[#0f172a] flex items-center gap-[8px] mb-[16px]'>
                  <span className='w-[4px] h-[18px] rounded-full bg-[#ea3570]'></span>
                  Users
                </h3>
                <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7'>
                  {userItemsData.map(renderStatCard)}
                </div>
              </div>

              {/* Vehicles Section: All Vehicle Cards in One Place */}
              <div className='p-5 bg-white rounded-[16px] drop-shadow'>
                <h3 className='text-[16px] font-[600] text-[#0f172a] flex items-center gap-[8px] mb-[16px]'>
                  <span className='w-[4px] h-[18px] rounded-full bg-[#ea3570]'></span>
                  Vehicles
                </h3>
                <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5'>
                  {vehicleItemsData.map(renderStatCard)}
                </div>
              </div>
            </div>
          </div>
          <div className='grid grid-cols-1 lg:grid-cols-3 gap-4 w-full mb-[30px]'>
            <div className='rounded-lg  bg-card text-card-foreground shadow-sm glass-card lg:col-span-2'>
              <DashboardChart
                type='area'
                title='Revenue & Sales Trend'
                trend={trend}
                data={chartData}
                // These keys must match the keys returned by the backend API
                dataKeys={['revenue', 'sales_count']}
                // Red for Revenue, Blue for Sales Count
                colors={['#ef4444', '#3b82f6']}
              />
            </div>
            <DashboardChart
              type='donut'
              title='Vehicle Status'
              data={statusData}
              // Extract the colors from the data objects we mapped in the backend
              colors={statusData.map((item) => item.color)}
              height={220}
            />
          </div>

          <div className='grid grid-cols-1 lg:grid-cols-2 gap-4 mb-[30px]'>
            <div className='rounded-lg  bg-card text-card-foreground shadow-sm glass-card'>
              <DashboardChart
                type='bar'
                title='Weekly New Listings vs Sold'
                data={weeklyData}
                // These keys match the objects created in the backend finalData map
                dataKeys={['new_listings', 'sold']}
                // Primary Red for Listings, Blue for Sold
                colors={['#ef4444', '#3b82f6']}
                height={250}
              />
            </div>

            <div className='w-full bg-white border border-[#e2e8f0] rounded-[12px] p-[24px] shadow-sm rounded-lg  bg-card text-card-foreground shadow-sm glass-card'>
              <h3 className='text-[18px] font-[600] text-[#0f172a] mb-[20px]'>
                Top Sellers
              </h3>

              <div className='flex flex-col gap-[12px]'>
                {sellers.map((seller) => (
                  <div
                    key={seller.rank}
                    className='flex items-center justify-between p-[12px] bg-[#f8fafc] rounded-[12px] transition-all hover:bg-[#f1f5f9]'
                  >
                    <div className='flex items-center gap-[16px]'>
                      {/* Rank Badge */}
                      <div
                        className={`w-[36px] h-[36px] rounded-full flex items-center justify-center text-[12px] font-[700] 
                ${seller.rank === 1 ? 'bg-[#fef3c7] text-[#d97706]' : 'bg-[#f1f5f9] text-[#64748b]'}`}
                      >
                        #{seller.rank}
                      </div>

                      {/* Seller Info */}
                      <div className='flex flex-col'>
                        <span className='text-[14px] font-[600] text-[#0f172a]'>
                          {seller.name}
                        </span>
                        <span className='text-[11px] text-[#64748b]'>
                          {seller.count} vehicles sold
                        </span>
                      </div>
                    </div>

                    {/* Revenue Amount */}
                    <div className='text-[14px] font-[700] text-[#ef4444]'>
                      {seller.revenue}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className='grid grid-cols-1 lg:grid-cols-2 gap-4'>
            <div className='w-full bg-white border border-[#e2e8f0] rounded-[12px] shadow-[0_1px_3px_0_rgba(0,0,0,0.1)] overflow-hidden '>
              {/* Header Section */}
              <div className='flex flex-col space-y-[6px] p-[24px] pb-[4px]'>
                <h3 className='text-xl mb-2 font-[600] leading-none tracking-tight flex items-center gap-[8px] text-[#0f172a]'>
                  <span className='w-[4px] h-[20px] rounded-full bg-[#ef4444]'></span>
                  Latest Pending Users
                </h3>
              </div>

              {/* Table Section */}
              <div className='p-0'>
                <DataTable
                  columns={columnsPendingUsers}
                  data={userList}
                  customStyles={TableStyle}
                  sortIcon={<FiChevronDown size={10} />}
                  persistTableHead={true}
                  noDataComponent={
                    <div className='p-[40px] text-center text-[#64748b] text-[14px]'>
                      There are no pending requests.
                    </div>
                  }
                  progressPending={userDataLoading}
                  progressComponent={
                    <div className='flex items-center justify-center py-[40px]'>
                      <div className='w-[40px] h-[40px] border-[3px] border-solid rounded-full animate-spin border-[#ef4444] border-t-transparent'></div>
                    </div>
                  }
                  onRowClicked={handleUserRowClick}
                  pointerOnHover
                  responsive
                />
              </div>
            </div>
            <div className='w-full bg-white border border-[#e2e8f0] rounded-[12px] shadow-[0_1px_3px_0_rgba(0,0,0,0.1)] overflow-hidden'>
              {/* Header Section */}
              <div className='flex flex-col space-y-[6px] p-[24px] pb-[4px]'>
                <h3 className='text-xl mb-2 font-[600] leading-none tracking-tight flex items-center gap-[8px] text-[#0f172a]'>
                  {/* Vertical Bar Indicator */}
                  <span className='w-[4px] h-[20px] rounded-full bg-[#ef4444]'></span>
                  Latest Vehicles
                </h3>
              </div>

              {/* Table Section */}
              <div className='p-0'>
                <DataTable
                  columns={columnsLatestVehicles}
                  data={vehicleList}
                  customStyles={TableStyle}
                  sortIcon={<FiChevronDown size={10} />}
                  persistTableHead={true}
                  noDataComponent={
                    <div className='p-[40px] text-center text-[#64748b] text-[14px]'>
                      There are no vehicle listings available.
                    </div>
                  }
                  progressPending={vehicleDataLoading}
                  progressComponent={
                    <div className='flex items-center justify-center py-[40px]'>
                      <div className='w-[40px] h-[40px] border-[3px] border-solid rounded-full animate-spin border-[#ef4444] border-t-transparent'></div>
                    </div>
                  }
                  onRowClicked={handleVehicleRowClick}
                  pointerOnHover
                  responsive
                />
              </div>
            </div>
          </div>
          {updateUserModel && (
            <DeleteUpdateModal
              closeModal={closeModal}
              isLoading={isLoading}
              onSubmit={submitedithandler}
              message={
                userList.find((user) => user._id === updateUserModel)
                  ?.is_admin_verified
                  ? 'Do you  want to disapprove this user?'
                  : 'Do you  want to approve this user?'
              }
            />
          )}
        </Fragment>
      </LoadingSection>
    </Fragment>
  )
}

export default Home
