#!/usr/bin/env bash
set -euo pipefail

RAW_EVENTS_GLOB="${RAW_EVENTS_GLOB:-fixtures/duckdb/raw/org_id=*/project_id=*/site_id=*/date=*/hour=*/*.ndjson}"
SQL_TEMPLATE="${SQL_TEMPLATE:-scripts/duckdb-event-summary.sql}"

if ! command -v duckdb >/dev/null 2>&1; then
	echo "duckdb CLI is required. Install DuckDB and retry." >&2
	exit 127
fi

duckdb -c "$(sed "s#__RAW_EVENTS_GLOB__#${RAW_EVENTS_GLOB//\\/\\\\}#g" "$SQL_TEMPLATE")"
