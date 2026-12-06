import { useCallback, useEffect, useRef, useState } from 'react'
import { type BlockerFunction, useBlocker } from 'react-router'

export function useUnsavedChangesGuard(isDirty: boolean) {
  const dirtyRef = useRef(isDirty)
  dirtyRef.current = isDirty

  const bypassRef = useRef(false)
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null)

  const shouldBlock = useCallback<BlockerFunction>(({ currentLocation, nextLocation }) => {
    if (bypassRef.current || !dirtyRef.current) return false
    return currentLocation.pathname !== nextLocation.pathname || currentLocation.search !== nextLocation.search
  }, [])

  const blocker = useBlocker(shouldBlock)

  useEffect(() => {
    if (!isDirty) return
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (bypassRef.current || !dirtyRef.current) return
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [isDirty])

  const runWithoutGuard = useCallback((fn: () => void) => {
    bypassRef.current = true
    try {
      fn()
    } finally {
      window.setTimeout(() => {
        bypassRef.current = false
      }, 0)
    }
  }, [])

  const confirmOrRun = useCallback((action: () => void) => {
    if (!dirtyRef.current) {
      action()
      return
    }
    setPendingAction(() => action)
  }, [])

  const isDialogOpen = blocker.state === 'blocked' || pendingAction !== null

  const keepEditing = useCallback(() => {
    setPendingAction(null)
    if (blocker.state === 'blocked') {
      blocker.reset()
    }
  }, [blocker])

  const discardChanges = useCallback(() => {
    const queued = pendingAction
    setPendingAction(null)
    bypassRef.current = true
    if (blocker.state === 'blocked') {
      blocker.proceed()
    } else if (queued) {
      queued()
    }
    window.setTimeout(() => {
      bypassRef.current = false
    }, 0)
  }, [blocker, pendingAction])

  return {
    isDialogOpen,
    keepEditing,
    discardChanges,
    confirmOrRun,
    runWithoutGuard,
  }
}
