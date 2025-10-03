-- CreateEnum
CREATE TYPE "public"."typeUser" AS ENUM ('COMMON', 'ADMINISTRATOR', 'EVALUATOR', 'MANAGER');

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
CREATE TYPE "public"."ProblemSolved" AS ENUM ('EDUCATION', 'HEALTHCARE', 'FINANCE', 'ENVIRONMENT', 'TRANSPORT', 'OTHER');

-- CreateEnum
CREATE TYPE "public"."TechnologyUsed" AS ENUM ('AI', 'BLOCKCHAIN', 'IOT', 'CLOUD', 'BIG_DATA', 'BIOTECH', 'OTHER');

-- CreateTable
CREATE TABLE "public"."Users" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "password" TEXT,
    "googleId" TEXT,
    "lastAccessAt" TEXT,
    "type_user" "public"."typeUser" NOT NULL DEFAULT 'COMMON',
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
CREATE TABLE "public"."Ideia" (
    "id" TEXT NOT NULL,
    "ideia" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "challengeId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "Ideia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."IdeaLike" (
    "id" TEXT NOT NULL,
    "usersId" TEXT NOT NULL,
    "ideaId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "IdeaLike_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Convite" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "enterpriseId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "type_user" "public"."typeUser" NOT NULL DEFAULT 'COMMON',
    "token" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "used" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Convite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Startup" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "cnpj" TEXT NOT NULL,
    "industry_segment" "public"."segment" NOT NULL,
    "problems_solved" "public"."ProblemSolved"[],
    "technologies_used" "public"."TechnologyUsed"[],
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
CREATE UNIQUE INDEX "Enterprise_email_key" ON "public"."Enterprise"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Challenge_name_key" ON "public"."Challenge"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Ideia_userId_challengeId_key" ON "public"."Ideia"("userId", "challengeId");

-- CreateIndex
CREATE UNIQUE INDEX "IdeaLike_usersId_ideaId_key" ON "public"."IdeaLike"("usersId", "ideaId");

-- CreateIndex
CREATE UNIQUE INDEX "Convite_email_key" ON "public"."Convite"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Convite_token_key" ON "public"."Convite"("token");

-- CreateIndex
CREATE UNIQUE INDEX "Startup_cnpj_key" ON "public"."Startup"("cnpj");

-- AddForeignKey
ALTER TABLE "public"."Users" ADD CONSTRAINT "Users_enterpriseId_fkey" FOREIGN KEY ("enterpriseId") REFERENCES "public"."Enterprise"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Ideia" ADD CONSTRAINT "Ideia_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "public"."Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Ideia" ADD CONSTRAINT "Ideia_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."IdeaLike" ADD CONSTRAINT "IdeaLike_usersId_fkey" FOREIGN KEY ("usersId") REFERENCES "public"."Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."IdeaLike" ADD CONSTRAINT "IdeaLike_ideaId_fkey" FOREIGN KEY ("ideaId") REFERENCES "public"."Ideia"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Convite" ADD CONSTRAINT "Convite_enterpriseId_fkey" FOREIGN KEY ("enterpriseId") REFERENCES "public"."Enterprise"("id") ON DELETE CASCADE ON UPDATE CASCADE;
