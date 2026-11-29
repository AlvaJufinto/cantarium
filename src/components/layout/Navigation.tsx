import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { NavLink } from 'react-router'
import { NAV_ITEMS } from '../../lib/navigation'
import PageContainer from '../ui/PageContainer'

const desktopLinkClass = ({ isActive }: { isActive: boolean }) =>
  `border-b-2 py-3 text-sm transition-colors ${
    isActive
      ? 'border-gold text-white'
      : 'border-transparent text-ivory/80 hover:text-white'
  }`

const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
  `block border-b border-ivory/10 py-3 text-sm transition-colors ${
    isActive ? 'text-gold' : 'text-ivory/90 hover:text-white'
  }`

export default function Navigation() {
  const [open, setOpen] = useState(false)

  return (
    <nav aria-label="Primary" className="bg-burgundy">
      <PageContainer>
        <div className="flex items-center justify-between md:hidden">
          <span className="py-3 text-xs uppercase tracking-widest text-ivory/70">
            Menu
          </span>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="-mr-2 p-2 text-ivory hover:text-white"
          >
            {open ? (
              <X className="size-5" aria-hidden />
            ) : (
              <Menu className="size-5" aria-hidden />
            )}
          </button>
        </div>
        <ul className="hidden gap-8 md:flex">
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <NavLink to={item.to} end={item.end} className={desktopLinkClass}>
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
        {open && (
          <ul
            id="mobile-navigation"
            className="pb-4 md:hidden"
            onClick={() => setOpen(false)}
          >
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} end={item.end} className={mobileLinkClass}>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        )}
      </PageContainer>
    </nav>
  )
}
