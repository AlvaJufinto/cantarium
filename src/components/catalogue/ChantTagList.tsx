import type { ResolvedChantTag } from '../../services/chantService'

export default function ChantTagList({ tags }: { tags: ResolvedChantTag[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <li
          key={tag.id}
          className="border border-line bg-offwhite px-2 py-1 text-xs text-ink-secondary"
        >
          {tag.tag}
        </li>
      ))}
    </ul>
  )
}
