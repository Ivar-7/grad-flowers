import { useState } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'
import { TextField, type TextFieldProps } from '@/shared/ui/Field'
import { cn } from '@/shared/utils/cn'

/** A `TextField` in the auth forms' roomier, indigo-accented style. */
export function AuthField({ className, ...fieldProps }: TextFieldProps) {
  return (
    <TextField
      className={cn(
        'py-2.5 transition-colors focus:ring-indigo-500',
        className,
      )}
      {...fieldProps}
    />
  )
}

type PasswordFieldProps = Omit<TextFieldProps, 'type' | 'icon' | 'trailing'>

export function PasswordField(fieldProps: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <AuthField
      placeholder="••••••••"
      {...fieldProps}
      icon={Lock}
      type={isVisible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          onClick={() => setIsVisible((visible) => !visible)}
          aria-label={isVisible ? 'Hide password' : 'Show password'}
          className="cursor-pointer text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
        >
          {isVisible ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </button>
      }
    />
  )
}
