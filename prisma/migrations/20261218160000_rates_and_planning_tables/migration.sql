-- Story 2.6: rates, prices, and planning tables reshaped (R-2, FR-20, AD-2, AD-3, AD-9, AD-13).
-- "FxRate" becomes the rates module's TRM table, converted in place, and the asset price, UVR value
-- and holiday override tables join it as global reference tables without owner_id (AD-2). Today's
-- budget table gives way to owner-scoped budget limit rows per category and month, the subscription
-- records and the transactions' subscription link retire, to return as recurring events in Release 2
-- (AD-34), and the precomputed forecast table goes (AD-9).
--
-- Before deploying to a kept database, run this read only check; each line counts what the migration
-- refuses, converts, or drops:
--   SELECT 'budget rows, refused', count(*) FROM "Budget"
--   UNION ALL SELECT 'subscription rows, refused', count(*) FROM "Subscription"
--   UNION ALL SELECT 'rates other than USD to COP, refused', count(*) FROM "FxRate" WHERE "from" <> 'USD' OR "to" <> 'COP'
--   UNION ALL SELECT 'USD to COP rates with more than 2 decimals or not above zero, refused', count(*) FROM "FxRate" WHERE "from" = 'USD' AND "to" = 'COP' AND ("rate" <> round("rate", 2) OR "rate" <= 0)
--   UNION ALL SELECT 'USD to COP rates, become manual TRMs for their one date', count(*) FROM "FxRate" WHERE "from" = 'USD' AND "to" = 'COP' AND "rate" = round("rate", 2) AND "rate" > 0
--   UNION ALL SELECT 'transactions marked as a subscription, mark dropped', count(*) FROM "transactions" WHERE "is_subscription"
--   UNION ALL SELECT 'forecast points, dropped', count(*) FROM "CashFlowPoint";
-- A refused line above 0 means fix those rows first. Run anyway, this migration fails inside its
-- transaction, leaves every table as it was, and needs
-- prisma migrate resolve --rolled-back 20261218160000_rates_and_planning_tables before a retry.

-- One transaction: a failing statement leaves every table as it was.
BEGIN;

-- No shipped code wrote a budget, a subscription or a rate, so no rule says what such a row means
-- beyond a USD to COP rate as published.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM "Budget") OR EXISTS (SELECT 1 FROM "Subscription")
    OR EXISTS (SELECT 1 FROM "FxRate" WHERE "from" <> 'USD' OR "to" <> 'COP' OR "rate" <> round("rate", 2) OR "rate" <= 0) THEN
    RAISE EXCEPTION 'Budget, Subscription or FxRate rows this migration cannot convert exist: fix them by hand first, as this migration''s header says';
  END IF;
END $$;

CREATE TYPE "RateSource" AS ENUM ('FETCHED', 'MANUAL');

-- trm_rates: "FxRate" renamed in place, so the transactions' trm_id key follows it.
ALTER TABLE "FxRate" RENAME TO "trm_rates";
ALTER TABLE "trm_rates" RENAME CONSTRAINT "FxRate_pkey" TO "trm_rates_pkey";
DROP INDEX "FxRate_from_to_rate_date_key";
ALTER TABLE "trm_rates" RENAME COLUMN "rate_date" TO "valid_from_date";
ALTER TABLE "trm_rates" ADD COLUMN "valid_to_date" DATE,
ADD COLUMN "source" "RateSource",
ADD COLUMN "superseded_at" TIMESTAMPTZ(3),
ADD COLUMN "version" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN "voided_at" TIMESTAMPTZ(3),
ADD COLUMN "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- No shipped code fetched a rate, so every old row was entered by hand: a manual TRM covering its
-- one date, which the official TRM replaces when it arrives (R-2, AD-13).
UPDATE "trm_rates" SET "valid_to_date" = "valid_from_date", "source" = 'MANUAL';

ALTER TABLE "trm_rates" ALTER COLUMN "valid_to_date" SET NOT NULL,
ALTER COLUMN "source" SET NOT NULL,
ALTER COLUMN "rate" SET DATA TYPE DECIMAL(20,2),
DROP COLUMN "from",
DROP COLUMN "to";

ALTER TABLE "trm_rates" ADD CONSTRAINT "trm_rates_rate_check" CHECK ("rate" > 0),
ADD CONSTRAINT "trm_rates_valid_dates_check" CHECK ("valid_from_date" <= "valid_to_date"),
ADD CONSTRAINT "trm_rates_manual_date_check" CHECK ("source" = 'FETCHED' OR "valid_from_date" = "valid_to_date");
-- No date falls in two TRM rows in force; a superseded or voided row is out of force (R-2, AD-3).
ALTER TABLE "trm_rates" ADD CONSTRAINT "trm_rates_in_force_excl" EXCLUDE USING gist (daterange("valid_from_date", "valid_to_date", '[]') WITH &&) WHERE ("superseded_at" IS NULL AND "voided_at" IS NULL);

-- asset_prices: an asset's USD price on a date (FR-21, AD-13).
CREATE TABLE "asset_prices" (
    "id" TEXT NOT NULL,
    "asset_code" TEXT NOT NULL,
    "price_date" DATE NOT NULL,
    "usd_price" DECIMAL(38,18) NOT NULL,
    "source" "RateSource" NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "voided_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "asset_prices_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "asset_prices_usd_price_check" CHECK ("usd_price" > 0)
);

-- uvr_values: the COP value of one UVR on a date (FR-23, R-8, AD-13).
CREATE TABLE "uvr_values" (
    "id" TEXT NOT NULL,
    "value_date" DATE NOT NULL,
    "rate" DECIMAL(20,6) NOT NULL,
    "source" "RateSource" NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "voided_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "uvr_values_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "uvr_values_rate_check" CHECK ("rate" > 0)
);

-- holiday_overrides: the owner's added or removed public holiday on a date (FR-41, AD-8).
CREATE TABLE "holiday_overrides" (
    "id" TEXT NOT NULL,
    "override_date" DATE NOT NULL,
    "is_holiday" BOOLEAN NOT NULL,
    "source" "RateSource" NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "voided_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "holiday_overrides_pkey" PRIMARY KEY ("id")
);

-- budget_limits: owner-scoped limit rows per category and month, stored only where set or
-- confirmed (FR-33, AD-9).
CREATE TABLE "budget_limits" (
    "id" TEXT NOT NULL,
    "owner_id" TEXT NOT NULL,
    "category_id" TEXT NOT NULL,
    "month_date" DATE NOT NULL,
    "limit_centavos" BIGINT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "voided_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "budget_limits_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "budget_limits_limit_centavos_check" CHECK ("limit_centavos" BETWEEN -9999999999999 AND 9999999999999),
    CONSTRAINT "budget_limits_month_date_check" CHECK (EXTRACT(DAY FROM "month_date") = 1)
);
-- One live row per owner, category and month (AD-9), a partial index Prisma's schema cannot hold (AD-3).
CREATE UNIQUE INDEX "budget_limits_owner_id_category_id_month_date_key" ON "budget_limits"("owner_id", "category_id", "month_date") WHERE "voided_at" IS NULL;
ALTER TABLE "budget_limits" ADD CONSTRAINT "budget_limits_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "auth_user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "budget_limits" ADD CONSTRAINT "budget_limits_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Today's budget table (refused above while it holds a row) and its period enum go.
DROP TABLE "Budget";
DROP TYPE "BudgetPeriod";

-- The subscription records retire (refused above while they hold a row), and with them the
-- transactions' link, null on every row, and its mark.
ALTER TABLE "transactions" DROP COLUMN "subscription_id",
DROP COLUMN "is_subscription";
DROP TABLE "Subscription";

-- The precomputed forecast goes: the forecast is computed on request (AD-9).
DROP TABLE "CashFlowPoint";

COMMIT;
