# CatchWord Back-End

Este projeto é uma API Node.js utilizando Express e Prisma ORM, conectada a um banco de dados PostgreSQL. Siga os passos abaixo para rodar o projeto localmente.

## Pré-requisitos
- Node.js (v18+ recomendado)
- Docker (para rodar o banco de dados localmente)
- npm (gerenciador de pacotes do Node)

## 1. Clonando o projeto
Clone este repositório e acesse a pasta do projeto:
```sh
git clone <url-do-repo>
cd catch-word-back
```

## 2. Criando o banco de dados com Docker
Execute o comando abaixo para criar um container PostgreSQL já configurado para o projeto:
```sh
docker run --name catchword-postgres -e POSTGRES_USER=usuario -e POSTGRES_PASSWORD=senha123 -e POSTGRES_DB=catchword_db -p 5432:5432 -d postgres
```

## 3. Configurando variáveis de ambiente
Crie um arquivo `.env` na raiz do projeto com o seguinte conteúdo:
```env
DATABASE_URL="postgresql://usuario:senha123@localhost:5432/catchword_db"
```

## 4. Instalando as dependências
```sh
npm install
```

## 5. Gerando as tabelas no banco de dados
Execute as migrações para criar as tabelas:
```sh
npx prisma migrate dev
```

## 6. Rodando o servidor
```sh
npm start
```

O servidor estará disponível em `http://localhost:3000`.

---

## Observações
- O arquivo `.env` **não** deve ser versionado (já está no `.gitignore`).
- Se alterar o schema do banco, rode novamente `npx prisma migrate dev`.
- Para acessar o banco, use um cliente PostgreSQL apontando para `localhost:5432` com usuário `usuario` e senha `senha123`.

---
