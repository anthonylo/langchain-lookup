import { type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { BookOpen, Home, Search, PlusCircle, Brain } from 'lucide-react'

const NAV_ITEMS = [
  { to: '/', icon: Home, label: 'Dashboard' },
  { to: '/articles', icon: BookOpen, label: 'Articles' },
  { to: '/search', icon: Search, label: 'Semantic Search' },
  { to: '/articles/new', icon: PlusCircle, label: 'New Article' },
]

function isActive(path: string, itemTo: string): boolean {
  if (itemTo === '/articles/new') return path === '/articles/new'
  if (itemTo === '/') return path === '/'
  if (itemTo === '/articles') return path.startsWith('/articles') && path !== '/articles/new'
  return path.startsWith(itemTo)
}

export function Layout({ children }: { children: ReactNode }) {
  const location = useLocation()

  return (
    <div className="flex h-screen bg-slate-900 text-slate-100 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 bg-slate-800/80 border-r border-slate-700/60 flex flex-col">
        {/* Logo */}
        <div className="p-5 border-b border-slate-700/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-slate-100 leading-none">LangChain</h1>
              <p className="text-xs text-slate-400 mt-0.5">Knowledge Base</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-3 flex-1">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 mb-2">
            Navigation
          </p>
          <ul className="space-y-0.5">
            {NAV_ITEMS.map(({ to, icon: Icon, label }) => {
              const active = isActive(location.pathname, to)
              return (
                <li key={to}>
                  <Link
                    to={to}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 ${
                      active
                        ? 'bg-indigo-500/20 text-indigo-300 font-medium shadow-sm'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-700/60'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 flex-shrink-0 ${active ? 'text-indigo-400' : ''}`}
                    />
                    {label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-slate-700/60">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            <span className="text-xs text-slate-500">Backend connected</span>
          </div>
          <p className="text-xs text-slate-600 mt-1.5">Powered by LangChain4j</p>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  )
}
