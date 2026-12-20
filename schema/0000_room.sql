CREATE TABLE campus_students (
  id INTEGER PRIMARY KEY CHECK(id BETWEEN 1 AND 100),
  token TEXT NOT NULL CHECK(length(token)=36),
  seen_ms INTEGER NOT NULL,
  move_ms INTEGER,
  pose BLOB CHECK(pose IS NULL OR (typeof(pose)='blob' AND length(pose)=10))
);

