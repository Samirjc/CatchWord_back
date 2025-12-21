/*
  Warnings:

  - You are about to drop the column `escolaId` on the `Endereco` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[enderecoId]` on the table `Escola` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "Endereco" DROP CONSTRAINT "Endereco_escolaId_fkey";

-- DropIndex
DROP INDEX "Endereco_escolaId_key";

-- AlterTable
ALTER TABLE "Endereco" DROP COLUMN "escolaId";

-- AlterTable
ALTER TABLE "Escola" ADD COLUMN     "enderecoId" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "Escola_enderecoId_key" ON "Escola"("enderecoId");

-- AddForeignKey
ALTER TABLE "Escola" ADD CONSTRAINT "Escola_enderecoId_fkey" FOREIGN KEY ("enderecoId") REFERENCES "Endereco"("id") ON DELETE SET NULL ON UPDATE CASCADE;
