import { ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Button } from '@/shared/components/ui/button'

interface SectionHeadingProps {
  id: string
  title: string
  description?: string
  viewAll?: { label?: string; to: string }
  children?: ReactNode
}

export function SectionHeading({ id, title, description, viewAll, children }: SectionHeadingProps) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="space-y-1">
        <h2 id={id} className="font-heading text-2xl font-medium tracking-tight sm:text-3xl">
          {title}
        </h2>
        {description && <p className="text-muted-foreground">{description}</p>}
      </div>
      <div className="flex items-center gap-2">
        {children}
        {viewAll && (
          <Button asChild variant="ghost">
            <Link to={viewAll.to}>
              {viewAll.label ?? 'View all'} <ArrowRight data-icon="inline-end" />
            </Link>
          </Button>
        )}
      </div>
    </div>
  )
}
