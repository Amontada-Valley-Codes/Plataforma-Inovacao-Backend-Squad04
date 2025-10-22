-- AlterEnum
ALTER TYPE "public"."request_status" ADD VALUE 'CANCELED';

-- AlterTable
ALTER TABLE "public"."Match" ADD COLUMN     "status" "public"."request_status" NOT NULL DEFAULT 'PENDING';
