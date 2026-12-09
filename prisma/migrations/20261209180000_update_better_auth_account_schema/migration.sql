BEGIN;

CREATE UNIQUE INDEX "Account_providerId_accountId_key" ON "Account"("providerId", "accountId");
DROP INDEX "Account_issuer_accountId_key";
ALTER TABLE "Account" DROP COLUMN "issuer";

COMMIT;
