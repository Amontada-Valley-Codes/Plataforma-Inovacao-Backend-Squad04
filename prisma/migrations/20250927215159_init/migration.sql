-- CreateEnum
CREATE TYPE "public"."UserType" AS ENUM ('COMMON', 'ADMINISTRATOR', 'EVALUATOR', 'MANAGER');

-- CreateEnum
CREATE TYPE "public"."CompanySector" AS ENUM ('ADMINISTRATIVE', 'FINANCIAL', 'ACCOUNTING', 'LEGAL', 'HUMAN_RESOURCES', 'MARKETING', 'SALES', 'COMMERCIAL', 'SUPPLY', 'LOGISTICS', 'PRODUCTION', 'TECHNOLOGY', 'ENGINEERING', 'CUSTOMER_SERVICE', 'QUALITY', 'RESEARCH_DEVELOPMENT', 'HEALTH_SAFETY', 'OTHER');

-- CreateEnum
CREATE TYPE "public"."ChallengeVisibility" AS ENUM ('PUBLIC', 'INTERNAL');

-- CreateEnum
CREATE TYPE "public"."ChallengeStatus" AS ENUM ('GENERATION', 'PRE_SCREENING', 'IDEATION', 'DETAILED_SCREENING', 'EXPERIMENTATION');

-- CreateEnum
CREATE TYPE "public"."ChallengeArea" AS ENUM ('TECHNOLOGY', 'HEALTH', 'EDUCATION', 'ENVIRONMENT', 'BUSINESS', 'SOCIAL', 'ENGINEERING', 'AGRICULTURE', 'DESIGN', 'OTHER');

-- CreateEnum
CREATE TYPE "public"."segment" AS ENUM ('TECHNOLOGY', 'FINANCE', 'HEALTH', 'ADMINISTRATIVE', 'TOURISM', 'SECURITY', 'EDUCATION');

-- CreateEnum
CREATE TYPE "public"."maturity" AS ENUM ('IDEATION', 'OPERATION', 'TRACTION', 'SCALE');

-- CreateEnum
CREATE TYPE "public"."Technology" AS ENUM ('AI', 'BLOCKCHAIN', 'CLOUD_COMPUTING', 'IOT', 'BIG_DATA', 'MACHINE_LEARNING', 'VR_AR', 'BIOTECH', 'ROBOTICS', 'SAAS', 'MOBILE', 'WEB', 'OTHER');

-- CreateTable
CREATE TABLE "public"."Users" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "password" TEXT,
    "googleId" TEXT,
    "lastAccessAt" TEXT,
    "user_type" "public"."UserType" NOT NULL DEFAULT 'COMMON',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "enterpriseId" TEXT,

    CONSTRAINT "Users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Enterprise" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "cnpj" TEXT NOT NULL,
    "sector" "public"."CompanySector" NOT NULL,
    "description" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "email" TEXT NOT NULL,

    CONSTRAINT "Enterprise_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Invitation" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "enterpriseId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "type_user" "public"."UserType" NOT NULL DEFAULT 'COMMON',
    "token" TEXT NOT NULL,

    CONSTRAINT "Invitation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Challenge" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "area" "public"."ChallengeArea" NOT NULL,
    "description" TEXT NOT NULL,
    "visibility" "public"."ChallengeVisibility" NOT NULL,
    "status" "public"."ChallengeStatus" NOT NULL DEFAULT 'GENERATION',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "strategic_alignment" TEXT,
    "innovative_potential" TEXT,
    "business_relevance" TEXT,

    CONSTRAINT "Challenge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Comment" (
    "id" TEXT NOT NULL,
    "comment" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "challengeId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "Comment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Startup" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "cnpj" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "industry_segment" "public"."segment" NOT NULL,
    "problems_solved" TEXT[],
    "technologies_used" "public"."Technology"[],
    "maturity_stage" "public"."maturity" NOT NULL,
    "location" TEXT NOT NULL,
    "founders" TEXT[],
    "pitch" TEXT NOT NULL,
    "useful_links" JSONB NOT NULL,

    CONSTRAINT "Startup_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Users_email_key" ON "public"."Users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Users_googleId_key" ON "public"."Users"("googleId");

-- CreateIndex
CREATE UNIQUE INDEX "Enterprise_cnpj_key" ON "public"."Enterprise"("cnpj");

-- CreateIndex
CREATE UNIQUE INDEX "Invitation_email_key" ON "public"."Invitation"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Invitation_token_key" ON "public"."Invitation"("token");

-- CreateIndex
CREATE UNIQUE INDEX "Startup_cnpj_key" ON "public"."Startup"("cnpj");

-- AddForeignKey
ALTER TABLE "public"."Users" ADD CONSTRAINT "Users_enterpriseId_fkey" FOREIGN KEY ("enterpriseId") REFERENCES "public"."Enterprise"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Invitation" ADD CONSTRAINT "Invitation_enterpriseId_fkey" FOREIGN KEY ("enterpriseId") REFERENCES "public"."Enterprise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Comment" ADD CONSTRAINT "Comment_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "public"."Challenge"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Comment" ADD CONSTRAINT "Comment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
