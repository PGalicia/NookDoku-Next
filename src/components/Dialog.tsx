'use client'

import { useEffect, useId, useRef, type ReactNode } from 'react'

import { CloseIcon } from '@/components/icons'

type DialogProps = {
  open: boolean
  onClose: () => void
  title: ReactNode
  eyebrow?: ReactNode
  /** 'sheet' fills the phone screen (How to play, stats); 'top' docks to the top on phones (search). */
  layout?: 'sheet' | 'top' | 'center'
  children: ReactNode
  footer?: ReactNode
}

const LAYOUT = {
  // Phones: docked to the top so the keyboard never covers the search box
  top: 'w-[calc(100%-1rem)] rounded-lg border mt-2 mb-auto max-h-[calc(100dvh-1rem)] sm:my-auto sm:max-h-[min(88dvh,760px)]',
  // Phones: edge-to-edge full-height sheet (like a native How to play screen)
  sheet:
    'w-full h-dvh max-h-dvh my-0 border-0 rounded-none ' +
    'sm:w-[calc(100%-1rem)] sm:h-fit sm:max-h-[min(88dvh,760px)] sm:my-auto sm:rounded-lg sm:border',
  center: 'w-[calc(100%-1rem)] rounded-lg border my-auto max-h-[calc(100dvh-2rem)]',
}

/**
 * A native modal <dialog>: focus moves in on open, Escape closes, the page behind is
 * inert, and focus goes back to whatever opened it.
 */
export default function Dialog({ open, onClose, title, eyebrow, layout = 'center', children, footer }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) {
      return
    }
    if (open && !dialog.open) {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      if (typeof dialog.showModal === 'function') {
        dialog.showModal()
      } else {
        dialog.setAttribute('open', '')
      }
    } else if (!open && dialog.open) {
      if (typeof dialog.close === 'function') {
        dialog.close()
      } else {
        dialog.removeAttribute('open')
      }
    }
  }, [open])

  // Return focus to the opener once the dialog has closed, however it closed
  useEffect(() => {
    if (!open && opener.current) {
      const target = opener.current
      opener.current = null
      if (target.isConnected) {
        target.focus()
      }
    }
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={() => {
        if (open) {
          onClose()
        }
      }}
      className={
        'mx-auto max-w-[520px] overflow-hidden border-hairline bg-surface-card p-0 text-body shadow-dialog ' +
        'open:flex open:flex-col motion-safe:open:animate-dialog-in ' +
        LAYOUT[layout]
      }
    >
      {open && (
        <>
          <div className="flex items-center gap-3 border-b border-hairline-soft px-4 py-3 sm:px-6 sm:py-4">
            <div className="min-w-0 flex-1">
              {eyebrow && <p className="text-xs font-bold uppercase tracking-wide text-mute">{eyebrow}</p>}
              <h2 id={titleId} className="text-xl font-bold leading-snug text-ink">
                {title}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              title="Close"
              className="-mr-2 inline-flex size-11 shrink-0 items-center justify-center rounded-md text-ink transition-[background-color] duration-150 hover:bg-surface-soft active:bg-hairline-soft"
            >
              <CloseIcon />
            </button>
          </div>
          {/* Focusable so keyboard users can scroll long content */}
          <div
            tabIndex={0}
            role="region"
            aria-labelledby={titleId}
            className="min-h-0 flex-1 overflow-y-auto px-4 py-4 focus-visible:outline-offset-[-2px] sm:px-6 sm:py-5"
          >
            {children}
          </div>
          {footer && <div className="border-t border-hairline-soft px-4 py-3 sm:px-6">{footer}</div>}
        </>
      )}
    </dialog>
  )
}
