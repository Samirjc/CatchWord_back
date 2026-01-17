import prisma from '../db.js';
import bcrypt from 'bcryptjs';

export async function getAll(req, res) {
    try {
        const escolas = await prisma.escola.findMany();
        res.json(escolas);
    } catch (error) {
        console.error('Erro ao buscar escolas:', error);
        res.status(500).json({ error: 'Erro ao buscar escolas' });
    }
}

export async function getById(req, res) {
    const { id } = req.params;

    try {
        const escola = await prisma.escola.findUnique({
            where: { id: Number.parseInt(id) },
        });

        if (escola) {
            res.json(escola);
        }else {
            res.status(404).json({ error: 'Escola não encontrada' });
        }
    } catch (error) {
        console.error('Erro ao buscar escola:', error);
        res.status(500).json({ error: 'Erro ao buscar escola' });
    }
}


export async function create(req, res) {
  const { escola, endereco, coordenador } = req.body;

  console.log('Dados recebidos:', { escola, endereco, coordenador });

  if (
    !escola?.nome ||
    !escola?.cnpj ||
    !endereco?.cep ||
    !endereco?.cidade ||
    !endereco?.bairro ||
    !endereco?.logradouro ||
    !endereco?.numero ||
    !coordenador?.nome ||
    !coordenador?.email ||
    !coordenador?.cpf ||
    !coordenador?.senha
  ) {
    return res.status(400).json({
      error: 'Campos obrigatórios não informados',
    });
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      console.log('Criando endereço:', endereco);
      const novoEndereco = await tx.endereco.create({
        data: endereco,
      });
      console.log('Endereço criado:', novoEndereco);

      console.log('Criando escola:', { nome: escola.nome, cnpj: escola.cnpj, enderecoId: novoEndereco.id });
      const novaEscola = await tx.escola.create({
        data: {
          nome: escola.nome,
          cnpj: escola.cnpj,
          enderecoId: novoEndereco.id,
        },
      });
      console.log('Escola criada:', novaEscola);

      console.log('Hash da senha...');
      const senhaHash = await bcrypt.hash(coordenador.senha, 10);
      console.log('Senha hashada com sucesso');
      
      console.log('Criando coordenador...');
      console.log('CPF recebido:', coordenador.cpf);
      const novoCoordenador = await tx.usuario.create({
        data: {
          nome: coordenador.nome,
          email: coordenador.email,
          cpf: coordenador.cpf,
          senha: senhaHash,
          role: "COORDENADOR",
          ativo: true,
          escolaId: novaEscola.id,
        },
      });
      console.log('Coordenador criado:', { id: novoCoordenador.id, nome: novoCoordenador.nome, email: novoCoordenador.email, cpf: novoCoordenador.cpf });

      return {
        escola: novaEscola,
        endereco: novoEndereco,
        coordenador: { id: novoCoordenador.id, nome: novoCoordenador.nome, email: novoCoordenador.email },
      };
    });

    return res.status(201).json(result);
  } catch (error) {
    console.error('Erro detalhado ao criar escola:', error);
    console.error('Stack trace:', error.stack);
    
    if (error.code === 'P2002') {
      const campo = error.meta?.target?.[0];

      let mensagemErro;
      if (campo === 'cnpj') {
        mensagemErro = 'Já existe uma escola com este CNPJ';
      } else if (campo === 'email') {
        mensagemErro = 'Já existe um usuário com este email';
      } else {
        mensagemErro = 'Violação de campo único';
      }

      return res.status(409).json({
        error: mensagemErro,
      });
    }

    console.error('Erro ao criar escola completa:', error);
    return res.status(500).json({
      error: 'Erro ao criar escola, endereço e coordenador',
    });
  }
}