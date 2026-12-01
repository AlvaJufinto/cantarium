import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import RepertoireBrowser from '../components/catalogue/RepertoireBrowser'
import { ErrorState, LoadingState } from '../components/ui/DatasetStatus'
import PageContainer from '../components/ui/PageContainer'
import SectionHeading from '../components/ui/SectionHeading'
import { useChantDataset } from '../hooks/useChantDataset'
import { useI18n } from '../i18n/useI18n'
import type { GregobaseDataset } from '../types/gregobase'

export default function Search() {
  const [params] = useSearchParams()
  const query = params.get('q') ?? ''
  const { dataset, error } = useChantDataset()

  if (error) return <ErrorState />
  if (!dataset) return <LoadingState />

  return <SearchResults dataset={dataset} query={query} />
}

function SearchResults({
  dataset,
  query,
}: {
  dataset: GregobaseDataset
  query: string
}) {
  const { t } = useI18n()
  const tagNames = useMemo(
    () => new Map(dataset.tags.map((tag) => [tag.id, tag.tag])),
    [dataset],
  )

  return (
    <PageContainer className="py-12 lg:py-16">
      <SectionHeading
        level="h1"
        eyebrow={t('search.eyebrow')}
        title={t('search.title')}
        description={
          query
            ? t('search.results', {
                query,
                count: dataset.metadata.total_chants.toLocaleString(),
              })
            : t('search.description')
        }
      />
      <RepertoireBrowser
        chants={dataset.chants}
        tagNames={tagNames}
        searchPlaceholder={t('search.placeholder')}
      />
    </PageContainer>
  )
}
