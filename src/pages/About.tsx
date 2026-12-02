/** @format */

import PageContainer from "../components/ui/PageContainer";
import SectionHeading from "../components/ui/SectionHeading";
import { useI18n } from "../i18n/useI18n";

const acknowledgements = [
	{
		name: "GregoBase",
		description: "about.credits.gregobase",
		url: "https://gregobase.selapa.net/",
	},
	{
		name: "jgabc",
		description: "about.credits.jgabc",
		url: "https://github.com/bbloomf/jgabc",
	},
	{
		name: "Exsurge",
		description: "about.credits.exsurge",
		url: "https://github.com/vagdur/exsurge",
	},
	{
		name: "Gregorio",
		description: "about.credits.gregorio",
		url: "https://gregorio-project.github.io/",
	},
] as const;

export default function About() {
	const { t } = useI18n();

	return (
		<PageContainer className="py-12 lg:py-16">
			<div className="max-w-3xl">
				<SectionHeading
					level="h1"
					eyebrow={t("about.eyebrow")}
					title={t("about.title")}
					description={t("about.description")}
				/>

				<div className="mt-10 space-y-10 leading-relaxed text-ink-secondary">
					<section>
						<h2 className="font-serif text-2xl text-charcoal">
							{t("about.originTitle")}
						</h2>
						<p className="mt-3">{t("about.originBody1")}</p>
						<p className="mt-3">{t("about.originBody2")}</p>
					</section>

					<section>
						<h2 className="font-serif text-2xl text-charcoal">
							{t("about.beliefTitle")}
						</h2>
						<p className="mt-3">{t("about.beliefBody1")}</p>
						<p className="mt-3">{t("about.beliefBody2")}</p>
					</section>

					<section>
						<h2 className="font-serif text-2xl text-charcoal">
							{t("about.whatTitle")}
						</h2>
						<p className="mt-3">{t("about.whatBody1")}</p>
						<p className="mt-3">{t("about.whatBody2")}</p>
					</section>

					<section>
						<h2 className="font-serif text-2xl text-charcoal">
							{t("about.approachTitle")}
						</h2>
						<p className="mt-3">{t("about.approachBody1")}</p>
						<p className="mt-3">{t("about.approachBody2")}</p>
					</section>

					<section>
						<h2 className="font-serif text-2xl text-charcoal">
							{t("about.acknowledgementsTitle")}
						</h2>
						<p className="mt-3">{t("about.acknowledgementsBody")}</p>

						<ul className="mt-5 space-y-4">
							{acknowledgements.map((item) => (
								<li key={item.name}>
									<p>
										<a
											href={item.url}
											target="_blank"
											rel="noreferrer"
											className="font-medium text-charcoal underline decoration-charcoal/30 underline-offset-4 transition-colors hover:decoration-charcoal"
										>
											{item.name}
										</a>
										<span className="ml-2">{t(item.description)}</span>
									</p>
								</li>
							))}
						</ul>

						<p className="mt-5 text-sm">{t("about.acknowledgementsNote")}</p>

						<section className="mt-10">
							<h2 className="font-serif text-2xl text-charcoal">
								{t("about.creatorTitle")}
							</h2>
							<p className="mt-3">{t("about.creatorBody1")}</p>
							<p className="mt-3">{t("about.creatorBody2")}</p>
							<a
								href="https://alvajufinto.vercel.app/"
								target="_blank"
								rel="noreferrer"
								className="mt-4 inline-block font-medium text-charcoal underline decoration-charcoal/30 underline-offset-4 transition-colors hover:decoration-charcoal"
							>
								{t("about.creatorLinkLabel")} ↗
							</a>
						</section>
					</section>
				</div>
			</div>
		</PageContainer>
	);
}
