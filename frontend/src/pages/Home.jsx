import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapContainer, TileLayer, CircleMarker, Circle, Popup, useMap } from 'react-leaflet'
import api from '../api.js'

export const UMERKOT = [25.3614, 69.7362]
export const Stars = ({ v }) => <span className="stars" title={v + ' / 5'}>{'★'.repeat(Math.round(v))}{'☆'.repeat(5 - Math.round(v))}</span>

function Recenter({ c }) { const m = useMap(); useEffect(() => { m.setView(c) }, [c]); return null }

export default function Home() {
  const [cats, setCats] = useState([])
  const [f, setF] = useState({ category: '', q: '', radiusKm: '', minRating: '', sort: 'distance' })
  const [me, setMe] = useState(null)       // user's location
  const [list, setList] = useState([])
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')

  useEffect(() => { api.get('/categories').then(r => setCats(r.data)) }, [])
  useEffect(() => {
    const p = { ...f }
    Object.keys(p).forEach(k => p[k] === '' && delete p[k])
    const origin = me || { lat: UMERKOT[0], lng: UMERKOT[1] }
    if (!me) delete p.radiusKm
    setBusy(true)
    api.get('/providers', { params: { ...p, lat: origin.lat, lng: origin.lng } }).then(r => setList(r.data)).finally(() => setBusy(false))
  }, [f, me])

  const locate = () => {
    if (!navigator.geolocation) return setNote('Your browser does not support location.')
    navigator.geolocation.getCurrentPosition(
      p => { setMe({ lat: p.coords.latitude, lng: p.coords.longitude }); setNote('') },
      () => setNote('Location blocked. Allow it in your browser to search nearby.'))
  }
  const set = k => e => setF({ ...f, [k]: e.target.value })
  const center = me ? [me.lat, me.lng] : UMERKOT

  return (
    <>
      <section className="hero">
        <h1>Find a trusted electrician, tutor or plumber in Umerkot.</h1>
        <p>Every provider is checked by our team before they appear here.</p>
        <div className="filters">
          <input placeholder="Search by name, work or area" value={f.q} onChange={set('q')} />
          <select value={f.category} onChange={set('category')}><option value="">All services</option>{cats.map(c => <option key={c}>{c}</option>)}</select>
          <select value={f.minRating} onChange={set('minRating')}><option value="">Any rating</option><option value="3">3 stars and up</option><option value="4">4 stars and up</option></select>
          <select value={f.sort} onChange={set('sort')}><option value="distance">Nearest first</option><option value="rating">Top rated</option></select>
          <select value={f.radiusKm} onChange={set('radiusKm')} disabled={!me}><option value="">Any distance</option><option value="2">Within 2 km</option><option value="5">Within 5 km</option><option value="10">Within 10 km</option></select>
          <button className="btn" onClick={locate}>{me ? 'Location on' : 'Use my location'}</button>
        </div>
        {note && <p className="err">{note}</p>}
      </section>
      <section className="split">
        <div className="results">
          <p className="count">{busy ? 'Searching…' : `${list.length} provider${list.length === 1 ? '' : 's'} found`}</p>
          {!busy && list.length === 0 && <p className="empty">No providers match these filters. Try a wider distance or another service.</p>}
          {list.map(p => (
            <Link to={`/provider/${p.id}`} key={p.id} className="card">
              <div><h3>{p.name} <span className="tick" title="Verified">✔ Verified</span></h3>
                <p className="meta">{p.category} · {p.area}{p.distanceKm != null && ` · ${p.distanceKm} km away`}</p>
                <p>{p.description}</p></div>
              <div className="side"><Stars v={p.ratingAvg} /><small>{p.ratingCount ? `${p.ratingAvg} (${p.ratingCount})` : 'No reviews yet'}</small></div>
            </Link>
          ))}
        </div>
        <div className="mapbox">
          <MapContainer center={center} zoom={13} scrollWheelZoom style={{ height: '100%', minHeight: 420 }}>
            <Recenter c={center} />
            <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {me && <CircleMarker center={[me.lat, me.lng]} radius={9} pathOptions={{ color: '#e8a317', fillOpacity: .9 }}><Popup>You are here</Popup></CircleMarker>}
            {list.map(p => (<React.Fragment key={p.id}>
              <Circle center={[p.latitude, p.longitude]} radius={p.serviceRadiusKm * 1000} pathOptions={{ color: '#0f6b66', weight: 1, fillOpacity: .06 }} />
              <CircleMarker center={[p.latitude, p.longitude]} radius={8} pathOptions={{ color: '#0f6b66', fillOpacity: 1 }}>
                <Popup><b>{p.name}</b><br />{p.category}<br /><Link to={`/provider/${p.id}`}>View profile</Link></Popup>
              </CircleMarker></React.Fragment>))}
          </MapContainer>
        </div>
      </section>
    </>
  )
}
