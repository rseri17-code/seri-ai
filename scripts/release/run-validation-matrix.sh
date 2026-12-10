#!/usr/bin/env bash
# Fail-closed validation matrix. Usage: run-validation-matrix.sh <output-dir>
# No network calls of its own (npm ci is NOT run; npm audit is the one npm
# command that contacts the registry and is recorded as such, see AUDIT note).
# Never short-circuits: every gate runs, every exit code is captured.
set -u
OUT="${1:-}"
[ -n "$OUT" ] || { echo "usage: $0 <output-dir>" >&2; exit 64; }
ROOT=$(git rev-parse --show-toplevel 2>/dev/null) || { echo "not a git repo" >&2; exit 65; }
cd "$ROOT" || exit 65

if [ -n "$(git status --porcelain --untracked-files=normal)" ]; then
  echo "REFUSED: working tree is dirty. Commit or stash first." >&2
  exit 66
fi
SHA=$(git rev-parse HEAD)
BRANCH=$(git rev-parse --abbrev-ref HEAD)
RUN="$OUT/$SHA"
mkdir -p "$RUN" || exit 67
command -v node >/dev/null && command -v npm >/dev/null || { echo "node/npm missing" >&2; exit 68; }
NODEV=$(node -v); NPMV=$(npm -v)
START=$(date -u +%Y-%m-%dT%H:%M:%SZ)

RESULTS="$RUN/.results.tsv"; : > "$RESULTS"
FAILED=0

# gate <name> <command...>: runs with own log, records exit code, never aborts.
gate() {
  name=$1; shift
  log="$RUN/$name.log"
  t0=$(date +%s)
  "$@" > "$log" 2>&1
  rc=$?
  t1=$(date +%s)
  printf '%s\t%s\t%s\t%s\n' "$name" "$rc" "$((t1 - t0))" "$name.log" >> "$RESULTS"
  [ "$rc" -eq 0 ] || FAILED=$((FAILED + 1))
  echo "gate $name rc=$rc"
}

has_script() { node -e 'process.exit((require("./package.json").scripts||{})[process.argv[1]]?0:1)' "$1"; }

# 1. dependency tree integrity (verifies lockfile install state; does not install)
gate npm-ls npm ls --all
# 2. audit (contacts registry; summary only). Gate fails on high/critical.
gate npm-audit npm audit --json
node -e '
const fs=require("fs");try{const j=JSON.parse(fs.readFileSync(process.argv[1],"utf8"));
fs.writeFileSync(process.argv[2],JSON.stringify(j.metadata&&j.metadata.vulnerabilities||{error:"no metadata"}))}
catch(e){fs.writeFileSync(process.argv[2],JSON.stringify({error:"unparseable audit output"}))}' \
  "$RUN/npm-audit.log" "$RUN/npm-audit-summary.json"
# 3. core gates
gate test npm test
gate lint npm run lint
if has_script typecheck; then gate typecheck npm run typecheck
elif [ -f tsconfig.json ]; then gate tsc npx --no-install tsc --noEmit
else echo "skip typecheck (no script/config)"; fi
gate build npm run build

# 4. standalone validators derived from package.json, excluding anything already
#    run by test/build chains' names above (those are re-run standalone on purpose
#    so each has its own receipt). Categories: rendered, performance, a11y,
#    security, publishing/discovery, public-safety.
LIST=$(node -e '
const s=require("./package.json").scripts||{};
const want=/^(validate:(rendered|performance|a11y|security|publishing|discovery|routes|links|deployment)|scan:public-safety|audit:security)$/;
console.log(Object.keys(s).filter(k=>want.test(k)).join(" "))')
for s in $LIST; do
  safe=$(printf '%s' "$s" | tr ':' '-')
  gate "script-$safe" npm run "$s"
done

# 5. receipt
node -e '
const fs=require("fs");
const [run,sha,branch,nodev,npmv,start]=process.argv.slice(1);
const rows=fs.readFileSync(run+"/.results.tsv","utf8").trim().split("\n").filter(Boolean).map(l=>{const [name,rc,secs,log]=l.split("\t");return {name,exit:+rc,seconds:+secs,log}});
let audit={};try{audit=JSON.parse(fs.readFileSync(run+"/npm-audit-summary.json","utf8"))}catch{}
const failed=rows.filter(r=>r.exit!==0).map(r=>r.name);
const rec={commit:sha,branch,node:nodev,npm:npmv,started:start,finished:new Date().toISOString(),
 audit_summary:audit,gates:rows,failed,verdict:failed.length?"FAIL":"PASS"};
fs.writeFileSync(run+"/receipt-"+sha+".json",JSON.stringify(rec,null,2)+"\n");
console.log("verdict",rec.verdict,"failed:",failed.join(",")||"none")' \
  "$RUN" "$SHA" "$BRANCH" "$NODEV" "$NPMV" "$START"
rm -f "$RESULTS"
[ "$FAILED" -eq 0 ] || exit 1
exit 0
