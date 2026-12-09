import { useCallback, useEffect, useRef, useState } from 'react'

function copyViaTextareaFallback(text: string): boolean {
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.top = '-9999px'
  textarea.style.left = '-9999px'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.focus()
  textarea.select()
  let succeeded = false
  try {
    succeeded = document.execCommand('copy')
  } finally {
    document.body.removeChild(textarea)
  }
  return succeeded
}

export function useCopyFeedback(timeoutMs = 2000) {
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  const copy = useCallback(
    async (text: string) => {
      let succeeded = false
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text)
          succeeded = true
        }
      } catch {
        succeeded = false
      }

      if (!succeeded) {
        try {
          succeeded = copyViaTextareaFallback(text)
        } catch {
          succeeded = false
        }
      }

      if (succeeded) {
        setCopied(true)
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current)
        }
        timerRef.current = window.setTimeout(() => setCopied(false), timeoutMs)
      } else {
        setCopied(false)
      }
    },
    [timeoutMs],
  )

  return { copied, copy }
}
