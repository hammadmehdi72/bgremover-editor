import { useCallback, useState } from 'react'
import { removeBackground } from '@imgly/background-removal'

export function useBackgroundRemoval() {
  const [status, setStatus] = useState('idle') // idle | loading | done | error
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState(null)

  const process = useCallback(async (file) => {
    setStatus('loading')
    setProgress(0)
    setError(null)

    try {
      const resultBlob = await removeBackground(file, {
        progress: (key, current, total) => {
          if (total > 0) {
            setProgress(Math.round((current / total) * 100))
          }
        },
      })
      setStatus('done')
      return resultBlob
    } catch (err) {
      console.error('Background removal failed', err)
      setError(err.message || 'Background removal failed')
      setStatus('error')
      throw err
    }
  }, [])

  const reset = useCallback(() => {
    setStatus('idle')
    setProgress(0)
    setError(null)
  }, [])

  return { process, status, progress, error, reset }
}
