import { useCallback, useEffect, useState } from 'react'
import { checkHealth } from '../services/health.js'

/**
 * Al cargar la app consulta /api/health. Mientras el plan gratuito de
 * Render despierta la instancia, el login muestra un estado de carga.
 */
export function useBackendAwake() {
  const [status, setStatus] = useState('checking')

  useEffect(() => {
    if (status !== 'checking') return
    const controller = new AbortController()
    checkHealth({ signal: controller.signal }).then(ready => {
      if (!controller.signal.aborted) setStatus(ready ? 'ready' : 'unavailable')
    })
    return () => controller.abort()
  }, [status])

  const retry = useCallback(() => setStatus('checking'), [])

  return { status, retry }
}
