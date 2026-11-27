import React, { useEffect, useState } from 'react'
import DataTable from 'react-data-table-component'
import { LuTrophy, LuMedal, LuAward, LuChevronDown } from 'react-icons/lu'
import { reportsApi } from 'features/reports/api/reportsApi'

const SellerLeaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true)
      try {
        const response = await reportsApi.sellerDashboard()
        if (response.data.success) {
          setLeaderboard(response.data.data)
        }
      } catch (error) {
        console.error('Error fetching leaderboard', error)
      } finally {
        setLoading(false)
      }
    }
    fetchLeaderboard()
  }, [])

  // --- Table Column Definitions ---
  const columns = [
    {
      name: 'RANK',
      width: '80px',
      cell: (row) => {
        if (row.rank === 1)
          return <LuTrophy className='text-[#f59e0b] w-[20px] h-[20px]' />
        if (row.rank === 2)
          return <LuMedal className='text-[#94a3b8] w-[20px] h-[20px]' />
        if (row.rank === 3)
          return <LuAward className='text-[#cd7f32] w-[20px] h-[20px]' />
        return (
          <span className='text-[#64748b] font-[600] text-xs ml-[4px]'>
            #{row.rank}
          </span>
        )
      },
    },
    {
      name: 'SELLER',
      grow: 2,
      cell: (row) => (
        <div className='flex items-center gap-[12px]'>
          <div className='w-[32px] h-[32px] rounded-full bg-primary/[0.1] text-primary flex items-center justify-center text-[11px] font-[700]'>
            {row.initials}
          </div>
          <span className='text-[#0f172a] font-[700] text-xs'>{row.name}</span>
        </div>
      ),
    },
    {
      name: 'VEHICLES',
      center: true,
      selector: (row) => row.vehicles,
      cell: (row) => (
        <span className='font-[700] text-xs text-[#0f172a]'>
          {row.vehicles}
        </span>
      ),
    },
    {
      name: 'REVENUE',
      selector: (row) => row.revenue,
      cell: (row) => (
        <span className='font-[800] text-xs text-[#e92063]'>{row.revenue}</span>
      ),
    },
    {
      name: 'AVG PRICE',
      selector: (row) => row.avgPrice,
      cell: (row) => (
        <span className='text-[#64748b] text-xs'>{row.avgPrice}</span>
      ),
    },
  ]

  // --- Table Styles ---
  const customStyles = {
    table: { style: { backgroundColor: 'transparent' } },
    headRow: {
      style: {
        backgroundColor: 'transparent',
        borderBottom: '1px solid #f1f5f9',
        minHeight: '42px',
      },
    },
    headCells: {
      style: {
        fontSize: '11px',
        fontWeight: '700',
        color: '#94a3b8',
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
      },
    },
    rows: {
      style: {
        minHeight: '60px',
        borderBottom: '1px solid #f8fafc',
        '&:hover': {
          backgroundColor: '#f8fafc',
          cursor: 'pointer',
        },
      },
    },
  }

  return (
    <div className='w-full bg-white border border-[#e2e8f0] rounded-[12px] shadow-sm overflow-hidden'>
      {/* Card Header */}
      <div className='p-[24px] pb-[8px]'>
        <h3 className='text-[18px] font-[700] text-[#0f172a] flex items-center gap-[10px]'>
          <span className='w-[4px] h-[18px] bg-[#ef4444] rounded-full'></span>
          Seller Leaderboard
        </h3>
      </div>

      {/* Table Section */}
      <div className='px-[8px] pb-[8px]'>
        <DataTable
          columns={columns}
          data={leaderboard}
          customStyles={customStyles}
          progressPending={loading}
          progressComponent={
            <div className='py-[40px] flex justify-center'>
              <div className='w-[32px] h-[32px] border-[3px] border-[#ef4444] border-t-transparent rounded-full animate-spin'></div>
            </div>
          }
          noDataComponent={
            <div className='py-[40px] text-[#64748b]'>
              No sales found for this period.
            </div>
          }
          sortIcon={<LuChevronDown />}
          responsive
        />
      </div>
    </div>
  )
}

export default SellerLeaderboard
