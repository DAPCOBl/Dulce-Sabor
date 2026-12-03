import { API_URL } from './api.js'

const ATTEMPT_TIMEOUT = 30000
const RETRY_DELAY = 3000
const WAKE_TIMEOUT = 120000

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms)
    if (signal) {
      const onAbort = () => { clearTimeout(timer); reject(signal.reason ?? new DOMException('Solicitud cancelada.', 'AbortError')) }
      if (signal.aborted) onAbort()
      else signal.addEventListener('abort', onAbort, { once: true })
    }
  })
}

export async function checkHealth({ signal, timeout } = {}) {
  const controller = new AbortController()
  const onAbort = () => controller.abort(signal?.reason)
  if (signal?.aborted) onAbort()
  else signal?.addEventListener('abort', onAbort, { once: true })
  const timer = timeout === undefined ? undefined : setTimeout(() => controller.abort(), timeout)
  try {
    const response = await fetch(`${API_URL}/health`, { signal: controller.signal, cache: 'no-store' })
    return response.ok
  } catch {
    return false
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', onAbort)
  }
}

/**
 * Render apaga la instancia tras inactividad y la enciende al recibir la
 * primera petición (puede tardar ~50s). Sondea /api/health hasta que
 * responda o venza el plazo.
 */
export async function waitForBackend({ signal, timeout = WAKE_TIMEOUT } = {}) {
  const deadline = Date.now() + timeout
  while (Date.now() < deadline) {
    if (await checkHealth({ signal, timeout: ATTEMPT_TIMEOUT })) return true
    try { await sleep(RETRY_DELAY, signal) } catch { return false }
  }
  return false
}
