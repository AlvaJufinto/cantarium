/** @format */

import { useState } from "react";

import { analyzeLiturgicalText } from "../../features/chant-notation/liturgical/structure";
import NumberedNotation from "../../features/chant-notation/renderers/NumberedNotation";
import type { TranslationKey } from "../../i18n";
import { useI18n } from "../../i18n/useI18n";
import { normalizeGabc } from "../../lib/gabc/normalize";
import GregorianScore from "./GregorianScore";

type NotationKind = "gregorian" | "numbered";

const NOTATIONS: Array<{
	id: NotationKind;
	labelKey: TranslationKey;
	titleKey: TranslationKey;
}> = [
	{
		id: "gregorian",
		labelKey: "notation.gregorian",
		titleKey: "notation.gregorianTitle",
	},
	{
		id: "numbered",
		labelKey: "notation.numbered",
		titleKey: "notation.numberedTitle",
	},
];

type GabcDisplayProps = {
	gabc: string;
	gabcVerses: string | null;
	texVerses: string | null;
	mode?: string | null;
	title?: string;
	transcriber: string | null;
	version: string | null;
};

export default function GabcDisplay({
	gabc,
	texVerses,
	mode,
	title,
	transcriber,
	version,
}: GabcDisplayProps) {
	const { t } = useI18n();
	const [notation, setNotation] = useState<NotationKind>("gregorian");
	const liturgical = texVerses ? analyzeLiturgicalText(texVerses) : null;
	const source = normalizeGabc(gabc);

	const terminationMessage = () => {
		if (!liturgical) return "";
		if (liturgical.termination.variants.length > 1) {
			return t("notation.terminationAmbiguous");
		}
		return liturgical.termination.euouae
			? t("notation.terminationEuouae")
			: t("notation.terminationMissing");
	};

	return (
		<div className="space-y-6">
			<div>
				<div className="flex items-center justify-between gap-4 border border-line bg-offwhite px-3 py-2">
					<div
						role="group"
						aria-label={t("notation.notationType")}
						className="flex flex-wrap gap-1"
					>
						{NOTATIONS.map((item) => (
							<button
								key={item.id}
								type="button"
								title={t(item.titleKey)}
								aria-pressed={notation === item.id}
								onClick={() => setNotation(item.id)}
								className={`px-3 py-1 text-xs uppercase tracking-widest transition-colors ${
									notation === item.id
										? "bg-burgundy text-white"
										: "text-ink-secondary hover:text-burgundy"
								}`}
							>
								{t(item.labelKey)}
							</button>
						))}
					</div>
					<span className="hidden text-xs uppercase tracking-widest text-ink-muted sm:inline">
						{t("notation.renderedFromGabc")}
					</span>
				</div>
				<div className="border border-t-0 border-line bg-white p-4 md:p-6">
					{notation === "gregorian" ? (
						<GregorianScore key={source} gabc={source} />
					) : (
						<NumberedNotation
							gabc={source}
							mode={mode}
							title={title}
							transcriber={transcriber}
							version={version}
						/>
					)}
				</div>
			</div>

			{/*<details className="group">
				<summary className="flex cursor-pointer list-none items-center justify-between gap-4 border border-line bg-offwhite px-3 py-2 text-xs uppercase tracking-widest text-ink-muted">
					<span>{t("notation.gabcSource")}</span>
					<span className="group-open:hidden">{t("notation.showRaw")}</span>
					<span className="hidden group-open:inline">
						{t("notation.hideRaw")}
					</span>
				</summary>
				{gabc.trim() ? (
					<pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words border border-t-0 border-line bg-white p-4 font-mono text-xs leading-relaxed text-charcoal">
						{gabc}
					</pre>
				) : (
					<p className="border border-t-0 border-line bg-white p-4 text-sm italic text-ink-muted">
						{t("notation.noGabc")}
					</p>
				)}
			</details>*/}

			{/*{gabcVerses && (
				<div>
					<h3 className="text-xs uppercase tracking-widest text-ink-muted">
						{t("notation.gabcVerses")}
					</h3>
					<pre className="mt-2 max-h-72 overflow-auto whitespace-pre-wrap break-words border border-line bg-white p-4 font-mono text-xs leading-relaxed text-charcoal">
						{gabcVerses}
					</pre>
				</div>
			)}*/}

			{liturgical && (
				<div>
					<h3 className="text-xs uppercase tracking-widest text-ink-muted">
						{t("notation.verses")}
					</h3>
					{liturgical.verses.length > 0 && (
						<ol className="mt-2 space-y-1 border border-line bg-white p-4 text-sm leading-relaxed text-ink-secondary">
							{liturgical.verses.map((verse, index) => (
								<li
									key={`${verse.number ?? "v"}-${index}`}
									className="flex gap-2"
								>
									{verse.number !== null && (
										<span className="shrink-0 text-xs text-ink-muted">
											{verse.number}.
										</span>
									)}
									<span>{verse.text}</span>
								</li>
							))}
						</ol>
					)}

					{liturgical.gloriaPatri && (
						<section
							aria-labelledby="gloria-patri"
							className="mt-3 border border-line border-l-2 border-l-burgundy bg-white p-4"
						>
							<h4
								id="gloria-patri"
								className="text-xs uppercase tracking-widest text-burgundy"
							>
								{t("notation.gloriaPatri")}
							</h4>
							<div className="mt-2 space-y-2 text-sm leading-relaxed text-ink-secondary">
								{liturgical.gloriaPatri.phrases.map((phrase, index) => (
									<p key={index}>{phrase.text}</p>
								))}
							</div>
							{!liturgical.gloriaPatri.complete && (
								<p className="mt-2 text-xs italic text-ink-muted">
									{t("notation.incompleteGloria")}
								</p>
							)}
							{liturgical.termination.status === "unresolved" && (
								<p className="mt-2 text-xs text-ink-muted">
									{terminationMessage()}
								</p>
							)}
						</section>
					)}

					{/*<details className="group mt-3">
						<summary className="flex cursor-pointer list-none items-center justify-between gap-4 border border-line bg-offwhite px-3 py-2 text-xs uppercase tracking-widest text-ink-muted">
							<span>{t("notation.gregorioSource")}</span>
							<span className="group-open:hidden">{t("notation.showRaw")}</span>
							<span className="hidden group-open:inline">
								{t("notation.hideRaw")}
							</span>
						</summary>
						<pre className="mt-0 max-h-72 overflow-auto whitespace-pre-wrap break-words border border-t-0 border-line bg-white p-4 font-mono text-xs leading-relaxed text-charcoal">
							{texVerses}
						</pre>
					</details>*/}
				</div>
			)}
		</div>
	);
}
