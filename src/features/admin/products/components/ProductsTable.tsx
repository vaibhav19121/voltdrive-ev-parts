import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { AvailabilityBadge } from '@/features/catalog/components/AvailabilityBadge'
import { categoryLabels } from '@/features/catalog/catalog.constants'
import { productIcons } from '@/features/catalog/components/product-icons'
import { DataTable } from '@/shared/components/DataTable/DataTable'
import { createDataTableColumns, type SortState } from '@/shared/components/DataTable/data-table.features'
import { formatCurrency, formatDate } from '@/shared/lib/formatters'
import { cn } from '@/shared/lib/utils'
import type { AdminProductSummary } from '../types/product-admin.types'
import { ProductRowActions } from './ProductRowActions'
import { ProductStatusBadge } from './ProductStatusBadge'

const col = createDataTableColumns<AdminProductSummary>()

const columns = col.columns([
  col.accessor('name', {
    header: 'Product',
    meta: { sortKey: 'name' },
    cell: ({ row }) => {
      const Icon = productIcons[row.original.icon]
      return (
      <div className="flex items-center gap-3">
        {row.original.imageUrl ? (
          <img src={row.original.imageUrl} alt="" loading="lazy" className="size-8 shrink-0 rounded-md object-cover" />
        ) : (
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md" style={{ backgroundColor: `${row.original.tint}1f`, color: row.original.tint }} aria-hidden>
            <Icon className="size-4" />
          </span>
        )}
        <div className="min-w-0">
          <Link to={paths.admin.productEdit(row.original.id)} className="block truncate font-medium hover:underline">
            {row.original.name}
          </Link>
          <p className="truncate text-xs text-muted-foreground">
            {row.original.sku} · {row.original.brand} · {categoryLabels[row.original.category]}
          </p>
        </div>
      </div>
      )
    },
  }),
  col.accessor('status', { header: 'Status', cell: ({ getValue }) => <ProductStatusBadge status={getValue()} /> }),
  col.accessor('availability', {
    header: 'Availability',
    meta: { hideBelow: 'lg' },
    cell: ({ getValue }) => <AvailabilityBadge availability={getValue()} />,
  }),
  col.accessor('price', {
    header: 'Price',
    meta: { sortKey: 'price', align: 'right', hideBelow: 'sm' },
    cell: ({ row }) => <span className="tabular-nums">{formatCurrency(row.original.price, row.original.currency)}</span>,
  }),
  col.accessor('stock', {
    header: 'Stock',
    meta: { sortKey: 'stock', align: 'right', hideBelow: 'md' },
    cell: ({ getValue }) => <span className={cn('tabular-nums', getValue() === 0 && 'text-muted-foreground')}>{getValue()}</span>,
  }),
  col.accessor('unitsSold', {
    header: 'Sold',
    meta: { sortKey: 'unitsSold', align: 'right', hideBelow: 'lg' },
    cell: ({ getValue }) => <span className="tabular-nums text-muted-foreground">{getValue()}</span>,
  }),
  col.accessor('updatedAt', {
    header: 'Updated',
    meta: { sortKey: 'updatedAt', align: 'right', hideBelow: 'lg' },
    cell: ({ getValue }) => <span className="text-muted-foreground">{formatDate(getValue())}</span>,
  }),
  col.display({ id: 'actions', header: () => <span className="sr-only">Actions</span>, meta: { align: 'right' }, cell: ({ row }) => <ProductRowActions product={row.original} /> }),
])

interface ProductsTableProps {
  products: AdminProductSummary[]
  isLoading?: boolean
  isRefreshing?: boolean
  sort?: SortState
  onSortChange?: (sort: SortState) => void
  empty?: ReactNode
}

export function ProductsTable({ products, ...props }: ProductsTableProps) {
  return <DataTable columns={columns} data={products} getRowId={(p) => p.id} caption="Products" {...props} />
}
