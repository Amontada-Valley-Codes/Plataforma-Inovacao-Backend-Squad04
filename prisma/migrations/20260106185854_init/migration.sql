-- CreateEnum
CREATE TYPE "typeUser" AS ENUM ('ORGANIZER', 'COLLABORATOR', 'OBSERVER', 'INNOVATION_OFFICE', 'STEERING_COMMITTEE', 'ADMINISTRATOR', 'MANAGER', 'STARTUP');

-- CreateEnum
CREATE TYPE "request_status" AS ENUM ('PENDING', 'ACCEPTED', 'DENIED', 'CANCELED');

-- CreateEnum
CREATE TYPE "CompanySector" AS ENUM ('ADMINISTRATIVE', 'FINANCIAL', 'ACCOUNTING', 'LEGAL', 'HUMAN_RESOURCES', 'MARKETING', 'SALES', 'COMMERCIAL', 'SUPPLY', 'LOGISTICS', 'PRODUCTION', 'TECHNOLOGY', 'ENGINEERING', 'CUSTOMER_SERVICE', 'QUALITY', 'RESEARCH_DEVELOPMENT', 'HEALTH_SAFETY', 'OTHER');

-- CreateEnum
CREATE TYPE "ChallengeVisibility" AS ENUM ('PUBLIC', 'INTERNAL', 'PRIVATE');

-- CreateEnum
CREATE TYPE "ChallengeStatus" AS ENUM ('GENERATION', 'PRE_SCREENING', 'IDEATION', 'DETAILED_SCREENING', 'EXPERIMENTATION', 'APPROVE', 'DISAPPROVE');

-- CreateEnum
CREATE TYPE "ChallengeArea" AS ENUM ('TECHNOLOGY', 'HEALTH', 'EDUCATION', 'ENVIRONMENT', 'BUSINESS', 'SOCIAL', 'ENGINEERING', 'AGRICULTURE', 'DESIGN', 'OTHER');

-- CreateEnum
CREATE TYPE "statusIdeia" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "segment" AS ENUM ('TECHNOLOGY', 'FINANCE', 'HEALTH', 'ADMINISTRATIVE', 'TOURISM', 'SECURITY', 'EDUCATION', 'AGRICULTURE', 'DESIGN', 'ENERGY', 'MANUFACTURING');

-- CreateEnum
CREATE TYPE "maturity" AS ENUM ('IDEATION', 'OPERATION', 'TRACTION', 'SCALE');

-- CreateEnum
CREATE TYPE "ProblemSolved" AS ENUM ('EDUCATION', 'HEALTHCARE', 'FINANCE', 'ENVIRONMENT', 'TRANSPORT', 'ENERGY', 'LOGISTICS', 'SOCIAL', 'BUSINESS', 'OTHER');

-- CreateEnum
CREATE TYPE "TechnologyUsed" AS ENUM ('AI', 'BLOCKCHAIN', 'IOT', 'CLOUD', 'BIG_DATA', 'BIOTECH', 'ROBOTICS', 'VR_AR', 'MOBILE', 'CYBERSECURITY', 'OTHER');

-- CreateEnum
CREATE TYPE "TipoApi" AS ENUM ('NENHUMA', 'API_EXTERNA', 'API_INTERNA', 'OUTRO');

-- CreateEnum
CREATE TYPE "Context" AS ENUM ('DESCRIPTION', 'AI', 'PI', 'RN', 'P_AI', 'P_PI', 'P_RN', 'GENERAL', 'VT', 'IF', 'AE', 'R', 'TAG', 'SUGGESTION', 'CK', 'OBJECTIVE', 'ER', 'KPIS');

-- CreateTable
CREATE TABLE "Users" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "password" TEXT,
    "googleId" TEXT,
    "lastAccessAt" TEXT,
    "type_user" "typeUser" NOT NULL DEFAULT 'COLLABORATOR',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "enterpriseId" TEXT,
    "image" JSONB,
    "startupId" TEXT,

    CONSTRAINT "Users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "experimentation" (
    "id" TEXT NOT NULL,
    "objective" TEXT NOT NULL,
    "minDelivery" TEXT NOT NULL,
    "deadline" TEXT NOT NULL,
    "testEnvironment" TEXT NOT NULL,
    "maturityLevel" INTEGER NOT NULL,
    "responsible" JSONB NOT NULL,
    "challengeId" TEXT NOT NULL,
    "usersId" TEXT NOT NULL,

    CONSTRAINT "experimentation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Kpis" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "target" TEXT,
    "experimentationId" TEXT NOT NULL,

    CONSTRAINT "Kpis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Match" (
    "id" TEXT NOT NULL,
    "statusMatch" "request_status" NOT NULL DEFAULT 'PENDING',
    "acceptStartup" "request_status" NOT NULL DEFAULT 'PENDING',
    "acceptEnterprise" "request_status" NOT NULL DEFAULT 'PENDING',
    "challengeId" TEXT NOT NULL,
    "enterpriseId" TEXT,
    "startupId" TEXT,

    CONSTRAINT "Match_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Enterprise" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "cnpj" TEXT NOT NULL,
    "sector" "CompanySector" NOT NULL,
    "description" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "gestorEmail" TEXT NOT NULL,
    "numeroGestor" TEXT NOT NULL,
    "coverImage" JSONB,
    "profileImage" JSONB,
    "status" "request_status" DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Enterprise_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Challenge" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "area" "ChallengeArea" NOT NULL,
    "description" TEXT NOT NULL,
    "visibility" "ChallengeVisibility" NOT NULL DEFAULT 'PRIVATE',
    "status" "ChallengeStatus" NOT NULL DEFAULT 'GENERATION',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "strategic_alignment" TEXT,
    "innovative_potential" TEXT,
    "business_relevance" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "enterpriseId" TEXT NOT NULL,
    "usersId" TEXT NOT NULL,

    CONSTRAINT "Challenge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "checklist" (
    "id" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "challengeId" TEXT NOT NULL,
    "usersId" TEXT NOT NULL,

    CONSTRAINT "checklist_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Comment_ideia" (
    "id" TEXT NOT NULL,
    "comment" TEXT NOT NULL,
    "ideiaId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "Comment_ideia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Ideia" (
    "id" TEXT NOT NULL,
    "ideia" TEXT NOT NULL,
    "status" "statusIdeia" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "challengeId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "Ideia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tag" (
    "id" TEXT NOT NULL,
    "tag" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "challengeId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "Tag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IdeaLike" (
    "id" TEXT NOT NULL,
    "usersId" TEXT NOT NULL,
    "ideaId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "IdeaLike_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Convite" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "type_user" "typeUser" NOT NULL DEFAULT 'COLLABORATOR',
    "token" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "used" BOOLEAN NOT NULL DEFAULT false,
    "enterpriseId" TEXT,
    "startupId" TEXT,

    CONSTRAINT "Convite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PasswordReset" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "used" BOOLEAN NOT NULL DEFAULT false,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PasswordReset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Startup" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "cnpj" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "industry_segment" "segment" NOT NULL,
    "problems_solved" "ProblemSolved"[],
    "technologies_used" "TechnologyUsed"[],
    "maturity_stage" "maturity" NOT NULL,
    "location" TEXT NOT NULL,
    "founders" TEXT[],
    "pitch" TEXT NOT NULL,
    "useful_links" JSONB NOT NULL,
    "liderEmail" TEXT NOT NULL,
    "liderPhone" TEXT,
    "status" "request_status" DEFAULT 'PENDING',
    "description" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "coverImage" JSONB,
    "profileImage" JSONB,

    CONSTRAINT "Startup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TriagemDetalhada" (
    "id" TEXT NOT NULL,
    "api" TEXT NOT NULL,
    "tipoApi" "TipoApi" NOT NULL,
    "stackes" TEXT NOT NULL,
    "numeroDeSprints" TEXT NOT NULL,
    "investimento" TEXT NOT NULL,
    "custo" TEXT NOT NULL,
    "beneficiosMensal" TEXT NOT NULL,
    "pilarEstrategico" TEXT NOT NULL,
    "principalRisco" TEXT NOT NULL,
    "mitigacao" TEXT NOT NULL,
    "responsavel" TEXT NOT NULL,
    "prazo" TIMESTAMP(3) NOT NULL,
    "problema" TEXT NOT NULL,
    "solucao" TEXT NOT NULL,
    "beneficios" TEXT NOT NULL,
    "challengeId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "TriagemDetalhada_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TriagemVoto" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "triagemId" TEXT NOT NULL,
    "viabilidade_tecnica" INTEGER NOT NULL,
    "impacto_financeiro" INTEGER NOT NULL,
    "aderencia_estrategica" INTEGER NOT NULL,
    "risco" INTEGER NOT NULL,

    CONSTRAINT "TriagemVoto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChallengeVote" (
    "id" TEXT NOT NULL,
    "challengeId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "strategicAlignmentScore" INTEGER NOT NULL,
    "innovativePotentialScore" INTEGER NOT NULL,
    "businessRelevanceScore" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ChallengeVote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Comments_funnel" (
    "id" TEXT NOT NULL,
    "comment" TEXT NOT NULL,
    "timestap" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "context" "Context" NOT NULL,
    "enterpriseId" TEXT NOT NULL,
    "challengeId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "Comments_funnel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Comments_funnel_Like" (
    "id" TEXT NOT NULL,
    "usersId" TEXT NOT NULL,
    "Comments_funnelId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Comments_funnel_Like_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Users_email_key" ON "Users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Users_googleId_key" ON "Users"("googleId");

-- CreateIndex
CREATE UNIQUE INDEX "experimentation_challengeId_key" ON "experimentation"("challengeId");

-- CreateIndex
CREATE UNIQUE INDEX "Match_challengeId_startupId_key" ON "Match"("challengeId", "startupId");

-- CreateIndex
CREATE UNIQUE INDEX "Enterprise_cnpj_key" ON "Enterprise"("cnpj");

-- CreateIndex
CREATE UNIQUE INDEX "Enterprise_email_key" ON "Enterprise"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Comment_ideia_userId_ideiaId_key" ON "Comment_ideia"("userId", "ideiaId");

-- CreateIndex
CREATE UNIQUE INDEX "Ideia_userId_challengeId_key" ON "Ideia"("userId", "challengeId");

-- CreateIndex
CREATE UNIQUE INDEX "IdeaLike_usersId_ideaId_key" ON "IdeaLike"("usersId", "ideaId");

-- CreateIndex
CREATE UNIQUE INDEX "Convite_email_key" ON "Convite"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Convite_token_key" ON "Convite"("token");

-- CreateIndex
CREATE UNIQUE INDEX "Convite_email_enterpriseId_startupId_key" ON "Convite"("email", "enterpriseId", "startupId");

-- CreateIndex
CREATE UNIQUE INDEX "PasswordReset_userId_key" ON "PasswordReset"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "PasswordReset_email_key" ON "PasswordReset"("email");

-- CreateIndex
CREATE UNIQUE INDEX "PasswordReset_token_key" ON "PasswordReset"("token");

-- CreateIndex
CREATE UNIQUE INDEX "Startup_cnpj_key" ON "Startup"("cnpj");

-- CreateIndex
CREATE UNIQUE INDEX "Startup_email_key" ON "Startup"("email");

-- CreateIndex
CREATE UNIQUE INDEX "TriagemDetalhada_challengeId_key" ON "TriagemDetalhada"("challengeId");

-- CreateIndex
CREATE UNIQUE INDEX "ChallengeVote_challengeId_userId_key" ON "ChallengeVote"("challengeId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "Comments_funnel_Like_usersId_Comments_funnelId_key" ON "Comments_funnel_Like"("usersId", "Comments_funnelId");

-- AddForeignKey
ALTER TABLE "Users" ADD CONSTRAINT "Users_enterpriseId_fkey" FOREIGN KEY ("enterpriseId") REFERENCES "Enterprise"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Users" ADD CONSTRAINT "Users_startupId_fkey" FOREIGN KEY ("startupId") REFERENCES "Startup"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "experimentation" ADD CONSTRAINT "experimentation_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "experimentation" ADD CONSTRAINT "experimentation_usersId_fkey" FOREIGN KEY ("usersId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Kpis" ADD CONSTRAINT "Kpis_experimentationId_fkey" FOREIGN KEY ("experimentationId") REFERENCES "experimentation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Match" ADD CONSTRAINT "Match_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Match" ADD CONSTRAINT "Match_enterpriseId_fkey" FOREIGN KEY ("enterpriseId") REFERENCES "Enterprise"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Match" ADD CONSTRAINT "Match_startupId_fkey" FOREIGN KEY ("startupId") REFERENCES "Startup"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Challenge" ADD CONSTRAINT "Challenge_enterpriseId_fkey" FOREIGN KEY ("enterpriseId") REFERENCES "Enterprise"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Challenge" ADD CONSTRAINT "Challenge_usersId_fkey" FOREIGN KEY ("usersId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checklist" ADD CONSTRAINT "checklist_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checklist" ADD CONSTRAINT "checklist_usersId_fkey" FOREIGN KEY ("usersId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comment_ideia" ADD CONSTRAINT "Comment_ideia_ideiaId_fkey" FOREIGN KEY ("ideiaId") REFERENCES "Ideia"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comment_ideia" ADD CONSTRAINT "Comment_ideia_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ideia" ADD CONSTRAINT "Ideia_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ideia" ADD CONSTRAINT "Ideia_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tag" ADD CONSTRAINT "Tag_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tag" ADD CONSTRAINT "Tag_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IdeaLike" ADD CONSTRAINT "IdeaLike_usersId_fkey" FOREIGN KEY ("usersId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IdeaLike" ADD CONSTRAINT "IdeaLike_ideaId_fkey" FOREIGN KEY ("ideaId") REFERENCES "Ideia"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Convite" ADD CONSTRAINT "Convite_enterpriseId_fkey" FOREIGN KEY ("enterpriseId") REFERENCES "Enterprise"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Convite" ADD CONSTRAINT "Convite_startupId_fkey" FOREIGN KEY ("startupId") REFERENCES "Startup"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PasswordReset" ADD CONSTRAINT "PasswordReset_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TriagemDetalhada" ADD CONSTRAINT "TriagemDetalhada_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TriagemDetalhada" ADD CONSTRAINT "TriagemDetalhada_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TriagemVoto" ADD CONSTRAINT "TriagemVoto_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TriagemVoto" ADD CONSTRAINT "TriagemVoto_triagemId_fkey" FOREIGN KEY ("triagemId") REFERENCES "TriagemDetalhada"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChallengeVote" ADD CONSTRAINT "ChallengeVote_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChallengeVote" ADD CONSTRAINT "ChallengeVote_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comments_funnel" ADD CONSTRAINT "Comments_funnel_enterpriseId_fkey" FOREIGN KEY ("enterpriseId") REFERENCES "Enterprise"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comments_funnel" ADD CONSTRAINT "Comments_funnel_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comments_funnel" ADD CONSTRAINT "Comments_funnel_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comments_funnel_Like" ADD CONSTRAINT "Comments_funnel_Like_usersId_fkey" FOREIGN KEY ("usersId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comments_funnel_Like" ADD CONSTRAINT "Comments_funnel_Like_Comments_funnelId_fkey" FOREIGN KEY ("Comments_funnelId") REFERENCES "Comments_funnel"("id") ON DELETE CASCADE ON UPDATE CASCADE;
