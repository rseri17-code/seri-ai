import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Operations Room | seri.ai",
  description: "Watch an investigation hold itself accountable: a synthetic production incident where every conclusion shows its evidence, contradictions stay visible, and nothing ships without a named person approving it.",
  alternates: { canonical: "/investigation-room" },
  openGraph: {
    title: "Operations Room | seri.ai",
    description: "Run a synthetic production incident where conclusions must show their evidence, contradictions stay visible, and no action ships without human approval.",
    url: "/investigation-room",
    type: "website"
  }
};

export default function InvestigationRoomLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8" aria-busy="true" aria-label="Loading the Operations Room">
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-panel">
        <div className="border-b border-white/10 bg-gradient-to-r from-signal/10 via-transparent to-mint/10 p-4 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-3">
              <div className="h-3 w-40 animate-pulse rounded bg-white/10" />
              <div className="h-7 w-72 animate-pulse rounded bg-white/10" />
              <div className="h-4 w-96 max-w-full animate-pulse rounded bg-white/10" />
            </div>
            <div className="h-10 w-28 animate-pulse rounded-lg bg-white/10" />
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <div className="h-11 w-28 animate-pulse rounded bg-mint/20" />
            <div className="h-11 w-36 animate-pulse rounded border border-white/15 bg-white/5" />
            <div className="h-11 w-24 animate-pulse rounded border border-white/15 bg-white/5" />
          </div>
        </div>
        <div className="grid lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,.55fr)]">
          <div className="space-y-3 border-b border-white/10 p-4 lg:border-b-0 lg:border-r lg:p-6">
            <div className="h-3 w-32 animate-pulse rounded bg-white/10" />
            <div className="h-24 animate-pulse rounded-xl border border-white/10 bg-white/[0.025]" />
            <div className="h-24 animate-pulse rounded-xl border border-white/10 bg-white/[0.025]" />
            <div className="h-24 animate-pulse rounded-xl border border-white/10 bg-white/[0.025]" />
          </div>
          <div className="space-y-5 p-4 lg:p-6">
            <div className="h-16 animate-pulse rounded-xl border border-white/10 bg-black/20" />
            <div className="h-40 animate-pulse rounded-xl border border-white/10 bg-black/20" />
            <div className="h-36 animate-pulse rounded-xl border border-white/10 bg-black/20" />
          </div>
        </div>
      </div>
    </div>
  );
}
