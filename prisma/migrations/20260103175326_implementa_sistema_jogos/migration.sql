/*
  Warnings:

  - You are about to drop the column `colunas` on the `Jogo` table. All the data in the column will be lost.
  - You are about to drop the column `linhas` on the `Jogo` table. All the data in the column will be lost.
  - You are about to drop the column `nome` on the `Jogo` table. All the data in the column will be lost.
  - You are about to drop the column `palavras` on the `Jogo` table. All the data in the column will be lost.
  - Added the required column `titulo` to the `Jogo` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Jogo` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Jogo" DROP COLUMN "colunas",
DROP COLUMN "linhas",
DROP COLUMN "nome",
DROP COLUMN "palavras",
ADD COLUMN     "ativo" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "descricao" TEXT,
ADD COLUMN     "dificuldade" TEXT NOT NULL DEFAULT 'FACIL',
ADD COLUMN     "tamanho" INTEGER NOT NULL DEFAULT 15,
ADD COLUMN     "titulo" TEXT NOT NULL,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "Partida" ALTER COLUMN "inicio" DROP NOT NULL,
ALTER COLUMN "fim" DROP NOT NULL,
ALTER COLUMN "status" SET DEFAULT 'CRIADA';

-- CreateTable
CREATE TABLE "PalavraJogo" (
    "id" SERIAL NOT NULL,
    "palavra" TEXT NOT NULL,
    "dica" TEXT NOT NULL,
    "linhaInicio" INTEGER NOT NULL,
    "colunaInicio" INTEGER NOT NULL,
    "linhaFim" INTEGER NOT NULL,
    "colunaFim" INTEGER NOT NULL,
    "jogoId" INTEGER NOT NULL,

    CONSTRAINT "PalavraJogo_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "PalavraJogo" ADD CONSTRAINT "PalavraJogo_jogoId_fkey" FOREIGN KEY ("jogoId") REFERENCES "Jogo"("id") ON DELETE CASCADE ON UPDATE CASCADE;
