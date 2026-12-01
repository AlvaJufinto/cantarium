/** @format */

import { memo } from "react";

import { useI18n } from "../../../i18n/useI18n";
import NumberedScoreLineView from "../renderers/NumberedScoreLine.tsx";
import type { NumberedScoreLine } from "../types/notation.ts";
import { A4, CONTENT_HEIGHT_MM, LINE_GAP_PX } from "./constants.ts";

const TRANSCRIBER = "Andrew Hinkley";
const VERSION = "Solesmes";
const NOTATION_AUTHOR = "Stanislaus Alva";

function A4Page({
	lines,
	pageNumber,
	pageCount,
	title,
	originalFinalis,
	showMetadata,
}: {
	lines: NumberedScoreLine[];
	pageNumber: number;
	pageCount: number;
	title: string;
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
						<dd className="text-right">{TRANSCRIBER}</dd>

						<dt className="font-medium">Versi</dt>
						<dd className="text-right">{VERSION}</dd>

						<dt className="font-medium">Do asli</dt>
						<dd className="text-right">{originalFinalis ?? "—"}</dd>

						<dt className="font-medium">Not angka oleh</dt>
						<dd className="text-right">{NOTATION_AUTHOR}</dd>
					</dl>
				</header>
			)}

			<div
				className="overflow-hidden"
				style={{
					height: `${CONTENT_HEIGHT_MM}mm`,
					marginTop: showMetadata ? `${A4.sectionGapMm}mm` : 0,
				}}
			>
				<div className="flex flex-col" style={{ rowGap: `${LINE_GAP_PX}px` }}>
					{lines.map((line, index) => (
						<NumberedScoreLineView key={index} line={line} />
					))}
				</div>
			</div>
		</article>
	);
}

export default memo(A4Page);
