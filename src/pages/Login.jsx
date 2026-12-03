import BrandPanel from '../components/BrandPanel'
import LoginForm from '../components/LoginForm'
import { useBackendAwake } from '../hooks/useBackendAwake'
import './Login.css'

function Login({ message }) {
  const { status: backend, retry } = useBackendAwake()

  return (
    <main className="login">
      <BrandPanel />

      <section className="login__panel">
        <div className="login__inner">
          {backend === 'checking' ? (
            <div className="login__wake" role="status" aria-live="polite">
              <span className="login__wake-spinner" aria-hidden="true" />
              <h2 className="login__wake-title">Preparando el servidor…</h2>
              <p className="login__wake-text">
                El servidor se está despertando. Esto solo tarda unos segundos la primera vez del día.
              </p>
            </div>
          ) : backend === 'unavailable' ? (
            <div className="login__wake">
              <h2 className="login__wake-title">No pudimos conectar con el servidor</h2>
              <p className="login__wake-text">Revisa tu conexión e inténtalo de nuevo.</p>
              <button className="form__submit" type="button" onClick={retry}>Reintentar</button>
            </div>
          ) : (
            <>
              <header className="login__header">
                <h1 className="login__title">Qué gusto verte.</h1>
                <p className="login__subtitle">Ingresa con tu cuenta para comenzar el día.</p>
              </header>

              {message && <p className="login__notice" role="status">{message}</p>}
              <LoginForm />
            </>
          )}
        </div>

        <footer className="login__footer">Dulce Sabor · Hecho con cariño</footer>
      </section>
    </main>
  )
}

export default Login
