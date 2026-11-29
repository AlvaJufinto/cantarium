import PageContainer from '../components/ui/PageContainer'
import SectionHeading from '../components/ui/SectionHeading'

export default function About() {
  return (
    <PageContainer className="py-12 lg:py-16">
      <div className="max-w-3xl">
        <SectionHeading
          level="h1"
          eyebrow="About"
          title="About Cantarium"
          description="A digital archive for browsing and studying Gregorian chant."
        />

        <div className="mt-10 space-y-10 leading-relaxed text-ink-secondary">
          <section>
            <h2 className="font-serif text-2xl text-charcoal">
              What Cantarium is
            </h2>
            <p className="mt-3">
              Cantarium is a web archive of Gregorian chant. It brings together
              chant texts, liturgical metadata, and modal information in a
              single, readable interface, with the notation kept close to the
              words it belongs to.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl text-charcoal">Purpose</h2>
            <p className="mt-3">
              The archive exists to make the Latin chant repertoire easier to
              browse and study, while preserving the editorial and musical
              context in which these chants are traditionally sung. It is
              intended for singers, students, and anyone who wishes to read the
              repertoire with attention to its text and its mode.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl text-charcoal">
              Scope of the repertoire
            </h2>
            <p className="mt-3">
              The collection is organized around the chants of the Mass, the
              hours of the Divine Office, and additional devotional repertoire.
              Each entry records its liturgical category, office part, mode, and
              source reference where available.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl text-charcoal">Approach</h2>
            <p className="mt-3">
              Cantarium is being built around a shared internal representation
              of each chant, so that the same source material can be presented
              in more than one notation. Traditional Gregorian square notation
              and Indonesian numbered notation are planned as parallel views of
              the same repertoire.
            </p>
            <p className="mt-3">
              Cantarium is currently populated from the GregoBase dataset, a
              public collection of Gregorian chant transcriptions in GABC
              notation. Chant records are presented as exported, without
              editorial alteration.
            </p>
          </section>
        </div>
      </div>
    </PageContainer>
  )
}
