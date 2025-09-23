/*
  Warnings:

  - The values [IDEACAO,OPERACAO,TRACAO,ESCALA] on the enum `maturity` will be removed. If these variants are still used in the database, this will fail.
  - The values [TECNOLOGIA,FINANCAS,SAUDE,ADMINISTRATIVO,TURISMO,SEGURANCA,EDUCACAO] on the enum `segment` will be removed. If these variants are still used in the database, this will fail.
  - The values [COMUM,ADMINISTRADOR,AVALIADOR,GESTOR] on the enum `valueUser` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "public"."maturity_new" AS ENUM ('IDEATION', 'OPERATION', 'TRACTION', 'SCALE');
ALTER TABLE "public"."Startup" ALTER COLUMN "maturity_stage" TYPE "public"."maturity_new" USING ("maturity_stage"::text::"public"."maturity_new");
ALTER TYPE "public"."maturity" RENAME TO "maturity_old";
ALTER TYPE "public"."maturity_new" RENAME TO "maturity";
DROP TYPE "public"."maturity_old";
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "public"."segment_new" AS ENUM ('TECHNOLOGY', 'FINANCE', 'HEALTH', 'ADMINISTRATIVE', 'TOURISM', 'SECURITY', 'EDUCATION');
ALTER TABLE "public"."Startup" ALTER COLUMN "industry_segment" TYPE "public"."segment_new" USING ("industry_segment"::text::"public"."segment_new");
ALTER TYPE "public"."segment" RENAME TO "segment_old";
ALTER TYPE "public"."segment_new" RENAME TO "segment";
DROP TYPE "public"."segment_old";
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "public"."valueUser_new" AS ENUM ('COMMON', 'ADMINISTRATOR', 'EVALUATOR', 'MANAGER');
ALTER TABLE "public"."User" ALTER COLUMN "typeUser" TYPE "public"."valueUser_new" USING ("typeUser"::text::"public"."valueUser_new");
ALTER TYPE "public"."valueUser" RENAME TO "valueUser_old";
ALTER TYPE "public"."valueUser_new" RENAME TO "valueUser";
DROP TYPE "public"."valueUser_old";
COMMIT;
