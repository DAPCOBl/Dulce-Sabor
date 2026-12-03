import { useCallback, useEffect, useState } from 'react'
import { waitForBackend } from '../services/health.js'

/**
 * Al cargar la app consulta /api/health. Mientras el plan gratuito de
 * Render despierta la instancia, el login muestra un estado de carga.
 */
export function useBackendAwake() {
  const [state, setState] = useState({ status: 'checking', attempt: 0 })

  useEffect(() => {
    if (state.status !== 'checking') return
    const controller = new AbortController()
    let cancelled = false
    waitForBackend({ signal: controller.signal })
      .then(ready => { if (!cancelled) setState(prev => ({ ...prev, status: ready ? 'ready' : 'unavailable' })) })
      .catch(() => { if (!cancelled) setState(prev => ({ ...prev, status: 'unavailable' })) })
    return () => { cancelled = true; controller.abort() }
  }, [state.status, state.attempt])

  const retry = useCallback(() => setState({ status: 'checking', attempt: 0 }), [])

  return { status: state.status, retry }
}
