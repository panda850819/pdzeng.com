#!/usr/bin/env bash
set -euo pipefail
unset GITHUB_OUTPUT GITHUB_SHA

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
scope="${script_dir}/deploy-scope.sh"
fixture_root="$(mktemp -d)"
trap 'rm -rf "$fixture_root"' EXIT

mkdir -p "${fixture_root}/bin"
cat >"${fixture_root}/bin/gh" <<'EOF'
#!/usr/bin/env bash
printf '%s\n' "$*" >>"${FIXTURE}/calls"
case "$*" in
  *"/actions/workflows/deploy.yml/runs?"*) file="${FIXTURE}/runs.json" ;;
  *"/compare/"*) file="${FIXTURE}/compare.json" ;;
  *) echo "gh stub: unexpected call: $*" >&2; exit 1 ;;
esac
if [ ! -f "$file" ]; then
  echo "gh: Not Found (HTTP 404)" >&2
  exit 1
fi
cat "$file"
EOF
chmod +x "${fixture_root}/bin/gh"

export PATH="${fixture_root}/bin:${PATH}"
export GITHUB_REPOSITORY=owner/site
export HEAD_SHA=headsha

base_sha=basesha
success_runs="{\"total_count\":1,\"workflow_runs\":[{\"head_sha\":\"${base_sha}\",\"conclusion\":\"success\"}]}"

passed=0
failed=0
case_no=0

new_case() {
  case_no=$((case_no + 1))
  FIXTURE="${fixture_root}/case-${case_no}"
  export FIXTURE
  mkdir -p "$FIXTURE"
}

runs() { printf '%s' "$1" >"${FIXTURE}/runs.json"; }

compare() {
  local status="$1" files="$2"
  printf '{"status":"%s","files":%s}' "$status" "$files" >"${FIXTURE}/compare.json"
}

files_json() {
  local sep="" path
  printf '['
  for path in "$@"; do
    printf '%s{"filename":"%s","status":"modified"}' "$sep" "$path"
    sep=","
  done
  printf ']'
}

expect() {
  local name="$1" want_env="$2" want_reason="$3" output status out_file ok=1
  out_file="${FIXTURE}/github_output"
  : >"$out_file"
  set +e
  output="$(GITHUB_OUTPUT="$out_file" bash "$scope" 2>&1)"
  status=$?
  set -e
  [ "$status" = 0 ] || ok=0
  printf '%s\n' "$output" | grep -qx "env=${want_env}" || ok=0
  printf '%s\n' "$output" | grep -q "^reason=.*${want_reason}" || ok=0
  grep -qx "env=${want_env}" "$out_file" || ok=0
  [ "$(grep -c '^reason=' "$out_file")" = 1 ] || ok=0
  if [ -f "${FIXTURE}/compare.json" ]; then
    grep -qF "repos/owner/site/compare/${base_sha}...headsha" "${FIXTURE}/calls" || ok=0
  fi
  if [ "$ok" -eq 1 ]; then
    passed=$((passed + 1))
    printf 'ok   %s\n' "$name"
  else
    failed=$((failed + 1))
    printf 'FAIL %s (exit %s, want env=%s, reason ~ %s)\n%s\n' "$name" "$status" "$want_env" "$want_reason" "$output" \
      | sed '2,$s/^/     | /'
  fi
}

new_case
runs "$success_runs"
compare ahead "$(files_json content/writing-sources.json content/writing/a.md)"
expect "content-only push deploys without approval" content "all under content/"

new_case
runs "$success_runs"
compare identical '[]'
expect "identical to the last deploy deploys without approval" content "0 changed files"

new_case
runs "$success_runs"
compare ahead "$(files_json content/writing-sources.json lib/site-meta.ts)"
expect "content plus code needs approval" production "lib/site-meta.ts changed"

new_case
runs "$success_runs"
compare ahead "$(files_json .github/workflows/deploy.yml)"
expect "workflow change needs approval" production ".github/workflows/deploy.yml changed"

new_case
runs "$success_runs"
compare ahead '[{"filename":"content/x.ts","previous_filename":"lib/x.ts","status":"renamed"}]'
expect "code renamed into content/ needs approval" production "lib/x.ts changed"

new_case
runs "$success_runs"
compare ahead "$(files_json contentious/a.md)"
expect "content-like prefix is not content/" production "contentious/a.md changed"

new_case
runs '{"total_count":0,"workflow_runs":[]}'
expect "no prior successful deploy needs approval" production "no successful deploy"

new_case
expect "run list API error needs approval" production "could not list"

new_case
runs "$success_runs"
expect "compare API error needs approval" production "compare ${base_sha}...headsha failed"

new_case
runs "$success_runs"
compare diverged "$(files_json content/a.md)"
expect "diverged from the last deploy needs approval" production "is 'diverged'"

new_case
runs "$success_runs"
compare behind '[]'
expect "behind the last deploy needs approval" production "is 'behind'"

new_case
runs "$success_runs"
printf '{"status":"ahead"}' >"${FIXTURE}/compare.json"
expect "missing file list needs approval" production "no file list"

new_case
runs "$success_runs"
compare ahead "$(files_json $(seq -f 'content/writing/%g.md' 1 300))"
expect "300-file compare (truncated) needs approval" production "may be truncated"

new_case
runs "$success_runs"
compare ahead "$(files_json $(seq -f 'content/writing/%g.md' 1 299))"
expect "299 content files deploys without approval" content "299 changed files"

new_case
runs "$success_runs"
printf 'not json' >"${FIXTURE}/compare.json"
expect "unparseable compare needs approval" production "could not parse compare"

printf '\n%s passed, %s failed\n' "$passed" "$failed"
[ "$failed" -eq 0 ]
