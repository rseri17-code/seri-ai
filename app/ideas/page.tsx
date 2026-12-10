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
import type { Metadata } from "next";
import Link from "next/link";
import { articles } from "@/content/site";
import { publicRouteMetadata } from "@/lib/metadata";
import { buildPublishingIndex } from "@/lib/publishing";

const indexMetadata = publicRouteMetadata({
  title: "Ideas | seri.ai",
  description: "Essays, memos, and field notes by Ravikanth Seri on Operational Intelligence, Agentic SRE, Transaction Intelligence, evidence graphs, and AI evaluation.",
  path: "/ideas"
});

export const metadata: Metadata = {
  ...indexMetadata,
  alternates: { ...indexMetadata.alternates, types: { "application/rss+xml": "/rss.xml" } }
};

export default function IdeasPage() {
  const assetsByUrl = new Map(buildPublishingIndex().map((asset) => [asset.url, asset]));

  return (
    <section className="editorial-shell" aria-labelledby="ideas-heading">
      <header>
        <p className="editorial-label editorial-kicker">Architecting Intelligence</p>
        <h1 className="editorial-title" id="ideas-heading">Essays, memos, and field notes on Operational Intelligence.</h1>
      </header>
      <ul className="editorial-index" role="list">
        {articles.map((article) => {
          const href = `/ideas/${article.slug}`;
          const asset = assetsByUrl.get(href);

          return (
            <li key={article.slug}>
              <article>
                <div>
                  <p className="editorial-label">{article.theme}</p>
                  <p className="editorial-meta mt-2">
                    <time dateTime={article.date}>{article.date}</time>
                    <span>{asset?.readingTime ?? article.readingTime}</span>
                  </p>
                  {asset?.research ? (
                    <p className="editorial-label mt-2">{asset.research.series.title} · {asset.research.series.number}</p>
                  ) : null}
                </div>
                <div>
                  <h2 className="editorial-index-title"><Link href={href}>{article.title}</Link></h2>
                  <p className="editorial-dek mt-2">{article.dek}</p>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
