'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

interface SheetProps { open?: boolean; onOpenChange?: (open: boolean) => void; children: React.ReactNode }
interface SheetContentProps { className?: string; children: React.ReactNode }
interface SheetHeaderProps { className?: string; children: React.ReactNode }
interface SheetTitleProps { className?: string; children: React.ReactNode }
interface SheetFooterProps { className?: string; children: React.ReactNode }

const SheetContext = React.createContext<{ open: boolean; onOpenChange: (open: boolean) => void }>({ open: false, onOpenChange: () => {} })

export function Sheet({ open, onOpenChange, children }: SheetProps) {
  return <SheetContext.Provider value={{ open: open ?? false, onOpenChange: onOpenChange ?? (() => {}) }}>{children}</SheetContext.Provider>
}

export function SheetContent({ className, children }: SheetContentProps) {
  const { open, onOpenChange } = React.useContext(SheetContext)
  return (
    <>
      {open && <div className="fixed inset-0 z-50 bg-black/80" onClick={() => onOpenChange(false)} />}
      {open && (
        <div className={cn('fixed inset-y-0 right-0 z-50 h-full w-full border-l bg-background p-6 shadow-lg transition-transform sm:max-w-lg', className)}>
          {children}
          <button className="absolute left-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none" onClick={() => onOpenChange(false)}>
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
          </button>
        </div>
      )}
    </>
  )
}

export function SheetHeader({ className, children }: SheetHeaderProps) {
  return <div className={cn('flex flex-col space-y-2 text-center sm:text-left', className)}>{children}</div>
}

export function SheetTitle({ className, children }: SheetTitleProps) {
  return <h2 className={cn('text-lg font-semibold text-foreground', className)}>{children}</h2>
}

export function SheetFooter({ className, children }: SheetFooterProps) {
  return <div className={cn('flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2', className)}>{children}</div>
}
