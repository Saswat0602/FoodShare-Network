-- CreateIndex
CREATE INDEX "addresses_userId_isDefault_idx" ON "public"."addresses"("userId", "isDefault");

-- CreateIndex
CREATE INDEX "addresses_type_idx" ON "public"."addresses"("type");

-- CreateIndex
CREATE INDEX "addresses_postalCode_idx" ON "public"."addresses"("postalCode");

-- CreateIndex
CREATE INDEX "claims_status_scheduledPickupTime_idx" ON "public"."claims"("status", "scheduledPickupTime");

-- CreateIndex
CREATE INDEX "claims_claimantId_createdAt_idx" ON "public"."claims"("claimantId", "createdAt");

-- CreateIndex
CREATE INDEX "claims_status_createdAt_idx" ON "public"."claims"("status", "createdAt");

-- CreateIndex
CREATE INDEX "claims_updatedAt_idx" ON "public"."claims"("updatedAt");

-- CreateIndex
CREATE INDEX "claims_confirmedAt_idx" ON "public"."claims"("confirmedAt");

-- CreateIndex
CREATE INDEX "claims_completedAt_idx" ON "public"."claims"("completedAt");

-- CreateIndex
CREATE INDEX "donations_status_urgency_createdAt_idx" ON "public"."donations"("status", "urgency", "createdAt");

-- CreateIndex
CREATE INDEX "donations_status_expiryDate_idx" ON "public"."donations"("status", "expiryDate");

-- CreateIndex
CREATE INDEX "donations_status_category_urgency_idx" ON "public"."donations"("status", "category", "urgency");

-- CreateIndex
CREATE INDEX "donations_donorId_createdAt_idx" ON "public"."donations"("donorId", "createdAt");

-- CreateIndex
CREATE INDEX "donations_isPublic_status_idx" ON "public"."donations"("isPublic", "status");

-- CreateIndex
CREATE INDEX "donations_publishedAt_idx" ON "public"."donations"("publishedAt");

-- CreateIndex
CREATE INDEX "donations_updatedAt_idx" ON "public"."donations"("updatedAt");

-- CreateIndex
CREATE INDEX "notifications_userId_isRead_idx" ON "public"."notifications"("userId", "isRead");

-- CreateIndex
CREATE INDEX "notifications_userId_type_isRead_idx" ON "public"."notifications"("userId", "type", "isRead");

-- CreateIndex
CREATE INDEX "notifications_userId_createdAt_idx" ON "public"."notifications"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "notifications_isRead_createdAt_idx" ON "public"."notifications"("isRead", "createdAt");

-- CreateIndex
CREATE INDEX "notifications_type_createdAt_idx" ON "public"."notifications"("type", "createdAt");

-- CreateIndex
CREATE INDEX "user_profiles_totalDonations_idx" ON "public"."user_profiles"("totalDonations");

-- CreateIndex
CREATE INDEX "user_profiles_totalClaims_idx" ON "public"."user_profiles"("totalClaims");

-- CreateIndex
CREATE INDEX "user_profiles_impactScore_idx" ON "public"."user_profiles"("impactScore");

-- CreateIndex
CREATE INDEX "users_deletedAt_idx" ON "public"."users"("deletedAt");

-- CreateIndex
CREATE INDEX "users_isActive_deletedAt_idx" ON "public"."users"("isActive", "deletedAt");

-- CreateIndex
CREATE INDEX "users_role_isActive_idx" ON "public"."users"("role", "isActive");

-- CreateIndex
CREATE INDEX "users_lastLoginAt_idx" ON "public"."users"("lastLoginAt");
