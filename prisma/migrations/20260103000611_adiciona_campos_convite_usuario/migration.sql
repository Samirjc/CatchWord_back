/*
  Warnings:

  - A unique constraint covering the columns `[tokenConvite]` on the table `Usuario` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Usuario" ADD COLUMN     "ativo" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "tokenConvite" TEXT,
ADD COLUMN     "tokenExpiracao" TIMESTAMP(3),
ALTER COLUMN "senha" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_tokenConvite_key" ON "Usuario"("tokenConvite");
