/*
  Warnings:

  - A unique constraint covering the columns `[oauthProvider,oauthProviderId]` on the table `users` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "public"."users" ADD COLUMN     "oauthAccessToken" TEXT,
ADD COLUMN     "oauthExpiresAt" TIMESTAMP(3),
ADD COLUMN     "oauthProvider" TEXT,
ADD COLUMN     "oauthProviderId" TEXT,
ADD COLUMN     "oauthRefreshToken" TEXT,
ALTER COLUMN "password" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "users_oauthProvider_oauthProviderId_idx" ON "public"."users"("oauthProvider", "oauthProviderId");

-- CreateIndex
CREATE UNIQUE INDEX "users_oauthProvider_oauthProviderId_key" ON "public"."users"("oauthProvider", "oauthProviderId");
