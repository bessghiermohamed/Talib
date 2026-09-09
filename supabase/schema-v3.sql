-- ===================================================
-- طالب | Talib - Supabase Schema v3 (Treatment)
-- Fixes found during the 2026-09-10 code review.
-- Run this AFTER schema.sql + schema-v2.sql in the Supabase SQL Editor.
-- Fully idempotent: safe to re-run.
-- ===================================================

-- ---------------------------------------------------
-- 1. UserProfile: reconcile the table with the code
--
-- The auth code (register/login) inserts/reads `name`, `department`,
-- `year` and stores the password in `passwordHash`. schema-v2 only
-- defined `passwordHash` (no name/department/year), so a clean v2
-- install made registration FAIL (missing column) while the API also
-- expected a legacy `password` column that was never declared.
-- ---------------------------------------------------

ALTER TABLE "UserProfile" ADD COLUMN IF NOT EXISTS "name" TEXT;
ALTER TABLE "UserProfile" ADD COLUMN IF NOT EXISTS "department" TEXT;
ALTER TABLE "UserProfile" ADD COLUMN IF EXISTS "year" INTEGER;
ALTER TABLE "UserProfile" ADD COLUMN IF EXISTS "groupId" TEXT REFERENCES "Group"("id") ON DELETE SET NULL;

-- Keep legacy plaintext logins working: copy any pre-existing
-- `password` values into `passwordHash` is NOT done here (the app
-- upgrades them transparently on the first successful login instead).

-- Case-insensitive uniqueness for email / username (the app now
-- lowercases emails before every lookup, preventing 'A@x.dz' vs
-- 'a@x.dz' duplicate accounts).
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_userprofile_email_lower') THEN
    CREATE UNIQUE INDEX "idx_userprofile_email_lower" ON "UserProfile" (lower("email"));
  END IF;
EXCEPTION WHEN others THEN
  RAISE NOTICE 'Could not create lower(email) unique index: % — resolve duplicate emails first.', SQLERRM;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_userprofile_username_lower') THEN
    CREATE UNIQUE INDEX "idx_userprofile_username_lower" ON "UserProfile" (lower("username"));
  END IF;
EXCEPTION WHEN others THEN
  RAISE NOTICE 'Could not create lower(username) unique index: % — resolve duplicate usernames first.', SQLERRM;
END $$;

-- Updated-at trigger (kept in sync with updatedAt column semantics)
CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN
  NEW."updatedAt" = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_userprofile_updated_at ON "UserProfile";
CREATE TRIGGER trg_userprofile_updated_at BEFORE UPDATE ON "UserProfile"
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------
-- 2. RLS hardening: remove the world-write escape hatch
--
-- schema.sql and schema-v2.sql created "Admin full" policies with
-- USING (true) WITH CHECK (true) on EVERY table. Because the app
-- authenticates with its own UserProfile table (not Supabase Auth),
-- auth.uid() is always NULL — the ONLY reason the app could write at
-- all was these policies. Net effect: anyone holding the PUBLIC anon
-- key could read every UserProfile row (including plaintext
-- passwords) and freely modify or delete ALL data.
--
-- The service role key bypasses RLS entirely and does NOT need these
-- policies. The server now uses SUPABASE_SERVICE_ROLE_KEY for all
-- privileged operations, so the blanket policies can be dropped.
-- ---------------------------------------------------

DROP POLICY IF EXISTS "Admin full" ON "UserProfile";
DROP POLICY IF EXISTS "Admin full" ON "SupervisionScope";
DROP POLICY IF EXISTS "Admin full" ON "Notification";
DROP POLICY IF EXISTS "Admin full" ON "Poll";
DROP POLICY IF EXISTS "Admin full" ON "PollVote";
DROP POLICY IF EXISTS "Admin full" ON "Bookmark";
DROP POLICY IF EXISTS "Admin full" ON "StudentNote";
DROP POLICY IF EXISTS "Admin full" ON "ContentReport";
DROP POLICY IF EXISTS "Admin full" ON "AttendanceEntry";
DROP POLICY IF EXISTS "Admin full" ON "CalendarEvent";
DROP POLICY IF EXISTS "Admin full" ON "Subject";
DROP POLICY IF EXISTS "Admin full" ON "Lecture";
DROP POLICY IF EXISTS "Admin full" ON "Assignment";
DROP POLICY IF EXISTS "Admin full" ON "Exam";
DROP POLICY IF EXISTS "Admin full" ON "Announcement";
DROP POLICY IF EXISTS "Admin full" ON "ScheduleEntry";
DROP POLICY IF EXISTS "Admin full" ON "Student";
DROP POLICY IF EXISTS "Admin full" ON "Grade";
DROP POLICY IF EXISTS "Admin full" ON "File";
DROP POLICY IF EXISTS "Admin full" ON "Group";

-- ---------------------------------------------------
-- 3. Supabase-Auth policies are dead weight in this app
--
-- The app performs custom authentication against UserProfile; it never
-- signs in through Supabase Auth, so every policy keyed on auth.uid()
-- can never match. Remove them to avoid implying protections that do
-- not exist (defense-in-depth relies on the service role + the public
-- read policies below, nothing else).
-- ---------------------------------------------------

DROP POLICY IF EXISTS "Privileged read all profiles" ON "UserProfile";
DROP POLICY IF EXISTS "Users read own profile" ON "UserProfile";
DROP POLICY IF EXISTS "Users update own profile" ON "UserProfile";
DROP POLICY IF EXISTS "Privileged create poll" ON "Poll";
DROP POLICY IF EXISTS "Privileged update poll" ON "Poll";
DROP POLICY IF EXISTS "Users insert vote" ON "PollVote";
DROP POLICY IF EXISTS "Users read own votes" ON "PollVote";
DROP POLICY IF EXISTS "Users read own bookmarks" ON "Bookmark";
DROP POLICY IF EXISTS "Users insert own bookmark" ON "Bookmark";
DROP POLICY IF EXISTS "Users delete own bookmark" ON "Bookmark";
DROP POLICY IF EXISTS "Users read own notes" ON "StudentNote";
DROP POLICY IF EXISTS "Users insert own note" ON "StudentNote";
DROP POLICY IF EXISTS "Users update own note" ON "StudentNote";
DROP POLICY IF EXISTS "Users delete own note" ON "StudentNote";
DROP POLICY IF EXISTS "Reporters read own reports" ON "ContentReport";
DROP POLICY IF EXISTS "Privileged read all reports" ON "ContentReport";
DROP POLICY IF EXISTS "Users insert report" ON "ContentReport";
DROP POLICY IF EXISTS "Privileged update report" ON "ContentReport";
DROP POLICY IF EXISTS "Users read own attendance" ON "AttendanceEntry";
DROP POLICY IF EXISTS "Privileged read all attendance" ON "AttendanceEntry";
DROP POLICY IF EXISTS "Privileged insert attendance" ON "AttendanceEntry";
DROP POLICY IF EXISTS "Privileged update attendance" ON "AttendanceEntry";
DROP POLICY IF EXISTS "Privileged create event" ON "CalendarEvent";
DROP POLICY IF EXISTS "Privileged update event" ON "CalendarEvent";
DROP POLICY IF EXISTS "Users read own notifications" ON "Notification";
DROP POLICY IF EXISTS "Users update own notifications" ON "Notification";
DROP POLICY IF EXISTS "Users insert vote" ON "PollVote";

-- ---------------------------------------------------
-- 4. Explicit, minimal policies matching what the app really does
-- ---------------------------------------------------

-- UserProfile: NO anon access at all — login/registration happen
-- server-side through the service-role key (which bypasses RLS).
-- This is what actually keeps password hashes private.
DROP POLICY IF EXISTS "No anon access to profiles" ON "UserProfile";
CREATE POLICY "No anon access to profiles" ON "UserProfile"
  FOR SELECT TO anon USING (false);

-- Student emails/PII: restrict to authenticated Supabase users only
-- (the app reads students server-side via the service role, so the
-- public-read hole is closed without breaking /api/students).
DROP POLICY IF EXISTS "Public read" ON "Student";
DROP POLICY IF EXISTS "Public read" ON "Grade";
DROP POLICY IF EXISTS "Public read" ON "Group";
DROP POLICY IF EXISTS "auth read students" ON "Student";
CREATE POLICY "auth read students" ON "Student"
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "auth read grades" ON "Grade";
CREATE POLICY "auth read grades" ON "Grade"
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "auth read groups" ON "Group";
CREATE POLICY "auth read groups" ON "Group"
  FOR SELECT TO authenticated USING (true);

-- Content tables: public read stays (the whole app reads these with the
-- anon key — courses, lectures, schedule, exams, announcements...).
-- Writes happen through the service-role key only.
DROP POLICY IF EXISTS "Public read" ON "SupervisionScope";
DROP POLICY IF EXISTS "Public read scopes" ON "SupervisionScope";
CREATE POLICY "Public read scopes" ON "SupervisionScope"
  FOR SELECT TO anon USING (true);
DROP POLICY IF EXISTS "Public read" ON "Notification";
DROP POLICY IF EXISTS "public read notifications" ON "Notification";
CREATE POLICY "public read notifications" ON "Notification"
  FOR SELECT TO anon USING (true);
DROP POLICY IF EXISTS "Public read" ON "Poll";
DROP POLICY IF EXISTS "public read polls" ON "Poll";
CREATE POLICY "public read polls" ON "Poll"
  FOR SELECT TO anon USING (true);
DROP POLICY IF EXISTS "Public read" ON "CalendarEvent";
DROP POLICY IF EXISTS "public read calendar" ON "CalendarEvent";
CREATE POLICY "public read calendar" ON "CalendarEvent"
  FOR SELECT TO anon USING (true);
DROP POLICY IF EXISTS "Public read" ON "Bookmark";
DROP POLICY IF EXISTS "public read bookmarks" ON "Bookmark";
CREATE POLICY "public read bookmarks" ON "Bookmark"
  FOR SELECT TO anon USING (true);
DROP POLICY IF EXISTS "Public read" ON "StudentNote";
DROP POLICY IF EXISTS "public read student notes" ON "StudentNote";
CREATE POLICY "public read student notes" ON "StudentNote"
  FOR SELECT TO anon USING (true);
DROP POLICY IF EXISTS "Public read" ON "ContentReport";
DROP POLICY IF EXISTS "public read content reports" ON "ContentReport";
CREATE POLICY "public read content reports" ON "ContentReport"
  FOR SELECT TO anon USING (true);
DROP POLICY IF EXISTS "Public read" ON "AttendanceEntry";
DROP POLICY IF EXISTS "public read attendance" ON "AttendanceEntry";
CREATE POLICY "public read attendance" ON "AttendanceEntry"
  FOR SELECT TO anon USING (true);

-- Lecture / File / Assignment / Exam / ScheduleEntry / Announcement /
-- Subject keep their existing "Public read" SELECT policies from
-- schema.sql (read-only for anon) — writes go through the service role.

-- ---------------------------------------------------
-- 5. Recommended follow-ups (documented, not destructive)
-- ---------------------------------------------------
-- a) Rotate the anon key if it was ever exposed in client bundles with
--    world-write policies active (it currently is public by design —
--    safe for reads only after this migration).
-- b) Move Supervisor/people/report screens to the authenticated
--    supabase-js client when Supabase Auth adoption happens.
-- c) The AttendanceEntry policy "studentId = auth.uid()" in v2 compared
--    a Student.id against an auth user id — a type-level logic error;
--    it is dropped in step 3.
