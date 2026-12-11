import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-inverse text-on-inverse hover:bg-inverse-subtle-light disabled:bg-disabled disabled:text-text-disabled disabled:opacity-100',
        destructive:
          'bg-destructive text-on-destructive hover:bg-destructive-hover disabled:bg-disabled disabled:text-text-disabled disabled:opacity-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-[3px] focus-visible:rounded-[9px]',
        outline:
          'border border-border-muted bg-subtle text-text-primary hover:bg-selected disabled:bg-disabled disabled:text-text-disabled disabled:opacity-100',
        secondary: 'bg-subtle text-text-primary shadow-[inset_0_0_0_1px_var(--border-muted)] hover:bg-selected disabled:bg-disabled disabled:text-text-disabled disabled:opacity-100',
        ghost: 'bg-transparent text-text-primary hover:bg-selected disabled:bg-transparent disabled:text-text-disabled disabled:opacity-100',
        link: 'text-text-link underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-md px-3',
        lg: 'h-11 rounded-md px-8',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  },
)
Button.displayName = 'Button'

export { Button, buttonVariants }
