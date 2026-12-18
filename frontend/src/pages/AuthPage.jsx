import { useState } from 'react'
import { NavLink, useNavigate, useSearchParams } from 'react-router-dom'
import PasswordInput from '../components/PasswordInput.jsx'
import RecordGraphic from '../components/RecordGraphic.jsx'
import { createAccount, signIn } from '../services/authApi.js'

const REMEMBERED_EMAIL_KEY = 'listencreate.remembered-email'

function readRememberedEmail() {
  try {
    return window.localStorage.getItem(REMEMBERED_EMAIL_KEY) || ''
  } catch {
    return ''
  }
}

function getPasswordStrength(password) {
  if (!password) return { score: 0, label: 'No entry' }

  const score = [
    password.length >= 8,
    password.length >= 12,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length

  if (score <= 1) return { score, label: 'Weak' }
  if (score === 2) return { score, label: 'Fair' }
  if (score === 3) return { score, label: 'Good' }
  return { score, label: 'Strong' }
}

function messageForError(error, mode) {
  if (error.code === 'AUTH_API_DISABLED') return error.message
  if (error.code === 'NETWORK_ERROR') return error.message
  if (error.status === 401) return 'Those credentials do not match our archive. Check your email and passphrase.'
  if (error.status === 409) return 'That alias or email already has an account. Try signing in instead.'
  if (error.status === 400 || error.status === 422) return 'Review the details and try again.'
  if (error.status >= 500) return 'The archive is having trouble right now. Please try again in a moment.'
  return mode === 'sign-up'
    ? 'We could not create your profile. Please try again.'
    : 'We could not sign you in. Please try again.'
}

function Feedback({ feedback, onDismiss }) {
  if (!feedback) return null

  const isError = feedback.kind === 'error'
  const isSuccess = feedback.kind === 'success'

  return (
    <div
      className={`feedback feedback--${feedback.kind}`}
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
    >
      <span className="feedback-mark" aria-hidden="true">
        {isError ? '!' : isSuccess ? '✓' : 'i'}
      </span>
      <p>{feedback.message}</p>
      <button type="button" className="feedback-dismiss" onClick={onDismiss} aria-label="Dismiss message">
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" /></svg>
      </button>
    </div>
  )
}

function RoleOption({ role, selected, onSelect, title, description, children }) {
  return (
    <label className={`role-card${selected ? ' is-selected' : ''}`}>
      <input
        className="role-radio"
        type="radio"
        name="account-role"
        value={role}
        checked={selected}
        onChange={() => onSelect(role)}
      />
      <span className="role-card-heading">
        <span className="role-name">
          <span className="role-symbol" aria-hidden="true">{children}</span>
          {title}
        </span>
        <span className="role-active" aria-hidden={!selected}>{selected ? 'Selected' : ''}</span>
      </span>
      <span className="role-description">{description}</span>
    </label>
  )
}

function PasswordStrength({ password }) {
  const { score, label } = getPasswordStrength(password)
  const filledBars = password ? Math.max(1, Math.min(4, score)) : 0

  return (
    <div className="strength-row">
      <div className="strength-meter" role="meter" aria-label="Passphrase strength" aria-valuemin="0" aria-valuemax="4" aria-valuenow={filledBars}>
        {[0, 1, 2, 3].map((bar) => (
          <span key={bar} className={bar < filledBars ? `strength-bar strength-bar--${filledBars}` : 'strength-bar'} />
        ))}
      </div>
      <span className="strength-label" aria-live="polite">{label}</span>
    </div>
  )
}

function BrandPanel() {
  return (
    <section className="brand-panel" aria-labelledby="brand-title">
      <div className="brand-intro">
        <div className="catalog-label"><span className="status-dot" />Catalog Archive No. 004</div>
        <h1 id="brand-title">Listen<span className="brand-italic">N</span>Create</h1>
        <p className="brand-description">
          A dedicated sanctuary for undisturbed acoustic playback, master tape archives, and high-fidelity micro-press runs.
        </p>
      </div>

      <RecordGraphic />

      <div className="brand-inscription">
        <blockquote>“A sanctuary for deep listening and uncompromising sound.”</blockquote>
        <div className="edition-line">
          <span>Independent Pressing Protocol</span>
          <span>Edition 2025</span>
        </div>
      </div>
    </section>
  )
}

export default function AuthPage({ mode }) {
  const navigate = useNavigate()
  const isSignUp = mode === 'sign-up'
  const [searchParams] = useSearchParams()
  const [email, setEmail] = useState(readRememberedEmail)
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [role, setRole] = useState(() => searchParams.get('role') === 'artist' ? 'artist' : 'listener')
  const [rememberEmail, setRememberEmail] = useState(() => Boolean(readRememberedEmail()))
  const [feedback, setFeedback] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setFeedback(null)
    setIsSubmitting(true)

    try {
      let destination = '/browse'
      if (isSignUp) {
        await createAccount({ username: username.trim(), email: email.trim(), password, role })
        destination = role === 'artist' ? '/artist/workspace' : '/browse'
      } else {
        const session = await signIn({ email: email.trim(), password })
        destination = session?.user?.role === 'artist' ? '/artist/workspace' : '/browse'
        const savedEmail = email.trim()
        try {
          if (rememberEmail) window.localStorage.setItem(REMEMBERED_EMAIL_KEY, savedEmail)
          else window.localStorage.removeItem(REMEMBERED_EMAIL_KEY)
        } catch {
          // Sign-in can still complete when browser storage is unavailable.
        }
      }
      navigate(destination, { replace: true })
    } catch (error) {
      setFeedback({ kind: 'error', message: messageForError(error, mode) })
    } finally {
      setIsSubmitting(false)
    }
  }
  function requestPasswordHelp() {
    setFeedback({
      kind: 'info',
      message: 'Password recovery is not available yet. Contact the label administrator for help.',
    })
  }

  return (
    <main className="auth-shell">
      <div className="auth-layout">
        <BrandPanel />

        <section className="portal-panel" aria-label={isSignUp ? 'Create your ListenNCreate account' : 'Sign in to ListenNCreate'}>
          <div className="portal-content">
            <header className="portal-header">
              <nav className="auth-tabs" aria-label="Account access">
                <NavLink to="/auth/sign-in" className={({ isActive }) => `auth-tab${isActive ? ' is-active' : ''}`} end>
                  Sign In
                </NavLink>
                <NavLink to="/auth/sign-up" className={({ isActive }) => `auth-tab${isActive ? ' is-active' : ''}`} end>
                  Create Account
                </NavLink>
              </nav>
              <span className="vault-label">Vault Entry</span>
            </header>

            <div className="form-intro">
              <h2>{isSignUp ? 'Create Archival Profile' : 'Return to Session'}</h2>
              <p>
                {isSignUp
                  ? 'Establish your presence as a verified listener or working artist.'
                  : 'Enter your registered credentials to access your audio stacks and press logs.'}
              </p>
            </div>

            <Feedback feedback={feedback} onDismiss={() => setFeedback(null)} />

            <form className="auth-form" onSubmit={handleSubmit}>
              {isSignUp && (
                <fieldset className="role-fieldset">
                  <legend className="field-label">Select your orientation</legend>
                  <div className="role-options">
                    <RoleOption
                      role="listener"
                      selected={role === 'listener'}
                      onSelect={setRole}
                      title="Listener"
                      description="Explore curated releases, deep catalog listening, liner notes, and collector editions."
                    >
                      <svg viewBox="0 0 24 24"><path d="M4 13v-2a8 8 0 0116 0v2M4 12h2a2 2 0 012 2v3a2 2 0 01-2 2H5a2 2 0 01-2-2v-3a2 2 0 011-2zm16 0h-2a2 2 0 00-2 2v3a2 2 0 002 2h1a2 2 0 002-2v-3a2 2 0 00-1-2z" /></svg>
                    </RoleOption>
                    <RoleOption
                      role="artist"
                      selected={role === 'artist'}
                      onSelect={setRole}
                      title="Artist"
                      description="Upload mastered stems, assemble vinyl-ready albums, and archive your discography."
                    >
                      <svg viewBox="0 0 24 24"><path d="M4 17h2v-4H4v4zm5 3h2V4H9v16zm5-5h2V8h-2v7zm5 2h2v-6h-2v6z" /></svg>
                    </RoleOption>
                  </div>
                </fieldset>
              )}

              {isSignUp && (
                <div className="field-grid">
                  <div className="field-group">
                    <label className="field-label" htmlFor="account-name">Collector / artist alias</label>
                    <input
                      id="account-name"
                      name="username"
                      type="text"
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                      autoComplete="username"
                      minLength={2}
                      maxLength={32}
                      placeholder="e.g. sol.resonance"
                      required
                    />
                  </div>
                  <div className="field-group">
                    <label className="field-label" htmlFor="account-email">Email address</label>
                    <input
                      id="account-email"
                      name="email"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      autoComplete="email"
                      maxLength={254}
                      placeholder="name@label.com"
                      required
                    />
                  </div>
                </div>
              )}

              {!isSignUp && (
                <div className="field-group">
                  <label className="field-label" htmlFor="signin-email">Email address</label>
                  <input
                    id="signin-email"
                    name="email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                    maxLength={254}
                    placeholder="name@label.com"
                    required
                  />
                </div>
              )}

              <div className="password-section">
                {!isSignUp ? (
                  <div className="password-label-row">
                    <label className="field-label" htmlFor="signin-password">Password</label>
                    <button className="text-action" type="button" onClick={requestPasswordHelp}>Forgot keyphrase?</button>
                  </div>
                ) : (
                  <label className="field-label" htmlFor="signup-password">Master passphrase</label>
                )}
                <PasswordInput
                  id={isSignUp ? 'signup-password' : 'signin-password'}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    if (feedback) setFeedback(null)
                  }}
                  autoComplete={isSignUp ? 'new-password' : 'current-password'}
                  minLength={isSignUp ? 8 : undefined}
                  placeholder={isSignUp ? 'Minimum 8 characters' : 'Enter your passphrase'}
                />
                {isSignUp && <PasswordStrength password={password} />}
              </div>

              {!isSignUp && (
                <label className="remember-option">
                  <input
                    type="checkbox"
                    checked={rememberEmail}
                    onChange={(event) => setRememberEmail(event.target.checked)}
                  />
                  <span>Remember my email on this console</span>
                </label>
              )}

              {isSignUp && (
                <p className="terms-note">
                  By creating your profile, you acknowledge archival preservation terms and loss-free catalog reproduction.
                </p>
              )}

              <button className="submit-button" type="submit" disabled={isSubmitting}>
                <span>{isSubmitting ? (isSignUp ? 'Creating your profile…' : 'Verifying credentials…') : isSignUp ? 'Create Archival Profile' : 'Enter Archive'}</span>
                {isSubmitting ? (
                  <span className="spinner" aria-hidden="true" />
                ) : (
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" /></svg>
                )}
              </button>
            </form>
          </div>

          <footer className="portal-footer">
            <span className="footer-caption">A quiet place for long listening</span>
            <div className="footer-links" aria-label="Information">
              <span>Terms</span><i aria-hidden="true">·</i><span>Latency Guide</span><i aria-hidden="true">·</i><span>Studio Disclosure</span>
            </div>
          </footer>
        </section>
      </div>
    </main>
  )
}




