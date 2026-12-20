import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { MapContainer, TileLayer, CircleMarker, Circle } from 'react-leaflet'
import api, { errMsg } from '../api.js'
import { useAuth } from '../App.jsx'
import { Stars } from './Home.jsx'

export default function ProviderPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [p, setP] = useState(null)
  const [revs, setRevs] = useState([])
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [msg, setMsg] = useState('')
  const [missing, setMissing] = useState(false)

  const load = () => {
    api.get(`/providers/${id}`).then(r => setP(r.data)).catch(() => setMissing(true))
    api.get(`/providers/${id}/reviews`).then(r => setRevs(r.data))
  }
  useEffect(load, [id])

  const submit = async e => {
    e.preventDefault(); setMsg('')
    try { await api.post(`/providers/${id}/reviews`, { rating: Number(rating), comment }); setComment(''); load() }
    catch (err) { setMsg(errMsg(err)) }
  }
  if (missing) return <div className="page"><p className="empty">This provider is not available. <Link to="/">Back to search</Link></p></div>
  if (!p) return <div className="page">Loading…</div>
  const wa = (p.whatsapp || p.phone).replace(/\D/g, '').replace(/^0/, '92')

  return (
    <div className="page two">
      <div>
        <Link to="/" className="back">Back to search</Link>
        <h1>{p.name} <span className="tick">✔ Verified</span></h1>
        <p className="meta">{p.category} · {p.area}{p.address && ` · ${p.address}`}</p>
        <p><Stars v={p.ratingAvg} /> {p.ratingCount ? `${p.ratingAvg} from ${p.ratingCount} review${p.ratingCount > 1 ? 's' : ''}` : 'No reviews yet'}</p>
        <p className="lead">{p.description}</p>
        <div className="actions">
          <a className="btn" href={`tel:${p.phone}`}>Call {p.phone}</a>
          <a className="btn alt" href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer">WhatsApp</a>
          <a className="btn alt" href={`https://www.google.com/maps/dir/?api=1&destination=${p.latitude},${p.longitude}`} target="_blank" rel="noreferrer">Directions</a>
        </div>
        <h2>Reviews</h2>
        {user && user.role !== 'ADMIN' ? (
          <form className="form" onSubmit={submit}>
            <label>Your rating
              <select value={rating} onChange={e => setRating(e.target.value)}>{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} star{n > 1 && 's'}</option>)}</select></label>
            <textarea placeholder="How was the service?" value={comment} onChange={e => setComment(e.target.value)} />
            {msg && <p className="err">{msg}</p>}
            <button className="btn">Post review</button>
          </form>
        ) : !user && <p><Link to="/login">Log in</Link> to leave a review.</p>}
        {revs.length === 0 && <p className="empty">Be the first to review this provider.</p>}
        {revs.map(r => <div key={r.id} className="review"><b>{r.userName}</b> <Stars v={r.rating} /><p>{r.comment}</p></div>)}
      </div>
      <div className="mapbox small">
        <MapContainer center={[p.latitude, p.longitude]} zoom={14} style={{ height: 320 }}>
          <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Circle center={[p.latitude, p.longitude]} radius={p.serviceRadiusKm * 1000} pathOptions={{ color: '#0f6b66', weight: 1, fillOpacity: .08 }} />
          <CircleMarker center={[p.latitude, p.longitude]} radius={9} pathOptions={{ color: '#0f6b66', fillOpacity: 1 }} />
        </MapContainer>
        <small>Shaded area: serves within {p.serviceRadiusKm} km</small>
      </div>
    </div>
  )
}
