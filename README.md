
<h1 align="center">🏗️ ObraFácil — AV2</h1>

<p align="center">
  <strong>Acompanhe. Gerencie. Transparência para todos.</strong><br>
  Plataforma de monitoramento de obras públicas municipais.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=white">
  <img src="https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi&logoColor=white">
  <img src="https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql&logoColor=white">
  <img src="https://img.shields.io/badge/License-MIT-green">
</p>

<p align="center">
  Projeto desenvolvido para <strong>avaliação acadêmica — AV2</strong>
</p>

---

## 🎓 Informações acadêmicas

| | |
|---|---|
| **Instituição** | Centro Universitário Maurício de Nassau (UniNassau) |
| **Curso** | Análise e Desenvolvimento de Sistemas |
| **Período / Semestre** | 2026.2 |
| **Avaliação** | AV2 |
| **Disciplina** | Ciência de dados|
| **Professor(a)** | Breno Holanda|

## 👥 Equipe

| Nome | Matrícula |
|---|---|
| João Rodrigues | 01747616|
| | |
| | |
| | |
| | |
| | |

---

## 💡 Sobre o projeto

Muitas vezes o cidadão não sabe **o que está sendo
construído no seu bairro, quanto custa e se a obra
está no prazo**.

Do outro lado, o gestor público precisa de uma forma
simples e eficiente de acompanhar diversas obras
ao mesmo tempo.

O **ObraFácil** atende essas necessidades por meio
de uma única plataforma:

- 🔐 **Para o gestor:** cadastrar, acompanhar,
  atualizar e gerar relatórios das obras municipais.

- 🌐 **Para o cidadão:** consultar as obras de forma
  aberta, transparente e sem precisar de login.

A versão AV2 representa a evolução do projeto original,
com uma nova arquitetura, banco de dados PostgreSQL,
API REST, interface em React e melhorias de segurança,
desempenho e organização do código.

## 🎯 Objetivo

Aumentar a **transparência** e facilitar a **gestão**
da execução de obras públicas, reunindo em um só lugar
o andamento físico, o orçamento, os prazos,
os responsáveis e as empresas contratadas.

## 👤 Quem usa

| Perfil | O que faz |
|---|---|
| **Administrador** | Gerencia as obras e possui permissão de exclusão |
| **Gestor municipal** | Cadastra obras, atualiza informações, acompanha indicadores e exporta relatórios |
| **Cidadão** | Consulta as informações públicas sem autenticação |

---

## ✨ Funcionalidades

### 🔐 Área do gestor

- 📊 **Dashboard:** indicadores de obras, orçamento,
  execução financeira por categoria e alertas.

- 📋 **Gerenciamento de obras:** listagem, pesquisa
  e filtros por município, categoria e situação.

- ➕ **Cadastro de obras:** registro de informações,
  responsáveis, orçamento e cronograma.

- 🔎 **Detalhes da obra:** progresso físico e financeiro,
  localização, responsáveis, saldo e prazos.

- ✏️ **Edição de obras:** atualização das informações
  cadastradas.

- 💰 **Controle financeiro:** acompanhamento
  do orçamento previsto e do valor executado.

- 📅 **Cronograma:** gerenciamento das datas
  de início e previsão de conclusão.

- 🕒 **Histórico:** registro das atualizações
  de progresso realizadas.

- ⚠️ **Alertas automáticos:** identificação
  de obras atrasadas e prazos próximos.

- ⚙️ **Configurações:** gerenciamento de secretarias,
  responsáveis, empresas, categorias e municípios.

### 📑 Relatórios

Exportação de arquivos Excel (.xlsx):

- Relatório por situação das obras.
- Relatório de execução financeira.
- Relatório de análise de prazos.
- Relatório por categoria.

### 🌐 Consulta pública

- Pesquisa por nome ou código da obra.
- Filtros por município, status e categoria.
- Exibição de obras em destaque.
- Acompanhamento do progresso físico.
- Consulta do orçamento e valor executado.
- Visualização dos prazos.
- Janela com os detalhes das obras.
- Acesso sem necessidade de login.

### 🛡️ Segurança

- Login com e-mail ou CPF.
- Senhas protegidas com hash Argon2.
- Autenticação por token JWT.
- Controle de acesso por perfil.
- Rotas administrativas protegidas.
- Exclusão de obras restrita ao administrador.
- Validação de dados no backend.
- Credenciais armazenadas em variáveis de ambiente.

---

## 🖼️ Telas do sistema

Confira as principais interfaces desenvolvidas
para o ObraFácil AV2.

<!-- Adicionar as capturas atualizadas da AV2. -->

### 🔐 Login

<!-- <p align="center">
  <img src="docs/prints/login.png" alt="Tela de Login" width="900">
</p> -->

### 📊 Dashboard

<!-- <p align="center">
  <img src="docs/prints/dashboard.png" alt="Dashboard" width="900">
</p> -->

### 🏗️ Gerenciamento de obras

<!-- <p align="center">
  <img src="docs/prints/obras.png" alt="Gerenciamento de Obras" width="900">
</p> -->

### 📝 Cadastro de obra

<!-- <p align="center">
  <img src="docs/prints/cadastro.png" alt="Cadastro de Obra" width="900">
</p> -->

### 🔎 Detalhes da obra

<!-- <p align="center">
  <img src="docs/prints/detalhes.png" alt="Detalhes da Obra" width="900">
</p> -->

### 📑 Relatórios

<!-- <p align="center">
  <img src="docs/prints/relatorios.png" alt="Relatórios" width="900">
</p> -->

### ⚙️ Configurações

<!-- <p align="center">
  <img src="docs/prints/configuracoes.png" alt="Configurações" width="900">
</p> -->

### 🌐 Consulta pública

<!-- <p align="center">
  <img src="docs/prints/consulta.png" alt="Consulta Pública" width="900">
</p> -->

---

## 🛠️ Tecnologias

| Camada | Tecnologias |
|---|---|
| Interface | React, JavaScript, JSX e CSS3 |
| Build | Vite |
| Navegação | React Router DOM |
| Integração | Axios |
| Animações | GSAP |
| Gráficos | Recharts |
| Ícones | Lucide React |
| Backend | Python 3.12 e FastAPI |
| Servidor | Uvicorn |
| Banco de dados | PostgreSQL |
| ORM | SQLAlchemy |
| Migrações | Alembic |
| Validação | Pydantic |
| Segurança | JWT e Argon2 |
| Relatórios | OpenPyXL |
| Documentação da API | Swagger UI e ReDoc |
| Versionamento | Git e GitHub |
| Qualidade de código | ESLint |

## 🏛️ Arquitetura

O projeto utiliza uma arquitetura com separação
entre frontend, backend e banco de dados.

```mermaid
flowchart TD
    A[Gestor municipal] --> C[Frontend React]
    B[Cidadão] --> C
    C <-->|HTTP / JSON| D[API REST - FastAPI]
    D --> E[Regras de negócio]
    E --> F[SQLAlchemy]
    F <--> G[(PostgreSQL)]
    H[Alembic] --> G
    E --> I[Relatórios Excel]
```

## 🗄️ Banco de dados

O banco de dados possui 11 entidades principais:

| Entidade | Responsabilidade |
|---|---|
| Usuario | Autenticação e perfis |
| Obra | Registro das obras públicas |
| Categoria | Classificação das obras |
| Municipio | Localização municipal |
| Secretaria | Órgãos responsáveis |
| Responsavel | Responsáveis pelas obras |
| Empresa | Empresas contratadas |
| Orcamento | Controle financeiro |
| Cronograma | Datas e prazos |
| HistoricoProgresso | Histórico de atualizações |
| Relatorio | Registro dos relatórios gerados |

---

## 🚀 Como executar

### Pré-requisitos

- Python 3.12
- Node.js 24
- npm
- PostgreSQL
- Git

### 1. Clonar o repositório

```bash
git clone https://github.com/Joaovitor-bot/obrafacil-av2.git
cd obrafacil-av2
```

### 2. Configurar o backend

No Windows, utilizando PowerShell:

```powershell
cd backend

py -3.12 -m venv .venv

.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Crie o banco de dados PostgreSQL e configure o arquivo
`.env` do backend com as variáveis de conexão
e autenticação utilizadas pelo projeto.

### 3. Aplicar as migrações

```powershell
.\.venv\Scripts\alembic.exe upgrade head
```

### 4. Iniciar o backend

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

API disponível em:

http://127.0.0.1:8000

### 5. Iniciar o frontend

Em outro terminal, a partir da raiz:

```powershell
cd frontend
npm install
npm run dev
```

Acesse:

http://localhost:5173

Para acessar a área administrativa, é necessário
possuir um usuário ativo previamente cadastrado
no banco de dados.

As credenciais de acesso não são disponibilizadas
publicamente no repositório.

### 🐳 Executar com Docker

A configuração com Docker Compose está em preparação.
As instruções serão adicionadas após a validação
dos containers e da configuração inicial do banco.

## 🌐 Endereços da aplicação

| Página | Endereço |
|---|---|
| Login | `/login` |
| Dashboard | `/dashboard` |
| Gerenciamento | `/gestao/obras` |
| Cadastro | `/gestao/obras/nova` |
| Detalhes | `/gestao/obras/:id` |
| Relatórios | `/gestao/relatorios` |
| Configurações | `/gestao/configuracoes` |
| Consulta pública | `/obras` |

---

## 🗂️ Estrutura do projeto

```text
obrafacil-av2/
├── backend/
│   ├── alembic/
│   ├── app/
│   │   ├── core/
│   │   ├── models/
│   │   ├── routers/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── database.py
│   │   └── main.py
│   ├── alembic.ini
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── docs/
│   └── prints/
├── .gitignore
├── LICENSE
└── README.md
```

<details>
<summary><strong>Rotas da API</strong></summary>

<br>

| Método e rota | Acesso | Função |
|---|---|---|
| `GET /api/health` | Público | Saúde da API |
| `POST /api/auth/login` | Público | Autenticação |
| `GET /api/auth/me` | Autenticado | Usuário atual |
| `GET /api/publico/obras` | Público | Consulta das obras |
| `GET /api/publico/obras/{id}` | Público | Detalhes públicos |
| `GET /api/publico/categorias` | Público | Categorias |
| `GET /api/publico/municipios` | Público | Municípios |
| `GET /api/dashboard` | Gestor | Indicadores |
| `GET /api/obras` | Gestor | Listagem administrativa |
| `GET /api/obras/{id}` | Gestor | Detalhes administrativos |
| `POST /api/obras/cadastro/completo` | Gestor | Cadastro completo |
| `PUT /api/obras/{id}` | Gestor | Edição |
| `PATCH /api/obras/{id}/progresso` | Gestor | Atualizar progresso |
| `PUT /api/obras/{id}/orcamento` | Gestor | Atualizar orçamento |
| `PUT /api/obras/{id}/cronograma` | Gestor | Atualizar cronograma |
| `GET /api/obras/{id}/historico` | Gestor | Histórico |
| `DELETE /api/obras/{id}` | Administrador | Exclusão |
| `GET /api/relatorios/tipos/{tipo}/excel` | Gestor | Exportação Excel |
| `GET /api/configuracoes/{tipo}` | Gestor | Listar cadastros |
| `POST /api/configuracoes/{tipo}` | Gestor | Criar cadastro |
| `PUT /api/configuracoes/{tipo}/{id}` | Gestor | Editar cadastro |

O administrador também possui acesso às funcionalidades
disponíveis ao gestor.

</details>

## 📚 Documentação da API

- Swagger UI: http://127.0.0.1:8000/docs
- ReDoc: http://127.0.0.1:8000/redoc

---

## ⚡ Desempenho

O frontend utiliza lazy loading e code splitting
para carregar as páginas sob demanda.

| Indicador | Antes | Depois |
|---|---:|---:|
| JavaScript principal | 821,52 kB | 262,58 kB |
| Tempo de build observado | 3,56 s | 1,58 s |

Redução aproximada de 68% no tamanho
do arquivo JavaScript principal.

---

## 🧪 Testes e validação

| Verificação | Resultado |
|---|---|
| Testes de acesso à API | 25 |
| Testes aprovados | 25 |
| Testes com falha | 0 |
| Dependências Python | Aprovado |
| Migrações do banco | Atualizadas |
| Build do frontend | Aprovado |

Os testes verificaram a disponibilidade da API,
a consulta pública, o bloqueio de rotas protegidas,
a rejeição de tokens inválidos e o acesso autenticado.

Esses resultados não substituem uma auditoria
completa de segurança.

## 📈 Evolução do projeto

| Tecnologia | AV1 | AV2 |
|---|---|---|
| Frontend | HTML, CSS e JavaScript | React e Vite |
| Backend | Node.js e Express | Python e FastAPI |
| Banco de dados | SQLite | PostgreSQL |
| ORM | — | SQLAlchemy |
| Migrações | — | Alembic |
| Segurança | JWT e bcrypt | JWT e Argon2 |
| Relatórios | SheetJS | OpenPyXL |
| Animações | CSS e JavaScript | GSAP e CSS |

Repositório original:

[ObraFácil — AV1](https://github.com/WiviamEshley/obrafacil)

---

## 📄 Licença

Este projeto está licenciado sob a licença MIT.

Consulte o arquivo [LICENSE](LICENSE) para mais informações.

---

<p align="center">
  Projeto acadêmico desenvolvido para fins educacionais.
</p>

<p align="center">
  <strong>ObraFácil — Tecnologia a serviço da transparência pública.</strong>
</p>
