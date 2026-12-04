-- A-14: every *_centavos column holds at most 99.999.999.999,99 either way, 9999999999999 centavos.
-- A CHECK bounds the size both ways, since a sign is each command schema's rule (AD-13), and a NULL
-- passes it.
--
-- Before deploying to a kept database, count its rows past the bound, read only:
--   SELECT 'Account.balance_centavos', count(*) FROM "Account" WHERE "balance_centavos" NOT BETWEEN -9999999999999 AND 9999999999999
--   UNION ALL SELECT 'Transaction.amount_centavos', count(*) FROM "Transaction" WHERE "amount_centavos" NOT BETWEEN -9999999999999 AND 9999999999999
--   UNION ALL SELECT 'Transaction.cop_amount_centavos', count(*) FROM "Transaction" WHERE "cop_amount_centavos" NOT BETWEEN -9999999999999 AND 9999999999999
--   UNION ALL SELECT 'Budget.limit_centavos', count(*) FROM "Budget" WHERE "limit_centavos" NOT BETWEEN -9999999999999 AND 9999999999999
--   UNION ALL SELECT 'Debt.principal_centavos', count(*) FROM "Debt" WHERE "principal_centavos" NOT BETWEEN -9999999999999 AND 9999999999999
--   UNION ALL SELECT 'Debt.balance_centavos', count(*) FROM "Debt" WHERE "balance_centavos" NOT BETWEEN -9999999999999 AND 9999999999999
--   UNION ALL SELECT 'Debt.min_payment_centavos', count(*) FROM "Debt" WHERE "min_payment_centavos" NOT BETWEEN -9999999999999 AND 9999999999999
--   UNION ALL SELECT 'Debt.credit_limit_centavos', count(*) FROM "Debt" WHERE "credit_limit_centavos" NOT BETWEEN -9999999999999 AND 9999999999999
--   UNION ALL SELECT 'Investment.avg_cost_centavos', count(*) FROM "Investment" WHERE "avg_cost_centavos" NOT BETWEEN -9999999999999 AND 9999999999999
--   UNION ALL SELECT 'Subscription.amount_centavos', count(*) FROM "Subscription" WHERE "amount_centavos" NOT BETWEEN -9999999999999 AND 9999999999999
--   UNION ALL SELECT 'CashFlowPoint.projected_balance_centavos', count(*) FROM "CashFlowPoint" WHERE "projected_balance_centavos" NOT BETWEEN -9999999999999 AND 9999999999999;
-- Any count above 0 means fix those rows first. Run anyway, this migration fails inside its
-- transaction, leaves every table as it was, and needs
-- prisma migrate resolve --rolled-back 20261204043216_centavos_bound before a retry.

-- One transaction: a row past the bound leaves every table as it was.
BEGIN;

ALTER TABLE "Account" ADD CONSTRAINT "Account_balance_centavos_check" CHECK ("balance_centavos" BETWEEN -9999999999999 AND 9999999999999);

ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_amount_centavos_check" CHECK ("amount_centavos" BETWEEN -9999999999999 AND 9999999999999),
ADD CONSTRAINT "Transaction_cop_amount_centavos_check" CHECK ("cop_amount_centavos" BETWEEN -9999999999999 AND 9999999999999);

ALTER TABLE "Budget" ADD CONSTRAINT "Budget_limit_centavos_check" CHECK ("limit_centavos" BETWEEN -9999999999999 AND 9999999999999);

ALTER TABLE "Debt" ADD CONSTRAINT "Debt_principal_centavos_check" CHECK ("principal_centavos" BETWEEN -9999999999999 AND 9999999999999),
ADD CONSTRAINT "Debt_balance_centavos_check" CHECK ("balance_centavos" BETWEEN -9999999999999 AND 9999999999999),
ADD CONSTRAINT "Debt_min_payment_centavos_check" CHECK ("min_payment_centavos" BETWEEN -9999999999999 AND 9999999999999),
ADD CONSTRAINT "Debt_credit_limit_centavos_check" CHECK ("credit_limit_centavos" BETWEEN -9999999999999 AND 9999999999999);

ALTER TABLE "Investment" ADD CONSTRAINT "Investment_avg_cost_centavos_check" CHECK ("avg_cost_centavos" BETWEEN -9999999999999 AND 9999999999999);

ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_amount_centavos_check" CHECK ("amount_centavos" BETWEEN -9999999999999 AND 9999999999999);

ALTER TABLE "CashFlowPoint" ADD CONSTRAINT "CashFlowPoint_projected_balance_centavos_check" CHECK ("projected_balance_centavos" BETWEEN -9999999999999 AND 9999999999999);

COMMIT;
