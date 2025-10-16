-- CreateEnum
CREATE TYPE "public"."Context" AS ENUM ('DESCRIPTION', 'AI', 'PI', 'RN', 'P_AI', 'P_PI', 'P_RN', 'GENERAL', 'VT', 'IF', 'AE', 'R', 'TAG', 'SUGGESTION', 'CK', 'OBJECTIVE', 'ER', 'KPIS');

-- CreateTable
CREATE TABLE "public"."Comments_funnel" (
    "id" TEXT NOT NULL,
    "comment" TEXT NOT NULL,
    "timestap" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "context" "public"."Context" NOT NULL,
    "challengeId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "Comments_funnel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Comments_funnel_Like" (
    "id" TEXT NOT NULL,
    "usersId" TEXT NOT NULL,
    "Comments_funnelId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Comments_funnel_Like_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Comments_funnel_Like_usersId_Comments_funnelId_key" ON "public"."Comments_funnel_Like"("usersId", "Comments_funnelId");

-- AddForeignKey
ALTER TABLE "public"."Comments_funnel" ADD CONSTRAINT "Comments_funnel_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "public"."Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Comments_funnel" ADD CONSTRAINT "Comments_funnel_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Comments_funnel_Like" ADD CONSTRAINT "Comments_funnel_Like_usersId_fkey" FOREIGN KEY ("usersId") REFERENCES "public"."Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Comments_funnel_Like" ADD CONSTRAINT "Comments_funnel_Like_Comments_funnelId_fkey" FOREIGN KEY ("Comments_funnelId") REFERENCES "public"."Comments_funnel"("id") ON DELETE CASCADE ON UPDATE CASCADE;
