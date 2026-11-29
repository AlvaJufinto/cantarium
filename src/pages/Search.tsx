import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import RepertoireBrowser from '../components/catalogue/RepertoireBrowser'
import { ErrorState, LoadingState } from '../components/ui/DatasetStatus'
import PageContainer from '../components/ui/PageContainer'
import SectionHeading from '../components/ui/SectionHeading'
import { useChantDataset } from '../hooks/useChantDataset'
import type { GregobaseDataset } from '../types/gregobase'

export default function Search() {
  const [params] = useSearchParams()
  const query = params.get('q') ?? ''
  const { dataset, error } = useChantDataset()

  if (error) return <ErrorState message={error} />
  if (!dataset) return <LoadingState />

  return <SearchResults key={query} dataset={dataset} query={query} />
}

function SearchResults({
  dataset,
  query,
}: {
  dataset: GregobaseDataset
  query: string
}) {
  const tagNames = useMemo(
    () => new Map(dataset.tags.map((tag) => [tag.id, tag.tag])),
    [dataset],
  )

  return (
    <PageContainer className="py-12 lg:py-16">
      <SectionHeading
        level="h1"
        eyebrow="Search"
        title="Search the archive"
        description={
          query
            ? `Results for “${query}” across all ${dataset.metadata.total_chants.toLocaleString()} chants.`
            : 'Search every chant by incipit, ID, Cantus Index number, office part, version, transcriber, source, or tag.'
        }
      />
      <RepertoireBrowser
        chants={dataset.chants}
        tagNames={tagNames}
        searchPlaceholder="Search the archive"
        initialQuery={query}
      />
    </PageContainer>
  )
}
