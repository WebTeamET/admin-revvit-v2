import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useShallow } from 'zustand/react/shallow'

import { createExpiringStorage, DRAFT_TTL_MS } from 'utils/persistStorage'

const initialVehicle = {
  hsa_data: false,
  MMYT: {},
  vin: [],
  selections: [],
  attributes: [],
  equipments: [],
  photos: [],
  editvehicles: [],
}

export const useVehicleStore = create(
  persist(
    (set) => ({
      ...initialVehicle,

      setVehicleDetails: (payload) => {
        const { year, make, model, trim } = payload.attributes
        set({
          hsa_data: true,
          vin: payload?.input?.vin || {},
          MMYT: { year, make, model, trim },
          selections: payload?.selections || [],
          attributes: payload?.attributes || [],
          equipments: payload?.equipments || [],
          photos: payload?.photos || [],
        })
      },

      removeVehicleDetails: () =>
        set({
          hsa_data: false,
          vin: [],
          MMYT: {},
          selections: [],
          attributes: [],
          equipments: [],
          photos: [],
        }),

      addEditVehicleDetails: (payload) => set({ editvehicles: payload || [] }),

      removeEditVehicleDetails: () => set({ editvehicles: [] }),
    }),
    {
      name: 'vehicleDetails',
      storage: createExpiringStorage(DRAFT_TTL_MS),
      partialize: (state) => ({
        hsa_data: state.hsa_data,
        MMYT: state.MMYT,
        vin: state.vin,
        selections: state.selections,
        attributes: state.attributes,
        equipments: state.equipments,
        photos: state.photos,
        editvehicles: state.editvehicles,
      }),
    },
  ),
)

export const useVehicleData = () =>
  useVehicleStore(
    useShallow((state) => ({
      hsa_data: state.hsa_data,
      MMYT: state.MMYT,
      vin: state.vin,
      selections: state.selections,
      attributes: state.attributes,
      equipments: state.equipments,
      photos: state.photos,
      editvehicles: state.editvehicles,
    })),
  )
