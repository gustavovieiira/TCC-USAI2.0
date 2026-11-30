# USAI 2.0

Plataforma web para compartilhamento e locação de itens ociosos entre moradores de condomínios
residenciais. Projeto de Portfólio (TCC), Engenharia de Software, Católica SC.

## O problema

Hoje o empréstimo e locação de itens entre vizinhos de condomínio acontece de forma informal, via
grupos de WhatsApp: sem catálogo, sem histórico, sem controle de pagamento. A USAI organiza esse ciclo
inteiro, anúncio, solicitação, aprovação, pagamento, acompanhamento e devolução, dentro de um ambiente
privado por condomínio.

## Perfis de usuário

- **Morador**, anuncia, solicita e aluga itens dentro do próprio condomínio.
- **Síndico**, contrata o plano do condomínio (PIX), gerencia o link de acesso e o PIN, acompanha as locações ativas e, se houver comissão combinada, recebe uma parte de cada aluguel.
- **Admin USAI**, controla o financeiro global da plataforma, aprova/rejeita saques, gerencia os
  condomínios cadastrados e define a comissão de cada um.

## Stack

| Camada | Tecnologia |
|---|---|
| Frontend | React + Vite + TypeScript + Tailwind CSS |
| Backend | Node.js + Express + TypeScript |
| Banco de dados | MySQL + Prisma ORM |
| Autenticação | JWT (access + refresh) + bcrypt |
| Tempo real | Socket.IO (chat e notificações) |
| E-mail | Nodemailer por SMTP (Resend em produção) |
| Pagamentos | Asaas (PIX) |
| Infraestrutura | Docker + Docker Compose; produção na DigitalOcean com Caddy (HTTPS) |
| CI/CD | GitHub Actions (testes, imagens no GHCR e deploy por SSH) |
| Análise estática | SonarCloud |
| Observabilidade | Prometheus + Grafana (node-exporter e cAdvisor) |
| Testes | Jest + Supertest (backend) · Vitest + Testing Library (frontend) |

## Estrutura do repositório

```
apps/
  backend/     # API REST (Express + Prisma)
  frontend/    # SPA (React + Vite)
docs/
  architecture/  # Diagramas C4 (contexto, containers e componentes)
  identidade/    # Identidade visual (logo)
  rfc/           # Figuras do RFC
  progresso.md   # Diário de desenvolvimento
infra/           # Prometheus, Grafana e arquivos de produção (Caddy, compose)
```

## Rodando localmente

Pré-requisitos: Node.js 24+, Docker e Docker Compose.

```bash
cp .env.example .env
docker compose up -d
```

- API: http://localhost:3000
- Frontend: http://localhost:5173

Veja o guia completo, incluindo o plano de deploy em produção, na
[página de Deploy da Wiki](https://github.com/gustavovieiira/TCC-USAI2.0/wiki/Deploy).

## Produção

No ar em https://usainet.com.br.

## Documentação

A documentação de arquitetura, requisitos, decisões técnicas, deploy e testes vive na
[Wiki deste repositório](https://github.com/gustavovieiira/TCC-USAI2.0/wiki). O diário de desenvolvimento está em
[`docs/progresso.md`](docs/progresso.md).

## Testes

Na raiz, um de cada vez:

```bash
npm run test:backend    # Jest: 795 testes, 97,66% de cobertura
npm run test:frontend   # Vitest: 537 testes, 87,22% de cobertura
```

## Status

Versão final do Portfólio 2026/2, entregue em 30/11/2026 e em produção.
