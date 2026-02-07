-- CreateTable
CREATE TABLE "tenant_policies" (
    "id" SERIAL NOT NULL,
    "tenantId" TEXT NOT NULL,
    "allowApollo" BOOLEAN NOT NULL DEFAULT false,
    "allowLlm" BOOLEAN NOT NULL DEFAULT false,
    "allowLlmAuto" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tenant_policies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enrich_jobs" (
    "id" SERIAL NOT NULL,
    "tenantId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "emailHash" TEXT NOT NULL,
    "emailEncrypted" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'CREATED',
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "enrich_jobs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enrich_results" (
    "id" SERIAL NOT NULL,
    "jobId" INTEGER NOT NULL,
    "provider" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "redactedJson" JSONB,
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "enrich_results_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enrich_summaries" (
    "id" SERIAL NOT NULL,
    "jobId" INTEGER NOT NULL,
    "provider" TEXT NOT NULL,
    "summaryText" TEXT NOT NULL,
    "provenanceJson" JSONB,
    "status" TEXT NOT NULL DEFAULT 'COMPLETED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "enrich_summaries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" SERIAL NOT NULL,
    "tenantId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "jobId" INTEGER,
    "provider" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "endpoint" TEXT,
    "requestId" TEXT,
    "consentFlag" BOOLEAN NOT NULL DEFAULT false,
    "fieldsSentHash" TEXT NOT NULL,
    "errorCode" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tenant_policies_tenantId_key" ON "tenant_policies"("tenantId");

-- CreateIndex
CREATE INDEX "enrich_jobs_tenantId_idx" ON "enrich_jobs"("tenantId");

-- CreateIndex
CREATE INDEX "enrich_jobs_emailHash_idx" ON "enrich_jobs"("emailHash");

-- CreateIndex
CREATE INDEX "enrich_jobs_expiresAt_idx" ON "enrich_jobs"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "enrich_results_jobId_provider_key" ON "enrich_results"("jobId", "provider");

-- CreateIndex
CREATE INDEX "enrich_results_jobId_idx" ON "enrich_results"("jobId");

-- CreateIndex
CREATE INDEX "enrich_summaries_jobId_idx" ON "enrich_summaries"("jobId");

-- CreateIndex
CREATE INDEX "audit_logs_tenantId_idx" ON "audit_logs"("tenantId");

-- CreateIndex
CREATE INDEX "audit_logs_jobId_idx" ON "audit_logs"("jobId");

-- CreateIndex
CREATE INDEX "audit_logs_provider_idx" ON "audit_logs"("provider");

-- CreateIndex
CREATE INDEX "audit_logs_createdAt_idx" ON "audit_logs"("createdAt");

-- AddForeignKey
ALTER TABLE "enrich_results" ADD CONSTRAINT "enrich_results_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "enrich_jobs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enrich_summaries" ADD CONSTRAINT "enrich_summaries_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "enrich_jobs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "enrich_jobs"("id") ON DELETE SET NULL ON UPDATE CASCADE;
