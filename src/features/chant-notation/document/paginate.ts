/**
 * Greedy column filling. Each score line is an indivisible block, so a column
 * holds as many whole lines as fit and the remainder flows to the next column.
 * Two columns then form a page.
 *
 * Returns `[start, end)` index pairs into the line array.
 */
export function paginate(
  lineHeights: number[],
  availableHeight: number,
  gap: number,
): Array<[number, number]> {
  const pages: Array<[number, number]> = []
  let start = 0
  let used = 0

  for (let index = 0; index < lineHeights.length; index += 1) {
    const height = lineHeights[index]
    const addition = index === start ? height : gap + height

    if (index > start && used + addition > availableHeight) {
      pages.push([start, index])
      start = index
      used = height
      continue
    }

    used += addition
  }

  if (start < lineHeights.length) {
    pages.push([start, lineHeights.length])
  }

  return pages
}
