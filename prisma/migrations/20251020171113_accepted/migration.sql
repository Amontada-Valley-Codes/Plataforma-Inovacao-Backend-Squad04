/*
  Warnings:

  - The values [REVIEW] on the enum `request_status` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "public"."request_status_new" AS ENUM ('PENDING', 'ACCEPTED', 'DENIED');
ALTER TABLE "public"."Enterprise" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "public"."Startup" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "public"."Enterprise" ALTER COLUMN "status" TYPE "public"."request_status_new" USING ("status"::text::"public"."request_status_new");
ALTER TABLE "public"."Startup" ALTER COLUMN "status" TYPE "public"."request_status_new" USING ("status"::text::"public"."request_status_new");
ALTER TYPE "public"."request_status" RENAME TO "request_status_old";
ALTER TYPE "public"."request_status_new" RENAME TO "request_status";
DROP TYPE "public"."request_status_old";
ALTER TABLE "public"."Enterprise" ALTER COLUMN "status" SET DEFAULT 'PENDING';
ALTER TABLE "public"."Startup" ALTER COLUMN "status" SET DEFAULT 'PENDING';
COMMIT;
