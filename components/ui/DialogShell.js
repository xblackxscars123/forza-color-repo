'use client'

import React from 'react'
import { useAccessibleDialog } from '@/hooks/useAccessibleDialog'

const DialogShell = ({
  isOpen,
  onClose,
  titleId,
  panelClassName,
  overlayClassName = 'fixed inset-0 z-50 flex items-center justify-center bg-black/60',
  overlayStyle = {},
  initialFocusRef,
  // Optional external handle on the panel node: either a ref object or a
  // callback ref. The JSDoc cast keeps the prop optional (it has a default) for
  // TypeScript while still accepting a real ref from callers.
  panelRef = /** @type {any} */ (null),
  children,
}) => {
  const dialogRef = React.useRef(null)

  useAccessibleDialog({
    isOpen,
    onClose,
    dialogRef,
    initialFocusRef,
  })

  // Merge the caller's optional panel ref into the ref that powers
  // `useAccessibleDialog`, so a caller can measure the panel without losing
  // the accessible-dialog behaviour.
  const setPanelNode = React.useCallback(
    node => {
      dialogRef.current = node
      if (typeof panelRef === 'function') {
        panelRef(node)
      } else if (panelRef) {
        panelRef.current = node
      }
    },
    [panelRef]
  )

  if (!isOpen) return null

  return (
    <div className={overlayClassName} style={overlayStyle} onClick={onClose}>
      <div
        ref={setPanelNode}
        className={panelClassName}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={event => event.stopPropagation()}
      >
        {children}
      </div>
    </div>
  )
}

export default DialogShell
