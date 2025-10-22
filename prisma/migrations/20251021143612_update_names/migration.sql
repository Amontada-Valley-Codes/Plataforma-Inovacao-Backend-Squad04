/*
  Warnings:

  - You are about to drop the column `accept` on the `Match` table. All the data in the column will be lost.
  - You are about to drop the column `invite` on the `Match` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `Match` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."Match" DROP COLUMN "accept",
DROP COLUMN "invite",
DROP COLUMN "status",
ADD COLUMN     "acceptEnterprise" "public"."request_status" NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "acceptStartup" "public"."request_status" NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "statusMatch" "public"."request_status" NOT NULL DEFAULT 'PENDING';
