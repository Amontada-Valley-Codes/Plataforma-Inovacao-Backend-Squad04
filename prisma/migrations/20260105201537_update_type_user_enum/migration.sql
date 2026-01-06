/*
  Warnings:

  - The values [COMMON,EVALUATOR] on the enum `typeUser` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "typeUser_new" AS ENUM ('ORGANIZER', 'COLLABORATOR', 'OBSERVER', 'INNOVATION_OFFICE', 'STEERING_COMMITTEE', 'ADMINISTRATOR', 'MANAGER', 'STARTUP');
ALTER TABLE "public"."Convite" ALTER COLUMN "type_user" DROP DEFAULT;
ALTER TABLE "public"."Users" ALTER COLUMN "type_user" DROP DEFAULT;
ALTER TABLE "Users" ALTER COLUMN "type_user" TYPE "typeUser_new" USING ("type_user"::text::"typeUser_new");
ALTER TABLE "Convite" ALTER COLUMN "type_user" TYPE "typeUser_new" USING ("type_user"::text::"typeUser_new");
ALTER TYPE "typeUser" RENAME TO "typeUser_old";
ALTER TYPE "typeUser_new" RENAME TO "typeUser";
DROP TYPE "public"."typeUser_old";
ALTER TABLE "Convite" ALTER COLUMN "type_user" SET DEFAULT 'COLLABORATOR';
ALTER TABLE "Users" ALTER COLUMN "type_user" SET DEFAULT 'COLLABORATOR';
COMMIT;

-- AlterTable
ALTER TABLE "Convite" ALTER COLUMN "type_user" SET DEFAULT 'COLLABORATOR';

-- AlterTable
ALTER TABLE "Users" ALTER COLUMN "type_user" SET DEFAULT 'COLLABORATOR';
