import React, { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { LuUsers, LuHash, LuMail, LuUser, LuSearch } from 'react-icons/lu'

import { usersApi } from 'features/users/api/usersApi'
import Title from 'ui/Title'
import { useNavigate } from 'react-router-dom'

const AdminDealerGroups = () => {
  const [groupedData, setGroupedData] = useState({})
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const fetchGroupedDealers = async () => {
      try {
        const { data } = await usersApi.dealersGroupedByCode()
        if (data.success) {
          setGroupedData(data.data)
        }
      } catch (error) {
        toast.error('Failed to load dealer groups')
      } finally {
        setLoading(false)
      }
    }
    fetchGroupedDealers()
  }, [])

  // Filter grouped data based on dealer code or dealer names
  const filteredCodes = Object.keys(groupedData).filter((code) => {
    const matchesCode = code.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesDealerName = groupedData[code].some((dealer) =>
      dealer.name.toLowerCase().includes(searchTerm.toLowerCase()),
    )
    return matchesCode || matchesDealerName
  })

  if (loading)
    return (
      <div className='flex flex-col justify-center items-center h-96 gap-4'>
        <div className='animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent'></div>
        <p className='text-xs font-bold text-muted-foreground uppercase tracking-widest'>
          Organizing Dealer Groups...
        </p>
      </div>
    )

  return (
    <div className='p-6 md:p-10 bg-background min-h-screen animate-in fade-in duration-500'>
      <div className='max-w-full mx-auto'>
        {/* Header Section */}
        <div className='mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4'>
          <div>
            <Title customTitle='Inventory Sharing' />
            <p className='text-muted-foreground text-xs font-medium mt-1 uppercase tracking-wider'>
              View dealers categorized by their unique sharing codes
            </p>
          </div>

          {/* Search Bar matching the design pattern */}
          <div className='relative group'>
            <LuSearch
              className='absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors'
              size={18}
            />
            <input
              type='text'
              placeholder='SEARCH CODE OR DEALER...'
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className='bg-card border border-border h-12 pl-12 pr-6 rounded-xl w-full md:w-80 outline-none focus:ring-2 focus:ring-primary/20 transition-all text-xs font-bold tracking-widest'
            />
          </div>
        </div>

        {/* TOP BAR: OVERVIEW STATS */}
        <div className='flex flex-col md:flex-row gap-6 bg-card p-6 rounded-2xl border border-border shadow-sm mb-8'>
          <div className='flex items-center gap-4 border-r border-border pr-8'>
            <div className='h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary'>
              <LuHash size={24} />
            </div>
            <div>
              <h1 className='text-lg font-bold text-foreground tracking-tight'>
                {Object.keys(groupedData).length}
              </h1>
              <p className='text-muted-foreground text-[10px] font-bold uppercase tracking-widest'>
                Active Codes
              </p>
            </div>
          </div>
          <div className='flex items-center gap-4'>
            <div className='h-12 w-12 rounded-xl bg-success/10 flex items-center justify-center text-success'>
              <LuUsers size={24} />
            </div>
            <div>
              <h1 className='text-lg font-bold text-foreground tracking-tight'>
                {Object.values(groupedData).flat().length}
              </h1>
              <p className='text-muted-foreground text-[10px] font-bold uppercase tracking-widest'>
                Total Dealers
              </p>
            </div>
          </div>
        </div>

        {/* GRID OF GROUPS */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {filteredCodes.length > 0 ? (
            filteredCodes.map((code) => (
              <div
                key={code}
                className='bg-card rounded-2xl border border-border shadow-sm hover:border-primary/40 transition-all overflow-hidden flex flex-col'
              >
                {/* Group Header */}
                <div className='p-5 border-b border-border bg-background/30 flex justify-between items-center'>
                  <div className='flex items-center gap-3'>
                    <span className='bg-primary text-primary-foreground text-[10px] font-black px-2 py-1 rounded-md tracking-tighter'>
                      CODE
                    </span>
                    <h3 className='text-sm font-bold text-foreground'>
                      {code}
                    </h3>
                  </div>
                  <span className='text-[10px] font-bold text-muted-foreground bg-muted px-2 py-1 rounded-full uppercase tracking-widest'>
                    {groupedData[code].length} Dealers
                  </span>
                </div>

                {/* Dealer List */}
                <div
                  className='p-4 flex-1 space-y-3 max-h-[250px] overflow-y-auto'
                  style={{ scrollbarWidth: 'none' }}
                >
                  {groupedData[code].map((dealer) => (
                    <div
                      onClick={() => navigate(`/user/view/${dealer?.id}`)}
                      key={dealer.id}
                      className='group p-3 rounded-xl bg-background/50 border border-border/50 hover:bg-background transition-colors cursor-pointer hover:border-primary/40'
                    >
                      <div className='flex items-start gap-3'>
                        <div className='h-8 w-8 rounded-lg bg-card border border-border flex items-center justify-center text-muted-foreground shrink-0'>
                          <LuUser size={16} />
                        </div>
                        <div className='overflow-hidden'>
                          <p className='text-[11px] font-bold text-foreground uppercase truncate tracking-tight'>
                            {dealer.name}
                          </p>
                          <div className='flex items-center gap-1.5 text-muted-foreground mt-0.5'>
                            <LuMail size={10} />
                            <p className='text-[10px] font-medium truncate lowercase'>
                              {dealer.email}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <div className='col-span-full py-20 text-center bg-card rounded-2xl border border-dashed border-border'>
              <p className='text-muted-foreground text-xs font-bold uppercase tracking-[0.2em]'>
                No groups found matching your search
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default AdminDealerGroups
