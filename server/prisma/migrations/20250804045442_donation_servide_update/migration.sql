-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "public"."UserType" ADD VALUE 'SOCIAL_WORKER';
ALTER TYPE "public"."UserType" ADD VALUE 'VOLUNTEER_ORGANIZATION';
ALTER TYPE "public"."UserType" ADD VALUE 'RELIGIOUS_ORGANIZATION';
ALTER TYPE "public"."UserType" ADD VALUE 'SCHOOL_UNIVERSITY';
ALTER TYPE "public"."UserType" ADD VALUE 'HOSPITAL_CLINIC';
ALTER TYPE "public"."UserType" ADD VALUE 'CORPORATE_OFFICE';

-- AlterTable
ALTER TABLE "public"."donations" ADD COLUMN     "currency" TEXT DEFAULT 'USD',
ADD COLUMN     "isFree" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "negotiable" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "paymentMethod" TEXT,
ADD COLUMN     "price" DOUBLE PRECISION,
ADD COLUMN     "priorityRecipients" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "targetRecipients" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "public"."user_profiles" ADD COLUMN     "availabilitySchedule" JSONB,
ADD COLUMN     "canMakeDonations" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "canReceiveDonations" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "canVolunteer" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "maxPickupDistance" DOUBLE PRECISION,
ADD COLUMN     "preferredDonationTypes" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "vehicleType" TEXT;

-- CreateIndex
CREATE INDEX "donations_isFree_idx" ON "public"."donations"("isFree");

-- CreateIndex
CREATE INDEX "donations_price_idx" ON "public"."donations"("price");

-- CreateIndex
CREATE INDEX "donations_targetRecipients_idx" ON "public"."donations"("targetRecipients");
