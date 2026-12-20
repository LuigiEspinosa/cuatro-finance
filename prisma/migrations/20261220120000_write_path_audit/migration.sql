-- FR-55, AD-3: the audit of every write, one row per write call and one per record it changed, and
-- AD-30's runtime role, which only reads and adds to them. This migration's own role needs CREATEROLE,
-- or the group created before it.
BEGIN;

CREATE TYPE "ActorKind" AS ENUM ('SESSION', 'GRANT', 'JOB', 'SYSTEM', 'PROVISIONING');

CREATE TABLE "audit_calls" (
    "id" TEXT NOT NULL,
    "owner_id" TEXT NOT NULL,
    "actor_kind" "ActorKind" NOT NULL,
    "actor_ref" TEXT,
    "command" TEXT NOT NULL,
    "called_at" TIMESTAMPTZ(3) NOT NULL,
    "inputs" JSONB,
    "input_bytes" INTEGER,
    "refusal_code" TEXT,
    "submission_key" UUID,

    CONSTRAINT "audit_calls_pkey" PRIMARY KEY ("id"),
    -- Validated inputs, or the size alone of inputs that failed validation (FR-55).
    CONSTRAINT "audit_calls_inputs_check" CHECK (("inputs" IS NULL) = ("input_bytes" IS NOT NULL)),
    -- An applied call has its inputs, and only an applied call keeps a key (A7).
    CONSTRAINT "audit_calls_refusal_check" CHECK ("refusal_code" IS NULL AND "inputs" IS NOT NULL
      OR "refusal_code" IS NOT NULL AND "submission_key" IS NULL)
);
CREATE UNIQUE INDEX "audit_calls_owner_id_submission_key_key" ON "audit_calls"("owner_id", "submission_key");
-- A call keeps its owner: the user's id stays as it is while one names it.
ALTER TABLE "audit_calls" ADD CONSTRAINT "audit_calls_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "auth_user"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- A create has no before. version is the record's version after the change.
CREATE TABLE "audit_changes" (
    "call_id" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "table_name" TEXT NOT NULL,
    "record_id" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "before" JSONB,
    "after" JSONB NOT NULL,
    "is_effect" BOOLEAN NOT NULL DEFAULT false,
    "account_id" TEXT,
    "placement_date_before" DATE,
    "placement_date_after" DATE,

    CONSTRAINT "audit_changes_pkey" PRIMARY KEY ("call_id", "position")
);
CREATE INDEX "audit_changes_record_id_version_idx" ON "audit_changes"("record_id", "version");
ALTER TABLE "audit_changes" ADD CONSTRAINT "audit_changes_call_id_fkey" FOREIGN KEY ("call_id") REFERENCES "audit_calls"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- A group role with no login and no password: in a deployment the login roles of the app and the worker
-- are its members. No DELETE outside better-auth's tables, since a removed record is voided (AD-7).
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'cuatro_finance_runtime') THEN
    CREATE ROLE "cuatro_finance_runtime" NOLOGIN;
  END IF;
END $$;

GRANT SELECT, INSERT ON "audit_calls", "audit_changes" TO "cuatro_finance_runtime";
GRANT SELECT, INSERT, UPDATE ON "accounts", "opening_values", "account_terms", "transactions", "transfers", "Category",
"budget_limits", "trm_rates", "asset_prices", "uvr_values", "holiday_overrides" TO "cuatro_finance_runtime";
GRANT SELECT, INSERT, UPDATE, DELETE ON "auth_user", "auth_session", "auth_account", "auth_verification", "auth_two_factor" TO "cuatro_finance_runtime";
-- Every later table; an insert-only one revokes UPDATE in its own migration.
ALTER DEFAULT PRIVILEGES GRANT SELECT, INSERT, UPDATE ON TABLES TO "cuatro_finance_runtime";

COMMIT;
