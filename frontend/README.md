
<p align="center">
  <img src="frontend/public/image.png" width="100" alt="Logo ObraFácil">
</p>

<h1 align="center">ObraFácil</h1>

<p align="center">
  <strong>Gestão, monitoramento e transparência de obras públicas.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black">
  <img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white">
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white">
  <img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Versão-2.0.0-blue">
  <img src="https://img.shields.io/badge/Licença-MIT-green">
  <img src="https://img.shields.io/badge/Projeto-Acadêmico-143a64">
  <img src="https://img.shields.io/badge/Interface-Responsiva-1a76d8">
</p>

---

## Informações acadêmicas

| Informação | Descrição |
|---|---|
| Instituição | UniNassau |
| Curso | Análise e Desenvolvimento de Sistemas |
| Disciplina | |
| Professor(a) | |
| Semestre | 2026.2 |
| Avaliação | AV2 |
| Projeto | ObraFácil — MVP 2.0 |

## Equipe de desenvolvimento

| Nome completo | Matrícula |
|---|---|
|João Rodrigues | 01747616 |
| | |
| | |
| | |
| | |
| | |

---

<p align="center">
  <a href="#sobre">Sobre</a> •
  <a href="#funcionalidades">Funcionalidades</a> •
  <a href="#tecnologias">Tecnologias</a> •
  <a href="#arquitetura">Arquitetura</a> •
  <a href="#demonstração">Demonstração</a> •
  <a href="#instalação">Instalação</a> •
  <a href="#licença">Licença</a>
</p>

---

## Sobre

O **ObraFácil** é uma plataforma web desenvolvida para 
centralizar o gerenciamento, o monitoramento e a consulta 
de informações sobre obras públicas municipais.

A aplicação oferece uma área administrativa para gestores 
e um portal de consulta pública para cidadãos, permitindo 
acompanhar investimentos, cronogramas, progresso físico 
e registros fotográficos das obras.

A versão 2.0 representa a evolução do projeto desenvolvido 
na AV1, incorporando uma arquitetura moderna, API REST, 
banco de dados relacional e containerização.

> Este projeto possui finalidade acadêmica e demonstrativa, 
> não constituindo um portal oficial de administração pública.

## Objetivos

- Centralizar informações sobre obras públicas.
- Facilitar o acompanhamento físico e financeiro.
- Auxiliar a gestão e a tomada de decisões.
- Promover a transparência e o acesso à informação.
- Disponibilizar uma interface acessível em diferentes dispositivos.

## Funcionalidades

### Área administrativa

- Autenticação e controle de acesso por perfil.
- Dashboard com indicadores físicos e financeiros.
- Cadastro, edição, consulta e gerenciamento de obras.
- Controle de orçamento e execução financeira.
- Gerenciamento de cronogramas e prazos.
- Identificação automática de atrasos.
- Histórico de atualizações das obras.
- Envio, substituição e remoção de fotografias.
- Exportação de relatórios em Excel.
- Gerenciamento de categorias, municípios, secretarias,
  responsáveis e empresas.

### Portal de consulta pública

- Acesso sem necessidade de autenticação.
- Pesquisa por nome ou código da obra.
- Filtros por município, categoria e situação.
- Exibição de obras em destaque.
- Consulta de localização, orçamento e cronograma.
- Visualização do progresso físico e financeiro.
- Exibição das fotografias cadastradas pela gestão.
- Interface responsiva para celulares, tablets e computadores.

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Frontend | React, JavaScript, JSX e CSS3 |
| Interface | GSAP, Recharts e Lucide React |
| Build | Vite |
| Navegação | React Router DOM |
| Comunicação | Axios e API REST |
| Backend | Python 3.12, FastAPI e Uvicorn |
| Banco de dados | PostgreSQL 18 |
| ORM | SQLAlchemy |
| Migrações | Alembic |
| Validação | Pydantic |
| Autenticação | JWT e Argon2 |
| Fotografias | Pillow |
| Relatórios | OpenPyXL |
| Infraestrutura | Docker, Docker Compose e Nginx |
| Versionamento | Git e GitHub |

## Arquitetura

A aplicação utiliza uma arquitetura em camadas, 
separando a interface, as regras de negócio 
e a persistência dos dados.

```mermaid
flowchart TD
    A[Gestor municipal] --> C
    B[Cidadão] --> C

    subgraph Docker Compose
        C[Frontend - React e Nginx]
        D[Backend - FastAPI]
        E[SQLAlchemy]
        F[(PostgreSQL)]
        G[Volume persistente]

        C <-->|API REST / JSON| D
        D <--> E
        E <--> F
        F <--> G
    end
```

### Estrutura do projeto

```text
obrafacil-av2/
├── backend/
│   ├── app/
│   │   ├── core/
│   │   ├── models/
│   │   ├── routers/
│   │   ├── schemas/
│   │   ├── database.py
│   │   ├── inicializar_docker.py
│   │   └── main.py
│   ├── migrations/
│   ├── alembic.ini
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── .dockerignore
│   └── .env.example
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
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── nginx.conf
│   ├── package.json
│   └── vite.config.js
│
├── docs/
│   └── prints/
├── docker-compose.yml
├── .env.example
├── .gitignore
├── LICENSE
└── README.md
```

## Demonstração

### Dashboard administrativo

Painel centralizado para acompanhamento dos indicadores, 
situação das obras, investimentos e alertas de execução.

<p align="center">
  <img src="docs/prints/dashboard.png" width="100%" alt="Dashboard administrativo">
</p>

### Portal de consulta pública

Interface destinada aos cidadãos, com pesquisa, filtros 
e acesso às informações das obras sem autenticação.

<p align="center">
  <img src="docs/prints/consulta.png" width="100%" alt="Portal de consulta pública">
</p>

### Responsividade

O portal público foi desenvolvido para oferecer uma 
experiência adaptada a diferentes tamanhos de tela, 
priorizando a utilização em dispositivos móveis.

<p align="center">
  <img src="docs/prints/consulta-mobile.png" width="320" alt="Portal público na versão mobile">
</p>

### Demais interfaces

<details>
<summary><strong>Autenticação</strong></summary>

<p align="center">
  <img src="docs/prints/login.png" width="100%" alt="Tela de login">
</p>

</details>

<details>
<summary><strong>Gerenciamento de obras</strong></summary>

<p align="center">
  <img src="docs/prints/obras.png" width="100%" alt="Gerenciamento de obras">
</p>

</details>

<details>
<summary><strong>Cadastro de obra</strong></summary>

<p align="center">
  <img src="docs/prints/cadastro.png" width="100%" alt="Cadastro de obra">
</p>

</details>

<details>
<summary><strong>Detalhes e acompanhamento</strong></summary>

<p align="center">
  <img src="docs/prints/detalhes.png" width="100%" alt="Detalhes da obra">
</p>

</details>

<details>
<summary><strong>Relatórios</strong></summary>

<p align="center">
  <img src="docs/prints/relatorios.png" width="100%" alt="Relatórios">
</p>

</details>

<details>
<summary><strong>Configurações</strong></summary>

<p align="center">
  <img src="docs/prints/configuracoes.png" width="100%" alt="Configurações">
</p>

</details>

## Instalação

### Executar com Docker

O Docker Compose permite executar todos os serviços 
da aplicação de maneira integrada, sem instalar 
Python, Node.js ou PostgreSQL diretamente na máquina.

#### Pré-requisitos

- Git
- Docker
- Docker Compose

#### 1. Clonar o repositório

```bash
git clone https://github.com/Joaovitor-bot/obrafacil-av2.git
cd obrafacil-av2
```

#### 2. Configurar as variáveis de ambiente

Crie o arquivo `.env` na raiz do projeto, 
utilizando o `.env.example` como referência.

No Windows, utilizando PowerShell:

```powershell
Copy-Item .env.example .env
```

No Linux ou macOS:

```bash
cp .env.example .env
```

Configure as seguintes variáveis com valores 
aleatórios e seguros em formato hexadecimal:

```env
POSTGRES_PASSWORD=SUA_SENHA_SEGURA
SECRET_KEY=SUA_CHAVE_SECRETA
```

Não utilize os valores ilustrativos acima em uma 
instalação real e não sobrescreva um `.env` existente.

#### 3. Inicializar a aplicação

```bash
docker compose up --build -d --wait
```

Durante a inicialização, o Docker realiza:

- Instalação das dependências.
- Compilação do frontend.
- Configuração do Nginx.
- Inicialização do PostgreSQL.
- Aplicação das migrações do Alembic.
- Integração dos serviços.

#### 4. Criar o administrador

Em uma instalação nova, execute:

```bash
docker compose exec backend python -m app.inicializar_docker
```

Informe os dados solicitados para criar o administrador 
e inicializar os cadastros básicos.

#### 5. Acessar o sistema

| Serviço | Endereço |
|---|---|
| Aplicação | http://localhost:8080 |
| Login | http://localhost:8080/login |
| Consulta pública | http://localhost:8080/obras |
| Swagger UI | http://localhost:8080/docs |
| ReDoc | http://localhost:8080/redoc |
| Health Check | http://localhost:8080/api/health |

### Comandos úteis

| Comando | Descrição |
|---|---|
| `docker compose up -d` | Iniciar a aplicação |
| `docker compose stop` | Parar os serviços |
| `docker compose ps` | Verificar os containers |
| `docker compose logs -f` | Acompanhar os logs |
| `docker compose up --build -d` | Reconstruir a aplicação |
| `docker compose down` | Remover os containers preservando os dados |

> **Atenção:** o comando `docker compose down -v` remove 
> os volumes e os dados armazenados no banco Docker.

<details>
<summary><strong>Executar localmente sem Docker</strong></summary>

### Pré-requisitos

- Python 3.12
- Node.js 24
- npm
- PostgreSQL

### Backend

A partir da raiz do projeto, no PowerShell:

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Crie o banco de dados PostgreSQL e configure 
o arquivo `backend/.env` com base no `.env.example`.

Execute as migrações:

```powershell
.\.venv\Scripts\alembic.exe upgrade head
```

Em uma instalação nova, inicialize o administrador:

```powershell
.\.venv\Scripts\python.exe -m app.inicializar_docker
```

Inicie o servidor:

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Backend disponível em http://localhost:8000.

### Frontend

Em outro terminal, a partir da raiz do projeto:

```bash
cd frontend
npm ci
npm run dev
```

Frontend disponível em http://localhost:5173.

</details>

## API REST

A API disponibiliza operações para autenticação, 
gerenciamento, monitoramento e consulta pública.

| Recurso | Endpoint |
|---|---|
| Autenticação | `/api/auth/login` |
| Usuário autenticado | `/api/auth/me` |
| Dashboard | `/api/dashboard` |
| Obras | `/api/obras` |
| Histórico | `/api/obras/{id}/historico` |
| Gerenciamento de fotografias | `/api/obras/{id}/foto` |
| Consulta pública | `/api/publico/obras` |
| Detalhes públicos | `/api/publico/obras/{id}` |
| Fotografia pública | `/api/publico/obras/{id}/foto` |
| Relatórios | `/api/relatorios/obras/excel` |
| Configurações | `/api/configuracoes/{tipo}` |
| Disponibilidade da API | `/api/health` |

A documentação interativa pode ser acessada 
por meio do Swagger UI em `/docs`.

## Banco de dados

O PostgreSQL é responsável pela persistência das informações 
da aplicação, utilizando um modelo relacional.

As principais entidades são:

- Usuários.
- Obras.
- Categorias.
- Municípios.
- Secretarias.
- Responsáveis.
- Empresas.
- Orçamentos.
- Cronogramas.
- Histórico de progresso.
- Relatórios.
- Fotografias das obras.

O gerenciamento da evolução do banco de dados 
é realizado por meio do Alembic.

No ambiente Docker, os registros são mantidos 
em um volume persistente.

## Segurança

- Autenticação por tokens JWT.
- Proteção de senhas com hash Argon2.
- Controle de acesso por perfil de usuário.
- Validação dos dados no backend.
- Separação entre rotas públicas e administrativas.
- Restrição de exclusão de obras ao administrador.
- Validação de formato e tamanho das fotografias.
- Variáveis sensíveis mantidas fora do repositório.

## Testes e qualidade

Durante o desenvolvimento, foram realizadas verificações 
de funcionamento da API, compilação do frontend, 
migrações e integração dos serviços.

| Verificação | Resultado |
|---|---|
| Testes de acesso à API | 25/25 aprovados na versão anterior às fotografias |
| Dependências Python | Verificadas |
| Compilação do frontend | Aprovada |
| Migrações do banco | Implementadas |
| Integração Docker | Validada |
| Migração dos dados para Docker | Validada |

### Otimização

O frontend utiliza carregamento sob demanda 
(lazy loading) e divisão de código (code splitting).

| Indicador | Antes | Após as melhorias |
|---|---:|---:|
| JavaScript principal | 821,52 kB | 262,74 kB |
| JavaScript do portal público | — | 13,22 kB |
| CSS do portal público | — | 12,11 kB |

A otimização resultou em uma redução de aproximadamente 
68% no tamanho do arquivo JavaScript principal, 
considerando as medições realizadas durante o desenvolvimento.

## Evolução do projeto

| Tecnologia | AV1 | AV2 |
|---|---|---|
| Frontend | HTML, CSS e JavaScript | React e Vite |
| Backend | Node.js e Express | Python e FastAPI |
| Banco de dados | SQLite | PostgreSQL |
| ORM | — | SQLAlchemy |
| Migrações | — | Alembic |
| Autenticação | JWT e bcrypt | JWT e Argon2 |
| Relatórios | SheetJS | OpenPyXL |
| Containerização | — | Docker Compose |

Repositório original: 
[ObraFácil — AV1](https://github.com/WiviamEshley/obrafacil).

## Informações acadêmicas

| Informação | Descrição |
|---|---|
| Instituição | UniNassau |
| Curso | Análise e Desenvolvimento de Sistemas |
| Semestre | 2026.2 |
| Avaliação | AV2 |
| Disciplina | |
| Professor(a) | |
| Projeto | ObraFácil — MVP 2.0 |

## Equipe

| Integrante | Nome completo | Matrícula |
|---|---|---|
| 01 | | |
| 02 | | |
| 03 | | |
| 04 | | |
| 05 | | |
| 06 | | |

## Licença

Este projeto é distribuído sob a licença MIT.

Consulte o arquivo [LICENSE](LICENSE) para mais informações.

---

<p align="center">
  <img src="frontend/public/image.png" width="48" alt="ObraFácil">
</p>

<p align="center">
  <strong>ObraFácil</strong><br>
  Tecnologia a serviço da transparência pública.
</p>

<p align="center">
  UniNassau • Análise e Desenvolvimento de Sistemas • 2026.2
</p>
