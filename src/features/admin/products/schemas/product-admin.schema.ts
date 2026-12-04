import { z } from 'zod'
import { AVAILABILITY, PRODUCT_CATEGORIES, PRODUCT_ICONS } from '@/features/catalog/types/catalog.types'
import { PRODUCT_STATUSES } from '../types/product-admin.types'

/** Number inputs give NaN when empty; treat that (and '') as "no value". */
const emptyToNull = (v: unknown) => (v === '' || v === null || v === undefined || Number.isNaN(v) ? null : v)

const num = (label: string, opts: { min?: number; max?: number; int?: boolean } = {}) => {
  let schema = z.number({ error: `Enter ${label}.` })
  if (opts.int) schema = schema.int(`${label[0]!.toUpperCase()}${label.slice(1)} must be a whole number.`)
  if (opts.min !== undefined) schema = schema.min(opts.min, `Must be at least ${opts.min}.`)
  if (opts.max !== undefined) schema = schema.max(opts.max, `Must be at most ${opts.max}.`)
  return z.preprocess((v) => (Number.isNaN(v) ? undefined : v), schema)
}

const optionalNum = (opts: { min?: number } = {}) => {
  let schema = z.number()
  if (opts.min !== undefined) schema = schema.min(opts.min, `Must be at least ${opts.min}.`)
  return z.preprocess(emptyToNull, schema.nullable())
}

/** A photo URL (https://…) or a path on this site (/images/…); blank means "no photo". */
const imageUrl = z.preprocess(
  (v) => (typeof v === 'string' && v.trim() === '' ? null : typeof v === 'string' ? v.trim() : v),
  z
    .string()
    .max(500)
    .regex(/^(https?:\/\/|\/)\S+$/, 'Use a full https:// URL or a path starting with /.')
    .nullable()
    .optional(),
)

const lines = (label: string, max: number) =>
  z.array(z.string().trim().min(1).max(120)).max(max, `Up to ${max} ${label}.`)

/** Shared by the admin form and the mock server, so both enforce the same rules. */
export const productInputSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter a product name.').max(80),
    sku: z
      .string()
      .trim()
      .regex(/^[A-Za-z0-9-]{4,20}$/, 'Use 4–20 letters, numbers or dashes.')
      .transform((v) => v.toUpperCase()),
    brand: z.string().trim().min(2, 'Enter a brand.').max(40),
    category: z.enum(PRODUCT_CATEGORIES, { error: 'Choose a category.' }),
    icon: z.enum(PRODUCT_ICONS, { error: 'Choose an illustration.' }),
    imageUrl,
    status: z.enum(PRODUCT_STATUSES),
    price: num('a price', { min: 1, int: true }),
    compareAtPrice: optionalNum({ min: 0 }),
    stock: num('stock', { min: 0, int: true }),
    availability: z.enum(AVAILABILITY),
    warrantyMonths: num('the warranty', { min: 0, max: 120, int: true }),
    shortDescription: z.string().trim().min(10, 'Write a short description (10+ characters).').max(160),
    description: z.string().trim().min(30, 'Write a description (30+ characters).').max(1_500),
    compatibility: z.string().trim().min(3, 'Say what this fits, e.g. “Cars with a Type 2 port”.').max(120),
    highlights: lines('highlights', 6).min(1, 'Add at least one highlight.'),
    inTheBox: lines('items', 10).min(1, 'List what’s in the box.'),
    specs: z
      .array(
        z.object({
          label: z.string().trim().min(1, 'Name the spec.').max(40),
          value: z.string().trim().min(1, 'Enter a value.').max(80),
        }),
      )
      .max(12, 'Up to 12 specs.'),
  })
  .superRefine((p, ctx) => {
    if (p.compareAtPrice !== null && Number.isFinite(p.price) && p.compareAtPrice <= p.price) {
      ctx.addIssue({ code: 'custom', path: ['compareAtPrice'], message: 'The original price must be higher than the selling price.' })
    }
    const labels = p.specs.map((s) => s.label.toLowerCase())
    labels.forEach((label, i) => {
      if (labels.indexOf(label) !== i) ctx.addIssue({ code: 'custom', path: ['specs', i, 'label'], message: 'Spec names must be unique.' })
    })
  })

export type ProductFormInput = z.input<typeof productInputSchema>
export type ProductFormOutput = z.output<typeof productInputSchema>
