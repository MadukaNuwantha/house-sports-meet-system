-- Standings are computed from results, never stored. Years that only have totals
-- (year_summaries) are unioned in by the API.
CREATE VIEW v_standings AS
SELECT
  m.year,
  r.house_id,
  SUM(
    COALESCE(pr.points, 0) * CASE
      WHEN d.type = 'relay' THEN COALESCE((SELECT (value)::int FROM settings WHERE key = 'relay_multiplier'), 1)
      ELSE 1
    END
  )::int AS points,
  COUNT(*) FILTER (WHERE r.place = 1)::int AS gold,
  COUNT(*) FILTER (WHERE r.place = 2)::int AS silver,
  COUNT(*) FILTER (WHERE r.place = 3)::int AS bronze
FROM results r
JOIN events e ON e.id = r.event_id
JOIN meets m ON m.id = e.meet_id
JOIN event_defs d ON d.id = e.event_def_id
LEFT JOIN points_rules pr ON pr.place = r.place
GROUP BY m.year, r.house_id;
