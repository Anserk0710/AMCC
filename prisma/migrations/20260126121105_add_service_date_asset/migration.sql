-- AlterTable
ALTER TABLE "Asset" ADD COLUMN     "nextServiceDate" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "Asset_orgId_nextServiceDate_idx" ON "Asset"("orgId", "nextServiceDate");
