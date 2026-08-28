-- ===================================================
-- طالب | Talib - Supabase Schema v2 (Migration)
-- Adds authentication, collaboration, and academic tools
-- Run this AFTER schema.sql in Supabase SQL Editor
-- ===================================================

-- ===================================================
-- Helper: idempotent policy creation
-- ===================================================
CREATE OR REPLACE FUNCTION create_policy_if_not_exists(
  p_table  TEXT,
  p_name   TEXT,
  p_cmd    TEXT,   -- e.g. 'SELECT' or 'ALL'
  p_using  TEXT,
  p_check  TEXT   -- only for INSERT/UPDATE
)
RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  sql TEXT;
BEGIN
  IF p_check IS NOT NULL AND p_check <> '' THEN
    sql := format(
      'CREATE POLICY %I ON %I FOR %s USING (%s) WITH CHECK (%s)',
      p_name, p_table, p_cmd, p_using, p_check
    );
  ELSE
    sql := format(
      'CREATE POLICY %I ON %I FOR %s USING (%s)',
      p_name, p_table, p_cmd, p_using
    );
  END IF;
  EXECUTE sql;
EXCEPTION WHEN duplicate_object THEN NULL; -- policy already exists, skip
END;
$$;

-- ===================================================
-- 1. UserProfile (حساب المستخدم)
-- ===================================================
CREATE TABLE IF NOT EXISTS "UserProfile" (
  "id"           TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "email"        TEXT UNIQUE,
  "passwordHash" TEXT,
  "username"     TEXT UNIQUE,
  "serialNumber" TEXT,
  "role"         TEXT NOT NULL DEFAULT 'student'
                 CHECK ("role" IN ('student', 'supervisor', 'owner')),
  "isOwner"      BOOLEAN NOT NULL DEFAULT false,
  "avatarUrl"    TEXT,
  "createdAt"    TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt"    TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE "UserProfile" IS 'User accounts linked to Student records for authentication and roles';
COMMENT ON COLUMN "UserProfile"."role" IS 'student | supervisor | owner';

-- ===================================================
-- 2. SupervisionScope (نطاق الإشراف)
-- ===================================================
CREATE TABLE IF NOT EXISTS "SupervisionScope" (
  "id"          TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "supervisorId" TEXT NOT NULL REFERENCES "UserProfile"("id") ON DELETE CASCADE,
  "scopeType"   TEXT NOT NULL CHECK ("scopeType" IN ('department', 'year', 'semester', 'group', 'subject')),
  "department"  TEXT,
  "year"        INTEGER,
  "semester"    INTEGER,
  "groupId"     TEXT REFERENCES "Group"("id") ON DELETE SET NULL,
  "subjectId"   TEXT REFERENCES "Subject"("id") ON DELETE SET NULL,
  "createdAt"   TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE "SupervisionScope" IS 'Defines what departments/years/groups/subjects a supervisor can manage';

-- ===================================================
-- 3. Notification (إشعارات)
-- ===================================================
CREATE TABLE IF NOT EXISTS "Notification" (
  "id"         TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "userId"     TEXT NOT NULL REFERENCES "UserProfile"("id") ON DELETE CASCADE,
  "type"       TEXT NOT NULL CHECK ("type" IN ('exam', 'announcement', 'assignment', 'report_resolved', 'poll')),
  "title"      TEXT NOT NULL,
  "body"       TEXT NOT NULL DEFAULT '',
  "relatedId"  TEXT,
  "relatedType" TEXT,
  "isRead"     BOOLEAN NOT NULL DEFAULT false,
  "createdAt"  TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE "Notification" IS 'Push notification and in-app notification records';

CREATE INDEX IF NOT EXISTS "idx_notification_user_unread"
  ON "Notification" ("userId", "isRead") WHERE NOT "isRead";

-- ===================================================
-- 4. Poll (استطلاع رأي)
-- ===================================================
CREATE TABLE IF NOT EXISTS "Poll" (
  "id"        TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "title"     TEXT NOT NULL,
  "options"   JSONB NOT NULL DEFAULT '[]'::jsonb,
  "scopeType" TEXT NOT NULL,
  "department" TEXT,
  "year"      INTEGER,
  "semester"  INTEGER,
  "groupId"   TEXT REFERENCES "Group"("id") ON DELETE SET NULL,
  "createdBy" TEXT NOT NULL REFERENCES "UserProfile"("id") ON DELETE CASCADE,
  "expiresAt" TIMESTAMPTZ,
  "isClosed"  BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE "Poll" IS 'Academic polls with scoped visibility';
COMMENT ON COLUMN "Poll"."options" IS 'JSONB array of {text: string, votes: number}';

-- ===================================================
-- 5. PollVote (تصويت)
-- ===================================================
CREATE TABLE IF NOT EXISTS "PollVote" (
  "id"          TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "pollId"      TEXT NOT NULL REFERENCES "Poll"("id") ON DELETE CASCADE,
  "userId"      TEXT NOT NULL REFERENCES "UserProfile"("id") ON DELETE CASCADE,
  "optionIndex" INTEGER NOT NULL,
  "createdAt"   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE ("pollId", "userId")
);

COMMENT ON TABLE "PollVote" IS 'Individual poll votes; one vote per user per poll';

-- ===================================================
-- 6. Bookmark (محفوظات)
-- ===================================================
CREATE TABLE IF NOT EXISTS "Bookmark" (
  "id"       TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "userId"   TEXT NOT NULL REFERENCES "UserProfile"("id") ON DELETE CASCADE,
  "itemType" TEXT NOT NULL CHECK ("itemType" IN ('lecture', 'file', 'assignment', 'exam')),
  "itemId"   TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE ("userId", "itemType", "itemId")
);

COMMENT ON TABLE "Bookmark" IS 'User-saved items for quick access';

-- ===================================================
-- 7. StudentNote (ملاحظاتي)
-- ===================================================
CREATE TABLE IF NOT EXISTS "StudentNote" (
  "id"        TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "userId"    TEXT NOT NULL REFERENCES "UserProfile"("id") ON DELETE CASCADE,
  "itemType"  TEXT NOT NULL CHECK ("itemType" IN ('lecture', 'file', 'subject')),
  "itemId"    TEXT NOT NULL,
  "content"   TEXT NOT NULL DEFAULT '',
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE "StudentNote" IS 'Personal notes students attach to lectures, files, or subjects';

-- ===================================================
-- 8. ContentReport (تبليغ عن مشكلة)
-- ===================================================
CREATE TABLE IF NOT EXISTS "ContentReport" (
  "id"          TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "reporterId"  TEXT NOT NULL REFERENCES "UserProfile"("id") ON DELETE CASCADE,
  "itemType"    TEXT NOT NULL CHECK ("itemType" IN ('lecture', 'file', 'schedule', 'announcement')),
  "itemId"      TEXT NOT NULL,
  "reportType"  TEXT NOT NULL CHECK ("reportType" IN ('broken_file', 'wrong_info', 'other')),
  "description" TEXT NOT NULL DEFAULT '',
  "status"      TEXT NOT NULL DEFAULT 'pending'
                 CHECK ("status" IN ('pending', 'resolved', 'deleted')),
  "resolvedBy"  TEXT REFERENCES "UserProfile"("id") ON DELETE SET NULL,
  "createdAt"   TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt"   TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE "ContentReport" IS 'User-submitted content issue reports';

CREATE INDEX IF NOT EXISTS "idx_content_report_status"
  ON "ContentReport" ("status") WHERE "status" = 'pending';

-- ===================================================
-- 9. AttendanceEntry (حضور وغياب)
-- ===================================================
CREATE TABLE IF NOT EXISTS "AttendanceEntry" (
  "id"        TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "studentId" TEXT NOT NULL REFERENCES "Student"("id") ON DELETE CASCADE,
  "subjectId" TEXT NOT NULL REFERENCES "Subject"("id") ON DELETE CASCADE,
  "date"      DATE NOT NULL,
  "status"    TEXT NOT NULL DEFAULT 'absent'
              CHECK ("status" IN ('present', 'absent', 'late', 'excused')),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE ("studentId", "subjectId", "date")
);

COMMENT ON TABLE "AttendanceEntry" IS 'Daily attendance records per student per subject';

CREATE INDEX IF NOT EXISTS "idx_attendance_student_subject"
  ON "AttendanceEntry" ("studentId", "subjectId");

-- ===================================================
-- 10. CalendarEvent (تقويم أكاديمي)
-- ===================================================
CREATE TABLE IF NOT EXISTS "CalendarEvent" (
  "id"          TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "title"       TEXT NOT NULL,
  "date"        DATE NOT NULL,
  "type"        TEXT NOT NULL DEFAULT 'other'
                CHECK ("type" IN ('semester_start', 'holiday', 'exam_period', 'other')),
  "description" TEXT,
  "scopeLevel"  TEXT NOT NULL DEFAULT 'institution'
                CHECK ("scopeLevel" IN ('institution', 'department')),
  "department"  TEXT,
  "createdBy"   TEXT REFERENCES "UserProfile"("id") ON DELETE SET NULL,
  "createdAt"   TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE "CalendarEvent" IS 'Academic calendar events (holidays, exam periods, semester starts)';

CREATE INDEX IF NOT EXISTS "idx_calendar_date"
  ON "CalendarEvent" ("date");

-- ===================================================
-- RLS: Enable Row Level Security on all new tables
-- ===================================================
ALTER TABLE "UserProfile"      ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SupervisionScope" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Notification"     ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Poll"             ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PollVote"         ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Bookmark"         ENABLE ROW LEVEL SECURITY;
ALTER TABLE "StudentNote"      ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ContentReport"    ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AttendanceEntry"  ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CalendarEvent"    ENABLE ROW LEVEL SECURITY;

-- ===================================================
-- RLS: Helper function for role checks
-- ===================================================
CREATE OR REPLACE FUNCTION is_privileged(uid TEXT)
RETURNS BOOLEAN LANGUAGE sql STABLE AS $$
  SELECT EXISTS (
    SELECT 1 FROM "UserProfile" WHERE "id" = uid AND "role" IN ('owner', 'supervisor')
  );
$$;

-- ===================================================
-- RLS: UserProfile Policies
-- ===================================================

-- Owners/supervisors can read ALL profiles
SELECT create_policy_if_not_exists(
  'UserProfile', 'Privileged read all profiles', 'SELECT',
  'is_privileged(auth.uid())', NULL
);

-- Users can read their OWN profile
SELECT create_policy_if_not_exists(
  'UserProfile', 'Users read own profile', 'SELECT',
  '"id" = auth.uid()', NULL
);

-- Users can update their OWN profile
SELECT create_policy_if_not_exists(
  'UserProfile', 'Users update own profile', 'UPDATE',
  '"id" = auth.uid()',
  '"id" = auth.uid()'
);

-- Admin full access
SELECT create_policy_if_not_exists(
  'UserProfile', 'Admin full', 'ALL',
  'true', 'true'
);

-- ===================================================
-- RLS: SupervisionScope Policies
-- ===================================================

-- Public read (anyone can see supervision scopes)
SELECT create_policy_if_not_exists(
  'SupervisionScope', 'Public read', 'SELECT',
  'true', NULL
);

-- Admin full access
SELECT create_policy_if_not_exists(
  'SupervisionScope', 'Admin full', 'ALL',
  'true', 'true'
);

-- ===================================================
-- RLS: Notification Policies
-- ===================================================

-- Users can only read their OWN notifications
SELECT create_policy_if_not_exists(
  'Notification', 'Users read own notifications', 'SELECT',
  '"userId" = auth.uid()', NULL
);

-- Users can update their OWN notifications (mark as read)
SELECT create_policy_if_not_exists(
  'Notification', 'Users update own notifications', 'UPDATE',
  '"userId" = auth.uid()',
  '"userId" = auth.uid()'
);

-- Admin full access (for system-generated notifications)
SELECT create_policy_if_not_exists(
  'Notification', 'Admin full', 'ALL',
  'true', 'true'
);

-- ===================================================
-- RLS: Poll Policies
-- ===================================================

-- Public read (anyone can see polls)
SELECT create_policy_if_not_exists(
  'Poll', 'Public read', 'SELECT',
  'true', NULL
);

-- Privileged users can create polls
SELECT create_policy_if_not_exists(
  'Poll', 'Privileged create poll', 'INSERT',
  'is_privileged(auth.uid())',
  'is_privileged(auth.uid())'
);

-- Privileged users can update/close polls
SELECT create_policy_if_not_exists(
  'Poll', 'Privileged update poll', 'UPDATE',
  'is_privileged(auth.uid())',
  'is_privileged(auth.uid())'
);

-- Admin full access
SELECT create_policy_if_not_exists(
  'Poll', 'Admin full', 'ALL',
  'true', 'true'
);

-- ===================================================
-- RLS: PollVote Policies
-- ===================================================

-- Users can only read their OWN votes
SELECT create_policy_if_not_exists(
  'PollVote', 'Users read own votes', 'SELECT',
  '"userId" = auth.uid()', NULL
);

-- Any authenticated user can insert a vote
SELECT create_policy_if_not_exists(
  'PollVote', 'Users insert vote', 'INSERT',
  'auth.uid() IS NOT NULL',
  '"userId" = auth.uid()'
);

-- Admin full access (for tallying, cleanup)
SELECT create_policy_if_not_exists(
  'PollVote', 'Admin full', 'ALL',
  'true', 'true'
);

-- ===================================================
-- RLS: Bookmark Policies
-- ===================================================

-- Users can only read their OWN bookmarks
SELECT create_policy_if_not_exists(
  'Bookmark', 'Users read own bookmarks', 'SELECT',
  '"userId" = auth.uid()', NULL
);

-- Users can insert their OWN bookmarks
SELECT create_policy_if_not_exists(
  'Bookmark', 'Users insert own bookmark', 'INSERT',
  'auth.uid() IS NOT NULL',
  '"userId" = auth.uid()'
);

-- Users can delete their OWN bookmarks
SELECT create_policy_if_not_exists(
  'Bookmark', 'Users delete own bookmark', 'DELETE',
  '"userId" = auth.uid()', NULL
);

-- Admin full access
SELECT create_policy_if_not_exists(
  'Bookmark', 'Admin full', 'ALL',
  'true', 'true'
);

-- ===================================================
-- RLS: StudentNote Policies
-- ===================================================

-- Users can only read their OWN notes
SELECT create_policy_if_not_exists(
  'StudentNote', 'Users read own notes', 'SELECT',
  '"userId" = auth.uid()', NULL
);

-- Users can insert their OWN notes
SELECT create_policy_if_not_exists(
  'StudentNote', 'Users insert own note', 'INSERT',
  'auth.uid() IS NOT NULL',
  '"userId" = auth.uid()'
);

-- Users can update their OWN notes
SELECT create_policy_if_not_exists(
  'StudentNote', 'Users update own note', 'UPDATE',
  '"userId" = auth.uid()',
  '"userId" = auth.uid()'
);

-- Users can delete their OWN notes
SELECT create_policy_if_not_exists(
  'StudentNote', 'Users delete own note', 'DELETE',
  '"userId" = auth.uid()', NULL
);

-- Admin full access
SELECT create_policy_if_not_exists(
  'StudentNote', 'Admin full', 'ALL',
  'true', 'true'
);

-- ===================================================
-- RLS: ContentReport Policies
-- ===================================================

-- Reporters can read their OWN reports
SELECT create_policy_if_not_exists(
  'ContentReport', 'Reporters read own reports', 'SELECT',
  '"reporterId" = auth.uid()', NULL
);

-- Supervisors/owners can read ALL reports (they manage content in their scope)
SELECT create_policy_if_not_exists(
  'ContentReport', 'Privileged read all reports', 'SELECT',
  'is_privileged(auth.uid())', NULL
);

-- Any authenticated user can submit a report
SELECT create_policy_if_not_exists(
  'ContentReport', 'Users insert report', 'INSERT',
  'auth.uid() IS NOT NULL',
  '"reporterId" = auth.uid()'
);

-- Privileged users can update reports (resolve them)
SELECT create_policy_if_not_exists(
  'ContentReport', 'Privileged update report', 'UPDATE',
  'is_privileged(auth.uid())',
  'is_privileged(auth.uid())'
);

-- Admin full access
SELECT create_policy_if_not_exists(
  'ContentReport', 'Admin full', 'ALL',
  'true', 'true'
);

-- ===================================================
-- RLS: AttendanceEntry Policies
-- ===================================================

-- Users can read attendance for their own linked Student record
SELECT create_policy_if_not_exists(
  'AttendanceEntry', 'Users read own attendance', 'SELECT',
  '"studentId" = auth.uid()', NULL
);

-- Privileged users can read ALL attendance
SELECT create_policy_if_not_exists(
  'AttendanceEntry', 'Privileged read all attendance', 'SELECT',
  'is_privileged(auth.uid())', NULL
);

-- Privileged users can create attendance entries
SELECT create_policy_if_not_exists(
  'AttendanceEntry', 'Privileged insert attendance', 'INSERT',
  'is_privileged(auth.uid())',
  'true'
);

-- Privileged users can update attendance entries
SELECT create_policy_if_not_exists(
  'AttendanceEntry', 'Privileged update attendance', 'UPDATE',
  'is_privileged(auth.uid())',
  'true'
);

-- Admin full access
SELECT create_policy_if_not_exists(
  'AttendanceEntry', 'Admin full', 'ALL',
  'true', 'true'
);

-- ===================================================
-- RLS: CalendarEvent Policies
-- ===================================================

-- Public read (anyone can see calendar events)
SELECT create_policy_if_not_exists(
  'CalendarEvent', 'Public read', 'SELECT',
  'true', NULL
);

-- Privileged users can create calendar events
SELECT create_policy_if_not_exists(
  'CalendarEvent', 'Privileged create event', 'INSERT',
  'is_privileged(auth.uid())',
  'is_privileged(auth.uid())'
);

-- Privileged users can update calendar events
SELECT create_policy_if_not_exists(
  'CalendarEvent', 'Privileged update event', 'UPDATE',
  'is_privileged(auth.uid())',
  'is_privileged(auth.uid())'
);

-- Admin full access
SELECT create_policy_if_not_exists(
  'CalendarEvent', 'Admin full', 'ALL',
  'true', 'true'
);

-- ===================================================
-- Cleanup helper function (optional, keep for convenience)
-- ===================================================
-- DROP FUNCTION IF EXISTS create_policy_if_not_exists(TEXT, TEXT, TEXT, TEXT, TEXT);
