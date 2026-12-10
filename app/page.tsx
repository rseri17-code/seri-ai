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
 *
 * SECTION ORDER IS RULED. Six sections, in this order:
 *   1 Hero  2 Signature thesis  3 The Operations Room  4 Selected work (+ career bridge)
 *   5 Selected ideas  6 Closing invitation
 * Do not add a seventh section without a documented visitor need.
 *
 * The 30-second map, evidence ladder, and destination line live *inside the hero*
 * (after identity, before the signature thesis) so a cold visitor gets store vs loop
 * vs public demo vs filing before Authorized Misfire jargon. That is not a seventh
 * section. Do not restore a work-plainly restatement or a "what I'm building" essay.
 * The longer map belongs on /framework.
 *
 * This file is shared. The orientation strip owns only the hero insertion of
 * <HomeOrientation />. A compact public-safe case-study teaser (Codebase Memory,
 * /projects/codebase-memory) may land inside Selected work — do not treat that region
 * as exclusive to this orientation pass.
 *
 * The five-stage career arc was REMOVED on 2026-08-30: /background owns that narrative, and
 * reproducing it here was the page's largest duplication. What remains is a 26-word bridge and one
 * link. Do not restore the stages.
 *
 * TERMINOLOGY, RULED: one container-runtime product name must not appear on this page - copy,
 * metadata, alt text, hidden text, or any content object read in here. Say "container platforms" or
 * "enterprise platform modernization". The term and reasoning are in CLAUDE_HANDOFF.md.
 */
import Link from "next/link";
import { ArrowIcon } from "@/components/arrow-icon";
import { HomeOrientation } from "@/components/home-orientation";
import { OperationsRoomPreview } from "@/components/operations-room-preview";
import { Portrait } from "@/components/portrait";
import { Section } from "@/components/section";
import { TrackedLink } from "@/components/tracked-link";
import { architectingIntelligence } from "@/content/architecting-intelligence";
import { homeArticles } from "@/content/home";
import { professionalGraph, resume } from "@/content/site";

/** Section 4 — exactly three bodies of work, each with problem, role, proof and outcome. */
const selectedWork = [
  {
    title: "Production agent systems",
    problem:
      "Acting on production takes more than a good model: limits on what the agent may do, findings you can trace to a source and a time, checks before a recommendation, and a point where a person decides.",
    role:
      "I took an enterprise SRE investigation agent from thesis to production, and owned it end to end: architecture, engineering, integration, evaluation, and running it in daily production.",
    proof: "Reference architecture, checks before a recommendation is trusted, and rules plus a log for which tools the agent may call.",
    outcome:
      "The model was the easy part. Keeping its context current and its actions answerable was the work.",
    href: "/work#production-delivery",
    linkLabel: "Inspect the production delivery record",
    status: "Production experience"
  },
  {
    title: "The operational context layer",
    problem:
      "Under pressure, teams rebuild the same four answers by hand: who owns this, what changed, what depends on it, what the transaction did.",
    role:
      "I design that layer as a maintained data product: assembled once, kept current, consumed by agents, workflows, and engineers.",
    proof: "Written model v1.0, the reference architecture, ten patterns in build order.",
    outcome: "Build the data product once, or every consumer rebuilds it privately and late.",
    href: "/framework",
    linkLabel: "Read the thesis",
    status: "Public reference architecture"
  },
  {
    title: "Enterprise platform foundations",
    problem:
      "Regulated systems fail across ownership boundaries, where no team sees the whole path. That is where agents are being pointed.",
    role:
      "Fifteen years of it: identity modernization, middleware and B2B integration, container platforms, and observability in financial services.",
    proof: "A zero-downtime OpenID Connect migration across 120+ applications.",
    outcome: "More metrics and logs are not the same as understanding production.",
    // No link: the career bridge directly below this section points at /background with a better
    // label, and two links to the same page 40 words apart is navigation, not evidence.
    status: "Career record"
  }
] as const;

export default function Home() {
  const currentRole = resume.experience[0];

  return (
    <div className="publication-home">
      {/* 1 — HERO. Identity, specialty, production proof, two actions. */}
      <section className="home-lead" aria-labelledby="architecting-title">
        <div className="architecting-opening">
          <div className="publication-width">
            <div className="architecting-grid">
              <div className="architecting-copy">
                <p className="architecting-title" id="architecting-title">{architectingIntelligence.title}</p>
                <p className="architecting-summary">{architectingIntelligence.summary}</p>
                <h1 className="home-title">
                  I build evidence-grounded AI systems for enterprise operations.
                </h1>
                <div className="architecting-cta">
                  <TrackedLink
                    href="/investigation-room"
                    eventName="homepage_cta_click"
                    eventProperties={{ cta: "enter_operations_room" }}
                    className="bg-mint min-h-[48px]"
                  >
                    Enter the Operations Room
                  </TrackedLink>
                  <TrackedLink
                    href="/work"
                    eventName="homepage_cta_click"
                    eventProperties={{ cta: "explore_body_of_work" }}
                    className="border min-h-[48px]"
                  >
                    Explore the body of work
                  </TrackedLink>
                </div>
              </div>
              <figure className="architecting-figure">
                {/* eslint-disable-next-line @next/next/no-img-element -- The original, local vector needs no optimization. */}
                <img
                  src="/diagrams/architecting-intelligence-evidence.svg"
                  alt="Signals and evidence feed an investigation harness with source checks, replay and policy. A person reviews the recommendation, and observed outcomes inform future context."
                  width={560}
                  height={420}
                />
              </figure>
            </div>
          </div>
        </div>
        <div className="architecting-flagship paper-surface">
          <div className="publication-width py-10 sm:py-14">
            <h2>{architectingIntelligence.flagship.title}</h2>
            <p className="mt-4">{architectingIntelligence.flagship.summary}</p>
            <ul className="architecting-proof-links mt-3" role="list">
              {architectingIntelligence.proofLinks.map((link) => (
                <li key={link.href}><Link href={link.href}>{link.label}</Link></li>
              ))}
            </ul>
          </div>
        </div>

        <div className="paper-surface">
          <div className="publication-width home-lead-layout">
            <div className="home-hero-grid">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-mint sm:text-sm">
                  Ravikanth Seri &mdash; Production AI systems for enterprise operations
                </p>
                <p className="home-intro mt-5 text-slate-200">
                  I maintain a shared store of what&apos;s true in production right now &mdash; who owns the failing thing, what changed, what depends on it, and which customer journey is hurt &mdash; each with a source and a time. An investigation agent reads that store, recommends a next step a person can refuse, and has to show its evidence.
                </p>
                <p className="home-proof mt-5 max-w-2xl border-l-2 border-mint/60 pl-4 text-slate-200 sm:pl-5">
                  I designed and ran an agent that investigates production outages that way &mdash; from first build through daily use. That system stays private. What&apos;s on this site is separate work you can inspect.
                  {" "}<Link href="/work#production-delivery" className="font-semibold text-mint underline decoration-mint/30 underline-offset-4">Read what I delivered and the published outcomes.</Link>
                </p>
              </div>
              <figure className="home-byline m-0">
                <Portrait size="xl" />
                <figcaption className="mt-5 max-w-xs">
                  <p className="text-lg font-semibold leading-7 text-white">{professionalGraph.identity.person}</p>
                  <p className="mt-1 text-sm leading-6 text-slate-300">AIOps Lead Architect</p>
                  <p className="mt-1 text-sm leading-6 text-slate-200">
                    Production AI systems for enterprise operations.
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    {currentRole.organization} &middot; {resume.location} &middot; 15+ years in enterprise engineering
                  </p>
                  <Link
                    href="/work"
                    className="mt-4 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-mint underline decoration-mint/30 underline-offset-4 hover:decoration-mint"
                  >
                    View the work <ArrowIcon size={16} />
                  </Link>
                </figcaption>
              </figure>
            </div>
            <HomeOrientation />
          </div>
        </div>
      </section>

      {/* 2 — SIGNATURE THESIS. Eyebrow, short H2, prominent lead, then the concept once. */}
      <section className="home-thesis paper-surface border-b border-white/10">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber sm:text-sm">
            The failure I design against
          </p>
          <h2 className="mt-5 text-[1.75rem] font-semibold leading-tight text-white sm:text-4xl">
            Intelligence can be distributed.<br />
            Operational understanding cannot be fragmented.
          </h2>
          <p className="mt-6 max-w-2xl text-xl leading-9 text-slate-200 sm:text-2xl sm:leading-10">
            Much of the evidence an enterprise needs is already there. The problem is that it&apos;s scattered across systems that don&apos;t share the same understanding of what happened.
          </p>
          <p className="mt-5 max-w-2xl text-lg leading-9 text-slate-300">
            Logs capture failures. Dependency graphs expose relationships. Business systems hold the commitments that matter. When evidence exists but system relationships have to be reconstructed every time, investigations slow down.
          </p>
          <p className="mt-5 max-w-2xl text-lg leading-9 text-slate-300">
            Now imagine multiple AI agents doing the same work independently. Every agent pays the <strong className="font-semibold text-amber">Context Acquisition Tax</strong>.
          </p>
          <p className="mt-5 max-w-2xl text-lg leading-9 text-slate-300">
            And when an agent has permission to act but lacks sufficient context, a plausible explanation can become an <strong className="font-semibold text-amber">Authorized Misfire</strong> &mdash; an action the system was permitted to take on context it should not have trusted. No rule was broken. When any of the four records &mdash; owner, change, dependency, or journey &mdash; is missing, older or thinner than the decision, or contradicted.
          </p>
          <p className="mt-5 max-w-2xl text-lg leading-9 text-slate-300">
            A larger model cannot reconstruct relationships that were never established. The bottleneck isn&apos;t just comprehension. It&apos;s coherence.
          </p>
          <p className="mt-5 max-w-2xl text-lg leading-9 text-slate-300">
            Operational intelligence needs a time-aware understanding of system state, dependencies, evidence, and business consequences. That&apos;s the role of an <strong className="font-semibold text-white">Operational Context Layer</strong> &mdash; not another centralized data store, but a logical layer that connects distributed evidence through shared operational context.
          </p>
          <p className="mt-5 max-w-2xl text-lg leading-9 text-slate-300">
            This is also where specialized small language models earn their place: evaluated for bounded tasks, operating against coherent context rather than reconstructing it from scratch.
          </p>
          <p className="mt-5 max-w-2xl text-lg leading-9 text-slate-300">
            The architectural shift isn&apos;t simply toward more intelligent agents. It&apos;s toward making the enterprise itself more understandable.
          </p>
          <Link
            href="/wiki/operational-intelligence-canonical-doctrine"
            className="mt-8 inline-flex min-h-[44px] items-center gap-2 text-base font-semibold text-mint underline decoration-mint/35 underline-offset-4 hover:decoration-mint"
          >
            Read the written model, and what would prove it wrong <ArrowIcon size={17} />
          </Link>
        </div>
      </section>

      {/* 3 — FLAGSHIP PROOF. The dominant moment on the page. */}
      <div className="home-instrument">
      <Section eyebrow="The Operations Room" title="Watch an investigation hold itself to account.">
        <p className="mb-8 max-w-3xl text-lg leading-9 text-slate-300">
          Ten stages of a synthetic case. Confidence rises, then falls when a contradiction lands. Check the
          reasoning at each stage.
        </p>
        <OperationsRoomPreview />
      </Section>
      </div>

      {/* 4 — SELECTED WORK. Exactly three bodies of work, editorial rather than a card wall.
          A compact public-safe case-study teaser (Codebase Memory → /projects/codebase-memory)
          may follow those three cards. This orientation pass does not own that slot. */}
      <div className="paper-surface home-work">
      <Section eyebrow="Selected work" title="Three bodies of work.">
        <div className="grid gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10">
          {selectedWork.map((item, i) => (
            <article key={item.title} className="grid gap-6 bg-ink p-6 sm:p-8 lg:grid-cols-[0.44fr_0.56fr]">
              <div>
                <p className="font-mono text-sm text-mint">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-4 text-2xl font-semibold leading-tight text-white sm:text-3xl">{item.title}</h3>
                <p className="work-status">
                  {item.status}
                </p>
                <p className="mt-6 text-base leading-8 text-slate-400">{item.problem}</p>
              </div>
              <div className="lg:pt-14">
                <p className="text-base leading-8 text-slate-200">{item.role}</p>
                <dl className="mt-6 grid gap-4 border-t border-white/10 pt-6">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-signal">Proof</dt>
                    <dd className="mt-2 text-sm leading-7 text-slate-300">{item.proof}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-signal">Learned</dt>
                    <dd className="mt-2 text-sm leading-7 text-slate-300">{item.outcome}</dd>
                  </div>
                </dl>
                {"href" in item ? (
                  <Link
                    href={item.href}
                    className="mt-6 inline-flex min-h-[44px] items-center gap-2 font-semibold text-mint underline decoration-mint/35 underline-offset-4 hover:decoration-mint"
                  >
                    {item.linkLabel} <ArrowIcon size={16} />
                  </Link>
                ) : null}
              </div>
            </article>
          ))}
        </div>

        {/* Compact teaser inside Selected work — not a seventh homepage section. */}
        <Link
          href="/projects/codebase-memory"
          className="mt-8 block rounded-xl border border-white/10 bg-white/[0.035] p-5 transition hover:border-mint/40 sm:p-6"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-mint">Engineering case study</p>
          <h3 className="mt-3 text-xl font-semibold text-white sm:text-2xl">Codebase Memory</h3>
          <p className="mt-2 max-w-2xl text-base leading-7 text-slate-300">
            Context that survives the next session. How a fresh coding agent locates relevant code, reuses a validated
            lesson, and notices when that lesson needs revalidation.
          </p>
          <span className="mt-4 inline-flex min-h-[44px] items-center gap-2 font-semibold text-mint">
            Read the case study <ArrowIcon size={16} />
          </span>
        </Link>

        {/* Career bridge. The five-stage arc lives on /background; reproducing it here was this
            page's largest duplication. One sentence and one link stand in for it. */}
        <p className="mt-10 max-w-3xl text-lg leading-9 text-slate-300">
          Fifteen years across enterprise integration, identity, container platforms, observability, and production
          AI shaped one operating principle: context must be current, traceable to sources, and safe to act on.
        </p>
        <Link
          href="/background"
          className="mt-4 inline-flex min-h-[44px] items-center gap-2 font-semibold text-mint underline decoration-mint/35 underline-offset-4 hover:decoration-mint"
        >
          See how the judgment formed <ArrowIcon size={16} />
        </Link>
      </Section>

      {/* 6 — SELECTED IDEAS. Four, as a reading sequence rather than a blog grid. */}
      <Section eyebrow="Selected ideas" title="Four arguments worth disagreeing with.">
        <ol className="max-w-4xl divide-y divide-white/10 border-y border-white/10">
          {homeArticles.slice(0, 4).map((article, i) => (
            <li key={article.slug}>
              <Link
                href={`/ideas/${article.slug}`}
                className="idea-row group sm:grid-cols-[auto_1fr]"
              >
                <span className="font-mono text-sm text-slate-500 sm:pt-1.5">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-mint">
                    {article.theme}
                  </span>
                  <span className="idea-title sm:text-2xl">
                    {article.title}
                  </span>
                  <span className="idea-dek">
                    {article.dek}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link href="/ideas" className="inline-flex min-h-[44px] items-center gap-2 font-semibold text-mint underline decoration-mint/35 underline-offset-4">
            All essays <ArrowIcon size={16} />
          </Link>
          <Link
            href="/patterns"
            className="inline-flex min-h-[44px] items-center gap-2 font-semibold text-mint underline decoration-mint/35 underline-offset-4 hover:decoration-mint"
          >
            The ten architecture patterns, in build order <ArrowIcon size={16} />
          </Link>
        </div>
      </Section>

      </div>

      {/* 7 — CLOSING INVITATION. One primary action. */}
      <section className="home-close paper-surface border-t border-white/10">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <h2 className="text-3xl font-semibold leading-tight text-white md:text-4xl">
            If you are putting agents near production, I would like to hear how it is going.
          </h2>
          <p className="mt-6 max-w-2xl text-lg leading-9 text-slate-300">
            A second opinion before putting an agent somewhere that matters. Building a production investigation
            loop. A conference or engineering forum. Hiring and collaboration conversations about production AI systems are welcome.
          </p>
          <p className="mt-5 max-w-2xl text-lg leading-9 text-slate-300">
            Telling me where the written model is wrong is the most useful thing you can do with it.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-5">
            <TrackedLink
              href="/contact"
              eventName="homepage_cta_click"
              eventProperties={{ cta: "start_a_conversation" }}
              className="inline-flex min-h-[48px] items-center gap-2 rounded bg-mint px-6 py-3 text-base font-semibold text-ink"
            >
              Start a conversation <ArrowIcon size={18} />
            </TrackedLink>

          </div>
        </div>
      </section>
    </div>
  );
}
