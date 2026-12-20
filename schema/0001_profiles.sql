CREATE TABLE campus_profiles (
 device TEXT PRIMARY KEY, name TEXT NOT NULL, data TEXT NOT NULL, rev INTEGER NOT NULL DEFAULT 0,
 quiz INTEGER, meal INTEGER
);
--> statement-breakpoint
CREATE INDEX quiz_board ON campus_profiles (quiz DESC, name);
--> statement-breakpoint
CREATE INDEX meal_board ON campus_profiles (meal DESC, name);
--> statement-breakpoint
CREATE TABLE campus_chat (
 id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, name TEXT NOT NULL, message TEXT NOT NULL
);
--> statement-breakpoint
ALTER TABLE campus_students ADD COLUMN device TEXT;
