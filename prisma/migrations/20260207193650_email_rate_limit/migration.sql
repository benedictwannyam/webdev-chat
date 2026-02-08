-- CreateTable
CREATE TABLE "EmailRateLimitBucket" (
    "id" TEXT NOT NULL,
    "emailKey" TEXT NOT NULL,
    "scope" TEXT NOT NULL,
    "bucketKey" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EmailRateLimitBucket_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "EmailRateLimitBucket_emailKey_scope_bucketKey_idx" ON "EmailRateLimitBucket"("emailKey", "scope", "bucketKey");

-- CreateIndex
CREATE UNIQUE INDEX "EmailRateLimitBucket_emailKey_scope_bucketKey_key" ON "EmailRateLimitBucket"("emailKey", "scope", "bucketKey");
