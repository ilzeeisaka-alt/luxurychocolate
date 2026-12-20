// Informational shop tariffs; checkout pricing remains server-validated separately.
export const SHOP_DELIVERY_RATES = [
  { id: 'pickup', labelKey: 'shipPickup', name: 'Pick up at Kandavas iela 29A, Riga', cents: 0 },
  { id: 'venipak_pakomats', labelKey: 'shipVenipakPakomats', name: 'Venipak parcel locker', cents: 1000 },
  { id: 'courier_riga', labelKey: 'shipCourierRiga', name: 'Delivery in Riga', cents: 3025 },
  { id: 'venipak_lv', labelKey: 'shipVenipakLv', name: 'Venipak Latvia', cents: 5500 },
  { id: 'venipak_baltic', labelKey: 'shipVenipakBaltic', name: 'Venipak Baltics', cents: 6000 },
  { id: 'venipak_scandi', labelKey: 'shipVenipakScandi', name: 'Venipak Scandinavia', cents: 8000 },
  { id: 'venipak_eu', labelKey: 'shipVenipakEu', name: 'Venipak Europe', cents: 10000 },
  { id: 'venipak_world', labelKey: 'shipVenipakWorld', name: 'Venipak Worldwide', cents: 20000 },
] as const

export const SHOP_DELIVERY_FACTS = SHOP_DELIVERY_RATES
  .map(rate => `${rate.name}: ${(rate.cents / 100).toFixed(2)} EUR (id: ${rate.id})`)
  .join('; ')