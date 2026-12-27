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
import { accountFromUser, getProfile, signOut, supabase, type Account } from './auth'

type Theme = 'dark' | 'light'

const navItems = [
  { to: '/', label: 'Painel', icon: '▦', end: true },
  { to: '/alertas', label: 'Alertas', icon: '!', end: false },
  { to: '/troubleshooting', label: 'Troubleshooting', icon: '⚙', end: false },
  { to: '/teste-de-velocidade', label: 'Teste de velocidade', icon: '↯', end: false },
  { to: '/minha-conta', label: 'Minha conta', icon: '●', end: false },
]

export default function App() {
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('theme') as Theme) ?? 'dark')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [loadingSession, setLoadingSession] = useState(true)
  const [activeAccount, setActiveAccount] = useState<Account | null>(null)
  const location = useLocation()

  useEffect(() => {
    let mounted = true

    async function loadSession() {
      const { data } = await supabase.auth.getSession()
      if (!mounted) return
      if (!data.session) {
        setActiveAccount(null)
        setLoadingSession(false)
        return
      }
      try {
        const profile = await getProfile(data.session.user.id)
        if (mounted) setActiveAccount(accountFromUser(data.session.user, profile))
      } catch {
        if (mounted) setActiveAccount(null)
      } finally {
        if (mounted) setLoadingSession(false)
      }
    }

    loadSession()
    const { data: subscription } = supabase.auth.onAuthStateChange(() => {
      loadSession()
    })
    return () => {
      mounted = false
      subscription.subscription.unsubscribe()
    }
  }, [])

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
    document.title = `Suporte Analytics - ${section}`
  }, [location.pathname])

  async function logout() {
    await signOut()
    setActiveAccount(null)
  }

  if (loadingSession) return <main className="auth-page"><div className="auth-card">Carregando...</div></main>

  return (
    <>
      {activeAccount && (
        <aside className={`fixed inset-y-0 left-0 z-30 flex flex-col border-r border-[var(--hairline)] bg-[var(--alt)] p-3 shadow-sm w-[72px] ${sidebarCollapsed ? 'lg:w-[72px]' : 'lg:w-[260px]'}`}>
          <div className={`flex h-12 items-center ${sidebarCollapsed ? 'lg:justify-center' : 'lg:justify-between'} justify-center`}>
            <Link to="/" className="hidden text-base font-semibold tracking-tight text-[var(--ink)] no-underline lg:block">
              {sidebarCollapsed ? 'SA' : 'Suporte Analytics'}
            </Link>
            <button className="hidden h-8 w-8 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--canvas)] text-[var(--ink)] lg:flex" type="button" onClick={() => setSidebarCollapsed((collapsed) => !collapsed)} aria-label={sidebarCollapsed ? 'Expandir menu' : 'Recolher menu'}>
              {sidebarCollapsed ? '›' : '‹'}
            </button>
          </div>
          <nav className="mt-5 flex flex-1 flex-col gap-1.5" aria-label="Menu principal">
            {navItems.map((item) => (
              <NavLink key={item.to} end={item.end} to={item.to} title={item.label}
                className={({ isActive }) => `flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium no-underline transition ${isActive ? 'bg-[var(--ink)] text-[var(--canvas)]' : 'text-[var(--ink)] hover:bg-[var(--canvas)]'}`}>
                <span className="flex w-5 shrink-0 justify-center text-base">{item.icon}</span>
                <span className={`whitespace-nowrap hidden ${sidebarCollapsed ? 'lg:hidden' : 'lg:inline'}`}>{item.label}</span>
              </NavLink>
            ))}
            {activeAccount.role === 'admin' && (
              <NavLink to="/admin" title="Administração" className={({ isActive }) => `flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium no-underline transition ${isActive ? 'bg-[var(--ink)] text-[var(--canvas)]' : 'text-[var(--ink)] hover:bg-[var(--canvas)]'}`}>
                <span className="flex w-5 shrink-0 justify-center text-base">◆</span>
                <span className={`hidden ${sidebarCollapsed ? 'lg:hidden' : 'lg:inline'}`}>Administração</span>
              </NavLink>
            )}
          </nav>
          <div className="flex flex-col gap-1.5 border-t border-[var(--hairline)] pt-3">
            <button className="flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm text-[var(--ink)] hover:bg-[var(--canvas)]" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} title={theme === 'dark' ? 'Tema claro' : 'Tema escuro'}>
              <span className="flex w-5 justify-center">{theme === 'dark' ? '☀' : '☾'}</span><span className={`hidden ${sidebarCollapsed ? 'lg:hidden' : 'lg:inline'}`}>{theme === 'dark' ? 'Tema claro' : 'Tema escuro'}</span>
            </button>
            <button className="flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm text-[var(--ink)] hover:bg-[var(--canvas)]" onClick={logout} title="Sair">
              <span className="flex w-5 justify-center">↪</span><span className={`hidden ${sidebarCollapsed ? 'lg:hidden' : 'lg:inline'}`}>Sair</span>
            </button>
          </div>
        </aside>
      )}
      <div className={activeAccount ? `ml-[72px] min-h-screen px-6 py-6 transition-all duration-200 ${sidebarCollapsed ? 'lg:ml-[72px]' : 'lg:ml-[292px]'}` : ''}>
        <Routes>
          {!activeAccount && <Route path="/setup" element={<AdminSetup onAuthenticated={() => setLoadingSession(true)} />} />}
          {!activeAccount && <Route path="/login" element={<Login onAuthenticated={() => setLoadingSession(true)} />} />}
          {!activeAccount && <Route path="*" element={<Navigate to="/login" replace />} />}
          {activeAccount && (
            <>
              <Route path="/" element={<main><Home /></main>} />
              <Route path="/client/:slug" element={<main><ClientPage /></main>} />
              <Route path="/troubleshooting" element={<main><Troubleshooting /></main>} />
              <Route path="/teste-de-velocidade" element={<main><SpeedTest /></main>} />
              <Route path="/alertas" element={<main><Alerts /></main>} />
              <Route path="/minha-conta" element={<AccountSettings />} />
              {activeAccount.role === 'admin' && <Route path="/admin" element={<main><Admin /></main>} />}
              <Route path="*" element={<Navigate to="/" replace />} />
          </>
          )}
        </Routes>
      </div>
    </>
  )
}
