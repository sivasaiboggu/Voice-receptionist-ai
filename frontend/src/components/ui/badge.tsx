import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

export function Badge({ tone = 'default', className, children, ...props }: HTMLAttributes<HTMLSpanElement> & {
  tone?: 'default' | 'success' | 'warning' | 'danger'
}) {
  return (
    <span className={cn('status-tag', `tag-${tone}`, className)} {...props}>
      {children}
    </span>
  )
}
