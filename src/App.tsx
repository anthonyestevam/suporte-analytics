import { useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Home from './pages/Home'
import ClientPage from './pages/ClientPage'
import Login from './pages/Login'
import AdminSetup from './pages/AdminSetup'
import Admin from './pages/Admin'
import AccountSettings from './pages/AccountSettings'
import Troubleshooting from './pages/Troubleshooting'
import SpeedTest from './pages/SpeedTest'
import { clearSession, getAccounts, getSession } from './auth'

type Theme = 'dark' | 'light'

export default function App() {
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('theme') as Theme) ?? 'dark')
  const [sessionVersion, setSessionVersion] = useState(0)
  const location = useLocation()
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('theme', theme)
  }, [theme])

  useEffect(() => {
    let section = 'Painel'
    if (location.pathname === '/troubleshooting') section = 'Troubleshooting'
    else if (location.pathname === '/teste-de-velocidade') section = 'Teste de velocidade'
    else if (location.pathname === '/admin') section = 'Administração'
    else if (location.pathname === '/minha-conta') section = 'Minha conta'
    else if (location.pathname === '/login') section = 'Login'
    else if (location.pathname === '/setup') section = 'Configuração'
    else if (location.pathname === '/' || location.pathname.startsWith('/client/')) section = 'Painel'
    document.title = `Suporte Analytics - ${section}`
  }, [location.pathname])

  const accounts = getAccounts()
  const hasAdmin = accounts.some((account) => account.role === 'admin')
  const session = getSession()
  const activeAccount = session ? accounts.find((account) => account.id === session.accountId) : undefined
  const refreshSession = () => setSessionVersion((version) => version + 1)

  function logout() {
    clearSession()
    refreshSession()
  }

  return (
    <>
      {activeAccount && (
        <header className="top">
          <Link to="/" className="brand" style={{ color: 'inherit', textDecoration: 'none' }}>Suporte Analytics</Link>
          <nav className="top-actions">
            <NavLink end className={({ isActive }) => `btn ghost nav-link ${isActive ? 'active' : ''}`} to="/">Painel</NavLink>
            <NavLink className={({ isActive }) => `btn ghost nav-link ${isActive ? 'active' : ''}`} to="/troubleshooting">Troubleshooting</NavLink>
            <NavLink className={({ isActive }) => `btn ghost nav-link ${isActive ? 'active' : ''}`} to="/teste-de-velocidade">Teste de velocidade</NavLink>
            {activeAccount.role === 'admin' && <NavLink className={({ isActive }) => `btn ghost nav-link ${isActive ? 'active' : ''}`} to="/admin">Administração</NavLink>}
            <NavLink className={({ isActive }) => `btn ghost nav-link ${isActive ? 'active' : ''}`} to="/minha-conta">Minha conta</NavLink>
            <button
              className="btn ghost theme-button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              title={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
              aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
            >
              <span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
            </button>
            <button className="btn ghost" onClick={logout}>Sair</button>
          </nav>
        </header>
      )}
      <Routes>
        {!hasAdmin && <Route path="/setup" element={<AdminSetup onAuthenticated={refreshSession} />} />}
        {!hasAdmin && <Route path="*" element={<Navigate to="/setup" replace />} />}
        {hasAdmin && !activeAccount && <Route path="/login" element={<Login onAuthenticated={refreshSession} />} />}
        {hasAdmin && !activeAccount && <Route path="*" element={<Navigate to="/login" replace />} />}
        {activeAccount && (
          <>
            <Route path="/" element={<main className="page"><Home /></main>} />
            <Route path="/client/:slug" element={<main className="page"><ClientPage /></main>} />
            <Route path="/troubleshooting" element={<main className="page"><Troubleshooting /></main>} />
            <Route path="/teste-de-velocidade" element={<main className="page"><SpeedTest /></main>} />
            <Route path="/minha-conta" element={<AccountSettings />} />
            {activeAccount.role === 'admin' && <Route path="/admin" element={<main className="page"><Admin /></main>} />}
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        )}
      </Routes>
      <span hidden>{sessionVersion}</span>
    </>
  )
}
