/**
 * Some Gregobase rows store a multi-section chant as a JSON array of TeX and
 * GABC parts. Renderers need one plain GABC string, so join the score parts.
 */
export function normalizeGabc(gabc: string): string {
  if (!gabc.trimStart().startsWith('[')) return gabc

  try {
    const parts = JSON.parse(gabc) as unknown
    if (!Array.isArray(parts)) return gabc

    const blocks = parts
      .filter(
        (part): part is [string, string] =>
          Array.isArray(part) &&
          part[0] === 'gabc' &&
          typeof part[1] === 'string',
      )
      .map(([, body]) => body.trim())
      .filter(Boolean)

    return blocks.length > 0 ? blocks.join(' ') : gabc
  } catch {
    return gabc
  }
}
