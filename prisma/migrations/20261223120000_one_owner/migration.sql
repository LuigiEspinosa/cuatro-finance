-- FR-2, AD-3: at most one owner row, and AD-16's provisioning command's security event kind.
BEGIN;

-- Every row has the same key, so the table holds one row at most. Prisma's schema cannot hold this
-- index and its drift check passes over it, so an int test proves it.
CREATE UNIQUE INDEX "auth_user_one_owner" ON "auth_user" ((true));

-- Added inside this transaction and used by no statement in it.
ALTER TYPE "SecurityEventKind" ADD VALUE 'PROVISIONING';

COMMIT;
