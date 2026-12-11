/**
 * Data model, validation, layout and text alternative for architectural figures.
 *
 * Nodes and typed edges are data. The SVG and the table alternative are both derived from the same
 * data, so they cannot drift apart. Pure TypeScript, no React, so it can be validated in scripts.
 *
 * Edge types mirror relationships stated in OPERATIONAL_INTELLIGENCE_REFERENCE_ARCHITECTURE_V1.md:
 * layer inputs ("reads-from"), decision packets that carry evidence ("cites"), approval boundaries
 * ("requires-approval"), hypotheses and evidence relationships ("explains", "requires"), and memory
 * that derives from reviewed decisions ("derives-from").
 */

export const NODE_KINDS = {
  source: "Source",
  layer: "Layer",
  artifact: "Artifact",
  human: "Human",
  observation: "Observation",
  hypothesis: "Hypothesis",
  "missing-evidence": "Missing evidence"
} as const;
export type NodeKind = keyof typeof NODE_KINDS;

export const EDGE_TYPES = {
  "reads-from": { label: "reads from", short: "reads", dash: "", weight: 1.5 },
  cites: { label: "cites", short: "cites", dash: "1.5 4.5", weight: 2 },
  "requires-approval": { label: "requires approval from", short: "approval", dash: "", weight: 3.5 },
  explains: { label: "is a candidate explanation for", short: "explains", dash: "7 4", weight: 1.5 },
  requires: { label: "requires evidence from", short: "requires", dash: "9 3 2 3", weight: 1.5 },
  "derives-from": { label: "derives from", short: "derives", dash: "14 4", weight: 1.5 }
} as const;
export type EdgeType = keyof typeof EDGE_TYPES;

export type FigureNode = {
  id: string;
  label: string;
  kind: NodeKind;
  /** Layout hint: 0 is the top row. Ranks must be consecutive, at most two nodes per rank. */
  rank: number;
};

export type FigureEdge = {
  from: string;
  to: string;
  type: EdgeType;
  /** Where the relationship is stated, for example "Reference architecture 4.4". Shown in the table. */
  basis?: string;
};

export type FigureData = {
  id: string;
  /** Short name, becomes the SVG <title>. */
  title: string;
  /** Visible caption without the "Figure N." prefix. */
  caption: string;
  nodes: FigureNode[];
  edges: FigureEdge[];
};

const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const VB_W = 360;
export const NODE_W = 130;
const NODE_GAP = 8;
const WRAP_CHARS = 15;
const LINE_H = 17;
const TAG_H = 17;
const PAD_Y = 9;
const RANK_GAP = 62;
const MARGIN_Y = 10;
const LANE_X = { left: 22, right: VB_W - 22 } as const;
const LANE_LABEL_MAX_CHARS = 6;

export function validateFigure(fig: FigureData): string[] {
  const errors: string[] = [];
  const at = `figure "${fig.id}"`;
  if (!ID.test(fig.id)) errors.push(`${at}: id must be kebab-case`);
  if (!fig.title.trim()) errors.push(`${at}: title is required`);
  if (!fig.caption.trim()) errors.push(`${at}: caption is required`);
  const ids = new Set<string>();
  for (const n of fig.nodes) {
    if (!ID.test(n.id)) errors.push(`${at}: node id "${n.id}" must be kebab-case`);
    if (ids.has(n.id)) errors.push(`${at}: duplicate node id "${n.id}"`);
    ids.add(n.id);
    if (!n.label.trim()) errors.push(`${at}: node "${n.id}" needs a label`);
    if (!(n.kind in NODE_KINDS)) errors.push(`${at}: node "${n.id}" has unknown kind "${n.kind}"`);
    if (!Number.isInteger(n.rank) || n.rank < 0) errors.push(`${at}: node "${n.id}" rank must be a non-negative integer`);
    for (const word of n.label.split(/\s+/)) {
      if (word.length > WRAP_CHARS) errors.push(`${at}: node "${n.id}" word "${word}" exceeds ${WRAP_CHARS} characters`);
    }
  }
  if (fig.nodes.length < 2) errors.push(`${at}: needs at least two nodes`);
  const seen = new Set<string>();
  for (const e of fig.edges) {
    if (!ids.has(e.from)) errors.push(`${at}: edge from unknown node "${e.from}"`);
    if (!ids.has(e.to)) errors.push(`${at}: edge to unknown node "${e.to}"`);
    if (e.from === e.to) errors.push(`${at}: self edge on "${e.from}"`);
    if (!(e.type in EDGE_TYPES)) errors.push(`${at}: unknown edge type "${e.type}"`);
    const key = `${e.from}>${e.type}>${e.to}`;
    if (seen.has(key)) errors.push(`${at}: duplicate edge ${key}`);
    seen.add(key);
  }
  if (fig.edges.length < 1) errors.push(`${at}: needs at least one edge`);
  const ranks = [...new Set(fig.nodes.map((n) => n.rank))].sort((a, b) => a - b);
  ranks.forEach((r, i) => {
    if (r !== i) errors.push(`${at}: ranks must be consecutive from 0 (missing ${i})`);
  });
  for (const r of ranks) {
    if (fig.nodes.filter((n) => n.rank === r).length > 2) errors.push(`${at}: rank ${r} holds more than two nodes`);
  }
  return errors;
}

export function wrapLabel(label: string): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of label.trim().split(/\s+/)) {
    if (line && `${line} ${word}`.length > WRAP_CHARS) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export type PlacedNode = FigureNode & { x: number; y: number; w: number; h: number; lines: string[]; tag: string };
export type PlacedEdge = FigureEdge & {
  d: string;
  labelX: number;
  labelY: number;
  short: string;
};
export type FigureLayout = { width: number; height: number; nodes: PlacedNode[]; edges: PlacedEdge[] };

const r1 = (n: number) => Math.round(n * 10) / 10;

export function layoutFigure(fig: FigureData): FigureLayout {
  const errors = validateFigure(fig);
  if (errors.length) throw new Error(errors.join("; "));
  const at = `figure "${fig.id}"`;

  const byRank = new Map<number, FigureNode[]>();
  for (const n of fig.nodes) byRank.set(n.rank, [...(byRank.get(n.rank) ?? []), n]);
  const rankCount = byRank.size;

  const placed = new Map<string, PlacedNode>();
  const index = new Map<string, number>();
  let y = MARGIN_Y;
  for (let r = 0; r < rankCount; r += 1) {
    const row = byRank.get(r) ?? [];
    const wrapped = row.map((n) => wrapLabel(n.label));
    const h = TAG_H + Math.max(...wrapped.map((l) => l.length)) * LINE_H + PAD_Y * 2 - 4;
    const total = row.length * NODE_W + (row.length - 1) * NODE_GAP;
    row.forEach((n, i) => {
      placed.set(n.id, {
        ...n,
        x: (VB_W - total) / 2 + i * (NODE_W + NODE_GAP),
        y,
        w: NODE_W,
        h,
        lines: wrapped[i] ?? [],
        tag: NODE_KINDS[n.kind]
      });
      index.set(n.id, i);
    });
    y += h + (r < rankCount - 1 ? RANK_GAP : 0);
  }
  const height = y + MARGIN_Y;
  const cx = (n: PlacedNode) => n.x + n.w / 2;

  // Pass 1: collect anchors per node side so several edges on one side are spread and ordered.
  type Side = "top" | "bottom";
  const sideEdges = new Map<string, { edge: FigureEdge; other: PlacedNode }[]>();
  const push = (nodeId: string, side: Side, edge: FigureEdge, other: PlacedNode) => {
    const key = `${nodeId}:${side}`;
    sideEdges.set(key, [...(sideEdges.get(key) ?? []), { edge, other }]);
  };
  for (const e of fig.edges) {
    const a = placed.get(e.from) as PlacedNode;
    const b = placed.get(e.to) as PlacedNode;
    const dr = Math.abs(a.rank - b.rank);
    if (dr === 0) throw new Error(`${at}: same-rank edge ${e.from} to ${e.to} is not supported, change a rank`);
    if (dr === 1) {
      push(a.id, a.rank < b.rank ? "bottom" : "top", e, b);
      push(b.id, a.rank < b.rank ? "top" : "bottom", e, a);
    }
  }
  const anchorX = (node: PlacedNode, side: Side, edge: FigureEdge): number => {
    const list = (sideEdges.get(`${node.id}:${side}`) ?? []).slice().sort((p, q) => cx(p.other) - cx(q.other));
    const i = list.findIndex((item) => item.edge === edge);
    return r1(node.x + (node.w * (i + 1)) / (list.length + 1));
  };

  const usedLane = new Set<string>();
  const sideOffset = new Map<string, number>();
  const edges: PlacedEdge[] = fig.edges.map((e) => {
    const a = placed.get(e.from) as PlacedNode;
    const b = placed.get(e.to) as PlacedNode;
    const meta = EDGE_TYPES[e.type];
    const dr = Math.abs(a.rank - b.rank);
    if (dr === 1) {
      const down = a.rank < b.rank;
      const x1 = anchorX(a, down ? "bottom" : "top", e);
      const x2 = anchorX(b, down ? "top" : "bottom", e);
      const y1 = down ? a.y + a.h : a.y;
      const y2 = down ? b.y : b.y + b.h;
      const ym = (y1 + y2) / 2;
      return {
        ...e,
        short: meta.short,
        d: `M${x1} ${r1(y1)}C${x1} ${r1(ym)} ${x2} ${r1(ym)} ${x2} ${r1(y2)}`,
        labelX: r1((x1 + x2) / 2),
        labelY: r1(ym)
      };
    }
    // Skip-rank edge: leave from an outer side, run down a margin lane, enter the other outer side.
    if (meta.short.length > LANE_LABEL_MAX_CHARS) {
      throw new Error(`${at}: edge type "${e.type}" label is too wide for a margin lane`);
    }
    const free = (n: PlacedNode, side: "left" | "right") =>
      side === "left" ? index.get(n.id) === 0 : index.get(n.id) === (byRank.get(n.rank)?.length ?? 1) - 1;
    const side = (["left", "right"] as const).find((s) => free(a, s) && free(b, s) && !usedLane.has(s));
    if (!side) throw new Error(`${at}: no free margin lane for edge ${e.from} to ${e.to} (one skip-rank edge per side)`);
    usedLane.add(side);
    const laneX = LANE_X[side];
    const edgeX = (n: PlacedNode) => (side === "left" ? n.x : n.x + n.w);
    const offset = (n: PlacedNode) => {
      const key = `${n.id}:${side}`;
      const k = sideOffset.get(key) ?? 0;
      sideOffset.set(key, k + 1);
      return k * 10;
    };
    const ya = a.y + a.h / 2 + offset(a);
    const yb = b.y + b.h / 2 + offset(b);
    return {
      ...e,
      short: meta.short,
      d: `M${edgeX(a)} ${r1(ya)}L${laneX} ${r1(ya)}L${laneX} ${r1(yb)}L${edgeX(b)} ${r1(yb)}`,
      labelX: laneX,
      labelY: r1((ya + yb) / 2)
    };
  });

  return { width: VB_W, height: r1(height), nodes: [...placed.values()], edges };
}

/** Plain-language rendition of every relationship, used for <desc> and the table alternative. */
export function describeFigure(fig: FigureData): string {
  const label = new Map(fig.nodes.map((n) => [n.id, n.label]));
  const sentences = fig.edges.map((e) => `${label.get(e.from)} ${EDGE_TYPES[e.type].label} ${label.get(e.to)}.`);
  return `${fig.nodes.length} nodes and ${fig.edges.length} relationships. ${sentences.join(" ")}`;
}
