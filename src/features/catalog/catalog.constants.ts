import type { Availability, ProductCategory, ProductSort } from './types/catalog.types'

export const categoryLabels: Record<ProductCategory, string> = {
  accessories: 'Accessories',
  batteries: 'Batteries',
  chargers: 'Chargers',
  'charging-stations': 'Charging stations',
  'spare-parts': 'Spare parts',
}

export const categoryDescriptions: Record<ProductCategory, string> = {
  accessories: 'Helmets, covers, mats and everyday add-ons for your EV.',
  batteries: 'Replacement and swappable battery packs with certified cells.',
  chargers: 'Portable and wall-mounted chargers, cables and adapters.',
  'charging-stations': 'Home and commercial charging stations, installed by our team.',
  'spare-parts': 'Brake pads, tyres, controllers, filters and more.',
}

/** Accent colour per category, used by tiles and illustrations. */
export const categoryTints: Record<ProductCategory, string> = {
  accessories: '#13867a',
  batteries: '#1f5fa8',
  chargers: '#b8860b',
  'charging-stations': '#3f6f8a',
  'spare-parts': '#4b5057',
}

export const sortLabels: Record<ProductSort, string> = {
  popular: 'Most popular',
  price_asc: 'Price: low to high',
  price_desc: 'Price: high to low',
  top_rated: 'Top rated',
  newest: 'Newest',
}

export const availabilityLabels: Record<Availability, string> = {
  in_stock: 'In stock',
  pre_order: 'Pre-order',
  out_of_stock: 'Out of stock',
}
