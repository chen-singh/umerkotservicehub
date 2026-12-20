import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api, { errMsg } from '../api.js'
import { useAuth } from '../App.jsx'

export function Login() {
  const { login } = useAuth(); const nav = useNavigate()
  const [f, setF] = useState({ email: '', password: '' }); const [err, setErr] = useState('')
  const submit = async e => { e.preventDefault(); try { const r = await api.post('/auth/login', f); login(r.data); nav(r.data.user.role === 'ADMIN' ? '/admin' : r.data.user.role === 'PROVIDER' ? '/dashboard' : '/') } catch (x) { setErr(errMsg(x)) } }
  return (<div className="page narrow"><h1>Log in</h1>
    <form className="form" onSubmit={submit}>
      <input type="email" placeholder="Email" required value={f.email} onChange={e => setF({ ...f, email: e.target.value })} />
      <input type="password" placeholder="Password" required value={f.password} onChange={e => setF({ ...f, password: e.target.value })} />
      {err && <p className="err">{err}</p>}<button className="btn">Log in</button>
    </form><p>New here? <Link to="/register">Create an account</Link></p></div>)
}

export function Register() {
  const { login } = useAuth(); const nav = useNavigate()
  const [f, setF] = useState({ name: '', email: '', password: '', phone: '', role: 'USER' }); const [err, setErr] = useState('')
  const set = k => e => setF({ ...f, [k]: e.target.value })
  const submit = async e => { e.preventDefault(); try { const r = await api.post('/auth/register', f); login(r.data); nav(f.role === 'PROVIDER' ? '/dashboard' : '/') } catch (x) { setErr(errMsg(x)) } }
  return (<div className="page narrow"><h1>Create your account</h1>
    <form className="form" onSubmit={submit}>
      <div className="seg">
        <button type="button" className={f.role === 'USER' ? 'on' : ''} onClick={() => setF({ ...f, role: 'USER' })}>I need a service</button>
        <button type="button" className={f.role === 'PROVIDER' ? 'on' : ''} onClick={() => setF({ ...f, role: 'PROVIDER' })}>I offer a service</button>
      </div>
      <input placeholder="Full name" required value={f.name} onChange={set('name')} />
      <input type="email" placeholder="Email" required value={f.email} onChange={set('email')} />
      <input placeholder="Phone (03xx xxxxxxx)" value={f.phone} onChange={set('phone')} />
      <input type="password" placeholder="Password (6+ characters)" minLength={6} required value={f.password} onChange={set('password')} />
      {err && <p className="err">{err}</p>}<button className="btn">Sign up</button>
    </form><p>Already registered? <Link to="/login">Log in</Link></p></div>)
}
