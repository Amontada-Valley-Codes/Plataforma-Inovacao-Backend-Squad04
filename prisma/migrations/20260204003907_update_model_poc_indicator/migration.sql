-- AlterTable
ALTER TABLE "public"."PoCIndicator" ADD COLUMN     "metric" TEXT,
ALTER COLUMN "name" DROP NOT NULL;
