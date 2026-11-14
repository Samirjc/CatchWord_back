import prisma from "../db.js";

const escolaRepository = {
  listarTodas: () => prisma.escola.findMany(),
  buscarPorId: (id) => prisma.escola.findUnique({ where: { id } }),
  criarComEnderecoECoordenador: ({ endereco, escola, coordenador }) =>
    prisma.$transaction(async (tx) => {
      const novoEndereco = await tx.endereco.create({ data: endereco });
      const novaEscola = await tx.escola.create({
        data: {
          nome: escola.nome,
          cnpj: escola.cnpj,
          enderecoId: novoEndereco.id,
        },
      });
      const novoCoordenador = await tx.usuario.create({
        data: {
          ...coordenador,
          role: "COORDENADOR",
          ativo: true,
          escolaId: novaEscola.id,
        },
      });
      return {
        escola: novaEscola,
        endereco: novoEndereco,
        coordenador: {
          id: novoCoordenador.id,
          nome: novoCoordenador.nome,
          email: novoCoordenador.email,
        },
      };
    }),
};

export default escolaRepository;
