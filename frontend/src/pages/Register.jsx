import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password1, setPassword1] = useState('')
  const [password2, setPassword2] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  async function onSubmit(e) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await register({ username, email, password1, password2 })
      navigate('/dashboard')
    } catch (err) {
      const formErrors = err?.data?.errors
      if (formErrors) {
        const lines = Object.entries(formErrors).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(' ') : v}`)
        setError(lines.join('\n'))
      } else {
        setError(err.message)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container my-4">
      <div className="row justify-content-center">
        <div className="col-md-4">
          <div className="card shadow-sm p-4">
            <h3 className="text-center mb-4">Register</h3>
            {error && (
              <div className="alert alert-danger" style={{ whiteSpace: 'pre-wrap' }}>
                {error}
              </div>
            )}
            <form onSubmit={onSubmit}>
              <div className="mb-3">
                <label className="form-label">Username</label>
                <input className="form-control" value={username} onChange={(e) => setUsername(e.target.value)} required autoFocus />
              </div>
              <div className="mb-3">
                <label className="form-label">Email (optional)</label>
                <input type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="mb-3">
                <label className="form-label">Password</label>
                <input type="password" className="form-control" value={password1} onChange={(e) => setPassword1(e.target.value)} required />
              </div>
              <div className="mb-3">
                <label className="form-label">Confirm Password</label>
                <input type="password" className="form-control" value={password2} onChange={(e) => setPassword2(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-success w-100" disabled={submitting}>
                {submitting ? 'Creating...' : 'Register'}
              </button>
            </form>
            <p className="mt-3 text-center">
              <Link to="/login">Back to Login</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
