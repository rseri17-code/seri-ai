import type { ReactNode } from "react";
import "./research-article.css";
import {
  ARTICLE_TYPE_LABELS,
  STATUS_LABELS,
  TOKEN,
  assertArticle,
  type ArticleData,
  type Reference
} from "./article-data";
import { ResearchFigure } from "./research-figure";

/**
 * Publication template for research articles. Pure server component, no client JavaScript.
 * Validates its data first and throws on any broken anchor, citation or figure placement.
 */
export function ResearchArticle({ article }: { article: ArticleData }) {
  assertArticle(article);
  const refs = article.references ?? [];
  const figures = article.figures ?? [];
  const refNumber = new Map(refs.map((r, i) => [r.id, i + 1]));

  // Figure numbers follow reading order. Citation occurrences are counted in reading order too,
  // so each in-text citation gets a stable id the reference list can link back to.
  const figureNumber = new Map<string, number>();
  const occurrences = new Map<string, number>();
  const citeKey = new Map<string, number>();
  article.sections.forEach((s, si) =>
    s.blocks.forEach((b, bi) => {
      if (b.type === "figure") figureNumber.set(b.figureId, figureNumber.size + 1);
      else {
        let ti = 0;
        for (const m of b.text.matchAll(TOKEN)) {
          if (m[1] === "ref") {
            const n = (occurrences.get(m[2] as string) ?? 0) + 1;
            occurrences.set(m[2] as string, n);
            citeKey.set(`${si}.${bi}.${ti}`, n);
          }
          ti += 1;
        }
      }
    })
  );

  const renderText = (text: string, si: number, bi: number): ReactNode[] => {
    const out: ReactNode[] = [];
    let last = 0;
    let ti = 0;
    for (const m of text.matchAll(TOKEN)) {
      const at = m.index ?? 0;
      if (at > last) out.push(text.slice(last, at));
      const [, kind, id] = m;
      if (kind === "ref") {
        const n = citeKey.get(`${si}.${bi}.${ti}`) as number;
        const ref = refs.find((r) => r.id === id) as Reference;
        out.push(
          <sup key={`${at}-c`} className="research-cite">
            <a id={`cite-${id}-${n}`} href={`#ref-${id}`} aria-label={`[${refNumber.get(id as string)}] ${ref.title}`}>
              [{refNumber.get(id as string)}]
            </a>
          </sup>
        );
      } else {
        out.push(
          <a key={`${at}-f`} href={`#fig-${id}`}>Figure {figureNumber.get(id as string)}</a>
        );
      }
      ti += 1;
      last = at + m[0].length;
    }
    if (last < text.length) out.push(text.slice(last));
    return out;
  };

  const c = article.classification;
  const published = article.revisions[0]?.date as string;
  const updated = article.revisions[article.revisions.length - 1]?.date as string;
  const contents = [
    ...article.sections.map((s) => ({ id: s.id, title: s.heading, level: s.level ?? 2 })),
    ...(refs.length ? [{ id: "references", title: "References", level: 2 }] : []),
    { id: "revision-history", title: "Revision history", level: 2 }
  ];

  return (
    <article className="editorial-shell research-article">
      <header className="research-header">
        {article.notice ? (
          <div className="research-notice" role="note">
            <strong>{article.notice}</strong>
          </div>
        ) : null}
        {c?.seriesTitle ? (
          <p className="editorial-label editorial-kicker">
            {c.seriesTitle}
            {c.installment ? ` · Installment ${c.installment}` : ""}
          </p>
        ) : null}
        <h1 className="editorial-title research-title">{article.title}</h1>
        <p className="editorial-dek mt-5">{article.dek}</p>
        {c ? (
          <dl className="research-classification" aria-label="Research classification">
            {c.seriesTitle ? <div><dt>Series</dt><dd>{c.seriesTitle}</dd></div> : null}
            {c.installment ? <div><dt>Installment</dt><dd>{c.installment}</dd></div> : null}
            {c.domain ? <div><dt>Domain</dt><dd>{c.domain}</dd></div> : null}
            {c.status ? <div><dt>Status</dt><dd>{STATUS_LABELS[c.status]}</dd></div> : null}
            {c.articleType ? <div><dt>Article type</dt><dd>{ARTICLE_TYPE_LABELS[c.articleType]}</dd></div> : null}
            {c.researchId ? <div><dt>Research ID</dt><dd className="research-mono">{c.researchId}</dd></div> : null}
          </dl>
        ) : null}
        <ul className="editorial-meta editorial-byline" role="list">
          <li>Published <time dateTime={published}>{published}</time></li>
          <li>Updated <time dateTime={updated}>{updated}</time></li>
          <li>{article.author}</li>
        </ul>
      </header>

      <div className="research-layout">
        <nav className="research-contents" aria-labelledby="contents">
          <h2 className="editorial-rail-title" id="contents">Contents</h2>
          <ol className="editorial-link-list" role="list">
            {contents.map((item) => (
              <li key={item.id} className={item.level === 3 ? "research-contents-sub" : undefined}>
                <a href={`#${item.id}`}>{item.title}</a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="research-body" id="main">
          <div className="editorial-prose research-prose">
            {article.sections.map((s, si) => {
              const Heading = s.level === 3 ? "h3" : "h2";
              return (
                <section key={s.id} aria-labelledby={`${s.id}-heading`}>
                  <Heading id={s.id} className="research-heading">
                    <span id={`${s.id}-heading`}>{s.heading}</span>
                    <a className="research-anchor" href={`#${s.id}`} aria-label={`Link to section: ${s.heading}`}>#</a>
                  </Heading>
                  {s.blocks.map((b, bi) =>
                    b.type === "p" ? (
                      <p key={bi}>{renderText(b.text, si, bi)}</p>
                    ) : (
                      <ResearchFigure
                        key={bi}
                        figure={figures.find((f) => f.id === b.figureId) as (typeof figures)[number]}
                        number={figureNumber.get(b.figureId) as number}
                      />
                    )
                  )}
                </section>
              );
            })}
          </div>

          {refs.length ? (
            <section className="editorial-panel" aria-labelledby="references-heading">
              <h2 id="references" className="editorial-section-title research-heading">
                <span id="references-heading">References</span>
                <a className="research-anchor" href="#references" aria-label="Link to section: References">#</a>
              </h2>
              <ol className="research-references" role="list">
                {refs.map((r, i) => {
                  const count = occurrences.get(r.id) ?? 0;
                  return (
                    <li key={r.id} id={`ref-${r.id}`} value={i + 1}>
                      <span className="research-ref-number">[{i + 1}]</span>{" "}
                      <span>
                        {r.authors?.length ? `${r.authors.join(", ").replace(/\.$/, "")}. ` : ""}
                        {r.url ? <a href={r.url}>{r.title}</a> : r.title}
                        {r.venue ? `. ${r.venue}` : ""}
                        {r.year ? `, ${r.year}` : ""}.
                        {r.note ? ` ${r.note}` : ""}
                      </span>
                      {count ? (
                        <span className="research-backlinks">
                          {" "}Cited in text:{" "}
                          {Array.from({ length: count }, (_, k) => (
                            <a key={k} href={`#cite-${r.id}-${k + 1}`} aria-label={`Back to citation ${k + 1} of reference ${i + 1}`}>
                              {"↑"}{k + 1}
                            </a>
                          ))}
                        </span>
                      ) : null}
                    </li>
                  );
                })}
              </ol>
            </section>
          ) : null}

          <section className="editorial-panel" aria-labelledby="revision-history-heading">
            <h2 id="revision-history" className="editorial-section-title research-heading">
              <span id="revision-history-heading">Revision history</span>
              <a className="research-anchor" href="#revision-history" aria-label="Link to section: Revision history">#</a>
            </h2>
            <p className="editorial-muted text-sm">Oldest first.</p>
            <ol className="research-revisions" role="list">
              {article.revisions.map((r, i) => (
                <li key={r.version}>
                  <span className="research-mono">{r.version}</span>
                  <time dateTime={r.date}>{r.date}</time>
                  <span>
                    {r.note}
                    {i === article.revisions.length - 1 ? <em className="research-current"> Current version.</em> : null}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </article>
  );
}
