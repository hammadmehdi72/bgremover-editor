import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { Scissors, Menu, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const navLinkClass = ({ isActive }) =>
  `text-sm font-medium transition-colors ${
    isActive ? 'text-white' : 'text-gray-400 hover:text-white'
  }`

export default function Navbar() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    setOpen(false)
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-bg/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 text-white">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent">
            <Scissors size={16} className="text-white" />
          </span>
          <span className="text-lg font-semibold">BGRemover Editor</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <NavLink to="/" className={navLinkClass} end>
            Home
          </NavLink>
          <NavLink to="/editor" className={navLinkClass}>
            Editor
          </NavLink>
          {user && (
            <NavLink to="/history" className={navLinkClass}>
              History
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="max-w-[160px] truncate text-sm text-gray-400">
                {user.email}
              </span>
              <button
                onClick={handleSignOut}
                className="rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-gray-200 transition hover:border-white/20 hover:bg-white/5"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-medium text-gray-300 hover:text-white"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-hover"
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        <button
          className="text-gray-300 md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/5 px-4 pb-4 md:hidden">
          <nav className="flex flex-col gap-3 pt-4">
            <NavLink to="/" className={navLinkClass} end onClick={() => setOpen(false)}>
              Home
            </NavLink>
            <NavLink to="/editor" className={navLinkClass} onClick={() => setOpen(false)}>
              Editor
            </NavLink>
            {user && (
              <NavLink to="/history" className={navLinkClass} onClick={() => setOpen(false)}>
                History
              </NavLink>
            )}
            <div className="mt-2 flex flex-col gap-2 border-t border-white/5 pt-4">
              {user ? (
                <button
                  onClick={handleSignOut}
                  className="rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-gray-200"
                >
                  Sign out ({user.email})
                </button>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setOpen(false)}
                    className="rounded-lg border border-white/10 px-4 py-2 text-center text-sm font-medium text-gray-200"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setOpen(false)}
                    className="rounded-lg bg-primary px-4 py-2 text-center text-sm font-medium text-white"
                  >
                    Sign up
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
