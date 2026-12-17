import {
  initialAdminDetails,
  initialAnnouncements,
  initialAppVersion,
  initialFeatureFlags,
  initialMaintenanceConfig,
  initialNotifications,
  initialOptions,
  initialSupportRequests,
  initialTaxes,
  initialTemplates,
  initialTerms,
  initialTimeframes,
  initialUsers,
  initialVehicles,
} from './mockData'

const state = {
  adminDetails: { ...initialAdminDetails },
  users: structuredClone(initialUsers),
  vehicles: structuredClone(initialVehicles),
  announcements: structuredClone(initialAnnouncements),
  notifications: structuredClone(initialNotifications),
  taxes: structuredClone(initialTaxes),
  terms: structuredClone(initialTerms),
  templates: structuredClone(initialTemplates),
  options: structuredClone(initialOptions),
  featureFlags: structuredClone(initialFeatureFlags),
  appVersion: { ...initialAppVersion },
  maintenanceConfig: { ...initialMaintenanceConfig },
  timeframes: { ...initialTimeframes },
  supportRequests: structuredClone(initialSupportRequests),
}

const socketListeners = new Set()
export const registerMockSocketEmitter = (fn) => {
  socketListeners.add(fn)
  return () => socketListeners.delete(fn)
}
const emitMockSocket = (event, payload) => {
  socketListeners.forEach((fn) => fn(event, payload))
}

const makeId = (prefix) =>
  `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`

const parsePayload = (data) => {
  if (!data) return {}
  if (typeof FormData !== 'undefined' && data instanceof FormData) {
    const obj = {}
    for (const [key, val] of data.entries()) {
      if (typeof File !== 'undefined' && val instanceof File) {
        obj[key] = URL.createObjectURL(val)
      } else {
        obj[key] = val
      }
    }
    return obj
  }
  if (typeof data === 'string') {
    try {
      return JSON.parse(data)
    } catch {
      return {}
    }
  }
  return data
}

const paginate = (items, params) => {
  const page = Math.max(1, parseInt(params.get('page') || '1', 10))
  const limit = Math.max(1, parseInt(params.get('limit') || '10', 10))
  const totalRecords = items.length
  const totalPages = Math.max(1, Math.ceil(totalRecords / limit))
  const safePage = Math.min(page, totalPages)
  const start = (safePage - 1) * limit
  return {
    rows: items.slice(start, start + limit),
    totalRecords,
    totalPages,
    currentPage: safePage,
  }
}

const matchesSearch = (search, fields) => {
  if (!search || !search.trim()) return true
  const q = search.trim().toLowerCase()
  return fields.some((f) =>
    String(f || '')
      .toLowerCase()
      .includes(q),
  )
}

const userSummary = (u) => ({
  _id: u._id,
  first_name: u.first_name,
  last_name: u.last_name,
  email: u.email,
  phone: u.phone,
  user_dealer_details: u.user_dealer_details,
})

const getRouteParts = (rawUrl = '', configParams = null) => {
  let clean = rawUrl
  try {
    if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) {
      const u = new URL(rawUrl)
      clean = `${u.pathname}${u.search}`
    }
  } catch {
    // keep rawUrl
  }
  clean = clean.replace(/^\/api\/v1\/admin/, '')
  if (!clean.startsWith('/')) clean = `/${clean}`
  const [pathname, query = ''] = clean.split('?')
  const params = new URLSearchParams(query)
  if (configParams && typeof configParams === 'object') {
    Object.entries(configParams).forEach(([key, val]) => {
      if (val !== undefined && val !== null && !params.has(key)) {
        params.set(key, String(val))
      }
    })
  }
  return { pathname, params }
}

const buildSalesReportRows = (params) => {
  const sellerDealerIds = (params.get('sellerDealerIds') || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  const soldVehicles = state.vehicles.filter(
    (v) => v.status === 'sold' || v.status === 'closed',
  )

  return soldVehicles
    .map((v) => {
      const buyer = v.vehicle_auction?.awarded_buyer_id || state.users[3]
      const buyerFull =
        state.users.find((u) => u._id === buyer?._id) || state.users[3]
      const sellerFull =
        state.users.find((u) => u._id === v.user?._id) || state.users[0]
      return {
        _id: v._id,
        purchase_date:
          v.vehicle_auction?.sold_at ||
          v.vehicle_auction?.awarded_at ||
          v.created_at,
        vin: v.vin_number,
        year: v.year,
        make: v.make,
        model: v.model,
        country: v.vehicle_auction?.address?.country || 'Canada',
        accepted_offer: v.vehicle_auction?.awarded_amount || 45000,
        seller_dealer_id: sellerFull?.user_dealer_details?._id,
        seller_dealership:
          sellerFull?.user_dealer_details?.name || 'Maple Leaf Motors',
        seller_first_name: sellerFull?.first_name || 'Daniel',
        seller_last_name: sellerFull?.last_name || 'Mercer',
        buyer_dealership:
          buyerFull?.user_dealer_details?.name || 'NorthStar Auto Exchange',
        buyer_first_name: buyerFull?.first_name || 'Marcus',
        buyer_last_name: buyerFull?.last_name || 'Vance',
      }
    })
    .filter((row) => {
      if (sellerDealerIds.length === 0) return true
      return sellerDealerIds.includes(row.seller_dealer_id)
    })
}

const buildDashboardStats = () => {
  const statuses = [
    'draft',
    'parking',
    'live',
    'buy_it_now',
    'scheduled',
    'pending',
    'closed',
    'sold',
  ].map((s) => {
    if (s === 'buy_it_now') {
      return {
        status: s,
        count: state.vehicles.filter(
          (v) => v.status === 'live' && v.launchToBuy,
        ).length,
      }
    }
    if (s === 'live') {
      return {
        status: s,
        count: state.vehicles.filter(
          (v) => v.status === 'live' && !v.launchToBuy,
        ).length,
      }
    }
    return {
      status: s,
      count: state.vehicles.filter((v) => v.status === s).length,
    }
  })

  return {
    total: state.vehicles.length,
    statuses,
  }
}

export const handleMockRequest = async (config) => {
  const method = (config.method || 'GET').toUpperCase()
  const { pathname, params } = getRouteParts(config.url, config.params)
  const body = parsePayload(config.data)

  const ok = (data) => ({
    data,
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
  })

  // --- AUTH ---
  if (
    method === 'POST' &&
    (pathname === '/login' || pathname === '/auth/login')
  ) {
    return ok({
      success: true,
      token: 'demo-static-admin-token',
      user: state.adminDetails,
      message: 'Signed in to Revvit Admin (Static Demo Mode)',
    })
  }
  if (method === 'GET' && pathname === '/auth/user/details') {
    return ok({ success: true, adminDetails: state.adminDetails })
  }
  if (method === 'GET' && pathname === '/auth/logout') {
    return ok({ success: true, message: 'Logged out successfully' })
  }
  if (method === 'GET' && pathname.startsWith('/auth/login-as-user/')) {
    const id = pathname.split('/').pop()
    const user = state.users.find((u) => u._id === id) || state.users[0]
    return ok({
      success: true,
      is_admin_verified: false,
      token: `demo-user-${user._id}`,
      role: user.role,
      user,
    })
  }

  // --- VEHICLES ---
  if (method === 'GET' && pathname === '/vehicle/list') {
    const search = params.get('search') || ''
    const filtered = state.vehicles.filter((v) =>
      matchesSearch(search, [
        v.vin_number,
        v.make,
        v.model,
        v.year,
        v.status,
        v.user?.first_name,
        v.user?.last_name,
      ]),
    )
    const paged = paginate(filtered, params)
    return ok({
      success: true,
      vehicleDetailsList: paged.rows,
      totalRecords: paged.totalRecords,
      totalPages: paged.totalPages,
      currentPage: paged.currentPage,
    })
  }

  if (method === 'GET' && pathname === '/vehicle/list-by-status') {
    const status = params.get('status') || ''
    const launchToBuy = params.get('launchToBuy') === 'true'
    const search = params.get('search') || ''
    const sortOrder = params.get('sortOrder')

    let filtered = state.vehicles.filter((v) => {
      if (status === 'live') {
        return v.status === 'live' && Boolean(v.launchToBuy) === launchToBuy
      }
      return v.status === status
    })

    filtered = filtered.filter((v) =>
      matchesSearch(search, [
        v.vin_number,
        v.make,
        v.model,
        v.year,
        v.user?.first_name,
        v.user?.last_name,
        v.user?.user_dealer_details?.name,
      ]),
    )

    if (sortOrder === 'asc' || sortOrder === 'desc') {
      filtered = [...filtered].sort((a, b) => {
        const da = new Date(
          a.vehicle_auction?.sold_at ||
            a.vehicle_auction?.awarded_at ||
            a.created_at,
        ).getTime()
        const db = new Date(
          b.vehicle_auction?.sold_at ||
            b.vehicle_auction?.awarded_at ||
            b.created_at,
        ).getTime()
        return sortOrder === 'asc' ? da - db : db - da
      })
    }

    const paged = paginate(filtered, params)
    return ok({
      success: true,
      vehicleList: paged.rows,
      totalRecords: paged.totalRecords,
      totalPages: paged.totalPages,
      currentPage: paged.currentPage,
    })
  }

  if (method === 'GET' && pathname.startsWith('/vehicle/details/')) {
    const sub = pathname.replace('/vehicle/details/', '')
    if (sub === 'deskbord') {
      return ok({
        success: true,
        vehicleDetails: buildDashboardStats(),
        kpis: {
          revenue: { value: '$170,900', trend: '+14.2%' },
          conversionRate: { value: '68.4%', trend: '+5.1%' },
          avgDaysToSell: { value: '4.2', trend: '-1.3%' },
          avgSalePrice: { value: '$51,450', trend: '+6.8%' },
        },
      })
    }
    const vehicle =
      state.vehicles.find((v) => v._id === sub) || state.vehicles[0]
    return ok({ success: true, vehicleDetails: vehicle })
  }

  if (method === 'GET' && pathname.startsWith('/vehicle/buy-it-now/details/')) {
    const id = pathname.split('/').pop()
    const vehicle =
      state.vehicles.find((v) => v._id === id) ||
      state.vehicles.find((v) => v.launchToBuy) ||
      state.vehicles[0]
    return ok({ success: true, vehicleDetails: vehicle })
  }

  if (method === 'GET' && pathname === '/vehicle/latest') {
    return ok({ success: true, vehicleList: state.vehicles.slice(0, 5) })
  }

  if (method === 'GET' && pathname === '/vehicle/status-stat') {
    return ok({
      success: true,
      data: [
        { name: 'Live', value: 4, color: '#22c55e' },
        { name: 'Sold', value: 3, color: '#e92063' },
        { name: 'Pending', value: 2, color: '#f59e0b' },
        { name: 'Scheduled', value: 1, color: '#3b82f6' },
        { name: 'Draft', value: 1, color: '#64748b' },
        { name: 'Closed', value: 1, color: '#ef4444' },
      ],
    })
  }

  if (method === 'GET' && pathname === '/vehicle/weekly-compare') {
    return ok({
      success: true,
      data: [
        { name: 'Mon', new_listings: 12, sold: 8 },
        { name: 'Tue', new_listings: 18, sold: 11 },
        { name: 'Wed', new_listings: 15, sold: 13 },
        { name: 'Thu', new_listings: 22, sold: 16 },
        { name: 'Fri', new_listings: 26, sold: 19 },
        { name: 'Sat', new_listings: 14, sold: 10 },
        { name: 'Sun', new_listings: 9, sold: 7 },
      ],
    })
  }

  if (method === 'GET' && pathname === '/vehicle/revenue') {
    return ok({
      success: true,
      trend: '+18.4%',
      data: [
        { name: 'Jun', revenue: 124000, sales_count: 14 },
        { name: 'Jul', revenue: 148000, sales_count: 18 },
        { name: 'Aug', revenue: 162000, sales_count: 21 },
        { name: 'Sep', revenue: 155000, sales_count: 19 },
        { name: 'Oct', revenue: 189000, sales_count: 24 },
        { name: 'Nov', revenue: 214500, sales_count: 27 },
      ],
    })
  }

  if (method === 'GET' && pathname === '/vehicle/top-seller') {
    return ok({
      success: true,
      data: [
        {
          rank: 1,
          name: 'Maple Leaf Motors',
          count: 28,
          revenue: '$1,420,500',
        },
        {
          rank: 2,
          name: 'Pacific Coast Auto Group',
          count: 22,
          revenue: '$1,105,800',
        },
        {
          rank: 3,
          name: 'Apex Fleet Remarketing',
          count: 17,
          revenue: '$842,300',
        },
        {
          rank: 4,
          name: 'Prairie Wholesale Motors',
          count: 11,
          revenue: '$495,000',
        },
      ],
    })
  }

  if (method === 'GET' && pathname === '/vehicle/dealerships') {
    const dealers = state.users
      .filter((u) => u.user_dealer_details?._id)
      .map((u) => ({
        _id: u.user_dealer_details._id,
        name: u.user_dealer_details.name,
      }))
    return ok({ success: true, dealerships: dealers })
  }

  if (method === 'GET' && pathname === '/vehicle/reports/sales') {
    return ok({ success: true, reportData: buildSalesReportRows(params) })
  }

  if (
    method === 'DELETE' &&
    pathname.startsWith('/vehicle/seller/vehicle-details/delete/')
  ) {
    const id = pathname.split('/').pop()
    state.vehicles = state.vehicles.filter((v) => v._id !== id)
    return ok({
      success: true,
      message: 'Vehicle details deleted successfully',
    })
  }

  if (
    method === 'GET' &&
    pathname.startsWith('/vehicle/seller/vehicle-details/vin/details/')
  ) {
    const vin = pathname.split('/').pop()
    return ok({
      success: true,
      VehicleDetails: {
        success: true,
        input: { vin },
        attributes: {
          year: '2024',
          make: 'Toyota',
          model: 'Tundra',
          trim: 'Limited 4WD',
          fuel_type: 'Hybrid',
          engine: '3.4L Twin-Turbo V6 Hybrid',
          engine_cylinders: '6',
          transmission_type: 'Automatic',
          drivetrain: '4WD',
          standard_seating: '5',
          doors: '4 Doors',
        },
        selections: {
          trims: [{ name: 'Limited 4WD' }, { name: 'Platinum 4WD' }],
        },
        equipments: ['Navigation', 'Heated Seats', 'Panoramic Roof'],
        photos: [{ url: initialVehicles[0].vehicle_image.exterior_main }],
      },
    })
  }

  if (
    method === 'GET' &&
    pathname.startsWith('/vehicle/seller/vehicle-details/vin/check/')
  ) {
    return ok({ success: true, isListedVin: false })
  }

  if (
    method === 'GET' &&
    pathname.startsWith('/vehicle/seller/vehicle-details/details/')
  ) {
    const id = pathname.split('/').pop()
    const vehicle =
      state.vehicles.find((v) => v._id === id) || state.vehicles[0]
    return ok({ success: true, vehicleDetails: vehicle })
  }

  if (
    method === 'POST' &&
    pathname.startsWith('/vehicle/seller/vehicle-details/create/')
  ) {
    const sellerId = pathname.split('/').pop()
    const seller = state.users.find((u) => u._id === sellerId) || state.users[0]
    const newVehicle = {
      _id: makeId('veh'),
      status: 'draft',
      launchToBuy: false,
      created_at: new Date().toISOString(),
      user: userSummary(seller),
      vehicle_image: { ...initialVehicles[0].vehicle_image },
      vehicle_auction: { status: 'draft' },
      ...body,
    }
    state.vehicles.unshift(newVehicle)
    return ok({
      success: true,
      message: 'Vehicle details saved successfully',
      vehicleDetails: newVehicle,
    })
  }

  if (
    method === 'PUT' &&
    pathname.startsWith('/vehicle/seller/vehicle-details/update/')
  ) {
    const id = pathname.split('/').pop()
    const idx = state.vehicles.findIndex((v) => v._id === id)
    if (idx !== -1) {
      state.vehicles[idx] = { ...state.vehicles[idx], ...body }
    }
    return ok({
      success: true,
      message: 'Vehicle details updated successfully',
      vehicleDetails: idx !== -1 ? state.vehicles[idx] : body,
    })
  }

  if (
    method === 'GET' &&
    pathname.startsWith('/vehicle/seller/vehicle-images/details/')
  ) {
    const id = pathname.split('/').pop()
    const vehicle =
      state.vehicles.find((v) => v._id === id) || state.vehicles[0]
    return ok({
      success: true,
      vehicleImages: vehicle?.vehicle_image || {},
    })
  }

  if (
    method === 'POST' &&
    pathname.startsWith('/vehicle/seller/vehicle-images/create/')
  ) {
    const id = pathname.split('/').pop()
    const vehicle = state.vehicles.find((v) => v._id === id)
    if (vehicle && vehicle.status === 'draft') {
      vehicle.status = 'parking'
      if (vehicle.vehicle_auction) vehicle.vehicle_auction.status = 'parking'
    }
    return ok({ success: true, message: 'Vehicle images finalized!' })
  }

  if (
    method === 'POST' &&
    pathname.startsWith('/vehicle/seller/vehicle-images/upload/')
  ) {
    const id = pathname.split('/').pop()
    const vehicle = state.vehicles.find((v) => v._id === id)
    const imageType = body.ImageType || 'exterior_main'
    const imageUrl =
      body.image || body.file || initialVehicles[0].vehicle_image.exterior_main
    if (vehicle) {
      vehicle.vehicle_image = vehicle.vehicle_image || {}
      vehicle.vehicle_image[imageType] = imageUrl
    }
    return ok({
      success: true,
      message: 'Image uploaded successfully',
      imageUrl,
    })
  }

  if (
    method === 'POST' &&
    pathname.startsWith('/vehicle/seller/vehicle-images/delete/')
  ) {
    const id = pathname.split('/').pop()
    const vehicle = state.vehicles.find((v) => v._id === id)
    if (vehicle?.vehicle_image && body.ImageType) {
      delete vehicle.vehicle_image[body.ImageType]
    }
    return ok({ success: true, message: 'Image removed successfully' })
  }

  // --- USERS ---
  if (method === 'GET' && pathname === '/user/list') {
    const search = params.get('search') || ''
    const filtered = state.users.filter((u) =>
      matchesSearch(search, [
        u.first_name,
        u.last_name,
        u.email,
        u.phone,
        u.role,
        u.country,
      ]),
    )
    const paged = paginate(filtered, params)
    return ok({
      success: true,
      userList: paged.rows,
      totalRecords: paged.totalRecords,
      totalPages: paged.totalPages,
      currentPage: paged.currentPage,
    })
  }

  if (method === 'GET' && pathname === '/user/pending/list') {
    const search = params.get('search') || ''
    const filtered = state.users
      .filter((u) => !u.is_admin_verified)
      .filter((u) =>
        matchesSearch(search, [u.first_name, u.last_name, u.email, u.phone]),
      )
    const paged = paginate(filtered, params)
    return ok({
      success: true,
      userList: paged.rows,
      totalRecords: paged.totalRecords,
      totalPages: paged.totalPages,
      currentPage: paged.currentPage,
    })
  }

  if (method === 'GET' && pathname === '/user/buyers') {
    const search = params.get('search') || ''
    const filtered = state.users
      .filter((u) => u.role === 'buyer' || u.is_buyer_details_completed)
      .filter((u) =>
        matchesSearch(search, [u.first_name, u.last_name, u.email, u.phone]),
      )
    const paged = paginate(filtered, params)
    return ok({
      success: true,
      userList: paged.rows,
      totalRecords: paged.totalRecords,
      totalPages: paged.totalPages,
      currentPage: paged.currentPage,
    })
  }

  if (method === 'GET' && pathname === '/user/sellers') {
    const search = params.get('search') || ''
    const filtered = state.users
      .filter((u) => u.role === 'seller' || u.is_seller_details_completed)
      .filter((u) =>
        matchesSearch(search, [u.first_name, u.last_name, u.email, u.phone]),
      )
    const paged = paginate(filtered, params)
    return ok({
      success: true,
      userList: paged.rows,
      totalRecords: paged.totalRecords,
      totalPages: paged.totalPages,
      currentPage: paged.currentPage,
    })
  }

  if (method === 'GET' && pathname === '/user/role-change-requests') {
    const search = params.get('search') || ''
    const filtered = state.users
      .filter((u) => u.role_switch_requested)
      .filter((u) =>
        matchesSearch(search, [u.first_name, u.last_name, u.email, u.phone]),
      )
    const paged = paginate(filtered, params)
    return ok({
      success: true,
      userList: paged.rows,
      totalRecords: paged.totalRecords,
      totalPages: paged.totalPages,
      currentPage: paged.currentPage,
    })
  }

  if (method === 'GET' && pathname === '/user/share-inventory-requests') {
    const search = params.get('search') || ''
    const dealerships = state.users
      .filter((u) => u.user_dealer_details?.inventory_share_requested)
      .map((u) => ({
        _id: u.user_dealer_details._id,
        name: u.user_dealer_details.name,
        email: u.user_dealer_details.email,
        phone: u.user_dealer_details.phone,
        contact_person: u.user_dealer_details.contact_person,
        user: u,
      }))
      .filter((d) =>
        matchesSearch(search, [
          d.name,
          d.email,
          d.contact_person,
          d.user?.first_name,
          d.user?.last_name,
        ]),
      )
    const paged = paginate(dealerships, params)
    return ok({
      success: true,
      dealershipList: paged.rows,
      totalRecords: paged.totalRecords,
      totalPages: paged.totalPages,
      currentPage: paged.currentPage,
    })
  }

  if (method === 'GET' && pathname === '/user/list/sellers') {
    return ok({
      success: true,
      userList: state.users.filter((u) => u.role === 'seller'),
    })
  }

  if (method === 'GET' && pathname.startsWith('/user/detail/')) {
    const id = pathname.split('/').pop()
    const user = state.users.find((u) => u._id === id) || state.users[0]
    const listedVehicles = state.vehicles.filter(
      (v) => v.user?._id === user._id,
    )
    return ok({
      success: true,
      userdetails: { ...user, listed_vehicles: listedVehicles },
    })
  }

  if (method === 'GET' && pathname === '/user/count') {
    const totalCount = state.users.length
    const buyerCount = state.users.filter(
      (u) => u.role === 'buyer' || u.is_buyer_details_completed,
    ).length
    const sellerCount = state.users.filter(
      (u) => u.role === 'seller' || u.is_seller_details_completed,
    ).length
    const pendingCount = state.users.filter((u) => !u.is_admin_verified).length
    const roleSwitchCount = state.users.filter(
      (u) => u.role_switch_requested,
    ).length
    const shareInventoryCount = state.users.filter(
      (u) => u.user_dealer_details?.inventory_share_requested,
    ).length
    const sharedInventoryCount = state.users.filter(
      (u) => u.user_dealer_details?.inventory_share_approved,
    ).length
    return ok({
      success: true,
      count: {
        totalCount,
        buyerCount,
        sellerCount,
        pendingCount,
        roleSwitchCount,
        shareInventoryCount,
        sharedInventoryCount,
      },
    })
  }

  if (method === 'GET' && pathname === '/user/financial/revenue') {
    return ok({
      success: true,
      data: {
        allTime: {
          gross: 148950.5,
          net: 144120.25,
          fees: 4830.25,
          transactions: 312,
        },
        thisMonth: { gross: 18450.0, transactions: 38 },
      },
    })
  }

  if (method === 'GET' && pathname === '/user/latest') {
    const pending = state.users.filter((u) => !u.is_admin_verified)
    return ok({
      success: true,
      userList: (pending.length > 0 ? pending : state.users).slice(0, 5),
    })
  }

  if (method === 'DELETE' && pathname.startsWith('/user/delete/')) {
    const id = pathname.split('/').pop()
    state.users = state.users.filter((u) => u._id !== id)
    return ok({ success: true, message: 'User deleted successfully' })
  }

  if (method === 'PUT' && pathname.startsWith('/user/update/')) {
    const id = pathname.split('/').pop()
    const user = state.users.find((u) => u._id === id)
    if (user) user.is_admin_verified = !user.is_admin_verified
    return ok({
      success: true,
      message: 'User verification status updated successfully',
    })
  }

  if (method === 'PUT' && pathname.startsWith('/user/switch-role/')) {
    const id = pathname.split('/').pop()
    const user = state.users.find((u) => u._id === id)
    if (user) {
      user.role_switch_requested = false
      user.role = user.role === 'buyer' ? 'seller' : 'buyer'
      user.is_buyer_details_completed = true
      user.is_seller_details_completed = true
    }
    return ok({
      success: true,
      message: 'Role switch request approved successfully.',
    })
  }

  if (
    method === 'PUT' &&
    pathname.startsWith('/user/toggle-inventory-share/')
  ) {
    const id = pathname.split('/').pop()
    const user = state.users.find(
      (u) => u._id === id || u.user_dealer_details?._id === id,
    )
    if (user?.user_dealer_details) {
      user.user_dealer_details.inventory_share_requested = false
      user.user_dealer_details.inventory_share_approved = true
    }
    return ok({
      success: true,
      message: 'Inventory share request approved successfully.',
    })
  }

  if (method === 'PUT' && pathname.startsWith('/user/toggle-dual-market/')) {
    const id = pathname.split('/').pop()
    const user = state.users.find((u) => u._id === id)
    if (user) user.dual_market = !user.dual_market
    return ok({
      success: true,
      message: 'Dual market access updated successfully',
    })
  }

  if (method === 'POST' && pathname === '/user/personal/create') {
    const newUser = {
      _id: makeId('usr'),
      is_admin_verified: true,
      buying_fee: state.timeframes.default_fee,
      dual_market: false,
      created_at: new Date().toISOString(),
      user_dealer_details: { address: [] },
      user_financial_details: {},
      ...body,
    }
    state.users.unshift(newUser)
    return ok({
      success: true,
      message: 'User created successfully',
      user: newUser,
      userdetails: newUser,
    })
  }

  if (method === 'PUT' && pathname.startsWith('/user/personal/update/')) {
    const id = pathname.split('/').pop()
    const idx = state.users.findIndex((u) => u._id === id)
    if (idx !== -1) state.users[idx] = { ...state.users[idx], ...body }
    return ok({
      success: true,
      message: 'Personal details updated successfully',
      userdetails: idx !== -1 ? state.users[idx] : body,
    })
  }

  if (method === 'POST' && pathname.startsWith('/user/dealer/create/')) {
    const userId = pathname.split('/').pop()
    const user = state.users.find((u) => u._id === userId)
    if (user) {
      user.is_dealer_details_completed = true
      user.user_dealer_details = {
        _id: makeId('dlr'),
        ...user.user_dealer_details,
        ...body,
      }
    }
    return ok({
      success: true,
      message: 'Dealer details saved successfully',
    })
  }

  if (method === 'PUT' && pathname.startsWith('/user/dealer/update/')) {
    const id = pathname.split('/').pop()
    const user = state.users.find(
      (u) => u._id === id || u.user_dealer_details?._id === id,
    )
    if (user) {
      user.is_dealer_details_completed = true
      user.user_dealer_details = { ...user.user_dealer_details, ...body }
    }
    return ok({
      success: true,
      message: 'Dealer details updated successfully',
    })
  }

  if (
    (method === 'POST' || method === 'PUT') &&
    pathname.startsWith('/user/financial/')
  ) {
    if (method === 'GET') {
      // handled below
    } else {
      const id = pathname.split('/').pop()
      const user = state.users.find((u) => u._id === id)
      if (user) {
        user.is_financial_details_completed = true
        user.user_financial_details = {
          ...user.user_financial_details,
          ...body,
        }
      }
      return ok({
        success: true,
        message: 'Financial details saved successfully',
      })
    }
  }

  if (method === 'PUT' && pathname.startsWith('/user/payment-contact/')) {
    const userId = pathname.split('/').pop()
    const user = state.users.find((u) => u._id === userId)
    if (user) {
      user.is_payment_contact_completed = true
      user.payment_contact = { ...body }
    }
    return ok({
      success: true,
      message: 'Payment contact updated successfully',
    })
  }

  if (method === 'GET' && pathname === '/user/dealer/dealer-grouped-by-code') {
    const grouped = {}
    state.users.forEach((u) => {
      const code = u.user_dealer_details?.dealer_code
      if (!code) return
      if (!grouped[code]) grouped[code] = []
      grouped[code].push({
        id: u._id,
        name: u.user_dealer_details.name,
        email: u.email,
      })
    })
    return ok({ success: true, data: grouped })
  }

  if (method === 'GET' && pathname.startsWith('/user/financial/stripe/')) {
    const id = pathname.split('/').pop()
    const user = state.users.find((u) => u._id === id) || state.users[0]
    const nowSec = Math.floor(Date.now() / 1000)
    const daySec = 86400
    return ok({
      success: true,
      data: {
        userDetails: user,
        financialDetails: user.user_financial_details || {},
        charges: [
          {
            id: 'ch_3Qdemo01',
            amount: 49500,
            status: 'succeeded',
            created: nowSec - 65 * daySec,
            payment_method_details: { type: 'card' },
            receipt_url: '',
          },
          {
            id: 'ch_3Qdemo02',
            amount: 49500,
            status: 'succeeded',
            created: nowSec - 42 * daySec,
            payment_method_details: { type: 'acss_debit' },
            receipt_url: '',
          },
          {
            id: 'ch_3Qdemo03',
            amount: 39500,
            status: 'succeeded',
            created: nowSec - 18 * daySec,
            payment_method_details: { type: 'card' },
            receipt_url: '',
          },
          {
            id: 'ch_3Qdemo04',
            amount: 49500,
            status: 'succeeded',
            created: nowSec - 5 * daySec,
            payment_method_details: { type: 'card' },
            receipt_url: '',
          },
        ],
        paymentMethods: [
          {
            id: 'pm_demo_1',
            type: 'card',
            card: {
              last4: '4242',
              exp_month: 11,
              exp_year: 2028,
              brand: 'visa',
            },
          },
          {
            id: 'pm_demo_2',
            type: 'acss_debit',
            acss_debit: { last4: '4821', bank_name: 'RBC Royal Bank' },
          },
        ],
        invoices: [
          {
            id: 'in_demo_101',
            amount_due: 49500,
            status: 'paid',
            created: nowSec - 42 * daySec,
            invoice_pdf: '',
          },
          {
            id: 'in_demo_102',
            amount_due: 49500,
            status: 'paid',
            created: nowSec - 5 * daySec,
            invoice_pdf: '',
          },
        ],
        paymentIntents: [],
      },
    })
  }

  // --- SETTINGS: TAX ---
  if (method === 'GET' && pathname === '/tax/list') {
    const search = params.get('search') || ''
    const filtered = state.taxes.filter((t) =>
      matchesSearch(search, [t.country_code, t.state_code, t.tax_name, t.rate]),
    )
    const paged = paginate(filtered, params)
    return ok({
      success: true,
      taxList: paged.rows,
      totalRecords: paged.totalRecords,
      totalPages: paged.totalPages,
      currentPage: paged.currentPage,
    })
  }
  if (method === 'GET' && pathname.startsWith('/tax/details/')) {
    const id = pathname.split('/').pop()
    const tax = state.taxes.find((t) => t._id === id) || state.taxes[0]
    return ok({ success: true, taxDetails: tax })
  }
  if (method === 'POST' && pathname === '/tax/create') {
    const item = {
      _id: makeId('tax'),
      country_code: 'CA',
      created_at: new Date().toISOString(),
      ...body,
    }
    state.taxes.unshift(item)
    return ok({
      success: true,
      message: 'Tax configuration created!',
      tax: item,
    })
  }
  if (method === 'PUT' && pathname.startsWith('/tax/edit/')) {
    const id = pathname.split('/').pop()
    const idx = state.taxes.findIndex((t) => t._id === id)
    if (idx !== -1) state.taxes[idx] = { ...state.taxes[idx], ...body }
    return ok({ success: true, message: 'Tax updated successfully!' })
  }
  if (method === 'DELETE' && pathname.startsWith('/tax/delete/')) {
    const id = pathname.split('/').pop()
    state.taxes = state.taxes.filter((t) => t._id !== id)
    return ok({
      success: true,
      message: 'Tax configuration deleted successfully',
    })
  }

  // --- SETTINGS: TERMS ---
  if (method === 'GET' && pathname === '/terms/list') {
    const search = params.get('search') || ''
    const filtered = state.terms.filter((t) =>
      matchesSearch(search, [t.version, t.content]),
    )
    const paged = paginate(filtered, params)
    return ok({
      success: true,
      termsList: paged.rows,
      totalRecords: paged.totalRecords,
      totalPages: paged.totalPages,
      currentPage: paged.currentPage,
    })
  }
  if (method === 'GET' && pathname.startsWith('/terms/details/')) {
    const id = pathname.split('/').pop()
    const term = state.terms.find((t) => t._id === id) || state.terms[0]
    return ok({ success: true, termsDetails: term })
  }
  if (method === 'POST' && pathname === '/terms/create') {
    const item = {
      _id: makeId('term'),
      created_at: new Date().toISOString(),
      ...body,
    }
    state.terms.unshift(item)
    return ok({ success: true, message: 'Terms & Conditions created!' })
  }
  if (method === 'PUT' && pathname.startsWith('/terms/update/')) {
    const id = pathname.split('/').pop()
    const idx = state.terms.findIndex((t) => t._id === id)
    if (idx !== -1) state.terms[idx] = { ...state.terms[idx], ...body }
    return ok({
      success: true,
      message: 'Terms & Conditions updated successfully!',
    })
  }
  if (method === 'DELETE' && pathname.startsWith('/terms/delete/')) {
    const id = pathname.split('/').pop()
    state.terms = state.terms.filter((t) => t._id !== id)
    return ok({ success: true, message: 'Terms deleted successfully' })
  }

  // --- SETTINGS: TEMPLATES ---
  if (method === 'GET' && pathname === '/template/list') {
    const search = params.get('search') || ''
    const filtered = state.templates.filter((t) =>
      matchesSearch(search, [t.from_name, t.from_email, t.type, t.subject]),
    )
    const paged = paginate(filtered, params)
    return ok({
      success: true,
      listTemplatesDetails: paged.rows,
      totalRecords: paged.totalRecords,
      totalPages: paged.totalPages,
      currentPage: paged.currentPage,
    })
  }
  if (method === 'GET' && pathname.startsWith('/template/details/')) {
    const id = pathname.split('/').pop()
    const tpl = state.templates.find((t) => t._id === id) || state.templates[0]
    return ok({ success: true, templateDetails: tpl })
  }
  if (method === 'POST' && pathname === '/template/create') {
    const item = {
      _id: makeId('tpl'),
      created_at: new Date().toISOString(),
      ...body,
    }
    state.templates.unshift(item)
    return ok({ success: true, message: 'Template created successfully!' })
  }
  if (method === 'PUT' && pathname.startsWith('/template/edit/')) {
    const id = pathname.split('/').pop()
    const idx = state.templates.findIndex((t) => t._id === id)
    if (idx !== -1) state.templates[idx] = { ...state.templates[idx], ...body }
    return ok({
      success: true,
      message: 'Template details updated successfully!',
    })
  }
  if (method === 'DELETE' && pathname.startsWith('/template/delete/')) {
    const id = pathname.split('/').pop()
    state.templates = state.templates.filter((t) => t._id !== id)
    return ok({ success: true, message: 'Template deleted successfully' })
  }

  // --- SETTINGS: TIMEFRAME & BUYER FEE ---
  if (method === 'GET' && pathname === '/setting/offer/timeframe') {
    return ok({ success: true, offer_time: state.timeframes.offer_time })
  }
  if (method === 'POST' && pathname === '/setting/offer/timeframe') {
    state.timeframes.offer_time = Number(body.timeframe || 30)
    return ok({ success: true, message: 'Offer timeframe updated!' })
  }
  if (method === 'GET' && pathname === '/setting/launch-to-buy/timeframe') {
    return ok({
      success: true,
      launch_to_buy_offer_time: state.timeframes.launch_to_buy_offer_time,
    })
  }
  if (method === 'POST' && pathname === '/setting/launch-to-buy/timeframe') {
    state.timeframes.launch_to_buy_offer_time = Number(body.timeframe || 60)
    return ok({ success: true, message: 'Launch-to-Buy timeframe updated!' })
  }
  if (method === 'GET' && pathname === '/setting/default-buyer-fees') {
    return ok({ success: true, default_fee: state.timeframes.default_fee })
  }
  if (method === 'POST' && pathname === '/setting/default-buyer-fees') {
    state.timeframes.default_fee = Number(body.default_fee || 495)
    return ok({ success: true, message: 'Default buyer fee updated!' })
  }
  if (method === 'POST' && pathname === '/setting/change-buyer-fees') {
    const user = state.users.find((u) => u._id === body.user_id)
    if (user) user.buying_fee = Number(body.buying_fee)
    return ok({
      success: true,
      message: "User's buying fees changed successfully",
    })
  }

  // --- SETTINGS: APP VERSION & MAINTENANCE ---
  if (method === 'GET' && pathname === '/app-version/get') {
    return ok(state.appVersion)
  }
  if (method === 'PATCH' && pathname === '/app-version/toggle-status') {
    state.appVersion.isActive = Boolean(body.isActive)
    return ok({
      success: true,
      message: `App update prompt ${state.appVersion.isActive ? 'enabled' : 'disabled'}`,
    })
  }
  if (method === 'PUT' && pathname === '/app-version/update') {
    state.appVersion = {
      ...state.appVersion,
      ...body,
      isActive: body.isActive === true || body.isActive === 'true',
    }
    return ok({ success: true, data: state.appVersion })
  }

  if (method === 'GET' && pathname === '/maintenance/config') {
    return ok(state.maintenanceConfig)
  }
  if (method === 'PATCH' && pathname === '/maintenance/toggle-status') {
    state.maintenanceConfig.isActive = Boolean(body.isActive)
    const liveCount = state.vehicles.filter((v) => v.status === 'live').length
    return ok({
      success: true,
      auctions: state.maintenanceConfig.isActive
        ? { paused: liveCount }
        : { resumed: liveCount },
    })
  }
  if (method === 'PUT' && pathname === '/maintenance/update') {
    const isActive = body.isActive === true || body.isActive === 'true'
    state.maintenanceConfig = {
      ...state.maintenanceConfig,
      ...body,
      isActive,
    }
    const liveCount = state.vehicles.filter((v) => v.status === 'live').length
    return ok({
      success: true,
      auctions: isActive ? { paused: liveCount } : { resumed: liveCount },
    })
  }

  // --- SETTINGS: OPTIONS ---
  if (method === 'GET' && pathname === '/options/grouped') {
    const grouped = {}
    state.options.forEach((opt) => {
      if (!opt.isActive) return
      if (!grouped[opt.category]) grouped[opt.category] = []
      grouped[opt.category].push({
        value: opt.value,
        label: opt.label,
        parent: opt.parent,
        metadata: opt.metadata,
      })
    })
    return ok({ success: true, data: grouped })
  }
  if (method === 'GET' && pathname === '/options/categories') {
    const categories = [...new Set(state.options.map((o) => o.category))]
    return ok({ success: true, categories })
  }
  if (method === 'GET' && pathname === '/options') {
    const search = params.get('search') || ''
    const category = params.get('category') || ''
    const filtered = state.options
      .filter((o) => (!category ? true : o.category === category))
      .filter((o) => matchesSearch(search, [o.category, o.value, o.label]))
    const paged = paginate(filtered, params)
    return ok({
      success: true,
      optionList: paged.rows,
      totalRecords: paged.totalRecords,
      totalPages: paged.totalPages,
      currentPage: paged.currentPage,
    })
  }
  if (method === 'GET' && pathname.startsWith('/options/')) {
    const id = pathname.split('/').pop()
    const option = state.options.find((o) => o._id === id) || state.options[0]
    return ok({ success: true, option })
  }
  if (method === 'POST' && pathname === '/options') {
    const item = {
      _id: makeId('opt'),
      created_at: new Date().toISOString(),
      ...body,
    }
    state.options.unshift(item)
    return ok({
      success: true,
      message: 'Option created successfully',
      option: item,
    })
  }
  if (method === 'PATCH' && pathname === '/options/reorder') {
    return ok({ success: true, message: 'Options reordered' })
  }
  if (method === 'PATCH' && pathname.startsWith('/options/')) {
    const id = pathname.split('/').pop()
    const idx = state.options.findIndex((o) => o._id === id)
    if (idx !== -1) state.options[idx] = { ...state.options[idx], ...body }
    return ok({ success: true, message: 'Option updated successfully!' })
  }
  if (method === 'DELETE' && pathname.startsWith('/options/')) {
    const id = pathname.split('/').pop()
    state.options = state.options.filter((o) => o._id !== id)
    return ok({ success: true, message: 'Option deleted successfully' })
  }

  // --- FEATURE FLAGS ---
  if (method === 'GET' && pathname === '/feature-flags') {
    return ok({ success: true, flags: state.featureFlags })
  }
  if (method === 'PATCH' && pathname.startsWith('/feature-flags/')) {
    const key = pathname.split('/').pop()
    const flag = state.featureFlags.find((f) => f.key === key)
    if (flag) {
      flag.enabled = Boolean(body.enabled)
      flag.updated_at = new Date().toISOString()
      flag.updated_by = { username: 'admin' }
    }
    return ok({
      success: true,
      message: `Feature flag "${key}" ${flag?.enabled ? 'enabled' : 'disabled'}`,
      flag,
    })
  }

  // --- ANNOUNCEMENTS ---
  if (method === 'GET' && pathname === '/announcements/list') {
    const search = params.get('search') || ''
    const filtered = state.announcements.filter((a) =>
      matchesSearch(search, [a.title, a.message, a.target_role, a.status]),
    )
    const paged = paginate(filtered, params)
    return ok({
      success: true,
      announcementList: paged.rows,
      totalRecords: paged.totalRecords,
      totalPages: paged.totalPages,
      currentPage: paged.currentPage,
    })
  }
  if (method === 'GET' && pathname.startsWith('/announcements/details/')) {
    const id = pathname.split('/').pop()
    const item =
      state.announcements.find((a) => a._id === id) || state.announcements[0]
    return ok({ success: true, announcementDetails: item })
  }
  if (method === 'POST' && pathname === '/announcements/create') {
    const item = {
      _id: makeId('ann'),
      created_by: { username: 'admin' },
      created_at: new Date().toISOString(),
      ...body,
    }
    state.announcements.unshift(item)
    return ok({ success: true, message: 'Announcement created successfully!' })
  }
  if (method === 'PUT' && pathname.startsWith('/announcements/edit/')) {
    const id = pathname.split('/').pop()
    const idx = state.announcements.findIndex((a) => a._id === id)
    if (idx !== -1) {
      state.announcements[idx] = { ...state.announcements[idx], ...body }
    }
    return ok({ success: true, message: 'Announcement updated successfully!' })
  }
  if (method === 'DELETE' && pathname.startsWith('/announcements/delete/')) {
    const id = pathname.split('/').pop()
    state.announcements = state.announcements.filter((a) => a._id !== id)
    return ok({ success: true, message: 'Announcement deleted successfully' })
  }

  // --- NOTIFICATIONS ---
  if (method === 'GET' && pathname === '/notification/list') {
    return ok({ success: true, notifications: [...state.notifications] })
  }
  if (method === 'GET' && pathname === '/notification/latest/list') {
    return ok({ success: true, notifications: state.notifications.slice(0, 5) })
  }
  if (method === 'POST' && pathname.startsWith('/notification/read/')) {
    const id = pathname.split('/').pop()
    const n = state.notifications.find((item) => item._id === id)
    if (n) n.is_admin_read = true
    emitMockSocket('admin_single_notifications_read', { id })
    return ok({ success: true })
  }
  if (method === 'POST' && pathname === '/notification/all/read') {
    state.notifications.forEach((n) => {
      n.is_admin_read = true
    })
    emitMockSocket('admin_all_notifications_read', {})
    return ok({ success: true })
  }
  if (
    method === 'POST' &&
    pathname === '/push/notification/send-notifications'
  ) {
    const newNotif = {
      _id: makeId('notif'),
      type: 'user',
      message: `${body.title || 'Admin Broadcast'}: ${body.message || ''}`,
      is_admin_read: false,
      user_id: { _id: state.users[0]._id },
      created_at: new Date().toISOString(),
    }
    state.notifications.unshift(newNotif)
    emitMockSocket('notification_received', newNotif)
    return ok({ success: true, message: 'Notification sent successfully!' })
  }
  if (
    method === 'POST' &&
    (pathname === '/push/notification/store/token' ||
      pathname === '/notifications/devices/register' ||
      pathname === '/notifications/devices/unregister')
  ) {
    return ok({ success: true })
  }

  // --- REPORTS ---
  if (method === 'GET' && pathname === '/vehicle/seller-report/summary') {
    return ok({
      success: true,
      data: [
        { label: 'TOTAL REVENUE', value: '$1,842,500', trend: '+16.4%' },
        { label: 'VEHICLES SOLD', value: '38', trend: '+12.1%' },
        { label: 'AVG SALE PRICE', value: '$48,487', trend: '+4.8%' },
        { label: 'THIS MONTH', value: '$312,900', trend: '+21.3%' },
      ],
    })
  }
  if (method === 'GET' && pathname === '/vehicle/monthly-report-data') {
    return ok({
      success: true,
      data: [
        { month: 'Jun', sold: 14, revenue: '$645,000', avgPrice: '$46,071' },
        { month: 'Jul', sold: 18, revenue: '$842,000', avgPrice: '$46,777' },
        { month: 'Aug', sold: 21, revenue: '$1,012,000', avgPrice: '$48,190' },
        { month: 'Sep', sold: 19, revenue: '$918,500', avgPrice: '$48,342' },
        { month: 'Oct', sold: 24, revenue: '$1,176,000', avgPrice: '$49,000' },
        { month: 'Nov', sold: 27, revenue: '$1,336,500', avgPrice: '$49,500' },
      ],
    })
  }
  if (method === 'GET' && pathname === '/vehicle/seller-report/monthly-sales') {
    return ok({
      success: true,
      data: [
        { name: 'Jun', soldCount: 14, revenue: 645000 },
        { name: 'Jul', soldCount: 18, revenue: 842000 },
        { name: 'Aug', soldCount: 21, revenue: 1012000 },
        { name: 'Sep', soldCount: 19, revenue: 918500 },
        { name: 'Oct', soldCount: 24, revenue: 1176000 },
        { name: 'Nov', soldCount: 27, revenue: 1336500 },
      ],
    })
  }
  if (method === 'GET' && pathname === '/vehicle/seller-report/top-makes') {
    return ok({
      success: true,
      data: [
        { name: 'Ford', value: 28 },
        { name: 'Toyota', value: 24 },
        { name: 'Honda', value: 19 },
        { name: 'BMW', value: 14 },
        { name: 'Ram', value: 12 },
      ],
    })
  }
  if (method === 'GET' && pathname === '/vehicle/seller-report/weekly-trends') {
    return ok({
      success: true,
      data: [
        { name: 'W1', listings: 22, sold: 14 },
        { name: 'W2', listings: 29, sold: 19 },
        { name: 'W3', listings: 25, sold: 21 },
        { name: 'W4', listings: 34, sold: 26 },
      ],
    })
  }
  if (
    method === 'GET' &&
    pathname === '/vehicle/seller-report/sales-by-region'
  ) {
    return ok({
      success: true,
      data: [
        { name: 'Ontario', value: 44 },
        { name: 'British Columbia', value: 26 },
        { name: 'Alberta', value: 18 },
        { name: 'Quebec', value: 12 },
      ],
    })
  }
  if (method === 'GET' && pathname === '/vehicle/seller-report/price-segment') {
    return ok({
      success: true,
      data: [
        { name: '<$25K', count: 9 },
        { name: '$25K-$40K', count: 22 },
        { name: '$40K-$60K', count: 31 },
        { name: '$60K-$80K', count: 14 },
        { name: '$80K+', count: 6 },
      ],
    })
  }
  if (method === 'GET' && pathname === '/vehicle/top-seller-data') {
    return ok({
      success: true,
      data: [
        {
          rank: 1,
          name: 'Maple Leaf Motors',
          vehicles: 28,
          revenue: '$1,420,500',
          avgPrice: '$50,732',
          rating: '4.9',
        },
        {
          rank: 2,
          name: 'Pacific Coast Auto Group',
          vehicles: 22,
          revenue: '$1,105,800',
          avgPrice: '$50,263',
          rating: '4.8',
        },
        {
          rank: 3,
          name: 'Apex Fleet Remarketing',
          vehicles: 17,
          revenue: '$842,300',
          avgPrice: '$49,547',
          rating: '4.7',
        },
      ],
    })
  }
  if (method === 'GET' && pathname === '/vehicle/average-days-to-sell') {
    return ok({
      success: true,
      data: [
        { name: 'Maple Leaf', value: 3.4 },
        { name: 'Pacific Coast', value: 4.1 },
        { name: 'Apex Fleet', value: 5.2 },
        { name: 'Prairie Auto', value: 6.0 },
      ],
    })
  }
  if (method === 'GET' && pathname === '/vehicle/seller-revenue-share') {
    return ok({
      success: true,
      data: [
        { name: 'Maple Leaf Motors', value: 41 },
        { name: 'Pacific Coast Auto', value: 28 },
        { name: 'Apex Fleet', value: 19 },
        { name: 'Others', value: 12 },
      ],
    })
  }
  if (method === 'GET' && pathname === '/vehicle/seller-dashboard') {
    return ok({
      success: true,
      data: [
        {
          rank: 1,
          initials: 'ML',
          name: 'Maple Leaf Motors',
          vehicles: 28,
          revenue: '$1,420,500',
          avgPrice: '$50,732',
        },
        {
          rank: 2,
          initials: 'PC',
          name: 'Pacific Coast Auto Group',
          vehicles: 22,
          revenue: '$1,105,800',
          avgPrice: '$50,263',
        },
        {
          rank: 3,
          initials: 'AF',
          name: 'Apex Fleet Remarketing',
          vehicles: 17,
          revenue: '$842,300',
          avgPrice: '$49,547',
        },
        {
          rank: 4,
          initials: 'PW',
          name: 'Prairie Wholesale Motors',
          vehicles: 11,
          revenue: '$495,000',
          avgPrice: '$45,000',
        },
      ],
    })
  }
  if (method === 'GET' && pathname === '/vehicle/top-seller-monthly-trend') {
    return ok({
      success: true,
      sellerNames: ['Daniel Mercer', 'Nathaniel Brooks', 'Caleb Foster'],
      data: [
        {
          name: 'Jul',
          'Daniel Mercer': 6,
          'Nathaniel Brooks': 5,
          'Caleb Foster': 3,
        },
        {
          name: 'Aug',
          'Daniel Mercer': 8,
          'Nathaniel Brooks': 6,
          'Caleb Foster': 4,
        },
        {
          name: 'Sep',
          'Daniel Mercer': 7,
          'Nathaniel Brooks': 7,
          'Caleb Foster': 5,
        },
        {
          name: 'Oct',
          'Daniel Mercer': 10,
          'Nathaniel Brooks': 8,
          'Caleb Foster': 6,
        },
        {
          name: 'Nov',
          'Daniel Mercer': 12,
          'Nathaniel Brooks': 9,
          'Caleb Foster': 7,
        },
      ],
    })
  }
  if (method === 'GET' && pathname === '/vehicle/top-buyers') {
    return ok({
      success: true,
      data: [
        {
          rank: 1,
          name: 'NorthStar Auto Exchange',
          count: 24,
          revenue: '$1,248,000',
        },
        {
          rank: 2,
          name: 'Summit Luxury Imports',
          count: 19,
          revenue: '$1,092,400',
        },
        {
          rank: 3,
          name: 'Montreal Direct Auto',
          count: 15,
          revenue: '$694,500',
        },
      ],
    })
  }
  if (method === 'GET' && pathname === '/vehicle/buyer-dashboard') {
    return ok({
      success: true,
      data: [
        {
          rank: 1,
          initials: 'NS',
          name: 'NorthStar Auto Exchange',
          vehicles: 24,
          revenue: '$1,248,000',
          avgPrice: '$52,000',
        },
        {
          rank: 2,
          initials: 'SL',
          name: 'Summit Luxury Imports',
          vehicles: 19,
          revenue: '$1,092,400',
          avgPrice: '$57,494',
        },
        {
          rank: 3,
          initials: 'MD',
          name: 'Montreal Direct Auto',
          vehicles: 15,
          revenue: '$694,500',
          avgPrice: '$46,300',
        },
        {
          rank: 4,
          initials: 'SF',
          name: 'Sunbelt Fleet Acquisitions',
          vehicles: 10,
          revenue: '$442,000',
          avgPrice: '$44,200',
        },
      ],
    })
  }
  if (method === 'GET' && pathname === '/vehicle/buyer-spending-share') {
    return ok({
      success: true,
      data: [
        { name: 'NorthStar Auto', value: 36 },
        { name: 'Summit Luxury', value: 31 },
        { name: 'Montreal Direct', value: 20 },
        { name: 'Others', value: 13 },
      ],
    })
  }
  if (method === 'GET' && pathname === '/vehicle/top-buyer-monthly-trend') {
    return ok({
      success: true,
      buyerNames: ['Marcus Vance', 'Elena Rostova', 'Liam Tremblay'],
      data: [
        {
          name: 'Jul',
          'Marcus Vance': 5,
          'Elena Rostova': 4,
          'Liam Tremblay': 3,
        },
        {
          name: 'Aug',
          'Marcus Vance': 6,
          'Elena Rostova': 5,
          'Liam Tremblay': 4,
        },
        {
          name: 'Sep',
          'Marcus Vance': 7,
          'Elena Rostova': 6,
          'Liam Tremblay': 4,
        },
        {
          name: 'Oct',
          'Marcus Vance': 9,
          'Elena Rostova': 7,
          'Liam Tremblay': 5,
        },
        {
          name: 'Nov',
          'Marcus Vance': 10,
          'Elena Rostova': 8,
          'Liam Tremblay': 6,
        },
      ],
    })
  }
  if (method === 'GET' && pathname === '/vehicle/most-purchased-make') {
    return ok({
      success: true,
      data: [
        { name: 'Ford', value: 21 },
        { name: 'Toyota', value: 18 },
        { name: 'BMW', value: 14 },
        { name: 'Lexus', value: 11 },
        { name: 'Tesla', value: 9 },
      ],
    })
  }
  if (method === 'GET' && pathname === '/vehicle/vehicle-report') {
    return ok({
      success: true,
      data: [
        { label: 'AVG DAYS ON MARKET', value: '5.4' },
        { label: 'INVENTORY HEALTH', value: '94.2%' },
        { label: 'PRICE ALERTS', value: '3' },
        { label: 'TOTAL INVENTORY', value: String(state.vehicles.length) },
      ],
    })
  }
  if (method === 'GET' && pathname === '/vehicle/vehicle-report-details') {
    return ok({ success: true, data: state.vehicles })
  }
  if (method === 'GET' && pathname === '/vehicle/vehicle-fuel-type') {
    return ok({
      success: true,
      data: [
        { name: 'Gasoline', value: 9 },
        { name: 'Hybrid', value: 2 },
        { name: 'Electric', value: 1 },
      ],
    })
  }
  if (method === 'GET' && pathname === '/vehicle/vehicle-by-year') {
    return ok({
      success: true,
      data: [
        { name: '2021', count: 4 },
        { name: '2022', count: 14 },
        { name: '2023', count: 24 },
        { name: '2024', count: 18 },
      ],
    })
  }
  if (method === 'GET' && pathname === '/vehicle/vehicle-milage-distribution') {
    return ok({
      success: true,
      data: [
        { name: '<15k km', count: 12 },
        { name: '15k-30k', count: 21 },
        { name: '30k-50k', count: 16 },
        { name: '50k+', count: 7 },
      ],
    })
  }
  if (
    method === 'GET' &&
    pathname === '/vehicle/vehicle-inventory-distribution'
  ) {
    return ok({
      success: true,
      data: [
        { name: '0-3 days', count: 19 },
        { name: '4-7 days', count: 15 },
        { name: '8-14 days', count: 8 },
        { name: '15+ days', count: 3 },
      ],
    })
  }
  if (
    method === 'GET' &&
    pathname === '/vehicle/vehicle-model-performance-radar'
  ) {
    return ok({
      success: true,
      data: [
        { subject: 'F-150', views: 120, offers: 42, sold: 18 },
        { subject: 'RAV4', views: 110, offers: 38, sold: 15 },
        { subject: 'X5', views: 88, offers: 26, sold: 11 },
        { subject: 'Model Y', views: 96, offers: 31, sold: 13 },
        { subject: 'CR-V', views: 82, offers: 24, sold: 10 },
      ],
    })
  }
  if (method === 'GET' && pathname === '/vehicle/vehicle-avg-price-trend') {
    return ok({
      success: true,
      data: [
        { name: 'Jun', value: 44200 },
        { name: 'Jul', value: 45800 },
        { name: 'Aug', value: 47100 },
        { name: 'Sep', value: 46900 },
        { name: 'Oct', value: 49200 },
        { name: 'Nov', value: 51450 },
      ],
    })
  }

  // --- CONTACT SUPPORT ---
  if (method === 'GET' && pathname === '/support/list') {
    const search = params.get('search') || ''
    const statusFilter = params.get('status') || 'all'
    const sortField = params.get('sortField') || 'createdAt'
    const sortOrder = params.get('sortOrder') === 'asc' ? 'asc' : 'desc'

    const statusCounts = {
      all: state.supportRequests.length,
      Open: state.supportRequests.filter((t) => t.status === 'Open').length,
      'In Progress': state.supportRequests.filter(
        (t) => t.status === 'In Progress',
      ).length,
      Resolved: state.supportRequests.filter((t) => t.status === 'Resolved')
        .length,
      Closed: state.supportRequests.filter((t) => t.status === 'Closed').length,
      unresolved: state.supportRequests.filter(
        (t) => t.status === 'Open' || t.status === 'In Progress',
      ).length,
    }

    const filtered = state.supportRequests
      .filter((t) => {
        if (
          statusFilter &&
          statusFilter !== 'all' &&
          t.status.toLowerCase() !== statusFilter.toLowerCase()
        ) {
          return false
        }
        return matchesSearch(search, [
          t.ticketId,
          t.requesterName,
          t.requesterEmail,
          t.subject,
          t.category,
          t.description,
          t.vin,
        ])
      })
      .sort((a, b) => {
        const mul = sortOrder === 'asc' ? 1 : -1
        if (sortField === 'createdAt' || sortField === 'updatedAt') {
          return (
            (new Date(a[sortField]).getTime() -
              new Date(b[sortField]).getTime()) *
            mul
          )
        }
        return (
          String(a[sortField] || '').localeCompare(
            String(b[sortField] || ''),
            undefined,
            { numeric: true, sensitivity: 'base' },
          ) * mul
        )
      })

    const pg = paginate(filtered, params)
    return ok({
      success: true,
      supportRequests: pg.rows,
      totalRecords: pg.totalRecords,
      totalPages: pg.totalPages,
      currentPage: pg.currentPage,
      statusCounts,
    })
  }

  if (method === 'GET' && pathname.startsWith('/support/details/')) {
    const id = pathname.split('/').pop()
    const ticket = state.supportRequests.find(
      (t) => t._id === id || t.ticketId === id,
    )
    if (!ticket) {
      return {
        data: { success: false, message: 'Support request not found' },
        status: 404,
        statusText: 'Not Found',
        headers: {},
        config,
      }
    }
    return ok({ success: true, supportRequest: ticket })
  }

  if (method === 'PATCH' && pathname.startsWith('/support/status/')) {
    const id = pathname.split('/').pop()
    const allowedStatuses = ['Open', 'In Progress', 'Resolved', 'Closed']
    if (!allowedStatuses.includes(body?.status)) {
      return {
        data: { success: false, message: 'Invalid support ticket status' },
        status: 400,
        statusText: 'Bad Request',
        headers: {},
        config,
      }
    }
    const idx = state.supportRequests.findIndex(
      (t) => t._id === id || t.ticketId === id,
    )
    if (idx === -1) {
      return {
        data: { success: false, message: 'Support request not found' },
        status: 404,
        statusText: 'Not Found',
        headers: {},
        config,
      }
    }
    state.supportRequests[idx] = {
      ...state.supportRequests[idx],
      status: body.status,
      updatedAt: new Date().toISOString(),
    }
    return ok({
      success: true,
      supportRequest: state.supportRequests[idx],
      message: `Ticket status updated to ${body.status}`,
    })
  }

  if (method === 'POST' && pathname.startsWith('/support/reply/')) {
    const id = pathname.split('/').pop()
    const text = String(body?.message || '').trim()
    if (!text) {
      return {
        data: { success: false, message: 'Reply message is required' },
        status: 400,
        statusText: 'Bad Request',
        headers: {},
        config,
      }
    }
    const idx = state.supportRequests.findIndex(
      (t) => t._id === id || t.ticketId === id,
    )
    if (idx === -1) {
      return {
        data: { success: false, message: 'Support request not found' },
        status: 404,
        statusText: 'Not Found',
        headers: {},
        config,
      }
    }
    const now = new Date().toISOString()
    const replyEntry = {
      id: makeId('sup_m'),
      sender: state.adminDetails?.username || 'Revvit Dealer Support',
      senderType: 'admin',
      text,
      createdAt: now,
    }
    const current = state.supportRequests[idx]
    state.supportRequests[idx] = {
      ...current,
      status: current.status === 'Open' ? 'In Progress' : current.status,
      updatedAt: now,
      messages: [...(current.messages || []), replyEntry],
    }
    return ok({
      success: true,
      supportRequest: state.supportRequests[idx],
      message: 'Response sent to user',
    })
  }

  if (method === 'POST' && pathname.startsWith('/support/notes/')) {
    const id = pathname.split('/').pop()
    const text = String(body?.note || '').trim()
    if (!text) {
      return {
        data: { success: false, message: 'Internal note cannot be empty' },
        status: 400,
        statusText: 'Bad Request',
        headers: {},
        config,
      }
    }
    const idx = state.supportRequests.findIndex(
      (t) => t._id === id || t.ticketId === id,
    )
    if (idx === -1) {
      return {
        data: { success: false, message: 'Support request not found' },
        status: 404,
        statusText: 'Not Found',
        headers: {},
        config,
      }
    }
    const now = new Date().toISOString()
    const noteEntry = {
      id: makeId('note'),
      author: state.adminDetails?.username || 'Revvit Admin',
      text,
      createdAt: now,
    }
    const current = state.supportRequests[idx]
    state.supportRequests[idx] = {
      ...current,
      updatedAt: now,
      internalNotes: [...(current.internalNotes || []), noteEntry],
    }
    return ok({
      success: true,
      supportRequest: state.supportRequests[idx],
      message: 'Internal note added',
    })
  }

  return ok({ success: true })
}
