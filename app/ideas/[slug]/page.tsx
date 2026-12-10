/**
 * VISITOR-FACING COPY — Claude's lane. Codex: do not edit prose in this file.
 *
 * Every string a visitor reads on this page is owned by one agent, by Ravikanth's ruling on
 * 2026-08-29. Two agents rewriting the same copy produced draft-quality output and repeated
 * reversions, so ownership is now split by kind of change, not by file:
 *
 *   Claude  — headings, paragraphs, labels, link text, alt text, microcopy, section order.
 *   Codex   — data wiring, imports, props, components, layout mechanics, accessibility
 *             attributes, performance. Structural work here is welcome.
 *
 * If a validator pin fails because copy moved, do not rewrite the copy to satisfy the pin.
 * Repoint the pin, or leave it and say so in CLAUDE_HANDOFF.md. Copy written to satisfy a
 * grep target is how this page ended up with a paragraph that existed only to hold pins.
 */
import type { Metadata, ResolvingMetadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReadingProgress } from "@/components/reading-tools";
import { articles } from "@/content/site";
import { buildPublishingIndex, getRelatedAssets } from "@/lib/publishing";
import { CausalGraphFigure } from "../causal-graph-figure";

const researchKindLabels = {
  hypothesis: "Hypothesis",
  "reference-architecture": "Reference architecture",
  "validated-outcome": "Validated outcome"
};

type ArticlePageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: ArticlePageProps, parent: ResolvingMetadata): Promise<Metadata> {
  const { slug } = await params;
  const article = articles.find((item) => item.slug === slug);

  if (!article) return { title: "Ideas | seri.ai" };

  const asset = buildPublishingIndex().find((item) => item.url === `/ideas/${article.slug}`);
  const parentMetadata = await parent;

  return {
    title: `${article.title} | seri.ai Ideas`,
    description: article.dek,
    authors: asset ? [{ name: asset.author }] : undefined,
    alternates: {
      canonical: `/ideas/${article.slug}`,
      types: { "application/rss+xml": "/rss.xml" }
    },
    openGraph: {
      title: article.title,
      description: article.dek,
      type: "article",
      url: `/ideas/${article.slug}`,
      publishedTime: asset?.date ?? article.date,
      modifiedTime: asset?.updatedAt ?? article.date,
      authors: asset ? [asset.author] : undefined,
      siteName: parentMetadata.openGraph?.siteName,
      images: parentMetadata.openGraph?.images
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.dek,
      images: parentMetadata.twitter?.images
    }
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = articles.find((item) => item.slug === slug);

  if (!article) {
    notFound();
  }
  const assets = buildPublishingIndex();
  const asset = assets.find((item) => item.url === `/ideas/${article.slug}`);
  const research = asset?.research;
  const related = (asset ? getRelatedAssets(asset, 4) : []).filter((item) => {
    const pathOnly = item.url.split("#")[0] ?? item.url;
    return !/\.[a-z0-9]+$/i.test(pathOnly);
  });
  const articleAssets = assets.filter((item) => item.assetType === "article");
  const currentIndex = articleAssets.findIndex((item) => item.url === `/ideas/${article.slug}`);
  const previous = currentIndex > 0 ? articleAssets[currentIndex - 1] : null;
  const next = currentIndex >= 0 && currentIndex < articleAssets.length - 1 ? articleAssets[currentIndex + 1] : null;
  const toc = article.body
    .map((paragraph, index) => ({
      id: `section-${index + 1}`,
      title: paragraph.split(".")[0].slice(0, 84)
    }))
    .slice(0, 6);
  const publishedDate = asset?.date ?? article.date;
  const revisionDate = asset?.updatedAt ?? article.date;

  return (
    <>
      <ReadingProgress />
      <article className="editorial-shell">
        <div className="editorial-story-layout">
          <div>
            <header>
              <p className="editorial-backlink-row">
                <Link href="/ideas" className="editorial-backlink">All essays</Link>
              </p>
              <p className="editorial-label editorial-kicker">{article.theme}</p>
              {research ? (
                <div className="editorial-meta mb-4">
                  <span>{research.series.title} · {research.series.number}</span>
                  <span>{research.id}</span>
                  <span>{researchKindLabels[research.kind]}</span>
                </div>
              ) : null}
              <h1 className="editorial-title">{article.title}</h1>
              <p className="editorial-dek mt-5">{article.dek}</p>
              <ul className="editorial-meta editorial-byline" role="list">
                <li>Published <time dateTime={publishedDate}>{publishedDate}</time></li>
                <li>Updated <time dateTime={revisionDate}>{revisionDate}</time></li>
                <li>{asset?.readingTime ?? article.readingTime}</li>
                <li>{asset?.author ?? "Ravikanth Seri"}</li>
              </ul>
            </header>
            <div className="editorial-prose">
              {article.body.map((paragraph, index) => (
                <p id={`section-${index + 1}`} key={paragraph}>{paragraph}</p>
              ))}
              {article.slug === "causal-graphs-earned-through-investigation" ? <CausalGraphFigure /> : null}
              {research?.figures.map((figure) => (
                <figure className="editorial-figure" key={figure.src}>
                  <Image src={figure.src} alt={figure.alt} width={figure.width} height={figure.height} unoptimized />
                  <figcaption>{figure.caption}</figcaption>
                </figure>
              ))}
            </div>
            {article.reviewWorksheet ? (
              <div className="mt-10">
                <section className="editorial-panel">
                  <p className="editorial-label editorial-kicker">Reviewer worksheet</p>
                  <h2 className="editorial-section-title">{article.reviewWorksheet.title}</h2>
                  <p className="editorial-dek mt-3">{article.reviewWorksheet.purpose}</p>
                  <div className="mt-6 grid gap-5 md:grid-cols-2">
                    {article.reviewWorksheet.modes.map((mode) => (
                      <section key={mode.mode} className="editorial-rule border-t pt-4">
                        <h3 className="editorial-label">{mode.mode}</h3>
                        <dl className="mt-4 space-y-3 text-sm leading-6">
                          <div>
                            <dt className="font-semibold">Preserves</dt>
                            <dd className="editorial-muted mt-1">{mode.preserves}</dd>
                          </div>
                          <div>
                            <dt className="font-semibold">Likely loss</dt>
                            <dd className="editorial-muted mt-1">{mode.likelyLoss}</dd>
                          </div>
                          <div>
                            <dt className="font-semibold">Reviewer question</dt>
                            <dd className="editorial-muted mt-1">{mode.reviewerQuestion}</dd>
                          </div>
                        </dl>
                      </section>
                    ))}
                  </div>
                </section>
                <section className="editorial-panel">
                  <h2 className="editorial-section-title">Scoring dimensions</h2>
                  <div className="mt-4">
                    {article.reviewWorksheet.dimensions.map((dimension) => (
                      <section key={dimension.dimension} className="editorial-rule grid gap-2 border-t py-4 md:grid-cols-[0.6fr_1fr_1fr]">
                        <h3 className="text-base font-semibold">{dimension.dimension}</h3>
                        <p className="editorial-muted text-sm leading-6">{dimension.ask}</p>
                        <p className="text-sm leading-6">{dimension.failureSignal}</p>
                      </section>
                    ))}
                  </div>
                </section>
                <section className="editorial-panel">
                  <h2 className="editorial-section-title">Falsification checks</h2>
                  <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-6">
                    {article.reviewWorksheet.falsification.map((check) => <li key={check}>{check}</li>)}
                  </ul>
                </section>
              </div>
            ) : null}
          </div>
          <aside className="editorial-aside">
            <nav className="editorial-panel" aria-labelledby="ideas-contents">
              <h2 className="editorial-rail-title" id="ideas-contents">Contents</h2>
              <ul className="editorial-link-list mt-3 space-y-2 text-sm leading-5" role="list">
                {toc.map((item) => (
                  <li key={item.id}><a href={`#${item.id}`}>{item.title}</a></li>
                ))}
              </ul>
            </nav>
            {asset?.frameworkLayers.length ? (
              <section className="editorial-panel">
                <h2 className="editorial-rail-title">Framework layers</h2>
                <ul className="editorial-label mt-3 space-y-1" role="list">
                  {asset.frameworkLayers.slice(0, 6).map((layer) => <li key={layer}>{layer}</li>)}
                </ul>
              </section>
            ) : null}
            {asset?.askQuestions.length ? (
              <section className="editorial-panel">
                <h2 className="editorial-rail-title">Ask this article</h2>
                <ul className="editorial-link-list mt-3 space-y-2 text-sm leading-5" role="list">
                  {asset.askQuestions.slice(0, 3).map((question) => (
                    <li key={question}><Link href={`/ask?prompt=${encodeURIComponent(question)}`}>{question}</Link></li>
                  ))}
                </ul>
              </section>
            ) : null}
          </aside>
        </div>
        {asset ? (
          <section className="editorial-panel">
            <h2 className="editorial-section-title">Version history</h2>
            <ol className="mt-4 space-y-2" role="list">
              {asset.versionHistory.map((entry) => (
                <li key={`${entry.version}-${entry.date}`} className="editorial-muted text-sm leading-6">
                  <span className="editorial-label">{entry.version}</span> · <time dateTime={entry.date}>{entry.date}</time> · {entry.note}
                </li>
              ))}
            </ol>
          </section>
        ) : null}
        {research?.references.length ? (
          <section className="editorial-panel">
            <h2 className="editorial-section-title">References</h2>
            <ul className="editorial-link-list mt-4 space-y-2" role="list">
              {research.references.map((reference) => (
                <li key={reference.url}><a href={reference.url}>{reference.title}</a></li>
              ))}
            </ul>
          </section>
        ) : null}
        {related.length ? (
          <section className="editorial-panel">
            <h2 className="editorial-section-title">Related reading</h2>
            <ul className="editorial-link-list mt-4 grid gap-5 md:grid-cols-2" role="list">
              {related.map((item) => (
                <li key={item.id}>
                  <Link href={item.url} className="text-sm font-semibold">{item.title}</Link>
                  <p className="editorial-muted text-sm leading-5">{item.description}</p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {previous || next ? (
          <div className="editorial-panel editorial-story-nav grid gap-x-5 md:grid-cols-2">
            {previous ? <Link href={previous.url}>Previous: {previous.title}</Link> : null}
            {next ? <Link href={next.url}>Next: {next.title}</Link> : null}
          </div>
        ) : null}
      </article>
    </>
  );
}
