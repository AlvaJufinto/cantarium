import { useEffect, useState } from 'react'
import { loadDataset } from '../services/chantService'
import type { GregobaseDataset } from '../types/gregobase'

type DatasetState = {
  dataset: GregobaseDataset | null
  error: string | null
}

export function useChantDataset(): DatasetState {
  const [state, setState] = useState<DatasetState>({ dataset: null, error: null })

  useEffect(() => {
    let active = true

    loadDataset()
      .then((dataset) => {
        if (active) setState({ dataset, error: null })
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            dataset: null,
            error: error instanceof Error ? error.message : 'Unknown error',
          })
        }
      })

    return () => {
      active = false
    }
  }, [])

  return state
}
