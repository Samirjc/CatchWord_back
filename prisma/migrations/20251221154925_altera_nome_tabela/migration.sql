/*
  Warnings:

  - You are about to drop the `Resultado` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "Resultado" DROP CONSTRAINT "Resultado_alunoId_fkey";

-- DropForeignKey
ALTER TABLE "Resultado" DROP CONSTRAINT "Resultado_partidaId_fkey";

-- DropTable
DROP TABLE "Resultado";

-- CreateTable
CREATE TABLE "Estatistica" (
    "id" SERIAL NOT NULL,
    "pontuacao" INTEGER NOT NULL,
    "palavrasAchadas" INTEGER NOT NULL,
    "inicio" TIMESTAMP(3) NOT NULL,
    "fim" TIMESTAMP(3) NOT NULL,
    "alunoId" INTEGER NOT NULL,
    "partidaId" INTEGER NOT NULL,

    CONSTRAINT "Estatistica_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Estatistica_alunoId_partidaId_key" ON "Estatistica"("alunoId", "partidaId");

-- AddForeignKey
ALTER TABLE "Estatistica" ADD CONSTRAINT "Estatistica_alunoId_fkey" FOREIGN KEY ("alunoId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Estatistica" ADD CONSTRAINT "Estatistica_partidaId_fkey" FOREIGN KEY ("partidaId") REFERENCES "Partida"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
