-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "public"."NotificationType" ADD VALUE 'ACCOUNT_SUSPENDED';
ALTER TYPE "public"."NotificationType" ADD VALUE 'ACCOUNT_RESTORED';
ALTER TYPE "public"."NotificationType" ADD VALUE 'DONATION_REMOVED';
ALTER TYPE "public"."NotificationType" ADD VALUE 'CLAIM_CANCELLED';

-- AlterTable
ALTER TABLE "public"."activity_logs" ADD COLUMN     "description" TEXT;

-- AlterTable
ALTER TABLE "public"."notifications" ADD COLUMN     "metadata" JSONB;

-- AlterTable
ALTER TABLE "public"."ratings" ADD COLUMN     "flagReason" TEXT,
ADD COLUMN     "relatedClaimId" TEXT,
ADD COLUMN     "relatedDonationId" TEXT;
