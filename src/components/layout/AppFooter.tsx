import { Link } from 'react-router'
import { NAV_ITEMS } from '../../lib/navigation'
import PageContainer from '../ui/PageContainer'

export default function AppFooter() {
  return (
    <footer className="bg-charcoal text-neutral-300">
      <PageContainer className="grid gap-10 py-12 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div>
          <p className="font-serif text-2xl text-white">Cantarium</p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-neutral-400">
            A digital archive for browsing Gregorian chant, with source
            references and the original GABC notation.
          </p>
        </div>
        <nav aria-label="Footer">
          <p className="text-xs uppercase tracking-widest text-neutral-500">
            Navigate
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="transition-colors hover:text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </PageContainer>
      <div className="border-t border-white/10">
        <PageContainer className="flex flex-col gap-1 py-4 text-xs text-neutral-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Cantarium. All rights reserved.</p>
          <p>Source data: GregoBase.</p>
        </PageContainer>
      </div>
    </footer>
  )
}
