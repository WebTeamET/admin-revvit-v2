import React from 'react'
import ToolTip from 'ui/ToolTip'

export const CATEGORY_LABELS = {
  country: 'Country',
  province: 'Province/State',
  fuelType: 'Fuel Type',
  transmission: 'Transmission',
  engineCylinders: 'Engine Cylinders',
  drivetrain: 'Drivetrain',
  passenger: 'Passenger Limit',
  doors: 'Number of Doors',
  mileage: 'Mileage Unit',
  has_accident: 'Has Accident Status',
  color: 'Exterior/Interior Color',
  structural_parts: 'Structural Parts',
  radioOption: 'Radio Option (Yes/No)',
  windshield: 'Windshield Condition',
  tires: 'Tires Condition',
  suspension: 'Suspension Condition',
  brakeType: 'Brake Type',
  timezone: 'Time Zone',
  sortFields: 'Sort Fields',
}

export const columns = [
  {
    name: 'Category',
    sortable: true,
    selector: ({ category }) => CATEGORY_LABELS[category] || category,
  },
  {
    name: 'Value',
    sortable: true,
    selector: ({ value }) => value,
  },
  {
    name: 'Label',
    sortable: true,
    selector: ({ label }) => label,
  },
  {
    name: 'Sort Order',
    sortable: true,
    selector: ({ sortOrder }) => sortOrder,
  },
  {
    name: 'Status',
    sortable: true,
    selector: ({ isActive }) => (isActive ? 'Active' : 'Inactive'),
  },
  {
    name: 'Created At',
    sortable: true,
    selector: ({ created_at }) => created_at,
    format: ({ created_at }) => (
      <ToolTip
        label={
          created_at
            ? new Date(created_at).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })
            : ''
        }
      >
        <span>
          {created_at
            ? new Date(created_at).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })
            : ''}
        </span>
      </ToolTip>
    ),
  },
  {
    name: '',
    sortable: false,
    selector: ({ action }) => action,
  },
]
