import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FiPhone, FiMenu, FiX, FiCalendar, FiMapPin, FiAlertCircle } from 'react-icons/fi'
import { FaWhatsapp } from 'react-icons/fa'
import { siteData } from '../data/siteData'

const NAV_LINKS = [
  { label: 'Home', to: '/', end: true },
  { label: 'About Us', to: '/about' },
  { label: 'Doctors', to: '/doctors' },
  { label: 'Departments', to: '/hospital-departments' },
  { label: 'Surgery', to: '/surgical-services' },
  { label: 'Critical Care', to: '/critical-care' },
  { label: 'Diagnostics', to: '/facilities-diagnostics' },
  { label: 'Contact', to: '/contact' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [scrollPct, setScrollPct] = useState(0)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    const handler = () => {
      setScrolled(window.scrollY > 20)
      const doc = document.documentElement
      const denom = doc.scrollHeight - doc.clientHeight
      const pct = denom > 0 ? (window.scrollY / denom) * 100 : 0
      setScrollPct(Math.min(pct, 100))
    }
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  useEffect(() => { setMobileOpen(false) }, [pathname])

  const cleanPhone = siteData.contact.phone.replace(/\s+/g, '')
  const waUrl = `https://wa.me/${siteData.contact.whatsapp || '917250520694'}`

  return (
    <>
      <div className="scroll-progress" style={{ width: `${scrollPct}%` }} />

      <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'shadow-nav' : 'shadow-sm'}`}>
        {/* Top Utility Bar — Deep Navy #0B2D6B */}
        <div className="hidden md:block bg-navy-800 text-white text-xs border-b border-white/10">
          <div className="container-max px-4 lg:px-8 py-2 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-white/90 truncate">
              <FiMapPin className="w-3.5 h-3.5 text-primary-300 shrink-0" />
              <span className="truncate">{siteData.contact.address}</span>
            </div>

            <div className="flex items-center gap-3 shrink-0 font-semibold">
              <a
                href={`tel:${cleanPhone}`}
                className="inline-flex items-center gap-1.5 text-white hover:text-primary-200 transition-colors"
              >
                <FiPhone className="w-3.5 h-3.5 text-primary-300" />
                <span>{siteData.contact.phone}</span>
              </a>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-medical-green hover:opacity-90 text-white px-3 py-1 rounded-md text-[11px] font-bold transition-opacity"
              >
                <FaWhatsapp className="w-3.5 h-3.5" />
                WhatsApp
              </a>
              <Link
                to="/critical-care"
                className="inline-flex items-center gap-1.5 bg-medical-red hover:opacity-90 text-white px-3 py-1 rounded-md text-[11px] font-bold transition-opacity"
              >
                <FiAlertCircle className="w-3.5 h-3.5" />
                24×7 Emergency
              </Link>
            </div>
          </div>
        </div>

        {/* Main Nav — White */}
        <div className={`border-b border-slate-100 transition-colors duration-300 ${scrolled ? 'bg-white/95 backdrop-blur-md' : 'bg-white'}`}>
          <nav className="container-max px-4 lg:px-8 flex items-center justify-between h-20">
            {/* Brand */}
            <Link to="/" className="flex items-center gap-3 group shrink-0">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center bg-medical-ice p-1 border border-primary-100">
                <img src="/logo.png" alt={`${siteData.name} Logo`} className="h-9 w-auto object-contain" />
              </div>
              <div className="flex flex-col">
                <span className="text-navy-800 font-heading font-black text-sm sm:text-base lg:text-lg tracking-wide uppercase leading-none group-hover:text-primary-600 transition-colors">
                  Nova Max <span className="text-primary-600">Hospital</span>
                </span>
                <span className="text-[9px] sm:text-[10px] text-gray-500 font-semibold uppercase tracking-widest mt-1">
                  Multi-Speciality • Open 24 Hours
                </span>
              </div>
            </Link>

            {/* Desktop Links */}
            <ul className="hidden lg:flex items-center gap-1 mx-4">
              {NAV_LINKS.map(({ label, to, end }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      `px-2.5 py-2 text-[13px] font-heading font-semibold transition-colors nav-link-line block ${
                        isActive ? 'text-primary-600 active-link font-bold' : 'text-navy-800 hover:text-primary-600'
                      }`
                    }
                  >
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>

            {/* Desktop CTA */}
            <div className="hidden lg:flex items-center gap-2.5 shrink-0">
              <Link
                to="/book-appointment"
                className="inline-flex items-center gap-2 bg-navy-800 hover:bg-primary-600 text-white text-xs font-heading font-bold px-5 py-2.5 rounded-xl shadow-btn transition-all hover:-translate-y-0.5"
              >
                <FiCalendar className="w-3.5 h-3.5" />
                Book Appointment
              </Link>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-xl text-navy-800 hover:bg-medical-ice transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <FiX size={22} /> : <FiMenu size={22} />}
            </button>
          </nav>

          {/* Mobile Quick Bar */}
          <div className="flex lg:hidden bg-medical-surface border-t border-slate-100 px-4 py-2 gap-2.5">
            <Link
              to="/book-appointment"
              className="flex-1 flex items-center justify-center gap-1.5 bg-navy-800 text-white py-2 rounded-xl text-xs font-bold"
            >
              <FiCalendar className="w-3.5 h-3.5" />
              Book Appointment
            </Link>
            <a
              href={`tel:${cleanPhone}`}
              className="flex-1 flex items-center justify-center gap-1.5 bg-primary-600 text-white py-2 rounded-xl text-xs font-bold"
            >
              <FiPhone className="w-3.5 h-3.5" />
              {siteData.contact.phone}
            </a>
          </div>

          {/* Mobile Drawer */}
          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="lg:hidden bg-white border-t border-slate-100 overflow-hidden shadow-xl"
              >
                <div className="px-4 py-4 space-y-1">
                  {NAV_LINKS.map(({ label, to, end }) => (
                    <NavLink
                      key={to}
                      to={to}
                      end={end}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `block px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                          isActive ? 'bg-medical-ice text-navy-800 font-bold' : 'text-gray-600 hover:bg-medical-surface'
                        }`
                      }
                    >
                      {label}
                    </NavLink>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>
    </>
  )
}
