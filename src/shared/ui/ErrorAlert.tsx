import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { AlertCircle } from 'lucide-react'
import { cn } from '../utils/cn'

interface ErrorAlertProps {
  message: string
  /** Optional trailing control, e.g. a link to a pending order. */
  action?: ReactNode
  className?: string
}

export function ErrorAlert({ message, action, className }: ErrorAlertProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      role="alert"
      className={cn(
        'flex items-center justify-between gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/40 dark:bg-red-950/40 dark:text-red-300',
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </div>
      {action}
    </motion.div>
  )
}
