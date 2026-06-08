-- DuckDB summary for YYBC GrowthOS Lite raw NDJSON event lake.
-- The shell wrapper replaces __RAW_EVENTS_GLOB__ with a local glob, for example:
-- fixtures/duckdb/raw/org_id=*/project_id=*/site_id=*/date=*/hour=*/*.ndjson

WITH events AS (
	SELECT *
	FROM read_json_auto('__RAW_EVENTS_GLOB__', union_by_name = true, filename = true)
)
SELECT
	COALESCE(projectId, regexp_extract(filename, 'project_id=([^/]+)', 1)) AS project_id,
	COALESCE(siteId, regexp_extract(filename, 'site_id=([^/]+)', 1)) AS site_id,
	COALESCE(CAST(date_trunc('day', CAST(occurredAt AS TIMESTAMP)) AS VARCHAR), regexp_extract(filename, 'date=([^/]+)', 1)) AS event_date,
	type,
	count(*) AS events
FROM events
GROUP BY 1, 2, 3, 4
ORDER BY event_date, project_id, site_id, type;
