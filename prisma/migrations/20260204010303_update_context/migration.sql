/*
  Warnings:

  - The values [DESCRIPTION,AI,PI,RN,P_AI,P_PI,P_RN,GENERAL,VT,IF,AE,R,TAG,SUGGESTION,CK,OBJECTIVE,ER,KPIS] on the enum `Context` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "public"."Context_new" AS ENUM ('GENERATION', 'PRE_SCREENING', 'DETAILED_SCREENING', 'MATERIALIZATION', 'EXPERIMENTATION', 'SCALE');
ALTER TABLE "public"."Comments_funnel" ALTER COLUMN "context" TYPE "public"."Context_new" USING ("context"::text::"public"."Context_new");
ALTER TYPE "public"."Context" RENAME TO "Context_old";
ALTER TYPE "public"."Context_new" RENAME TO "Context";
DROP TYPE "public"."Context_old";
COMMIT;
