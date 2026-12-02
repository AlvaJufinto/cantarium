/**
 * A4 document geometry. These values are the single source of truth for the
 * editor preview, the PNG renderer and the PDF renderer.
 *
 * Millimetres describe the physical sheet. The px values are the same sizes at
 * the CSS reference resolution (96 dpi), which is what the browser lays out and
 * what `html-to-image` rasterises at export time.
 *
 * @format
 */

export const A4 = {
	widthMm: 210,
	heightMm: 297,
	marginMm: 16,
	headerMm: 24,
	footerMm: 8,
	sectionGapMm: 4,
} as const;

export const MM_PER_INCH = 25.4;
export const CSS_DPI = 96;
export const EXPORT_DPI = 300;
/** Multiply CSS pixels by this to render at 300 dpi. */
export const EXPORT_PIXEL_RATIO = EXPORT_DPI / CSS_DPI;

export const mmToPx = (mm: number) => (mm / MM_PER_INCH) * CSS_DPI;

export const PAGE_WIDTH_PX = mmToPx(A4.widthMm);
export const PAGE_HEIGHT_PX = mmToPx(A4.heightMm);
export const CONTENT_WIDTH_PX = mmToPx(A4.widthMm - A4.marginMm * 2);
/** Gap between the two notation columns on a page, in CSS px. */
export const COLUMN_GAP_PX = 24;
/** Each page is laid out as two columns side by side. */
export const COLUMN_WIDTH_PX = (CONTENT_WIDTH_PX - COLUMN_GAP_PX) / 2;
export const CONTENT_HEIGHT_MM =
	A4.heightMm -
	A4.marginMm * 2 -
	A4.headerMm -
	A4.footerMm -
	A4.sectionGapMm * 2;
export const CONTENT_HEIGHT_PX = mmToPx(CONTENT_HEIGHT_MM);

/** Vertical space between notation lines inside a page, in CSS px. */
export const LINE_GAP_PX = 14;
/** Keep the final line clear of the content edge despite subpixel rounding. */
export const PAGE_SAFETY_PX = 2;

export const VIEWPORT_PADDING_PX = 24;
export const MIN_ZOOM = 0.2;
export const MAX_ZOOM = 3;
