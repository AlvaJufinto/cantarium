import { toPng } from 'html-to-image'
import { jsPDF } from 'jspdf'
import { A4, EXPORT_PIXEL_RATIO } from './constants.ts'

/**
 * Rasterise a page exactly as the editor lays it out, at 300 dpi. The node is a
 * real A4 sheet from the document renderer, never a screenshot of the editor
 * chrome, so exported pixels match the preview.
 */
async function renderPage(node: HTMLElement) {
  return toPng(node, {
    pixelRatio: EXPORT_PIXEL_RATIO,
    backgroundColor: '#ffffff',
    cacheBust: true,
  })
}

function download(dataUrl: string, filename: string) {
  const link = document.createElement('a')
  link.href = dataUrl
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
}

export async function exportPng(
  nodes: HTMLElement[],
  firstPageNumber: number,
) {
  await document.fonts?.ready
  for (let index = 0; index < nodes.length; index += 1) {
    const image = await renderPage(nodes[index])
    download(image, `cantarium-page-${firstPageNumber + index}.png`)
    // Browsers throttle bursts of downloads; space them out slightly.
    await new Promise((resolve) => setTimeout(resolve, 150))
  }
}

export async function exportPdf(nodes: HTMLElement[]) {
  await document.fonts?.ready
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  })

  for (let index = 0; index < nodes.length; index += 1) {
    if (index > 0) pdf.addPage('a4', 'portrait')
    const image = await renderPage(nodes[index])
    pdf.addImage(image, 'PNG', 0, 0, A4.widthMm, A4.heightMm)
  }

  pdf.save('cantarium-document.pdf')
}
