-- Story 2.5: the ledger's tables reshaped, converted in place (AD-2, AD-3, AD-7, AD-9, AD-10, AD-13).
-- Every account keeps its balance: its stored balance less the sum of its transactions becomes its
-- opening value, marked with the source MIGRATION, so the balance query returns the stored balance.
--
-- Before deploying to a kept database, run this read only check; each line counts what the migration
-- refuses, carries, changes, or drops:
--   SELECT 'debt rows, refused', count(*) FROM "Debt"
--   UNION ALL SELECT 'investment rows, refused', count(*) FROM "Investment"
--   UNION ALL SELECT 'accounts whose opening value would pass the bound, refused', count(*) FROM (SELECT a.id FROM "Account" a LEFT JOIN "Transaction" t ON t.account_id = a.id GROUP BY a.id HAVING abs(a.balance_centavos - coalesce(sum(CASE WHEN t.type = 'CREDIT' THEN t.amount_centavos ELSE -t.amount_centavos END), 0)) > 9999999999999) x
--   UNION ALL SELECT 'accounts whose stored balance differs from their transactions, carried', count(*) FROM (SELECT a.id FROM "Account" a LEFT JOIN "Transaction" t ON t.account_id = a.id GROUP BY a.id HAVING a.balance_centavos <> coalesce(sum(CASE WHEN t.type = 'CREDIT' THEN t.amount_centavos ELSE -t.amount_centavos END), 0)) x
--   UNION ALL SELECT 'transactions in another currency than their account, relabelled', count(*) FROM "Transaction" t JOIN "Account" a ON a.id = t.account_id WHERE t.currency <> a.currency
--   UNION ALL SELECT 'transactions with a negative amount, direction flipped', count(*) FROM "Transaction" WHERE amount_centavos < 0
--   UNION ALL SELECT 'TRANSFER transactions, become debits', count(*) FROM "Transaction" WHERE type = 'TRANSFER'
--   UNION ALL SELECT 'transactions with an external id, dropped', count(*) FROM "Transaction" WHERE external_id IS NOT NULL
--   UNION ALL SELECT 'transactions with a locked rate, rate dropped', count(*) FROM "Transaction" WHERE cop_rate IS NOT NULL
--   UNION ALL SELECT 'accounts with a bank sync value, dropped', count(*) FROM "Account" WHERE belvo_account_id IS NOT NULL OR belvo_link_token IS NOT NULL OR sync_method <> 'MANUAL' OR last_synced_at IS NOT NULL;
-- A refused line above 0 means fix those rows first. Run anyway, this migration fails inside its
-- transaction, leaves every table as it was, and needs
-- prisma migrate resolve --rolled-back 20261218150000_ledger_tables before a retry.

-- One transaction: a failing statement leaves every table as it was.
BEGIN;

-- No shipped code wrote a debt or an investment, so no rule says what a row of either means.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM "Debt") OR EXISTS (SELECT 1 FROM "Investment") THEN
    RAISE EXCEPTION 'Debt or Investment rows exist: convert them by hand first, as this migration''s header says';
  END IF;
END $$;

CREATE TYPE "Direction" AS ENUM ('DEBIT', 'CREDIT');
CREATE TYPE "Source" AS ENUM ('MANUAL', 'GRANT', 'IMPORT', 'MIGRATION');
CREATE TYPE "TransactionKind" AS ENUM ('STANDARD', 'ADJUSTMENT');
CREATE TYPE "TransactionState" AS ENUM ('RATE_PENDING', 'AWAITING_AMOUNT', 'AWAITING_SPLIT');
CREATE TYPE "Confirmation" AS ENUM ('AWAITING', 'IN_FORCE', 'REJECTED');

-- accounts: renamed in place, owned through owner_id, versioned, voidable.
ALTER TABLE "Account" RENAME TO "accounts";
ALTER TABLE "accounts" RENAME COLUMN "userId" TO "owner_id";
ALTER TABLE "accounts" RENAME CONSTRAINT "Account_pkey" TO "accounts_pkey";
ALTER TABLE "accounts" RENAME CONSTRAINT "Account_userId_fkey" TO "accounts_owner_id_fkey";
ALTER INDEX "Account_userId_idx" RENAME TO "accounts_owner_id_idx";
ALTER TABLE "accounts" ALTER COLUMN "currency" DROP DEFAULT,
ADD COLUMN "version" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN "voided_at" TIMESTAMPTZ(3);
-- The target of each transaction's (account, currency) foreign key.
CREATE UNIQUE INDEX "accounts_id_currency_key" ON "accounts"("id", "currency");

-- transactions: renamed in place.
ALTER TABLE "Transaction" RENAME TO "transactions";
ALTER TABLE "transactions" RENAME CONSTRAINT "Transaction_pkey" TO "transactions_pkey";
ALTER TABLE "transactions" RENAME CONSTRAINT "Transaction_category_id_fkey" TO "transactions_category_id_fkey";
ALTER TABLE "transactions" RENAME CONSTRAINT "Transaction_subscription_id_fkey" TO "transactions_subscription_id_fkey";
ALTER TABLE "transactions" RENAME CONSTRAINT "Transaction_amount_centavos_check" TO "transactions_amount_centavos_check";
ALTER TABLE "transactions" RENAME CONSTRAINT "Transaction_cop_amount_centavos_check" TO "transactions_cop_amount_centavos_check";
ALTER TABLE "transactions" DROP CONSTRAINT "Transaction_account_id_fkey";
ALTER TABLE "transactions" ADD COLUMN "owner_id" TEXT,
ADD COLUMN "direction" "Direction",
ADD COLUMN "kind" "TransactionKind",
ADD COLUMN "source" "Source",
ADD COLUMN "state" "TransactionState",
ADD COLUMN "trm_id" TEXT,
ADD COLUMN "confirmation" "Confirmation",
ADD COLUMN "entered_against_version" INTEGER,
ADD COLUMN "confirmed_by_id" TEXT,
ADD COLUMN "confirmed_at" TIMESTAMPTZ(3),
ADD COLUMN "version" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN "voided_at" TIMESTAMPTZ(3);

-- Each old row takes its account's owner and currency. The old route added a CREDIT's amount to the
-- stored balance and subtracted any other type's, so that movement becomes a direction and a
-- magnitude; every old row was entered through the app's form, so its source is MANUAL.
UPDATE "transactions" t SET "owner_id" = a."owner_id",
"currency" = a."currency",
"direction" = CASE WHEN (t."type" = 'CREDIT') = (t."amount_centavos" >= 0) THEN 'CREDIT'::"Direction" ELSE 'DEBIT'::"Direction" END,
"amount_centavos" = abs(t."amount_centavos"),
"kind" = 'STANDARD',
"source" = 'MANUAL'
FROM "accounts" a WHERE a."id" = t."account_id";

ALTER TABLE "transactions" ALTER COLUMN "owner_id" SET NOT NULL,
ALTER COLUMN "direction" SET NOT NULL,
ALTER COLUMN "kind" SET NOT NULL,
ALTER COLUMN "source" SET NOT NULL,
ALTER COLUMN "currency" DROP DEFAULT,
DROP COLUMN "type",
DROP COLUMN "cop_rate",
DROP COLUMN "external_id";
DROP TYPE "TransactionType";

ALTER TABLE "transactions" ADD CONSTRAINT "transactions_amount_centavos_sign_check" CHECK ("amount_centavos" >= 0),
ADD CONSTRAINT "transactions_confirmation_check" CHECK (("kind" = 'ADJUSTMENT') = ("confirmation" IS NOT NULL));
CREATE INDEX "transactions_account_id_idx" ON "transactions"("account_id");
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "auth_user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_account_id_currency_fkey" FOREIGN KEY ("account_id", "currency") REFERENCES "accounts"("id", "currency") ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_trm_id_fkey" FOREIGN KEY ("trm_id") REFERENCES "FxRate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_confirmed_by_id_fkey" FOREIGN KEY ("confirmed_by_id") REFERENCES "auth_user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- opening_values: FR-65 rows of the accounts module (AD-10).
CREATE TABLE "opening_values" (
    "id" TEXT NOT NULL,
    "owner_id" TEXT NOT NULL,
    "account_id" TEXT NOT NULL,
    "opening_date" DATE NOT NULL,
    "opening_balance_centavos" BIGINT,
    "quantity" DECIMAL(38,18),
    "cost_centavos" BIGINT,
    "source" "Source" NOT NULL,
    "confirmation" "Confirmation" NOT NULL,
    "entered_against_version" INTEGER,
    "confirmed_by_id" TEXT,
    "confirmed_at" TIMESTAMPTZ(3),
    "version" INTEGER NOT NULL DEFAULT 1,
    "voided_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "opening_values_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "opening_values_opening_balance_centavos_check" CHECK ("opening_balance_centavos" BETWEEN -9999999999999 AND 9999999999999),
    CONSTRAINT "opening_values_cost_centavos_check" CHECK ("cost_centavos" BETWEEN -9999999999999 AND 9999999999999),
    -- An opening balance, or a crypto account's quantity with its COP cost, never both (FR-21).
    CONSTRAINT "opening_values_form_check" CHECK (("opening_balance_centavos" IS NULL) = ("quantity" IS NOT NULL) AND ("quantity" IS NULL) = ("cost_centavos" IS NULL))
);

-- Each account's stored balance less the sum of its transactions, as the balance at the end of the
-- day before its earliest transaction or of its creation date in Bogota, whichever is earlier, so
-- every transaction falls after its opening date.
INSERT INTO "opening_values" ("id", "owner_id", "account_id", "opening_date", "opening_balance_centavos", "source", "confirmation")
SELECT 'c' || md5('opening_values' || a."id"), a."owner_id", a."id",
least((a."created_at" AT TIME ZONE 'America/Bogota')::date, min(t."transaction_date") - 1),
a."balance_centavos" - coalesce(sum(CASE t."direction" WHEN 'CREDIT' THEN t."amount_centavos" ELSE -t."amount_centavos" END), 0),
'MIGRATION', 'IN_FORCE'
FROM "accounts" a LEFT JOIN "transactions" t ON t."account_id" = a."id"
GROUP BY a."id";

ALTER TABLE "opening_values" ADD CONSTRAINT "opening_values_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "auth_user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "opening_values" ADD CONSTRAINT "opening_values_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "opening_values" ADD CONSTRAINT "opening_values_confirmed_by_id_fkey" FOREIGN KEY ("confirmed_by_id") REFERENCES "auth_user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- The stored balance (now carried) and the bank sync columns go.
ALTER TABLE "accounts" DROP COLUMN "balance_centavos",
DROP COLUMN "belvo_account_id",
DROP COLUMN "belvo_link_token",
DROP COLUMN "sync_method",
DROP COLUMN "last_synced_at";
DROP TYPE "SyncMethod";

-- account_terms: dated terms on the liability account itself, FR-65 rows of the accounts module.
CREATE TABLE "account_terms" (
    "id" TEXT NOT NULL,
    "owner_id" TEXT NOT NULL,
    "account_id" TEXT NOT NULL,
    "effective_date" DATE NOT NULL,
    "ea_rate" DECIMAL(7,4) NOT NULL,
    "payment_due_day" SMALLINT NOT NULL,
    "source" "Source" NOT NULL,
    "confirmation" "Confirmation" NOT NULL,
    "entered_against_version" INTEGER,
    "confirmed_by_id" TEXT,
    "confirmed_at" TIMESTAMPTZ(3),
    "version" INTEGER NOT NULL DEFAULT 1,
    "voided_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "account_terms_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "account_terms_ea_rate_check" CHECK ("ea_rate" BETWEEN 0 AND 100),
    CONSTRAINT "account_terms_payment_due_day_check" CHECK ("payment_due_day" BETWEEN 1 AND 31)
);
ALTER TABLE "account_terms" ADD CONSTRAINT "account_terms_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "auth_user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "account_terms" ADD CONSTRAINT "account_terms_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "account_terms" ADD CONSTRAINT "account_terms_confirmed_by_id_fkey" FOREIGN KEY ("confirmed_by_id") REFERENCES "auth_user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- transfers: one record, two non null, distinct, unique sides (FR-26, AD-3).
CREATE TABLE "transfers" (
    "id" TEXT NOT NULL,
    "owner_id" TEXT NOT NULL,
    "from_transaction_id" TEXT NOT NULL,
    "to_transaction_id" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "voided_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "transfers_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "transfers_sides_check" CHECK ("from_transaction_id" <> "to_transaction_id")
);
CREATE UNIQUE INDEX "transfers_from_transaction_id_key" ON "transfers"("from_transaction_id");
CREATE UNIQUE INDEX "transfers_to_transaction_id_key" ON "transfers"("to_transaction_id");
ALTER TABLE "transfers" ADD CONSTRAINT "transfers_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "auth_user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "transfers" ADD CONSTRAINT "transfers_from_transaction_id_fkey" FOREIGN KEY ("from_transaction_id") REFERENCES "transactions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "transfers" ADD CONSTRAINT "transfers_to_transaction_id_fkey" FOREIGN KEY ("to_transaction_id") REFERENCES "transactions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- The debt and investment records retire (refused above while they hold a row).
DROP TABLE "Debt";
DROP TABLE "Investment";
DROP TYPE "DebType";

COMMIT;
