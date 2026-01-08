import React, { useEffect, useState } from 'react'
import { api } from '../api/client'

function parseIds(text) {
  return text
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => Number(t))
    .filter((n) => Number.isFinite(n) && n > 0)
}

export default function Collaborations() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [name, setName] = useState('')
  const [participantIds, setParticipantIds] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const data = await api.listCollaborations()
      setItems(Array.isArray(data) ? data : [])
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function onCreate(e) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const participants = parseIds(participantIds)
      await api.createCollaboration({ name, participants })
      setName('')
      setParticipantIds('')
      await load()
    } catch (e2) {
      setError(e2.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function onDelete(id) {
    if (!window.confirm('Delete this collaboration space?')) return
    try {
      await api.deleteCollaboration(id)
      await load()
    } catch (e) {
      alert(e.message)
    }
  }

  return (
    <div className="container my-4">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <h2 className="m-0">Collaboration Spaces</h2>
        <button className="btn btn-outline-primary" onClick={load} disabled={loading}>
          Refresh
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card p-4 shadow-sm mb-4">
        <h5 className="mb-3">Create Collaboration Space</h5>
        <form onSubmit={onCreate}>
          <div className="mb-3">
            <label className="form-label">Name</label>
            <input className="form-control" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="mb-3">
            <label className="form-label">Participant User IDs (comma-separated)</label>
            <input
              className="form-control"
              value={participantIds}
              onChange={(e) => setParticipantIds(e.target.value)}
              placeholder="e.g. 1, 2, 3"
            />
            <div className="form-text">Tip: create users via Register, then use their numeric IDs from the admin or API.</div>
          </div>
          <button className="btn btn-success" type="submit" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create'}
          </button>
        </form>
      </div>

      {loading && <div>Loading...</div>}
      {!loading && items.length === 0 && <div className="alert alert-info">No collaboration spaces found.</div>}

      <div className="row">
        {items.map((c) => (
          <div className="col-md-4 mb-3" key={c.id}>
            <div className="card shadow-sm h-100">
              <div className="card-body d-flex flex-column">
                <h5 className="card-title">{c.name}</h5>
                <p className="card-text mb-0">
                  <strong>Participants:</strong> {Array.isArray(c.participants) ? c.participants.join(', ') : ''}
                </p>
                <div className="mt-auto pt-3">
                  <button className="btn btn-sm btn-outline-danger" onClick={() => onDelete(c.id)}>
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
