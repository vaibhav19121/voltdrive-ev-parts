import type { LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/shared/lib/utils'

interface ProductImageProps {
  icon: LucideIcon
  tint: string
  /** Product photo; the icon illustration is shown when it is missing or fails to load. */
  src?: string | null
  /** Accessible name; pass "" when the image is decorative (e.g. next to the product name). */
  title: string
  className?: string
  iconClassName?: string
}

/** The product photo on a tinted panel, or a product-type icon when there is no photo. */
export function ProductImage({ icon: Icon, tint, src, title, className, iconClassName }: ProductImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showPhoto = !!src && failedSrc !== src

  return (
    <div
      role={title && !showPhoto ? 'img' : undefined}
      aria-label={title && !showPhoto ? title : undefined}
      aria-hidden={title ? undefined : true}
      className={cn('flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl', className)}
      style={{ backgroundImage: `radial-gradient(circle at 30% 25%, ${tint}33, ${tint}12 60%, transparent)` }}
    >
      {showPhoto ? (
        <img
          src={src}
          alt={title}
          loading="lazy"
          decoding="async"
          className="size-full object-cover"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <Icon className={cn('size-1/3 drop-shadow-sm', iconClassName)} style={{ color: tint }} strokeWidth={1.4} />
      )}
    </div>
  )
}
