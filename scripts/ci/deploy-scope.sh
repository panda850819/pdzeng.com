#!/usr/bin/env bash
set -euo pipefail

usage() {
  printf 'usage: deploy-scope.sh\n' >&2
  printf '  env GITHUB_REPOSITORY (owner/name), HEAD_SHA or GITHUB_SHA (commit to deploy)\n' >&2
  printf '  prints env=content|production and reason=...; appends both to the GITHUB_OUTPUT file when set\n' >&2
  exit 2
}

case "${1:-}" in
  "") ;;
  -h | --help) usage ;;
  *)
    printf 'deploy-scope: unknown argument: %s\n' "$1" >&2
    usage
    ;;
esac

repo="${GITHUB_REPOSITORY:-}"
head="${HEAD_SHA:-${GITHUB_SHA:-}}"
[ -n "$repo" ] && [ -n "$head" ] || usage

compare_file_limit=300

emit() {
  local out
  out="$(printf 'env=%s\nreason=%s\n' "$1" "$2")"
  printf '%s\n' "$out"
  if [ -n "${GITHUB_OUTPUT:-}" ]; then
    printf '%s\n' "$out" >>"$GITHUB_OUTPUT"
  fi
  exit 0
}

production() { emit production "$1"; }

runs="$(gh api "repos/${repo}/actions/workflows/deploy.yml/runs?branch=main&status=success&per_page=1")" \
  || production "could not list successful deploy runs"
base="$(printf '%s' "$runs" | jq -r '.workflow_runs[0].head_sha // empty')" \
  || production "could not parse the deploy run list"
[ -n "$base" ] || production "no successful deploy on main to diff from"

compare="$(gh api "repos/${repo}/compare/${base}...${head}")" \
  || production "compare ${base}...${head} failed"
status="$(printf '%s' "$compare" | jq -r '.status // empty')" \
  || production "could not parse compare ${base}...${head}"
case "$status" in
  ahead | identical) ;;
  *) production "compare ${base}...${head} is '${status}', not ahead of the last deploy" ;;
esac

count="$(printf '%s' "$compare" | jq -e '.files | arrays | length')" \
  || production "compare ${base}...${head} has no file list"
[ "$count" -lt "$compare_file_limit" ] \
  || production "compare lists ${count} files, the API cap is ${compare_file_limit}; the list may be truncated"

outside="$(printf '%s' "$compare" \
  | jq -r '[.files[] | .filename, (.previous_filename // empty) | select(startswith("content/") | not)] | first // empty')" \
  || production "could not parse the changed files"
[ -z "$outside" ] || production "${outside} changed since the last deploy ${base}"

emit content "${count} changed files since the last deploy ${base}, all under content/"
