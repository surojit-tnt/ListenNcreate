import { useState } from 'react'

export default function PasswordInput({
  id,
  label,
  value,
  onChange,
  autoComplete,
  minLength,
  placeholder = 'Enter your passphrase',
}) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <div className="field-group">
      {label ? <label className="field-label" htmlFor={id}>{label}</label> : null}
      <div className="password-control">
        <input
          id={id}
          name="password"
          type={isVisible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          minLength={minLength}
          placeholder={placeholder}
          required
        />
        <button
          className="visibility-toggle"
          type="button"
          aria-label={isVisible ? 'Hide password' : 'Show password'}
          aria-pressed={isVisible}
          aria-controls={id}
          onClick={() => setIsVisible((visible) => !visible)}
        >
          {isVisible ? (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.9 10.9 0 0112 5c5.4 0 9 5.2 9 7a8.5 8.5 0 01-2.2 3.2M6.2 6.2C3.9 7.8 3 10.3 3 12c0 1.8 3.6 7 9 7 1.1 0 2.1-.2 3-.6" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12s3.3-7 9-7 9 7 9 7-3.3 7-9 7-9-7-9-7z" /><circle cx="12" cy="12" r="2.5" /></svg>
          )}
        </button>
      </div>
    </div>
  )
}
