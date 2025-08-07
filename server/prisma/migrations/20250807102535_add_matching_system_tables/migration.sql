-- CreateTable
CREATE TABLE "public"."matching_preferences" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "preferredCategories" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "acceptableCategories" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "dietaryRestrictions" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "maxDistance" DOUBLE PRECISION NOT NULL DEFAULT 10.0,
    "urgencyPreferences" TEXT[] DEFAULT ARRAY['HIGH', 'MEDIUM', 'LOW']::TEXT[],
    "freshnessPreferences" TEXT[] DEFAULT ARRAY['EXCELLENT', 'GOOD', 'ACCEPTABLE']::TEXT[],
    "quantityPreferences" JSONB NOT NULL,
    "timePreferences" JSONB NOT NULL,
    "notificationSettings" JSONB NOT NULL,
    "algorithmSettings" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "matching_preferences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."availability_alerts" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "category" TEXT,
    "subcategory" TEXT,
    "location" JSONB,
    "radius" DOUBLE PRECISION NOT NULL DEFAULT 10.0,
    "urgency" TEXT,
    "quantity" INTEGER,
    "unit" TEXT,
    "dietaryRestrictions" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "specialRequirements" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "notificationPreferences" JSONB NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastTriggeredAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "availability_alerts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."match_likes" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "donationId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "match_likes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."saved_matches" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "donationId" TEXT NOT NULL,
    "notes" TEXT,
    "priority" TEXT NOT NULL DEFAULT 'normal',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "saved_matches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."match_feedback" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "donationId" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "feedback" TEXT,
    "categories" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "helpful" BOOLEAN,
    "wouldClaimAgain" BOOLEAN,
    "suggestions" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "match_feedback_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."match_interactions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "donationId" TEXT NOT NULL,
    "interactionType" TEXT NOT NULL,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "match_interactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."matching_reports" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "reportType" TEXT NOT NULL,
    "period" JSONB NOT NULL,
    "data" JSONB NOT NULL,
    "format" TEXT NOT NULL DEFAULT 'json',
    "downloadUrl" TEXT,
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "matching_reports_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "matching_preferences_userId_key" ON "public"."matching_preferences"("userId");

-- CreateIndex
CREATE INDEX "availability_alerts_userId_idx" ON "public"."availability_alerts"("userId");

-- CreateIndex
CREATE INDEX "availability_alerts_category_idx" ON "public"."availability_alerts"("category");

-- CreateIndex
CREATE INDEX "availability_alerts_isActive_idx" ON "public"."availability_alerts"("isActive");

-- CreateIndex
CREATE INDEX "match_likes_userId_idx" ON "public"."match_likes"("userId");

-- CreateIndex
CREATE INDEX "match_likes_donationId_idx" ON "public"."match_likes"("donationId");

-- CreateIndex
CREATE UNIQUE INDEX "match_likes_userId_donationId_key" ON "public"."match_likes"("userId", "donationId");

-- CreateIndex
CREATE INDEX "saved_matches_userId_idx" ON "public"."saved_matches"("userId");

-- CreateIndex
CREATE INDEX "saved_matches_donationId_idx" ON "public"."saved_matches"("donationId");

-- CreateIndex
CREATE UNIQUE INDEX "saved_matches_userId_donationId_key" ON "public"."saved_matches"("userId", "donationId");

-- CreateIndex
CREATE INDEX "match_feedback_userId_idx" ON "public"."match_feedback"("userId");

-- CreateIndex
CREATE INDEX "match_feedback_donationId_idx" ON "public"."match_feedback"("donationId");

-- CreateIndex
CREATE UNIQUE INDEX "match_feedback_userId_donationId_key" ON "public"."match_feedback"("userId", "donationId");

-- CreateIndex
CREATE INDEX "match_interactions_userId_idx" ON "public"."match_interactions"("userId");

-- CreateIndex
CREATE INDEX "match_interactions_donationId_idx" ON "public"."match_interactions"("donationId");

-- CreateIndex
CREATE INDEX "match_interactions_interactionType_idx" ON "public"."match_interactions"("interactionType");

-- CreateIndex
CREATE INDEX "match_interactions_createdAt_idx" ON "public"."match_interactions"("createdAt");

-- CreateIndex
CREATE INDEX "matching_reports_userId_idx" ON "public"."matching_reports"("userId");

-- CreateIndex
CREATE INDEX "matching_reports_reportType_idx" ON "public"."matching_reports"("reportType");

-- CreateIndex
CREATE INDEX "matching_reports_createdAt_idx" ON "public"."matching_reports"("createdAt");

-- AddForeignKey
ALTER TABLE "public"."matching_preferences" ADD CONSTRAINT "matching_preferences_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."availability_alerts" ADD CONSTRAINT "availability_alerts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."match_likes" ADD CONSTRAINT "match_likes_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."match_likes" ADD CONSTRAINT "match_likes_donationId_fkey" FOREIGN KEY ("donationId") REFERENCES "public"."donations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."saved_matches" ADD CONSTRAINT "saved_matches_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."saved_matches" ADD CONSTRAINT "saved_matches_donationId_fkey" FOREIGN KEY ("donationId") REFERENCES "public"."donations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."match_feedback" ADD CONSTRAINT "match_feedback_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."match_feedback" ADD CONSTRAINT "match_feedback_donationId_fkey" FOREIGN KEY ("donationId") REFERENCES "public"."donations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."match_interactions" ADD CONSTRAINT "match_interactions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."match_interactions" ADD CONSTRAINT "match_interactions_donationId_fkey" FOREIGN KEY ("donationId") REFERENCES "public"."donations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."matching_reports" ADD CONSTRAINT "matching_reports_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
