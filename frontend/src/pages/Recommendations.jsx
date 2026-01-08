import React, { useEffect, useState } from 'react'
import { api } from '../api/client'

export default function Recommendations() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    ;(async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await api.listArtifacts()
        const list = Array.isArray(data) ? data : []
        setItems(list.slice(0, 3))
      } catch (e) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  return (
    <div className="container my-4">
      <h2 className="mb-4">AI Recommendations</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      {loading && <div>Loading...</div>}

      {!loading && items.length === 0 && <div className="alert alert-info">No recommendations yet.</div>}

      <div className="row">
        {items.map((a) => (
          <div className="col-md-4 mb-3" key={a.id}>
            <div className="card border-start border-4 border-primary shadow-sm">
              <div className="card-body">
                <h5 className="card-title">{a.title}</h5>
                <p className="card-text mb-0">
                  <strong>Project:</strong> {a.project_name ?? a.project}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
