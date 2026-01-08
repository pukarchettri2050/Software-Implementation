import React, { useEffect, useState } from 'react'
import { api } from '../api/client'

export default function Projects() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [name, setName] = useState('')
  const [region, setRegion] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const data = await api.listProjects()
      setProjects(Array.isArray(data) ? data : [])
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
      await api.createProject({ name, region })
      setName('')
      setRegion('')
      await load()
    } catch (e2) {
      setError(e2.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container my-4">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <h2 className="m-0">Projects</h2>
        <button className="btn btn-outline-primary" onClick={load} disabled={loading}>
          Refresh
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card p-4 shadow-sm mb-4">
        <h5 className="mb-3">Create Project</h5>
        <form onSubmit={onCreate} className="row g-2">
          <div className="col-md-5">
            <input className="form-control" placeholder="Project name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="col-md-5">
            <input className="form-control" placeholder="Region" value={region} onChange={(e) => setRegion(e.target.value)} required />
          </div>
          <div className="col-md-2 d-grid">
            <button className="btn btn-success" type="submit" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create'}
            </button>
          </div>
        </form>
      </div>

      {loading && <div>Loading...</div>}
      {!loading && projects.length === 0 && <div className="alert alert-info">No projects found.</div>}

      <div className="row">
        {projects.map((p) => (
          <div className="col-md-4 mb-3" key={p.id}>
            <div className="card shadow-sm">
              <div className="card-body">
                <h5 className="card-title">{p.name}</h5>
                <p className="card-text mb-0">
                  <strong>Region:</strong> {p.region}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
