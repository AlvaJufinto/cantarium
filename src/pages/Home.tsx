import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import ChantCard from '../components/catalogue/ChantCard'
import { ErrorState, LoadingState } from '../components/ui/DatasetStatus'
import ModeBadge from '../components/ui/ModeBadge'
import PageContainer from '../components/ui/PageContainer'
import SearchBar from '../components/ui/SearchBar'
import SectionHeading from '../components/ui/SectionHeading'
import { useChantDataset } from '../hooks/useChantDataset'
import { formatMode } from '../lib/notation/mode'
import {
  chantTitle,
  getChantById,
  getModeCounts,
  getRepertoireCounts,
  officePartLabel,
  type Repertoire,
} from '../services/chantService'

const MODE_NAMES: Record<string, string> = {
  '1': 'Dorian',
  '2': 'Hypodorian',
  '3': 'Phrygian',
  '4': 'Hypophrygian',
  '5': 'Lydian',
  '6': 'Hypolydian',
  '7': 'Mixolydian',
  '8': 'Hypomixolydian',
}

const REPERTOIRE: {
  key: Repertoire
  to: string
  title: string
  description: string
}[] = [
  {
    key: 'mass',
    to: '/mass-chants',
    title: 'Mass Chants',
    description:
      'The Ordinary and Proper chants sung at Mass throughout the liturgical year.',
  },
  {
    key: 'office',
    to: '/divine-office',
    title: 'Divine Office',
    description:
      'Hymns, antiphons, psalms, and responsories of the daily prayer of the Church.',
  },
  {
    key: 'other',
    to: '/other-chants',
    title: 'Other Chants',
    description:
      'Devotional and additional repertoire outside the core Mass and Office cycles.',
  },
]

const FEATURED_IDS = [132, 749, 2435, 2923]

export default function Home() {
  const { dataset, error } = useChantDataset()
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const derived = useMemo(() => {
    if (!dataset) return null
    return {
      repertoireCounts: getRepertoireCounts(dataset.chants),
      modes: getModeCounts(dataset.chants),
      featured: FEATURED_IDS.map((id) => getChantById(dataset, id)).filter(
        (chant) => chant !== undefined,
      ),
    }
  }, [dataset])

  if (error) return <ErrorState message={error} />
  if (!dataset || !derived) return <LoadingState />

  const heroChant = derived.featured[0]

  return (
    <PageContainer>
      <section className="grid gap-12 py-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:py-20">
        <div>
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-burgundy">
            <span aria-hidden className="h-px w-8 bg-gold" />
            Archive of Gregorian Chant
          </p>
          <h1 className="mt-5 font-serif text-4xl leading-tight text-charcoal">
            Cantarium
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-secondary sm:text-lg">
            A modern archive of Gregorian chant: browse the Latin repertoire of
            the Mass and Divine Office, with liturgical metadata and modal
            context in one place.
          </p>
          <SearchBar
            size="lg"
            className="mt-8 max-w-xl"
            value={query}
            onChange={setQuery}
            onSubmit={(value) => {
              const trimmed = value.trim()
              navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search')
            }}
            placeholder="Search by title, incipit, or mode"
          />
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/mass-chants"
              className="bg-burgundy px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-burgundy-dark"
            >
              Browse the repertoire
            </Link>
            <Link
              to="/about"
              className="border border-line bg-white px-5 py-2.5 text-sm font-medium text-charcoal transition-colors hover:border-burgundy hover:text-burgundy"
            >
              About Cantarium
            </Link>
          </div>
        </div>
        {heroChant && (
          <Link
            to={`/chants/${heroChant.id}`}
            className="group hidden border border-line bg-white p-6 transition-colors hover:border-burgundy lg:block"
          >
            <p className="font-serif text-xl text-charcoal transition-colors group-hover:text-burgundy">
              {chantTitle(heroChant)}
            </p>
            <p className="mt-2 text-xs uppercase tracking-widest text-ink-muted">
              {officePartLabel(heroChant.office_part)}
            </p>
            <div aria-hidden className="staff-lines mt-8 h-32 opacity-70" />
            <p className="mt-6 flex items-center justify-between gap-3 text-xs uppercase tracking-widest text-ink-muted">
              <ModeBadge mode={heroChant.mode} />
              <span>Cantus gregorianus</span>
            </p>
          </Link>
        )}
      </section>

      <section className="border-t border-line py-10">
        <dl className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
          {[
            ['Chants', dataset.metadata.total_chants],
            ['Sources', dataset.metadata.total_sources],
            ['Tags', dataset.metadata.total_tags],
          ].map(([label, value]) => (
            <div key={label} className="bg-white px-4 py-5">
              <dt className="text-xs uppercase tracking-widest text-ink-muted">
                {label}
              </dt>
              <dd className="mt-1 font-serif text-2xl text-charcoal">
                {Number(value).toLocaleString()}
              </dd>
            </div>
          ))}
          <div className="bg-white px-4 py-5">
            <dt className="text-xs uppercase tracking-widest text-ink-muted">
              Export date
            </dt>
            <dd className="mt-1 font-serif text-2xl text-charcoal">
              <time dateTime={dataset.metadata.export_date}>
                {dataset.metadata.export_date}
              </time>
            </dd>
          </div>
        </dl>
      </section>

      <section className="border-t border-line py-12">
        <SectionHeading
          eyebrow="Repertoire"
          title="Explore the repertoire"
          description="Three entry points into the chant tradition, from the Ordinary of the Mass to the hours of the Divine Office."
        />
        <div className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-3">
          {REPERTOIRE.map((item, index) => (
            <Link
              key={item.to}
              to={item.to}
              className="group flex flex-col bg-white p-6 transition-colors hover:bg-ivory"
            >
              <span className="font-serif text-2xl text-gold">
                0{index + 1}
              </span>
              <span className="mt-3 font-serif text-xl text-charcoal transition-colors group-hover:text-burgundy">
                {item.title}
              </span>
              <span className="mt-2 flex-1 text-sm leading-relaxed text-ink-secondary">
                {item.description}
              </span>
              <span className="mt-5 text-sm text-burgundy group-hover:underline">
                {derived.repertoireCounts[item.key].toLocaleString()} chants →
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-t border-line py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="Selected"
            title="Featured chants"
            description="A small selection from across the repertoire."
          />
          <Link
            to="/mass-chants"
            className="text-sm text-burgundy hover:underline"
          >
            View all chants →
          </Link>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {derived.featured.map((chant) => (
            <ChantCard key={chant.id} chant={chant} />
          ))}
        </div>
      </section>

      <section className="border-t border-line py-12">
        <SectionHeading
          eyebrow="Theory"
          title="The eight Gregorian modes"
          description="The modal system that shapes the melody and character of the chant repertoire, with the number of chants recorded in each mode."
        />
        <dl className="mt-8 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
          {derived.modes.standard.map(({ mode, count }) => (
            <div key={mode} className="bg-white px-4 py-5">
              <dt className="font-serif text-2xl text-burgundy">
                {formatMode(mode)}
              </dt>
              <dd className="mt-1 text-xs uppercase tracking-widest text-ink-muted">
                Mode {mode}
              </dd>
              <dd className="mt-0.5 text-sm text-olive">{MODE_NAMES[mode]}</dd>
              <dd className="mt-2 text-xs text-ink-secondary">
                {count.toLocaleString()} chants
              </dd>
            </div>
          ))}
          {derived.modes.other > 0 && (
            <div className="bg-white px-4 py-5">
              <dt className="font-serif text-2xl text-ink-muted">—</dt>
              <dd className="mt-1 text-xs uppercase tracking-widest text-ink-muted">
                Unspecified / other
              </dd>
              <dd className="mt-0.5 text-sm text-olive">Not in modes I–VIII</dd>
              <dd className="mt-2 text-xs text-ink-secondary">
                {derived.modes.other.toLocaleString()} chants
              </dd>
            </div>
          )}
        </dl>
      </section>

      <section className="border-t border-line py-12">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <SectionHeading
            eyebrow="About"
            title="A working archive of chant"
          />
          <div className="text-ink-secondary">
            <p className="leading-relaxed">
              Cantarium gathers Gregorian chant in a form that is easy to read,
              browse, and study. Entries combine the Latin incipit with
              liturgical metadata, source references, and modal context drawn
              from the GregoBase dataset.
            </p>
            <p className="mt-4 leading-relaxed">
              The archive is being prepared for two notation systems:
              traditional square notation and Indonesian numbered notation.
              Both will eventually draw on the same source material.
            </p>
            <Link
              to="/about"
              className="mt-5 inline-block text-sm text-burgundy hover:underline"
            >
              Read about the project →
            </Link>
          </div>
        </div>
      </section>
    </PageContainer>
  )
}
