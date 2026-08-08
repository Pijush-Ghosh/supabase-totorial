import { useActionState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()

  async function loginAction(prevState, formData) {
    const email = formData.get('email')
    const password = formData.get('password')

    const { error } = await signIn(email, password)
    if (error) return { error: error.message }

    navigate('/', { replace: true })
    return { error: null }
  }

  const [state, formAction, isPending] = useActionState(loginAction, { error: null })

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">Open the Ledger</h1>
        <p className="auth-subtitle">Sign in to see your lines.</p>

        {state.error && <div className="error-banner">{state.error}</div>}

        <form className="auth-form" action={formAction}>
          <label className="auth-label" htmlFor="email">
            Email
          </label>
          <input id="email" name="email" type="email" required autoComplete="email" />

          <label className="auth-label" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
          />

          <button type="submit" disabled={isPending}>
            {isPending ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="auth-switch">
          No account yet? <Link to="/signup">Open one</Link>
        </p>
      </div>
    </div>
  )
}