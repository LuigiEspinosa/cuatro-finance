-- AD-8: business dates become DATE columns named *_date, and instants become timestamptz.
-- Columns are renamed and converted in place, so no column is dropped and no value is lost.
-- Every old value is a UTC wall time in timestamp(3): Prisma writes DateTime values in UTC, and the
-- old form sends a chosen date as its UTC midnight. So an instant is read in UTC, and a business
-- date keeps the calendar date it holds.

-- One transaction: a failing statement leaves every column as it was.
BEGIN;

-- RenameColumn
ALTER TABLE "Transaction" RENAME COLUMN "transacted_at" TO "transaction_date";
ALTER TABLE "FxRate" RENAME COLUMN "date" TO "rate_date";
ALTER TABLE "Subscription" RENAME COLUMN "last_charged" TO "last_charged_date";
ALTER TABLE "Subscription" RENAME COLUMN "next_expected" TO "next_expected_date";
ALTER TABLE "CashFlowPoint" RENAME COLUMN "date" TO "point_date";

-- RenameIndex
ALTER INDEX "FxRate_from_to_date_key" RENAME TO "FxRate_from_to_rate_date_key";

-- AlterTable: a business date has no default, since no query reads the database clock for a date.
ALTER TABLE "FxRate" ALTER COLUMN "rate_date" DROP DEFAULT;

-- AlterTable
ALTER TABLE "Account" ALTER COLUMN "last_synced_at" SET DATA TYPE TIMESTAMPTZ(3) USING "last_synced_at" AT TIME ZONE 'UTC',
ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMPTZ(3) USING "created_at" AT TIME ZONE 'UTC',
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMPTZ(3) USING "updated_at" AT TIME ZONE 'UTC';

-- AlterTable
ALTER TABLE "Budget" ALTER COLUMN "start_date" SET DATA TYPE DATE USING "start_date"::DATE,
ALTER COLUMN "end_date" SET DATA TYPE DATE USING "end_date"::DATE,
ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMPTZ(3) USING "created_at" AT TIME ZONE 'UTC',
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMPTZ(3) USING "updated_at" AT TIME ZONE 'UTC';

-- AlterTable
ALTER TABLE "CashFlowPoint" ALTER COLUMN "point_date" SET DATA TYPE DATE USING "point_date"::DATE,
ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMPTZ(3) USING "created_at" AT TIME ZONE 'UTC';

-- AlterTable
ALTER TABLE "Category" ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMPTZ(3) USING "created_at" AT TIME ZONE 'UTC';

-- AlterTable
ALTER TABLE "Debt" ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMPTZ(3) USING "created_at" AT TIME ZONE 'UTC',
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMPTZ(3) USING "updated_at" AT TIME ZONE 'UTC';

-- AlterTable
ALTER TABLE "FxRate" ALTER COLUMN "rate_date" SET DATA TYPE DATE USING "rate_date"::DATE;

-- AlterTable
ALTER TABLE "Investment" ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMPTZ(3) USING "created_at" AT TIME ZONE 'UTC',
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMPTZ(3) USING "updated_at" AT TIME ZONE 'UTC';

-- AlterTable
ALTER TABLE "Subscription" ALTER COLUMN "last_charged_date" SET DATA TYPE DATE USING "last_charged_date"::DATE,
ALTER COLUMN "next_expected_date" SET DATA TYPE DATE USING "next_expected_date"::DATE,
ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMPTZ(3) USING "created_at" AT TIME ZONE 'UTC',
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMPTZ(3) USING "updated_at" AT TIME ZONE 'UTC';

-- AlterTable
ALTER TABLE "Transaction" ALTER COLUMN "transaction_date" SET DATA TYPE DATE USING "transaction_date"::DATE,
ALTER COLUMN "imported_at" SET DATA TYPE TIMESTAMPTZ(3) USING "imported_at" AT TIME ZONE 'UTC';

COMMIT;
