# Bella Conecta

## 1. Descricao do sistema

Bella Conecta e uma aplicacao web academica desenvolvida para apoiar a gestao de um instituto de beleza feminino. O sistema integra frontend, backend e banco de dados para organizar clientes, servicos, profissionais, agendamentos, pagamentos e indicadores gerenciais.

O projeto foi desenvolvido no contexto da disciplina **Imersao Profissional: Implementacao de uma Aplicacao**, do curso de **Analise e Desenvolvimento de Sistemas**.

## 2. Objetivo da aplicacao

O objetivo do Bella Conecta e oferecer uma solucao simples e funcional para controle da rotina de atendimento de um instituto de beleza, permitindo:

- organizar cadastros essenciais;
- controlar agendamentos;
- evitar conflitos de horario;
- registrar pagamentos;
- diferenciar acesso gerencial e operacional por perfil de usuario;
- apresentar indicadores para apoio a tomada de decisao.

## 3. Tecnologias utilizadas

### Frontend

- Vue.js
- Vite
- Vue Router
- Axios
- CSS customizado

### Backend

- Node.js
- Express
- JSON Web Token, JWT
- bcryptjs
- dotenv

### Banco de dados

- PostgreSQL

### Testes manuais

- Thunder Client
- Navegador web

## 4. Estrutura de pastas

```text
bella-conecta/
  backend/
    server.js
    src/
      app.js
      config/
        db.js
      controllers/
      middlewares/
      routes/

  database/
    init.sql
    seed.sql

  frontend/
    package.json
    src/
      App.vue
      main.js
      router/
      services/
      views/
      style.css

  README.md
```

## 5. Funcionalidades implementadas

- Login com JWT.
- Controle de perfil de usuario:
  - master;
  - recepcionista.
- Dashboard gerencial para usuario master.
- Tela operacional para recepcionista.
- CRUD de clientes.
- CRUD de servicos.
- CRUD de profissionais.
- Cadastro e listagem de agendamentos.
- Validacao de conflito de horario.
- Cancelamento de agendamento.
- Registro de pagamento.
- Rotas protegidas com JWT.
- Frontend integrado ao backend via Axios.
- Cards clicaveis no Dashboard.
- Filtros de periodo no Dashboard:
  - hoje;
  - semana;
  - mes.
- Interface visual responsiva e com identidade premium.

## 6. Regras de negocio principais

- Apenas usuarios com perfil **master** podem acessar o Dashboard gerencial.
- Usuarios com perfil **recepcionista** acessam a tela operacional e rotinas de atendimento.
- O sistema impede conflito de horario para o mesmo profissional, data e horario.
- Agendamentos cancelados permanecem no historico.
- Nao e permitido cancelar um agendamento ja concluido.
- Nao e permitido registrar pagamento em agendamento cancelado.
- O registro de pagamento conclui o atendimento.
- Pagamentos aceitos:
  - pix;
  - dinheiro;
  - cartao de credito;
  - cartao de debito.
- O Dashboard gerencial apresenta indicadores filtrados por periodo.

## 7. Configuracao do banco PostgreSQL

Crie um banco de dados PostgreSQL local para o projeto. Um nome sugerido e:

```text
bella_conecta
```

Depois, execute os scripts SQL na seguinte ordem:

```text
database/init.sql
database/seed.sql
```

O arquivo `init.sql` cria as tabelas necessarias. O arquivo `seed.sql` insere dados iniciais para demonstracao local e academica.

Importante: nao publique senhas reais de banco de dados, tokens JWT ou chaves secretas no repositorio.

## 8. Como executar o backend

Acesse a pasta do backend:

```bash
cd backend
```

Instale as dependencias:

```bash
npm install
```

Configure um arquivo `.env` local com valores do seu ambiente. Nao publique esse arquivo no GitHub.

Exemplo generico de variaveis:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=bella_conecta
DB_USER=postgres
DB_PASSWORD=sua_senha_local
JWT_SECRET=sua_chave_secreta_local
PORT=3000
```

Execute o backend:

```bash
npm start
```

O backend deve ficar disponivel em:

```text
http://localhost:3000
```

## 9. Como executar o frontend

Acesse a pasta do frontend:

```bash
cd frontend
```

Instale as dependencias:

```bash
npm install
```

Execute o servidor de desenvolvimento:

```bash
npm run dev
```

O frontend sera iniciado pelo Vite. Normalmente, a aplicacao fica disponivel em:

```text
http://localhost:5173
```

## 10. Usuarios de demonstracao local

Os usuarios abaixo sao criados pelo `seed.sql` apenas para demonstracao local e academica. As senhas nao devem ser usadas em ambiente real.

| Perfil | E-mail | Senha local |
| --- | --- | --- |
| master | admin@bellaconecta.com | 123456 |
| recepcionista | recepcao@bellaconecta.com | 123456 |

O usuario **master** acessa o Dashboard gerencial. O usuario **recepcionista** acessa a tela operacional e as rotinas de atendimento.

## 11. Endpoints principais da API

### Autenticacao

```text
POST /api/auth/login
GET  /api/auth/me
```

### Dashboard

```text
GET /api/dashboard/resumo
GET /api/dashboard/resumo?periodo=dia
GET /api/dashboard/resumo?periodo=semana
GET /api/dashboard/resumo?periodo=mes
```

O Dashboard e restrito ao perfil `master`.

### Clientes

```text
GET    /api/clientes
GET    /api/clientes/:id
POST   /api/clientes
PUT    /api/clientes/:id
DELETE /api/clientes/:id
```

### Servicos

```text
GET    /api/servicos
GET    /api/servicos/:id
POST   /api/servicos
PUT    /api/servicos/:id
DELETE /api/servicos/:id
```

### Profissionais

```text
GET    /api/profissionais
GET    /api/profissionais/:id
POST   /api/profissionais
PUT    /api/profissionais/:id
DELETE /api/profissionais/:id
```

### Agendamentos

```text
GET   /api/agendamentos
GET   /api/agendamentos/:id
POST  /api/agendamentos
PUT   /api/agendamentos/:id
PATCH /api/agendamentos/:id/cancelar
PATCH /api/agendamentos/:id/pagamento
```

As rotas operacionais exigem token JWT.

## 12. Testes manuais realizados

Os testes manuais foram planejados e executados com apoio do Thunder Client e do navegador.

### Fluxos testados

- Login com usuario master.
- Login com usuario recepcionista.
- Redirecionamento do master para o Dashboard.
- Redirecionamento da recepcionista para a tela operacional.
- Bloqueio do Dashboard para recepcionista.
- Envio de token JWT pelo Axios.
- Logout removendo dados do `localStorage`.
- CRUD de clientes.
- CRUD de servicos.
- CRUD de profissionais.
- Criacao de agendamento.
- Validacao de conflito de horario.
- Cancelamento de agendamento.
- Registro de pagamento.
- Dashboard com filtros por periodo.
- Cards clicaveis do Dashboard.
- Tela operacional com agendamentos do dia.
- Protecao de rotas operacionais com JWT.

### Exemplos de validacao no Thunder Client

- Chamada sem token para rota protegida deve retornar `401`.
- Chamada com token master para rotas operacionais deve funcionar.
- Chamada com token recepcionista para rotas operacionais deve funcionar.
- Chamada ao Dashboard com token recepcionista deve retornar `403`.

## 13. Seguranca e variaveis de ambiente

O projeto utiliza variaveis de ambiente para configuracoes sensiveis, como conexao com banco e segredo JWT.

Nao devem ser publicados no GitHub:

- arquivo `.env` real;
- senha real do banco de dados;
- tokens JWT;
- chaves secretas;
- credenciais reais de usuarios;
- dados pessoais reais.

Use apenas exemplos genericos na documentacao:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=bella_conecta
DB_USER=postgres
DB_PASSWORD=sua_senha_local
JWT_SECRET=sua_chave_secreta_local
PORT=3000
```

Para um ambiente real, recomenda-se utilizar senhas fortes, segredo JWT seguro e politicas adequadas de permissao no banco de dados.

## 14. Melhorias futuras

Algumas melhorias que podem ser implementadas em versoes futuras:

- Criar migrations para evolucao controlada do banco de dados.
- Implementar testes automatizados.
- Adicionar recuperacao de senha.
- Criar modulo de usuarios e gerenciamento de perfis.
- Melhorar controle de permissoes por acao.
- Adicionar filtros avancados na agenda.
- Criar relatorios financeiros.
- Implementar paginacao nas listagens.
- Melhorar tratamento global de erros no frontend.
- Preparar configuracao para deploy.

## 15. Consideracoes finais

O Bella Conecta demonstra a implementacao de uma aplicacao web completa, integrando frontend, backend, banco de dados e autenticacao JWT. O sistema contempla requisitos funcionais relevantes para a rotina de um instituto de beleza, como cadastro de clientes, gestao de profissionais, servicos, agendamentos e pagamentos.

Como projeto academico, a aplicacao evidencia conceitos importantes do curso de Analise e Desenvolvimento de Sistemas, incluindo modelagem de dados, desenvolvimento de API REST, consumo de API no frontend, controle de rotas, autenticacao, autorizacao por perfil e testes manuais.

O projeto esta preparado para publicacao no GitHub sem incluir tokens, senhas reais, chaves secretas ou conteudo sensivel de ambiente.
