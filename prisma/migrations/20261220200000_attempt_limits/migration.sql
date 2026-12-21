-- FR-64, A-13, AD-3, AD-16: each sign-in and TOTP attempt, counted per source and for the account
-- before its credential is checked, and each security event. Both tables are append-only: the runtime
-- role only reads and adds to them, and every row is kept.
BEGIN;

CREATE TYPE "AttemptKind" AS ENUM ('SIGN_IN', 'TOTP', 'BACKUP_CODE');
CREATE TYPE "SecurityEventKind" AS ENUM ('SIGN_IN', 'TOTP', 'BACKUP_CODE');
CREATE TYPE "AttemptOutcome" AS ENUM ('ACCEPTED', 'REFUSED', 'LIMITED');

CREATE TABLE "access_attempts" (
    "id" TEXT NOT NULL,
    "owner_id" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "kind" "AttemptKind" NOT NULL,
    "attempted_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "access_attempts_pkey" PRIMARY KEY ("id")
);
-- The two counts: per source, and for the account across sources.
CREATE INDEX "access_attempts_owner_id_source_attempted_at_idx" ON "access_attempts"("owner_id", "source", "attempted_at");
CREATE INDEX "access_attempts_owner_id_attempted_at_idx" ON "access_attempts"("owner_id", "attempted_at");
-- An attempt keeps its owner: the user's id stays as it is while one names it.
ALTER TABLE "access_attempts" ADD CONSTRAINT "access_attempts_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "auth_user"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- An attempt has one result, its one event, so they are one to one; a security event of another
-- kind (AD-3) names no attempt.
CREATE TABLE "security_events" (
    "id" TEXT NOT NULL,
    "owner_id" TEXT NOT NULL,
    "kind" "SecurityEventKind" NOT NULL,
    "outcome" "AttemptOutcome" NOT NULL,
    "attempt_id" TEXT,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "security_events_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "security_events_attempt_id_key" ON "security_events"("attempt_id");
ALTER TABLE "security_events" ADD CONSTRAINT "security_events_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "auth_user"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE "security_events" ADD CONSTRAINT "security_events_attempt_id_fkey" FOREIGN KEY ("attempt_id") REFERENCES "access_attempts"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- The write path audit's default privileges granted UPDATE on every later table: insert-only here (AD-30).
REVOKE UPDATE ON "access_attempts", "security_events" FROM "cuatro_finance_runtime";

COMMIT;
