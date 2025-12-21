/*
  Warnings:

  - You are about to drop the column `professorId` on the `Escola` table. All the data in the column will be lost.
  - You are about to drop the `TurmaProfessor` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `professorId` to the `Turma` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Escola" DROP CONSTRAINT "Escola_professorId_fkey";

-- DropForeignKey
ALTER TABLE "TurmaProfessor" DROP CONSTRAINT "TurmaProfessor_professorId_fkey";

-- DropForeignKey
ALTER TABLE "TurmaProfessor" DROP CONSTRAINT "TurmaProfessor_turmaId_fkey";

-- DropIndex
DROP INDEX "Escola_professorId_key";

-- AlterTable
ALTER TABLE "Escola" DROP COLUMN "professorId";

-- AlterTable
ALTER TABLE "Turma" ADD COLUMN     "professorId" INTEGER NOT NULL;

-- DropTable
DROP TABLE "TurmaProfessor";

-- AddForeignKey
ALTER TABLE "Turma" ADD CONSTRAINT "Turma_professorId_fkey" FOREIGN KEY ("professorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
