-- AlterEnum
ALTER TYPE "NotificationType" ADD VALUE 'FRIEND_ACCEPTED';

-- AlterTable
-- Profile view counts are derived live from the ProfileView relation
-- (_count.views in profile.controller.ts), so no denormalized counter column
-- is needed here.
ALTER TABLE "Profile" ADD COLUMN "autoAcceptFriendRequests" BOOLEAN NOT NULL DEFAULT false;
