import React, { useState, forwardRef } from 'react'
import DatePicker from 'react-datepicker'
import { LuCalendar, LuDownload, LuFileText } from 'react-icons/lu'

import 'react-datepicker/dist/react-datepicker.css'
import PropTypes from 'prop-types'

const FilterHeader = ({
  title = 'Dashboard',
  onDateChange,
  onExportCSV,
  onExportPDF,
}) => {
  const [fromDate, setFromDate] = useState(null)
  const [toDate, setToDate] = useState(null)

  const btnClass = `inline-flex items-center justify-center gap-[8px] whitespace-nowrap transition-[all] duration-[200ms] 
    border border-[#e2e8f0] hover:bg-[#f1f5f9] rounded-[6px] h-[36px] px-[12px] 
    text-[13px] font-[500] text-[#0f172a] outline-none shadow-sm cursor-pointer`

  const handleFromChange = (date) => {
    setFromDate(date)
    if (onDateChange) {
      onDateChange(date, toDate)
    }
  }

  const handleToChange = (date) => {
    setToDate(date)
    if (onDateChange) {
      onDateChange(fromDate, date)
    }
  }

  const CustomFromDateButton = forwardRef(({ value, onClick }, ref) => (
    <button className={btnClass} onClick={onClick} ref={ref} type='button'>
      <LuCalendar className='h-[15px] w-[15px] text-[#64748b]' />
      {value || 'From'}
    </button>
  ))
  CustomFromDateButton.displayName = 'CustomFromDateButton'
  CustomFromDateButton.propTypes = {
    value: PropTypes.string,
    onClick: PropTypes.func,
  }

  const CustomToDateButton = forwardRef(({ value, onClick }, ref) => (
    <button className={btnClass} onClick={onClick} ref={ref} type='button'>
      <LuCalendar className='h-[15px] w-[15px] text-[#64748b]' />
      {value || 'To'}
    </button>
  ))
  CustomToDateButton.displayName = 'CustomToDateButton'
  CustomToDateButton.propTypes = {
    value: PropTypes.string,
    onClick: PropTypes.func,
  }

  return (
    <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-[16px] mb-[24px]'>
      <style>{`
        .react-datepicker { border-radius: 12px; border: 1px solid #e2e8f0; font-family: inherit; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1); }
        .react-datepicker__header { background-color: white; border-bottom: 1px solid #f1f5f9; border-top-right-radius: 12px; border-top-left-radius: 12px; }
        .react-datepicker__day--selected { background-color: #ef4444 !important; border-radius: 8px; }
        .react-datepicker__day--keyboard-selected { background-color: rgba(239,68,68,0.1); color: #ef4444; border-radius: 8px; }
        .react-datepicker__day:hover { border-radius: 8px; }
      `}</style>

      <h1 className='text-[24px] font-[700] text-[#0f172a]'>{title}</h1>

      <div className='flex flex-wrap items-center gap-[8px]'>
        <DatePicker
          selected={fromDate}
          onChange={handleFromChange}
          customInput={<CustomFromDateButton />}
          dateFormat='MMM dd, yyyy'
        />

        <DatePicker
          selected={toDate}
          onChange={handleToChange}
          customInput={<CustomToDateButton />}
          dateFormat='MMM dd, yyyy'
        />

        <button className={btnClass} type='button' onClick={onExportCSV}>
          <LuDownload className='h-[15px] w-[15px]' /> CSV
        </button>
        <button className={btnClass} type='button' onClick={onExportPDF}>
          <LuFileText className='h-[15px] w-[15px]' /> PDF
        </button>
      </div>
    </div>
  )
}

FilterHeader.propTypes = {
  title: PropTypes.string,
  onExportCSV: PropTypes.func,
  onExportPDF: PropTypes.func,
  onDateChange: PropTypes.func,
}

export default FilterHeader
