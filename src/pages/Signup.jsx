import { useActionState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Signup() {
  const { signUp } = useAuth()
  const navigate = useNavigate()

  async function signupAction(prevState, formData) {
    const email = formData.get('email')
    const password = formData.get('password')

    const { data, error } = await signUp(email, password)
    if (error) return { error: error.message, notice: null }

    // If email confirmation is on in Supabase, there's no session yet.
    if (data.session) {
      navigate('/', { replace: true })
      return { error: null, notice: null }
    }

    return {
      error: null,
      notice: 'Account created. Check your email to confirm, then sign in.',
    }
  }

  const [state, formAction, Pending] = useActionState(signupAction, {
    error: null,
    notice: null,
  })

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">Start a New Ledger</h1>
        <p className="auth-subtitle">Create an account to keep your own book.</p>

        {state.error && <div className="error-banner">{state.error}</div>}
        {state.notice && <div className="notice-banner">{state.notice}</div>}

        <form className="auth-form" action={formAction}>
            Email
        <input id="email" name="email" type="email" required autoComplete="email" />
            Password
        <input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
          />

          <button type="submit" disabled={Pending}>
            {Pending ? 'Creating…' : 'Create account'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  )
}