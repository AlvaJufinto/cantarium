export interface DatasetMetadata {
  database: string
  export_date: string
  total_chants: number
  total_sources: number
  total_tags: number
}

export interface ChantSource {
  id: number
  year: number
  editor: string
  title: string
  description: string
  caption: string
  pages: Array<string | number> | null
}

export interface ChantTag {
  id: number
  tag: string
}

export interface ChantSourceReference {
  source_id: number
  title: string
  year: number
  editor: string
  page: string
  sequence: number
  extent: number
}

export interface Chant {
  id: number
  cantusid: string | null
  version: string | null
  incipit: string
  initial: number
  office_part: string | null
  mode: string | null
  mode_var: string | null
  transcriber: string | null
  commentary: string | null
  gabc: string
  gabc_verses: string | null
  tex_verses: string | null
  remarks: string | null
  sources: ChantSourceReference[]
  tags: Array<number | ChantTag>
}

export interface GregobaseDataset {
  metadata: DatasetMetadata
  sources: ChantSource[]
  tags: ChantTag[]
  chants: Chant[]
}
