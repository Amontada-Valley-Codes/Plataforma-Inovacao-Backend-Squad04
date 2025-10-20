-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "public"."ProblemSolved" ADD VALUE 'ENERGY';
ALTER TYPE "public"."ProblemSolved" ADD VALUE 'LOGISTICS';
ALTER TYPE "public"."ProblemSolved" ADD VALUE 'SOCIAL';
ALTER TYPE "public"."ProblemSolved" ADD VALUE 'BUSINESS';

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "public"."TechnologyUsed" ADD VALUE 'ROBOTICS';
ALTER TYPE "public"."TechnologyUsed" ADD VALUE 'VR_AR';
ALTER TYPE "public"."TechnologyUsed" ADD VALUE 'MOBILE';
ALTER TYPE "public"."TechnologyUsed" ADD VALUE 'CYBERSECURITY';

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "public"."segment" ADD VALUE 'AGRICULTURE';
ALTER TYPE "public"."segment" ADD VALUE 'DESIGN';
ALTER TYPE "public"."segment" ADD VALUE 'ENERGY';
ALTER TYPE "public"."segment" ADD VALUE 'MANUFACTURING';
