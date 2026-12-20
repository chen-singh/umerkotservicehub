import React, { createContext, useContext, useState } from 'react'
import { Routes, Route, Link, useNavigate, Navigate } from 'react-router-dom'
import Home from './pages/Home.jsx'
import ProviderPage from './pages/Provider.jsx'
import { Login, Register } from './pages/Auth.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Admin from './pages/Admin.jsx'

const AuthCtx = createContext(null)
export const useAuth = () => useContext(AuthCtx)

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'))
  const nav = useNavigate()
  const login = ({ token, user }) => { localStorage.setItem('token', token); localStorage.setItem('user', JSON.stringify(user)); setUser(user) }
  const logout = () => { localStorage.clear(); setUser(null); nav('/') }
  return (
    <AuthCtx.Provider value={{ user, login, logout }}>
      <header className="top">
        <Link to="/" className="brand">Umerkot<span>Finder</span></Link>
        <nav>
          {user?.role === 'PROVIDER' && <Link to="/dashboard">My profile</Link>}
          {user?.role === 'ADMIN' && <Link to="/admin">Admin</Link>}
          {user ? <><span className="who">{user.name}</span><button className="ghost" onClick={logout}>Log out</button></>
                : <><Link to="/login">Log in</Link><Link to="/register" className="btn small">Sign up</Link></>}
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/provider/:id" element={<ProviderPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={user?.role === 'PROVIDER' ? <Dashboard /> : <Navigate to="/login" />} />
          <Route path="/admin" element={user?.role === 'ADMIN' ? <Admin /> : <Navigate to="/login" />} />
        </Routes>
      </main>
    </AuthCtx.Provider>
  )
}
