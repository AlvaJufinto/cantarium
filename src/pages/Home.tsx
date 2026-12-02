/** @format */

import { useMemo, useState } from "react";

import { Link, useNavigate } from "react-router";

import ChantCard from "../components/catalogue/ChantCard";
import { ErrorState, LoadingState } from "../components/ui/DatasetStatus";
import ModeBadge from "../components/ui/ModeBadge";
import PageContainer from "../components/ui/PageContainer";
import SearchBar from "../components/ui/SearchBar";
import SectionHeading from "../components/ui/SectionHeading";
import { useChantDataset } from "../hooks/useChantDataset";
import type { TranslationKey } from "../i18n";
import { useI18n } from "../i18n/useI18n";
import { formatMode, formatModeName } from "../lib/notation/mode";
import {
	chantTitle,
	getChantById,
	getModeCounts,
	getRepertoireCounts,
	officePartLabel,
	type Repertoire,
} from "../services/chantService";

const REPERTOIRE: {
	key: Repertoire;
	to: string;
	titleKey: TranslationKey;
	descriptionKey: TranslationKey;
}[] = [
	{
		key: "mass",
		to: "/mass-chants",
		titleKey: "home.repertoireItems.mass.title",
		descriptionKey: "home.repertoireItems.mass.description",
	},
	{
		key: "office",
		to: "/divine-office",
		titleKey: "home.repertoireItems.office.title",
		descriptionKey: "home.repertoireItems.office.description",
	},
	{
		key: "other",
		to: "/other-chants",
		titleKey: "home.repertoireItems.other.title",
		descriptionKey: "home.repertoireItems.other.description",
	},
];

const FEATURED_IDS = [132, 749, 2435, 2923];

export default function Home() {
	const { t } = useI18n();
	const { dataset, error } = useChantDataset();
	const [query, setQuery] = useState("");
	const navigate = useNavigate();

	const derived = useMemo(() => {
		if (!dataset) return null;
		return {
			repertoireCounts: getRepertoireCounts(dataset.chants),
			modes: getModeCounts(dataset.chants),
			featured: FEATURED_IDS.map((id) => getChantById(dataset, id)).filter(
				(chant) => chant !== undefined,
			),
		};
	}, [dataset]);

	if (error) return <ErrorState />;
	if (!dataset || !derived) return <LoadingState />;

	const heroChant = derived.featured[0];

	return (
		<PageContainer>
			<section className="grid gap-12 py-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:py-20">
				<div>
					<p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-burgundy">
						<span aria-hidden className="h-px w-8 bg-gold" />
						{t("home.eyebrow")}
					</p>
					<h1 className="mt-5 font-serif text-4xl leading-tight text-charcoal">
						{t("home.title")}
					</h1>
					<p className="mt-4 max-w-xl text-base leading-relaxed text-ink-secondary sm:text-lg">
						{t("home.description")}
					</p>
					<SearchBar
						size="lg"
						className="mt-8 max-w-xl"
						value={query}
						onChange={setQuery}
						onSubmit={(value) => {
							const trimmed = value.trim();
							navigate(
								trimmed
									? `/search?q=${encodeURIComponent(trimmed)}`
									: "/search",
							);
						}}
						placeholder={t("home.searchPlaceholder")}
					/>
					<div className="mt-6 flex flex-wrap gap-3">
						<Link
							to="/mass-chants"
							className="bg-burgundy px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-burgundy-dark"
						>
							{t("common.browseRepertoire")}
						</Link>
						<Link
							to="/about"
							className="border border-line bg-white px-5 py-2.5 text-sm font-medium text-charcoal transition-colors hover:border-burgundy hover:text-burgundy"
						>
							{t("home.aboutCantarium")}
						</Link>
					</div>
				</div>

				{heroChant && (
					<Link
						to={`/chants/${heroChant.id}`}
						className="group relative flex min-h-[280px] flex-col justify-between overflow-hidden border border-line bg-ivory p-6 transition-all duration-300 hover:border-burgundy sm:p-8"
					>
						{/* Background decoration */}
						<div
							aria-hidden
							className="pointer-events-none absolute -right-8 -top-10 select-none font-serif text-[220px] leading-none text-gold/[0.07]"
						>
							♪
						</div>

						<div className="relative">
							{/*<div className="flex items-center justify-between gap-4">
								<p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-burgundy">
									<span className="h-1.5 w-1.5 rounded-full bg-gold" />
									{t("home.featuredEyebrow")}
								</p>

								<span className="text-[10px] uppercase tracking-widest text-ink-muted">
									{t("common.chantNumber", { id: heroChant.id })}
								</span>
							</div>*/}

							<h2 className="mt-7 max-w-md font-serif text-3xl leading-tight text-charcoal transition-colors group-hover:text-burgundy sm:text-4xl">
								{chantTitle(
									heroChant,
									t("common.chantNumber", { id: heroChant.id }),
								)}
							</h2>

							<p className="mt-3 text-xs uppercase tracking-[0.15em] text-ink-muted">
								{officePartLabel(
									heroChant.office_part,
									t("common.unclassified"),
								)}
							</p>
						</div>

						{/* Notation-inspired visual */}
						<div
							aria-hidden
							className="staff-lines relative my-8 h-16 opacity-60 transition-opacity duration-300 group-hover:opacity-90"
						/>

						<div className="relative flex items-end justify-between gap-4 border-t border-line pt-5">
							<div>
								<p className="text-[10px] uppercase tracking-widest text-ink-muted">
									{t("home.cantusGregorianus")}
								</p>
								<div className="mt-2">
									<ModeBadge mode={heroChant.mode} />
								</div>
							</div>

							<span className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-burgundy transition-transform duration-300 group-hover:translate-x-1">
								{t("home.viewAll")}
							</span>
						</div>
					</Link>
				)}
			</section>

			<section className="border-t border-line py-10">
				<dl className="grid grid-cols-1 gap-px border border-line bg-line sm:grid-cols-3">
					{[
						[t("home.stats.chants"), dataset.metadata.total_chants],
						[t("home.stats.sources"), dataset.metadata.total_sources],
						[t("home.stats.tags"), dataset.metadata.total_tags],
					].map(([label, value]) => (
						<div key={label} className="bg-white px-4 py-5">
							<dt className="text-xs uppercase tracking-widest text-ink-muted">
								{label}
							</dt>
							<dd className="mt-1 font-serif text-2xl text-charcoal">
								{Number(value).toLocaleString()}
							</dd>
						</div>
					))}
					{/*<div className="bg-white px-4 py-5">
            <dt className="text-xs uppercase tracking-widest text-ink-muted">
              {t('home.stats.exportDate')}
            </dt>
            <dd className="mt-1 font-serif text-2xl text-charcoal">
              <time dateTime={dataset.metadata.export_date}>
                {dataset.metadata.export_date}
              </time>
            </dd>
          </div>*/}
				</dl>
			</section>

			<section className="border-t border-line py-12">
				<SectionHeading
					eyebrow={t("home.repertoireEyebrow")}
					title={t("home.repertoireTitle")}
					description={t("home.repertoireDescription")}
				/>
				<div className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-3">
					{REPERTOIRE.map((item, index) => (
						<Link
							key={item.to}
							to={item.to}
							className="group flex flex-col bg-white p-6 transition-colors hover:bg-ivory"
						>
							<span className="font-serif text-2xl text-gold">
								0{index + 1}
							</span>
							<span className="mt-3 font-serif text-xl text-charcoal transition-colors group-hover:text-burgundy">
								{t(item.titleKey)}
							</span>
							<span className="mt-2 flex-1 text-sm leading-relaxed text-ink-secondary">
								{t(item.descriptionKey)}
							</span>
							<span className="mt-5 text-sm text-burgundy group-hover:underline">
								{t("home.chantsLink", {
									count: derived.repertoireCounts[item.key].toLocaleString(),
								})}
							</span>
						</Link>
					))}
				</div>
			</section>

			<section className="border-t border-line py-12">
				<div className="flex flex-wrap items-end justify-between gap-4">
					<SectionHeading
						eyebrow={t("home.featuredEyebrow")}
						title={t("home.featuredTitle")}
						description={t("home.featuredDescription")}
					/>
					<Link
						to="/mass-chants"
						className="text-sm text-burgundy hover:underline"
					>
						{t("home.viewAll")}
					</Link>
				</div>
				<div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
					{derived.featured.map((chant) => (
						<ChantCard key={chant.id} chant={chant} />
					))}
				</div>
			</section>

			<section className="border-t border-line py-12">
				<SectionHeading
					eyebrow={t("home.theoryEyebrow")}
					title={t("home.theoryTitle")}
					description={t("home.theoryDescription")}
				/>
				<dl className="mt-8 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
					{derived.modes.standard.map(({ mode, count }) => (
						<div key={mode} className="bg-white px-4 py-5">
							<dt className="font-serif text-2xl text-burgundy">
								{formatMode(mode)}
							</dt>
							<dd className="mt-1 text-xs uppercase tracking-widest text-ink-muted">
								{t("common.modeWithNumber", { mode })}
							</dd>
							<dd className="mt-0.5 text-sm text-olive">
								{formatModeName(mode)}
							</dd>
							<dd className="mt-2 text-xs text-ink-secondary">
								{t("home.modeChants", { count: count.toLocaleString() })}
							</dd>
						</div>
					))}
					{derived.modes.other > 0 && (
						<div className="bg-white px-4 py-5">
							<dt className="font-serif text-2xl text-ink-muted">—</dt>
							<dd className="mt-1 text-xs uppercase tracking-widest text-ink-muted">
								{t("common.unspecifiedOther")}
							</dd>
							<dd className="mt-0.5 text-sm text-olive">
								{t("common.notInModes")}
							</dd>
							<dd className="mt-2 text-xs text-ink-secondary">
								{t("home.modeChants", {
									count: derived.modes.other.toLocaleString(),
								})}
							</dd>
						</div>
					)}
				</dl>
			</section>

			<section className="border-t border-line py-12">
				<div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
					<SectionHeading
						eyebrow={t("home.aboutEyebrow")}
						title={t("home.aboutTitle")}
					/>
					<div className="text-ink-secondary">
						<p className="leading-relaxed">{t("home.aboutBody1")}</p>
						<p className="mt-4 leading-relaxed">{t("home.aboutBody2")}</p>
						<Link
							to="/about"
							className="mt-5 inline-block text-sm text-burgundy hover:underline"
						>
							{t("home.readAbout")}
						</Link>
					</div>
				</div>
			</section>
		</PageContainer>
	);
}
