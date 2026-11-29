import { Link } from 'react-router'
import PageContainer from '../components/ui/PageContainer'

export default function NotFound() {
  return (
    <PageContainer className="py-20">
      <div className="mx-auto max-w-xl text-center">
        <p className="text-xs uppercase tracking-widest text-burgundy">
          Not found
        </p>
        <h1 className="mt-3 font-serif text-4xl text-charcoal">404</h1>
        <p className="mt-4 text-ink-secondary">
          The page you are looking for does not exist or has moved.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="bg-burgundy px-5 py-2.5 text-sm text-white transition-colors hover:bg-burgundy-dark"
          >
            Back to home
          </Link>
          <Link
            to="/mass-chants"
            className="border border-line bg-white px-5 py-2.5 text-sm transition-colors hover:border-burgundy hover:text-burgundy"
          >
            Browse chants
          </Link>
        </div>
      </div>
    </PageContainer>
  )
}
