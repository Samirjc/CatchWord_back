/*
  Warnings:

  - You are about to drop the column `tamanho` on the `Jogo` table. All the data in the column will be lost.
  - You are about to drop the column `dica` on the `PalavraJogo` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Jogo" DROP COLUMN "tamanho",
ADD COLUMN     "altura" INTEGER NOT NULL DEFAULT 15,
ADD COLUMN     "largura" INTEGER NOT NULL DEFAULT 15;

-- AlterTable
ALTER TABLE "PalavraJogo" DROP COLUMN "dica";
