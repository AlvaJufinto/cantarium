/** @format */

import { memo } from "react";

import { useI18n } from "../../../i18n/useI18n";
import NumberedScoreLineView from "../renderers/NumberedScoreLine.tsx";
import type { NumberedScoreLine } from "../types/notation.ts";
import {
	A4,
	COLUMN_GAP_PX,
	COLUMN_WIDTH_PX,
	CONTENT_HEIGHT_MM,
	LINE_GAP_PX,
} from "./constants.ts";

const NOTATION_AUTHOR = "Stanislaus Alva";

function A4Page({
	columns,
	pageNumber,
	pageCount,
	title,
	transcriber,
	version,
	originalFinalis,
	showMetadata,
}: {
	columns: NumberedScoreLine[][];
	pageNumber: number;
	pageCount: number;
	title: string;
	transcriber: string | null;
	version: string | null;
	originalFinalis: string | null;
	showMetadata: boolean;
}) {
	const { t } = useI18n();

	return (
		<article
			className="a4-page relative bg-white text-charcoal"
			style={{
				width: `${A4.widthMm}mm`,
				height: `${A4.heightMm}mm`,
				padding: `${A4.marginMm}mm`,
			}}
			aria-label={t("notation.a4Page", {
				page: pageNumber,
				total: pageCount,
			})}
		>
			{showMetadata && (
				<header
					className="grid grid-cols-[1fr_auto] items-start gap-6 border-b border-line pb-3"
					style={{ height: `${A4.headerMm}mm` }}
				>
					<h2 className="min-w-0 break-words pt-1 font-serif text-[1.2rem] leading-snug text-charcoal">
						{title}
					</h2>

					<dl className="grid grid-cols-[auto_auto] gap-x-3 gap-y-1 pt-1 text-[0.55rem] leading-relaxed text-ink-secondary">
						<dt className="font-medium">Ditranskripsi oleh</dt>
						<dd className="text-right">{transcriber ?? "—"}</dd>

						<dt className="font-medium">Versi</dt>
						<dd className="text-right">{version ?? "—"}</dd>

						<dt className="font-medium">Do asli</dt>
						<dd className="text-right">{originalFinalis ?? "—"}</dd>

						<dt className="font-medium">Not angka oleh</dt>
						<dd className="text-right">{NOTATION_AUTHOR}</dd>
					</dl>
				</header>
			)}

			<div
				className="flex overflow-hidden"
				style={{
					height: `${CONTENT_HEIGHT_MM}mm`,
					marginTop: showMetadata ? `${A4.sectionGapMm}mm` : 0,
					columnGap: `${COLUMN_GAP_PX}px`,
				}}
			>
				{columns.map((lines, columnIndex) => (
					<div
						key={columnIndex}
						className="flex shrink-0 flex-col"
						style={{ width: `${COLUMN_WIDTH_PX}px`, rowGap: `${LINE_GAP_PX}px` }}
					>
						{lines.map((line, index) => (
							<NumberedScoreLineView key={index} line={line} />
						))}
					</div>
				))}
			</div>

			<footer
				aria-hidden="true"
				className="absolute font-serif text-[0.65rem] leading-none tabular-nums text-ink-secondary"
				style={{
					right: `${A4.marginMm}mm`,
					bottom: `${A4.marginMm / 2}mm`,
				}}
			>
				{pageNumber}/{pageCount}
			</footer>
		</article>
	);
}

export default memo(A4Page);
