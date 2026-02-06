import { cn } from "@/lib/utils"

interface BadgeProps {
  status: 'todo' | 'in_progress' | 'done'
  className?: string
}

const statusConfig = {
  todo: { 
    label: 'To Do', 
    className: 'bg-slate-100 text-slate-700 border-slate-200',
    showPulse: false
  },
  in_progress: { 
    label: 'In Progress', 
    className: 'bg-amber-50 text-amber-700 border-amber-200',
    showPulse: true
  },
  done: { 
    label: 'Done', 
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    showPulse: false
  }
}

export function Badge({ status, className }: BadgeProps) {
  const config = statusConfig[status]
  return (
    <span className={cn(
      "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border",
      config.className,
      className
    )}>
      {config.showPulse && (
        <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
      )}
      {config.label}
    </span>
  )
}
