import React, { useEffect, useState } from 'react'
import { api } from '../api/client'
import { useNavigate } from 'react-router-dom'

export default function Upload() {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [file, setFile] = useState(null)
  const [projects, setProjects] = useState([])
  const [projectId, setProjectId] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    ;(async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await api.listProjects()
        const list = Array.isArray(data) ? data : []
        setProjects(list)
        if (list.length > 0) setProjectId(String(list[0].id))
      } catch (e) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  async function onSubmit(e) {
    e.preventDefault()
    setError(null)
    if (!file) {
      setError('Please choose a file to upload.')
      return
    }
    if (!projectId) {
      setError('Please select a project.')
      return
    }

    setSubmitting(true)
    try {
      const formData = new FormData()
      formData.append('title', title)
      formData.append('file', file)
      formData.append('project', projectId)

      const res = await api.createArtifact(formData)
      alert(`Uploaded: ${res.title}`)
      navigate('/dashboard')
    } catch (e2) {
      setError(e2.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container my-4">
      <h2 className="mb-4">Upload Knowledge Artifact</h2>

      {error && <div className="alert alert-danger">{error}</div>}
      {loading && <div>Loading...</div>}

      <div className="card p-4 shadow-sm">
        <form onSubmit={onSubmit}>
          <div className="mb-3">
            <input
              type="text"
              className="form-control"
              placeholder="Artifact Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <input type="file" className="form-control" onChange={(e) => setFile(e.target.files?.[0] || null)} required />
          </div>

          <div className="mb-3">
            <select className="form-select" value={projectId} onChange={(e) => setProjectId(e.target.value)} disabled={loading || projects.length === 0}>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.region})
                </option>
              ))}
            </select>
            {projects.length === 0 && !loading && (
              <div className="form-text">
                No projects found. Create one in <strong>Projects</strong> first.
              </div>
            )}
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting || loading || projects.length === 0}>
            {submitting ? 'Uploading...' : 'Upload'}
          </button>
        </form>
      </div>
    </div>
  )
}
