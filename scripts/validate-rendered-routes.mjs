import fs from "node:fs";
import path from "node:path";
import { htmlDirectories, prerenderedHtml } from "./lib-build-artifacts.mjs";

const root = process.cwd();
const siteUrl = "https://seri-ai.vercel.app";
const errors = [];

const routeContracts = [
  {
    route: "/",
    file: "index.html",
    maxBytes: 110_000,
    // Repointed 2026-08-30 for the homepage redesign. Rendered-HTML assertions for the seven
    // ruled sections, checked against the built page rather than the source.
    required: [
      "Architecting Intelligence",
      "I build evidence-grounded AI systems for enterprise operations.",
      "Ravikanth Seri",
      "Production AI systems",
      "enterprise SRE investigation",
      "Enter the Operations Room",
      "Read the research",
      // The 2026-10-27 homepage thesis update frames the failure through coherence.
      "Intelligence can be distributed.",
      "Operational understanding cannot be fragmented.",
      "Authorized Misfire",
      "time-aware understanding of system state, dependencies, evidence, and business consequences",
      "connects distributed evidence through shared operational context",
      "The Operations Room",
      "OI-ROOM-001",
      "Three bodies of work.",
      // Repointed 2026-08-30: the five-stage arc became a one-sentence bridge; /background owns it.
      "Fifteen years across enterprise integration",
      "Four arguments worth disagreeing with.",
      "Start a conversation",
      "That system stays private",
      "who owns the failing thing",
      "investigates production outages that way",
      "separate work you can inspect",
      "Codebase Memory",
      "Context that survives the next session.",
      "Read the case study",
      "30-second map",
      "A path through the work",
      "Context Acquisition Tax",
      "permitted to take on context it should not have trusted",
      "shared store",
      "Staff or Principal conversations"
    ],
    before: [
      ["Architecting Intelligence", "I build evidence-grounded AI systems for enterprise operations."],
      // A mobile visitor reaches an action before the page starts explaining itself.
      ["Read the research", "Enter the Operations Room"],
      ["Enter the Operations Room", "The failure I design against"],
      ["Read the research", "The failure I design against"],
      ["Enter the Operations Room", "Fifteen years across enterprise integration"],
      // Ruled section order, asserted end to end on the rendered page.
      ["I build evidence-grounded AI systems for enterprise operations.", "The failure I design against"],
      ["30-second map", "Start here"],
      ["Start here", "The failure I design against"],
      ["The failure I design against", "The Operations Room"],
      ["The Operations Room", "Three bodies of work."],
      ["Three bodies of work.", "Read the case study"],
      ["Read the case study", "Fifteen years across enterprise integration"],
      ["Fifteen years across enterprise integration", "Four arguments worth disagreeing with."],
      ["Four arguments worth disagreeing with.", "Start a conversation"]
    ]
  },
  {
    route: "/framework",
    file: "framework.html",
    maxBytes: 190_000,
    required: [
      "Enterprise Context Layer",
      "Context Acquisition Tax",
      "Harness over model",
      "Shared operational reasoning",
      "Evidence posture",
      "Why this needs to be a layer rather than a feature.",
      "More data is not more understanding",
      "Humans remain accountable",
      "Falsification",
      "Architecture map",
      "Building now",
      "Where this is headed",
      "Ten-layer filing system at a glance",
      "On this page",
      "the cost of reconstructing who owns this",
      "an action the system was permitted to take"
    ],
    before: [
      ["Why this needs to be a layer rather than a feature.", "Evidence posture"],
      ["Evidence posture", "Falsification"]
    ]
  },
  {
    route: "/investigation-room",
    file: "investigation-room.html",
    maxBytes: 260_000,
    // The initial HTML includes a complete fixture-backed run summary for accessibility, reduced
    // motion, and no-JS use. Runtime state guarantees live in validate-sre-reference-run.mjs.
    required: [
      "Operations Room for decisions you can inspect",
      "Synthetic Reference Run",
      "OI-ROOM-001",
      "Play",
      "Step",
      "Reset",
      "MCP request · logs",
      "MCP request · metrics",
      "MCP request · traces",
      "MCP request · topology + ownership",
      "MCP request · recent change",
      "MCP request · approved similar cases",
      "Contradiction received",
      "Evaluation gate blocks recommendation",
      "Decision packet becomes reviewable",
      "Operator decision packet",
      "Operational Memory",
      "No outcome stored. Review is required before promotion."
    ],
    before: [
      ["MCP request · logs", "Evaluation gate blocks recommendation"],
      ["Evaluation gate blocks recommendation", "Decision packet becomes reviewable"],
      ["Decision packet becomes reviewable", "Operator decision packet"],
      ["Operator decision packet", "Operational Memory"]
    ],
  },
  {
    route: "/work",
    file: "work.html",
    maxBytes: 195_000,
    required: [
      "What I have actually shipped.",
      "Operating arc",
      "Architecture judgment",
      "Constraints the architecture preserves.",
      "Start with operational evidence before model reasoning.",
      "Treat AI action as governed execution, not autonomous heroics.",
      // Repointed 2026-09-08: the repeated opening repository paragraph was consolidated into the
      // ruled three-part proof block. Assert that the ownership, evidence, privacy, and flagship
      // path actually render instead of pinning deleted prose.
      "What I owned",
      "What you can inspect",
      "What stays private",
      "Open the Operations Room",
      "Sentinalai",
      "Employer systems, internal implementation, confidential data, and unpublished metrics remain private by design.",
      "GitHub",
      "LinkedIn",
      "owned every stage",
      "Codebase Memory",
      "A path through the work",
      "Proves:"
    ]
  },
  {
    route: "/background",
    file: "background.html",
    maxBytes: 150_000,
    // Repointed 2026-08-30 for the background rebuild: the six ruled sections, the approved scale
    // signals, and the closing line, asserted against the built page.
    required: [
      "Where the thesis comes from.",
      "15+ years",
      "AIOps Lead Architect",
      "Building evidence-grounded AI systems for enterprise operations.",
      "How the judgment formed.",
      "Container platforms and observability",
      "The roles behind it.",
      "enterprise SRE investigation agent from thesis to production",
      "120+ enterprise applications",
      "What I build now.",
      "Four invariants, and what breaks without them.",
      "Where to look next.",
      "Ravikanth Seri",
      "Operational Intelligence"
    ],
    before: [
      ["Where the thesis comes from.", "How the judgment formed."],
      ["How the judgment formed.", "The roles behind it."],
      ["The roles behind it.", "What I build now."],
      ["What I build now.", "Four invariants, and what breaks without them."],
      ["Four invariants, and what breaks without them.", "Where to look next."]
    ]
  },
  {
    route: "/resume",
    file: "resume.html",
    maxBytes: 180_000,
    // Repointed 2026-08-31: /resume dropped eight sections other routes own. It now asserts the
    // verifiable record and the printable path, plus the lead identity a recruiter reads first.
    required: [
      "Ravikanth Seri",
      "AIOps Lead Architect",
      "15+ years in enterprise engineering",
      "Impact ledger",
      "Strengths",
      "Public proof",
      "Architecture highlights",
      "Core skills",
      "Education and certifications",
      "Download resume",
      "120+ enterprise applications"
    ]
  },
  {
    route: "/now",
    file: "now.html",
    maxBytes: 175_000,
    required: [
      "What Ravikanth is actively building and thinking through.",
      "Research ledger",
      "What Ravikanth is trying to prove next.",
      "Can operational agents preserve evidence quality under incident pressure?",
      "What is the minimum replay record required before an AI recommendation is trusted?",
      "Can transaction journeys become the shared unit of AI-native operations?",
      "Where should human approval sit in governed operational AI?",
      "Would change the model",
      "Builder ledger",
      "Proof loop"
    ],
    before: [
      ["Research ledger", "Builder ledger"],
      ["Builder ledger", "Proof loop"]
    ]
  },
  {
    route: "/wiki/operational-intelligence-canonical-doctrine",
    file: "wiki/operational-intelligence-canonical-doctrine.html",
    maxBytes: 260_000,
    required: [
      "Operational Intelligence Doctrine",
      "Operational Intelligence is not a replacement",
      "Ten-layer framework",
      "OI-ROOM-001",
      "Glossary"
    ]
  },
  {
    route: "/ideas/oi-room-001-control-comparison",
    file: "ideas/oi-room-001-control-comparison.html",
    maxBytes: 220_000,
    required: [
      "OI-ROOM-001 Control Comparison",
      "Reviewer worksheet",
      "Scoring dimensions",
      "Falsification checks",
      "Dashboard-only",
      "Chatbot-only",
      "Ticket-only"
    ],
    before: [["Reviewer worksheet", "Version history"]]
  },
  {
    route: "/projects/codebase-memory",
    file: "projects/codebase-memory.html",
    maxBytes: 220_000,
    required: [
      "Codebase Memory",
      "Context that survives the next session.",
      "Each new coding agent rediscovers",
      "Code graph",
      "Engineering memory",
      "Freshness checks",
      "Verification",
      "Illustrative example",
      "Source unchanged",
      "Revalidation required",
      "Source freshness is not behavioral correctness",
      "Structural discovery",
      "Task-specific capability guides",
      "Bounded fresh-agent testing",
      "does not autonomously repair",
      "does not claim measured token savings"
    ],
    before: [
      ["Context that survives the next session.", "Four connected ideas"],
      ["Code graph", "Engineering memory"],
      ["Engineering memory", "Freshness checks"],
      ["Freshness checks", "Verification"],
      ["Illustrative example", "Source freshness is not behavioral correctness"],
      ["Source freshness is not behavioral correctness", "What this does not claim"]
    ]
  }
];

function expect(condition, message) {
  if (!condition) errors.push(message);
}

function htmlText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, "\"")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function metadataContent(html, selector) {
  const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`<(?:meta|link)[^>]+${escapedSelector}[^>]+>`, "i");
  const tag = html.match(pattern)?.[0] ?? "";
  return tag.match(/(?:href|content)="([^"]+)"/)?.[1] ?? "";
}

if (!htmlDirectories.some((directory) => fs.existsSync(directory))) {
  errors.push("Build HTML directories are missing. Run next build before rendered-route validation.");
} else {
  for (const contract of routeContracts) {
    const file = prerenderedHtml(contract.file);
    expect(fs.existsSync(file), `${contract.route}: missing prerendered artifact ${path.relative(root, file)}`);
    if (!fs.existsSync(file)) {
      continue;
    }

    const raw = fs.readFileSync(file, "utf8");
    const text = htmlText(raw);
    const size = fs.statSync(file).size;
    const canonicalPath = contract.canonicalPath ?? contract.route;
    const expectedCanonical = canonicalPath === "/" ? siteUrl : `${siteUrl}${canonicalPath}`;
    const canonical = metadataContent(raw, `rel="canonical"`);
    const ogUrl = metadataContent(raw, `property="og:url"`);
    expect(size <= contract.maxBytes, `${contract.route}: rendered HTML is ${size} bytes, above ${contract.maxBytes} byte budget`);
    expect(canonical === expectedCanonical, `${contract.route}: expected canonical ${expectedCanonical}, found ${canonical || "none"}`);
    expect(ogUrl === expectedCanonical, `${contract.route}: expected og:url ${expectedCanonical}, found ${ogUrl || "none"}`);

    for (const required of contract.required) {
      expect(text.includes(required), `${contract.route}: rendered HTML missing "${required}"`);
    }

    if (contract.route === "/") {
      expect(raw.includes("AIOps Lead Architect"), "/: JSON-LD jobTitle must be AIOps Lead Architect");
      expect(!raw.includes('"url":""'), "/: JSON-LD must not emit an empty url");
      expect(!raw.includes("data-ask-dock"), "/: homepage must not mount the floating Ask pill");
    }

    for (const [first, second] of contract.before ?? []) {
      const firstIndex = text.indexOf(first);
      const secondIndex = text.indexOf(second);
      expect(firstIndex >= 0 && secondIndex >= 0 && firstIndex < secondIndex, `${contract.route}: expected "${first}" to appear before "${second}"`);
    }

    for (const banned of [
      "This assistant should answer in Ravikanth",
      "demo version",
      "Lorem ipsum",
      "TODO:",
      "FIXME:"
    ]) {
      expect(!text.includes(banned), `${contract.route}: rendered HTML contains banned placeholder or defensive copy "${banned}"`);
    }
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`Validated rendered production contracts for ${routeContracts.length} critical routes.`);
