# 🎮 Catch Word - Backend API

**Catch Word** é uma plataforma educacional para criação e gerenciamento de jogos de caça-palavras. Este é o backend da aplicação, desenvolvido com **Node.js**, **Express**, **Prisma ORM** e **PostgreSQL**.

## 🚀 Funcionalidades

### 🏫 **Sistema de Escolas**
- Cadastro público de escolas
- Gerenciamento completo de dados da escola
- Sistema de endereços integrado

### 👥 **Gestão de Usuários**
- **3 tipos de usuário**: Coordenador, Professor e Aluno
- **Sistema de convites por email** para professores e alunos
- **Fluxo de ativação de conta** com token único
- Apenas coordenadores podem criar professores e alunos
- CRUD completo de usuários

### 🔐 **Autenticação & Autorização**
- Login com JWT
- Middleware de autenticação
- Sistema de permissões por role (função)
- Proteção de rotas sensíveis

### 📚 **Sistema de Turmas**
- Criação e gerenciamento de turmas
- Associação de professores às turmas
- Matrícula de alunos em turmas
- Códigos únicos para cada turma

### 🎯 **Jogos & Partidas**
- Sistema de criação de jogos de caça-palavras
- Gerenciamento de partidas
- Sistema de estatísticas dos jogos

### 📧 **Sistema de Email**
- Envio automático de convites
- Templates HTML responsivos
- Reenvio de convites
- Notificações por email

---

## 🔧 Pré-requisitos

- **Node.js** (v18+ recomendado)
- **Docker** (para banco de dados)
- **npm** (gerenciador de pacotes)
- **Conta de email** (Gmail/Outlook para SMTP)

---

## ⚡ Instalação Rápida

### 1. **Clone o projeto**
```bash
git clone <url-do-repositorio>
cd catch-word-back
```

### 2. **Instale as dependências**
```bash
npm install
```

### 3. **Configure o banco de dados**
```bash
# Criar container PostgreSQL
docker run --name catchword-postgres \
  -e POSTGRES_USER=usuario \
  -e POSTGRES_PASSWORD=senha123 \
  -e POSTGRES_DB=catchword_db \
  -p 5430:5432 \
  -d postgres
```

### 4. **Configure as variáveis de ambiente**
Crie um arquivo `.env` na raiz do projeto:

```env
# Database
DATABASE_URL="postgresql://usuario:senha123@localhost:5430/catchword_db"

# JWT
JWT_SECRET="sua_chave_secreta_super_segura_aqui"

# Email (SMTP) - Gmail
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="seu_email@gmail.com"
SMTP_PASS="sua_senha_de_app"
SMTP_FROM="Catch Word <noreply@catchword.com>"

# Frontend URL
FRONTEND_URL="http://localhost:3000"
```

### 5. **Execute as migrations**
```bash
npx prisma migrate dev
```

### 6. **Inicie o servidor**
```bash
node server.js
```

✅ **Servidor rodando em:** `http://localhost:3001`

---

## 🧪 Testes

O backend utiliza **Jest** para testes unitários. Services são testados
isoladamente, com mocks dos repositories, bcrypt, JWT, SMTP e demais
dependências externas, enquanto controllers são testados com mocks dos
services. Assim, os testes não precisam de PostgreSQL, servidor SMTP ou
frontend em execução.

### Executar os testes

```bash
# Executar todas as suítes
npm test

# Executar os testes continuamente durante o desenvolvimento
npm run test:watch

# Executar testes e gerar cobertura
npm run test:coverage
```

O relatório de cobertura é exibido no terminal e também gerado em:

```text
coverage/lcov-report/index.html
```

Abra esse arquivo no navegador para visualizar a cobertura por arquivo e linha.
Atualmente, as suítes cobrem todos os services e controllers do backend,
incluindo:

- autenticação;
- escolas;
- usuários;
- turmas;
- jogos;
- partidas;
- emails;
- erros de serviço.
- adaptação das requisições e respostas HTTP dos controllers;
- respostas `201`, erros de serviço e erros inesperados dos controllers.

As suítes ficam em `tests/services` e `tests/controllers`. Cada controller
possui seu próprio arquivo de teste, enquanto os casos comuns de sucesso e
erro são compartilhados por um helper. Todas seguem o padrão **AAA**:

1. **Arrange**: prepara entrada e mocks;
2. **Act**: executa o service;
3. **Assert**: verifica retorno, erro, status HTTP e chamadas às dependências.

Os testes são unitários e não substituem testes de integração das rotas HTTP.

---

## 📧 Configuração de Email

### **Gmail (Recomendado)**
1. Ative a **autenticação de 2 fatores** na sua conta Google
2. Gere uma **Senha de App**: https://myaccount.google.com/apppasswords
3. Use a senha de app no `.env` (não a senha normal)

### **Outlook/Hotmail**
```env
SMTP_HOST="smtp-mail.outlook.com"
SMTP_PORT=587
SMTP_USER="seu_email@outlook.com"
SMTP_PASS="sua_senha_normal"
```

---

## 🗃️ Estrutura do Banco de Dados

### **Principais Entidades**

| Tabela | Descrição |
|--------|-----------|
| `Escola` | Dados da instituição de ensino |
| `Usuario` | Coordenadores, professores e alunos |
| `Turma` | Classes/turmas de uma disciplina |
| `Jogo` | Jogos de caça-palavras criados |
| `Partida` | Sessões de jogo realizadas |
| `Estatistica` | Resultados e pontuações |

### **Atualizar Schema**
Quando modificar o `prisma/schema.prisma`:

```bash
# Gerar nova migration
npx prisma migrate dev --name nome_da_alteracao

# Regenerar client
npx prisma generate
```

---

## 🛣️ Rotas da API

### **🔓 Públicas**
| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/escola` | Criar escola |
| `POST` | `/auth/login` | Login de usuário |
| `GET` | `/usuario/verificar-token/:token` | Verificar convite |
| `POST` | `/usuario/completar-cadastro` | Definir senha |

### **🔒 Coordenador**
| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/usuario` | Criar professor/aluno |
| `PUT` | `/usuario/:id` | Atualizar usuário |
| `DELETE` | `/usuario/:id` | Remover usuário |
| `POST` | `/usuario/:id/reenviar-convite` | Reenviar convite |

### **🔒 Professor/Coordenador**
| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/usuario` | Listar usuários |
| `GET` | `/usuario/:id` | Buscar usuário |
| `GET` | `/escola` | Listar escolas |
| `GET` | `/turma` | Listar turmas |

---

## 🎯 Fluxo de Uso

### **1. Cadastro Inicial**
1. **Criar escola** via `POST /escola`
2. **Coordenador é criado** automaticamente
3. **Login** com as credenciais do coordenador

### **2. Gestão de Usuários**
1. **Coordenador cria** professor/aluno via `POST /usuario`
2. **Email é enviado** automaticamente
3. **Usuário acessa link** no email
4. **Define senha** e ativa conta
5. **Pode fazer login** normalmente

### **3. Exemplo de Cadastro**

```javascript
// 1. Criar escola
POST /escola
{
  "nome": "Escola Municipal João Silva",
  "cnpj": "12.345.678/0001-90",
  "coordenador": {
    "nome": "Maria Santos",
    "email": "maria@escola.com",
    "senha": "senha123",
    "cpf": "123.456.789-00"
  },
  "endereco": {
    "cep": "12345-678",
    "cidade": "São Paulo",
    "bairro": "Centro",
    "logradouro": "Rua das Flores",
    "numero": "123"
  }
}

// 2. Login
POST /auth/login
{
  "email": "maria@escola.com",
  "senha": "senha123"
}

// 3. Criar professor (com token JWT)
POST /usuario
Authorization: Bearer <JWT_TOKEN>
{
  "nome": "João Professor",
  "email": "joao@escola.com",
  "role": "PROFESSOR",
  "cpf": "987.654.321-00"
}
```

---

## 🚨 Comandos Úteis

### **Desenvolvimento**
```bash
# Iniciar servidor em modo dev
npm run dev

# Ver logs do banco
docker logs catchword-postgres

# Acessar banco via CLI
docker exec -it catchword-postgres psql -U usuario -d catchword_db
```

### **Banco de Dados**
```bash
# Status das migrations
npx prisma migrate status

# Reset completo do banco (⚠️ CUIDADO!)
npx prisma migrate reset

# Visualizar dados (Prisma Studio)
npx prisma studio
```

### **Docker**
```bash
# Parar container
docker stop catchword-postgres

# Iniciar container existente
docker start catchword-postgres

# Remover container
docker rm catchword-postgres
```

---

## 🐛 Troubleshooting

### **Erro: "relation does not exist"**
```bash
npx prisma migrate reset
npx prisma migrate dev
```

### **Erro: "connect ECONNREFUSED"**
- Verifique se o Docker está rodando
- Confirme se o PostgreSQL está ativo: `docker ps`

### **Email não enviado**
- Verifique credenciais no `.env`
- Para Gmail: use senha de app, não senha normal
- Teste conectividade SMTP

### **Token JWT inválido**
- Verifique se `JWT_SECRET` está definido no `.env`
- Token expira em 24h por padrão

---

## 📁 Estrutura do Projeto

```
catch-word-back/
├── prisma/
│   ├── schema.prisma          # Schema do banco
│   └── migrations/            # Histórico de migrations
├── src/
│   ├── controllers/           # Adaptadores HTTP
│   ├── middlewares/           # Autenticação e validações
│   ├── routes/                # Definição das rotas
│   ├── services/              # Regras de negócio
│   ├── repositories/          # Persistência e queries Prisma
│   └── db.js                  # Conexão com banco
├── tests/
│   └── services/              # Testes unitários dos services
├── server.js                  # Servidor principal
├── jest.config.js             # Configuração do Jest
├── package.json
└── README.md
```

---

## 🤝 Contribuição

1. Faça um fork do projeto
2. Crie uma branch: `git checkout -b feature/nova-funcionalidade`
3. Commit suas mudanças: `git commit -m 'Add: nova funcionalidade'`
4. Push para a branch: `git push origin feature/nova-funcionalidade`
5. Abra um Pull Request

---

## 📄 Licença

Este projeto está sob a licença **MIT**. Veja o arquivo `LICENSE` para mais detalhes.

---

**🚀 Happy Coding!**
- Para acessar o banco, use um cliente PostgreSQL apontando para `localhost:5432` com usuário `usuario` e senha `senha123`.

---
