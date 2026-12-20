import React, { useEffect, useState } from 'react'
import api from '../api.js'

export default function Admin() {
  const [stats, setStats] = useState({}); const [prov, setProv] = useState([]); const [revs, setRevs] = useState([])
  const load = () => {
    api.get('/admin/stats').then(r => setStats(r.data)); api.get('/admin/providers').then(r => setProv(r.data)); api.get('/admin/reviews').then(r => setRevs(r.data))
  }
  useEffect(load, [])
  const verify = (id, v) => api.put(`/admin/providers/${id}/verify`, null, { params: { value: v } }).then(load)
  const delP = id => window.confirm('Delete this provider and their reviews?') && api.delete(`/admin/providers/${id}`).then(load)
  const delR = id => window.confirm('Remove this review?') && api.delete(`/admin/reviews/${id}`).then(load)
  const pending = prov.filter(p => !p.verified)
  return (
    <div className="page">
      <h1>Admin panel</h1>
      <div className="stats">{[['Users', stats.users], ['Providers', stats.providers], ['Waiting for review', stats.pendingProviders], ['Reviews', stats.reviews]].map(([k, v]) => <div key={k}><b>{v ?? '–'}</b><span>{k}</span></div>)}</div>
      <h2>Providers waiting for verification</h2>
      {pending.length === 0 && <p className="empty">Nothing waiting. All providers are reviewed.</p>}
      {pending.map(p => <div className="row" key={p.id}><div><b>{p.name}</b> · {p.category}<br /><small>{p.phone} · {p.address}, {p.area}</small></div>
        <div><button className="btn small" onClick={() => verify(p.id, true)}>Verify</button> <button className="ghost" onClick={() => delP(p.id)}>Reject</button></div></div>)}
      <h2>All providers</h2>
      {prov.filter(p => p.verified).map(p => <div className="row" key={p.id}><div><b>{p.name}</b> · {p.category} · {p.ratingAvg} ({p.ratingCount})</div>
        <div><button className="ghost" onClick={() => verify(p.id, false)}>Unverify</button> <button className="ghost" onClick={() => delP(p.id)}>Delete</button></div></div>)}
      <h2>Reviews</h2>
      {revs.length === 0 && <p className="empty">No reviews yet.</p>}
      {revs.map(r => <div className="row" key={r.id}><div><b>{r.userName}</b> rated {r.rating}/5 on provider #{r.providerId}<br /><small>{r.comment}</small></div>
        <button className="ghost" onClick={() => delR(r.id)}>Remove</button></div>)}
    </div>)
}
