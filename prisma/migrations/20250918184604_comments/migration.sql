/*
  Warnings:

  - You are about to drop the column `votes` on the `Challenge` table. All the data in the column will be lost.
  - You are about to drop the column `content` on the `Comment` table. All the data in the column will be lost.
  - You are about to drop the `Evaluation` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `comment` to the `Comment` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."Evaluation" DROP CONSTRAINT "Evaluation_challengeId_fkey";

-- AlterTable
ALTER TABLE "public"."Challenge" DROP COLUMN "votes";

-- AlterTable
ALTER TABLE "public"."Comment" DROP COLUMN "content",
ADD COLUMN     "comment" TEXT NOT NULL;

-- DropTable
DROP TABLE "public"."Evaluation";

-- AddForeignKey
ALTER TABLE "public"."Comment" ADD CONSTRAINT "Comment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
