-- U2: better-auth 1.7 reads three more two-factor columns. Each default fills the existing rows,
-- so a current TOTP enrollment stays verified with no failed attempts counted.

-- AlterTable
ALTER TABLE "auth_two_factor" ADD COLUMN     "failedVerificationCount" INTEGER DEFAULT 0,
ADD COLUMN     "lockedUntil" TIMESTAMP(3),
ADD COLUMN     "verified" BOOLEAN DEFAULT true;
