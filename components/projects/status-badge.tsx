import { cn } from '@/lib/utils'
import type { Project } from '@/lib/api'

interface StatusBadgeProps {
  status: Project['status']
  className?: string
}

const statusConfig: Record<
  Project['status'],
  { label: string; className: string }
> = {
  PENDING: {
    label: 'Pending',
    className: 'bg-status-pending/20 text-status-pending border-status-pending/30',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    className: 'bg-status-in-progress/20 text-status-in-progress border-status-in-progress/30',
  },
  ON_HOLD: {
    label: 'On Hold',
    className: 'bg-status-on-hold/20 text-status-on-hold border-status-on-hold/30',
  },
  COMPLETED: {
    label: 'Completed',
    className: 'bg-status-completed/20 text-status-completed border-status-completed/30',
  },
  CANCELLED: {
    label: 'Cancelled',
    className: 'bg-status-cancelled/20 text-status-cancelled border-status-cancelled/30',
  },
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status]

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  )
}
