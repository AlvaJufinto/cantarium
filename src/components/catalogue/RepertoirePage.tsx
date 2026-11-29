import { useMemo } from 'react'
import { useChantDataset } from '../../hooks/useChantDataset'
import {
  getChantsForRepertoire,
  type Repertoire,
} from '../../services/chantService'
import { ErrorState, LoadingState } from '../ui/DatasetStatus'
import PageContainer from '../ui/PageContainer'
import SectionHeading from '../ui/SectionHeading'
import RepertoireBrowser from './RepertoireBrowser'

type RepertoirePageProps = {
  repertoire: Repertoire
  eyebrow: string
  title: string
  description: string
  searchPlaceholder: string
}

export default function RepertoirePage({
  repertoire,
  eyebrow,
  title,
  description,
  searchPlaceholder,
}: RepertoirePageProps) {
  const { dataset, error } = useChantDataset()

  const chants = useMemo(
    () => (dataset ? getChantsForRepertoire(dataset.chants, repertoire) : []),
    [dataset, repertoire],
  )
  const tagNames = useMemo(
    () => new Map((dataset?.tags ?? []).map((tag) => [tag.id, tag.tag])),
    [dataset],
  )

  if (error) return <ErrorState message={error} />
  if (!dataset) return <LoadingState />

  return (
    <PageContainer className="py-12 lg:py-16">
      <SectionHeading
        level="h1"
        eyebrow={eyebrow}
        title={title}
        description={description}
      />
      <RepertoireBrowser
        chants={chants}
        tagNames={tagNames}
        searchPlaceholder={searchPlaceholder}
      />
    </PageContainer>
  )
}
