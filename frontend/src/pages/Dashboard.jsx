import React, { useEffect, useState } from 'react'
import { api } from '../api/client'

function formatDate(value) {
  if (!value) return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return String(value)
  return d.toLocaleString()
}

function fileHref(file) {
  if (!file) return null
  if (typeof file !== 'string') return null
  if (file.startsWith('http://') || file.startsWith('https://') || file.startsWith('/')) return file
  return `/media/${file}`
}

export default function Dashboard() {
  const [artifacts, setArtifacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  async function load() {
    setError(null)
    setLoading(true)
    try {
      const data = await api.listArtifacts()
      setArtifacts(Array.isArray(data) ? data : [])
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function onDelete(id) {
    if (!window.confirm('Delete this artifact?')) return
    try {
      await api.deleteArtifact(id)
      await load()
    } catch (e) {
      alert(e.message)
    }
  }

  return (
    <div className="container my-4">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <h2 className="m-0">Artifacts Dashboard</h2>
        <button className="btn btn-outline-primary" onClick={load} disabled={loading}>
          Refresh
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {loading && <div>Loading...</div>}

      {!loading && artifacts.length === 0 && <div className="alert alert-info">No artifacts found.</div>}

      <div className="row">
        {artifacts.map((a) => (
          <div className="col-md-4 mb-3" key={a.id}>
            <div className="card shadow-sm h-100">
              <div className="card-body d-flex flex-column">
                <h5 className="card-title">{a.title}</h5>
                <p className="card-text mb-1">
                  <strong>Project:</strong> {a.project_name ?? a.project}
                </p>
                <p className="card-text mb-1">
                  <strong>Uploaded By:</strong> {a.uploaded_by_username ?? a.uploaded_by}
                </p>
                <p className="card-text mb-2">
                  <strong>Created At:</strong> {formatDate(a.created_at)}
                </p>

                {fileHref(a.file) && (
                  <a className="btn btn-sm btn-outline-secondary mt-auto" href={fileHref(a.file)} target="_blank" rel="noreferrer">
                    Download / View File
                  </a>
                )}

                <div className="mt-3 d-flex gap-2">
                  <button className="btn btn-sm btn-outline-danger" onClick={() => onDelete(a.id)}>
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
