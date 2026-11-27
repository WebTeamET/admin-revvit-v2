import { useQuery } from '@tanstack/react-query'

import { settingsApi } from 'features/settings/api/settingsApi'
import { handleRequestError } from 'utils/handleRequestError'

const CATEGORIES = [
  'country',
  'province',
  'fuelType',
  'transmission',
  'engineCylinders',
  'drivetrain',
  'passenger',
  'doors',
  'mileage',
  'has_accident',
  'color',
  'structural_parts',
  'radioOption',
  'windshield',
  'tires',
  'suspension',
  'brakeType',
  'timezone',
  'sortFields',
]

const EMPTY_OPTIONS = CATEGORIES.reduce((acc, category) => {
  acc[category] = []
  return acc
}, {})

const useOptions = () => {
  const query = useQuery({
    queryKey: ['options', 'grouped'],
    queryFn: async () => {
      try {
        const response = await settingsApi.optionsGrouped()
        return response.data.data
      } catch (error) {
        handleRequestError(error)
        throw error
      }
    },
    staleTime: Infinity,
  })

  const data = { ...EMPTY_OPTIONS, ...(query.data || {}) }

  const getProvincesByCountry = (country) =>
    (data.province || []).filter((option) => option.parent?.value === country)

  return {
    ...data,
    isLoading: query.isLoading,
    getProvincesByCountry,
  }
}

export default useOptions
