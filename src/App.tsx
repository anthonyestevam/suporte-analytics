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
import Alerts from './pages/Alerts'
import { clearSession, getAccounts, getSession } from './auth'

type Theme = 'dark' | 'light'

export default function App() {
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('theme') as Theme) ?? 'dark')
  const [sessionVersion, setSessionVersion] = useState(0)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const location = useLocation()
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('theme', theme)
  }, [theme])

  useEffect(() => {
    let section = 'Painel'
    if (location.pathname === '/troubleshooting') section = 'Troubleshooting'
    else if (location.pathname === '/teste-de-velocidade') section = 'Teste de velocidade'
    else if (location.pathname === '/alertas') section = 'Alertas'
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
        <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
          <div className="sidebar-head">
            <Link to="/" className="brand" title="Suporte Analytics">{sidebarCollapsed ? 'SA' : 'Suporte Analytics'}</Link>
            <button className="sidebar-toggle" type="button" onClick={() => setSidebarCollapsed((collapsed) => !collapsed)} aria-label={sidebarCollapsed ? 'Expandir menu' : 'Recolher menu'}>{sidebarCollapsed ? '›' : '‹'}</button>
          </div>
          <nav className="sidebar-nav" aria-label="Menu principal">
            <NavLink end to="/" title="Painel"><span className="nav-icon">▦</span><span className="nav-label">Painel</span></NavLink>
            <NavLink to="/alertas" title="Alertas"><span className="nav-icon">⚠</span><span className="nav-label">Alertas</span></NavLink>
            <NavLink to="/troubleshooting" title="Troubleshooting"><span className="nav-icon">⚙</span><span className="nav-label">Troubleshooting</span></NavLink>
            <NavLink to="/teste-de-velocidade" title="Teste de velocidade"><span className="nav-icon">↯</span><span className="nav-label">Teste de velocidade</span></NavLink>
            {activeAccount.role === 'admin' && <NavLink to="/admin" title="Administração"><span className="nav-icon">◆</span><span className="nav-label">Administração</span></NavLink>}
            <NavLink to="/minha-conta" title="Minha conta"><span className="nav-icon">●</span><span className="nav-label">Minha conta</span></NavLink>
          </nav>
          <div className="sidebar-footer">
            <button className="sidebar-action" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} title={theme === 'dark' ? 'Tema claro' : 'Tema escuro'}><span className="nav-icon">{theme === 'dark' ? '☀' : '☾'}</span><span className="nav-label">{theme === 'dark' ? 'Tema claro' : 'Tema escuro'}</span></button>
            <button className="sidebar-action" onClick={logout} title="Sair"><span className="nav-icon">↪</span><span className="nav-label">Sair</span></button>
          </div>
        </aside>
      )}
      <div className={activeAccount ? 'app-content' : ''}>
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
            <Route path="/alertas" element={<main className="page"><Alerts /></main>} />
            <Route path="/minha-conta" element={<AccountSettings />} />
            {activeAccount.role === 'admin' && <Route path="/admin" element={<main className="page"><Admin /></main>} />}
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        )}
        </Routes>
      </div>
      <span hidden>{sessionVersion}</span>
    </>
  )
}
