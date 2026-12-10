export function CausalGraphFigure() {
  return (
    <figure className="editorial-figure">
      <svg
        className="editorial-diagram"
        viewBox="0 0 320 252"
        role="img"
        aria-labelledby="causal-graph-title"
        aria-describedby="causal-graph-description"
      >
        <title id="causal-graph-title">Consider a hypothetical incident.</title>
        <desc id="causal-graph-description">
          Trace context was lost between the gateway and the queue. Either the database is failing and
          the frontend inherits the errors, or frontend retries are driving enough downstream work to
          exhaust the service&apos;s connection pool.
        </desc>
        <g aria-hidden="true">
          <g fill="none" stroke="var(--editorial-control)" strokeWidth="1.5">
            <rect x="18" y="45" width="103" height="42" rx="3" />
            <rect x="199" y="45" width="103" height="42" rx="3" />
            <path d="M121 66h78" strokeDasharray="4 4" />
            <path d="M160 111v29H84v21m76-21h76v21" />
            <rect x="12" y="161" width="144" height="78" rx="3" />
            <rect x="164" y="161" width="144" height="78" rx="3" />
          </g>
          <g fill="currentColor" fontSize="15" textAnchor="middle">
            <text x="160" y="24" fill="var(--editorial-link)">Trace context was lost</text>
            <text x="70" y="72">gateway</text>
            <text x="250" y="72">queue</text>
            <text x="160" y="106" fill="var(--editorial-link)">two explanations</text>
            <text x="84" y="196">
              <tspan x="84">database is failing</tspan>
            </text>
            <text x="236" y="187">
              <tspan x="236">frontend retries</tspan>
              <tspan x="236" dy="21">exhaust the</tspan>
              <tspan x="236" dy="21">connection pool</tspan>
            </text>
          </g>
        </g>
      </svg>
      <figcaption>Timing narrows the hypotheses. It doesn&apos;t establish the cause.</figcaption>
    </figure>
  );
}
