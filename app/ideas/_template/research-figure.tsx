import { EDGE_TYPES, describeFigure, layoutFigure, type FigureData } from "./figure-model";

type Props = { figure: FigureData; number: number };

/** Server-rendered, data-driven figure: SVG, visible caption, and an equivalent table alternative. */
export function ResearchFigure({ figure, number }: Props) {
  const layout = layoutFigure(figure);
  const domId = `fig-${figure.id}`;
  const label = new Map(figure.nodes.map((n) => [n.id, n.label]));
  const usedTypes = [...new Set(figure.edges.map((e) => e.type))];
  const hasBasis = figure.edges.some((e) => e.basis);

  return (
    <figure className="editorial-figure research-figure" id={domId}>
      <svg
        className="research-diagram"
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        role="img"
        aria-labelledby={`${domId}-title`}
        aria-describedby={`${domId}-desc`}
      >
        <title id={`${domId}-title`}>{`Figure ${number}. ${figure.title}`}</title>
        <desc id={`${domId}-desc`}>{describeFigure(figure)}</desc>
        <defs>
          <marker id={`${domId}-arrow`} viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto">
            <path d="M0 1L10 5L0 9z" fill="var(--editorial-muted)" />
          </marker>
        </defs>
        <g aria-hidden="true">
          <g fill="none" stroke="var(--editorial-muted)">
            {layout.edges.map((e) => (
              <path
                key={`${e.from}-${e.type}-${e.to}`}
                d={e.d}
                strokeWidth={EDGE_TYPES[e.type].weight}
                strokeDasharray={EDGE_TYPES[e.type].dash || undefined}
                strokeLinecap="round"
                markerEnd={`url(#${domId}-arrow)`}
              />
            ))}
          </g>
          {layout.nodes.map((n) => (
            <g key={n.id} data-node={n.id}>
              <rect
                x={n.x}
                y={n.y}
                width={n.w}
                height={n.h}
                rx={n.kind === "artifact" ? 12 : 3}
                fill="var(--editorial-paper)"
                stroke={n.kind === "observation" ? "var(--editorial-ink)" : "var(--editorial-control)"}
                strokeWidth={n.kind === "observation" ? 2 : 1.5}
                strokeDasharray={n.kind === "hypothesis" ? "6 4" : n.kind === "missing-evidence" ? "2 3" : undefined}
              />
              {n.kind === "human" ? (
                <rect x={n.x + 3} y={n.y + 3} width={n.w - 6} height={n.h - 6} rx={2} fill="none" stroke="var(--editorial-control)" strokeWidth={1} />
              ) : null}
              <text x={n.x + n.w / 2} y={n.y + 16} textAnchor="middle" fontSize="12.5" fill="var(--editorial-link)" fontFamily="var(--editorial-mono)">
                {n.tag}
              </text>
              <text textAnchor="middle" fontSize="14" fill="currentColor">
                {n.lines.map((line, i) => (
                  <tspan key={line} x={n.x + n.w / 2} y={n.y + 16 + 17 * (i + 1)}>{line}</tspan>
                ))}
              </text>
            </g>
          ))}
          {layout.edges.map((e) => (
            <text
              key={`l-${e.from}-${e.type}-${e.to}`}
              x={e.labelX}
              y={e.labelY}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="12.5"
              fontFamily="var(--editorial-mono)"
              fill="var(--editorial-muted)"
              stroke="var(--editorial-paper)"
              strokeWidth="5"
              paintOrder="stroke"
              strokeLinejoin="round"
            >
              {e.short}
            </text>
          ))}
        </g>
      </svg>
      <figcaption>
        <strong>Figure {number}.</strong> {figure.caption}
      </figcaption>
      <p className="research-legend">
        Arrows point at the thing acted on. Line styles:{" "}
        {usedTypes.map((t, i) => (
          <span key={t}>
            {i ? "; " : ""}
            <span className="research-legend-term">{EDGE_TYPES[t].short}</span> means {EDGE_TYPES[t].label}
          </span>
        ))}
        .
      </p>
      <details className="research-alt">
        <summary>Text alternative for Figure {number}</summary>
        <table>
          <caption>Nodes in Figure {number}</caption>
          <thead>
            <tr><th scope="col">Node</th><th scope="col">Kind</th></tr>
          </thead>
          <tbody>
            {layout.nodes.map((n) => (
              <tr key={n.id}><th scope="row">{n.label}</th><td>{n.tag}</td></tr>
            ))}
          </tbody>
        </table>
        <table>
          <caption>Relationships in Figure {number}</caption>
          <thead>
            <tr>
              <th scope="col">From</th><th scope="col">Relationship</th><th scope="col">To</th>
              {hasBasis ? <th scope="col">Basis</th> : null}
            </tr>
          </thead>
          <tbody>
            {figure.edges.map((e) => (
              <tr key={`${e.from}-${e.type}-${e.to}`}>
                <th scope="row">{label.get(e.from)}</th>
                <td>{EDGE_TYPES[e.type].label}</td>
                <td>{label.get(e.to)}</td>
                {hasBasis ? <td>{e.basis ?? ""}</td> : null}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
