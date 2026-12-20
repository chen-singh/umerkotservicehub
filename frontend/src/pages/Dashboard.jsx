import React, { useEffect, useState } from 'react'
import { MapContainer, TileLayer, CircleMarker, useMapEvents } from 'react-leaflet'
import api, { errMsg } from '../api.js'
import { UMERKOT } from './Home.jsx'

function Picker({ pos, onPick }) { useMapEvents({ click: e => onPick([e.latlng.lat, e.latlng.lng]) }); return pos ? <CircleMarker center={pos} radius={9} pathOptions={{ color: '#0f6b66', fillOpacity: 1 }} /> : null }

export default function Dashboard() {
  const [cats, setCats] = useState([])
  const [f, setF] = useState({ name: '', category: 'Electrician', description: '', phone: '', whatsapp: '', address: '', area: 'Umerkot', serviceRadiusKm: 5 })
  const [pos, setPos] = useState(null)
  const [status, setStatus] = useState(null)   // null = no profile yet
  const [msg, setMsg] = useState(''); const [err, setErr] = useState('')

  useEffect(() => {
    api.get('/categories').then(r => setCats(r.data))
    api.get('/my/provider').then(r => { if (r.data) { setF(r.data); setPos([r.data.latitude, r.data.longitude]); setStatus(r.data.verified ? 'verified' : 'pending') } })
  }, [])
  const set = k => e => setF({ ...f, [k]: e.target.value })
  const save = async e => {
    e.preventDefault(); setMsg(''); setErr('')
    if (!pos) return setErr('Tap the map to mark where your business is.')
    try { const r = await api.put('/my/provider', { ...f, serviceRadiusKm: Number(f.serviceRadiusKm), latitude: pos[0], longitude: pos[1] })
      setStatus(r.data.verified ? 'verified' : 'pending'); setMsg('Profile saved.') } catch (x) { setErr(errMsg(x)) }
  }
  return (
    <div className="page">
      <h1>My provider profile</h1>
      {status === 'pending' && <p className="banner warn">Waiting for admin verification. Your profile is not visible to customers yet.</p>}
      {status === 'verified' && <p className="banner ok">Verified. Customers can find you in search.</p>}
      <form className="form wide" onSubmit={save}>
        <input placeholder="Business or your name" required value={f.name} onChange={set('name')} />
        <select value={f.category} onChange={set('category')}>{cats.map(c => <option key={c}>{c}</option>)}</select>
        <textarea placeholder="What work do you do?" value={f.description || ''} onChange={set('description')} />
        <input placeholder="Phone" required value={f.phone} onChange={set('phone')} />
        <input placeholder="WhatsApp (if different)" value={f.whatsapp || ''} onChange={set('whatsapp')} />
        <input placeholder="Address" value={f.address || ''} onChange={set('address')} />
        <input placeholder="Area (e.g. Umerkot, Kunri)" value={f.area || ''} onChange={set('area')} />
        <label>Service radius (km)<input type="number" min="1" max="50" value={f.serviceRadiusKm} onChange={set('serviceRadiusKm')} /></label>
        <label>Business location (tap the map)</label>
        <div className="mapbox small"><MapContainer center={pos || UMERKOT} zoom={13} style={{ height: 320 }}>
          <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" /><Picker pos={pos} onPick={setPos} /></MapContainer></div>
        {err && <p className="err">{err}</p>}{msg && <p className="okmsg">{msg}</p>}
        <button className="btn">Save profile</button>
      </form>
    </div>)
}
