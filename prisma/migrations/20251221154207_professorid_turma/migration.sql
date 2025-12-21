/*
  Warnings:

  - A unique constraint covering the columns `[professorId]` on the table `Escola` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `professorId` to the `Escola` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Escola" ADD COLUMN     "professorId" INTEGER NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Escola_professorId_key" ON "Escola"("professorId");

-- AddForeignKey
ALTER TABLE "Escola" ADD CONSTRAINT "Escola_professorId_fkey" FOREIGN KEY ("professorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
