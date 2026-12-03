# Evidências da cobertura de testes (USAI 2.0)

Os relatórios foram gerados pelas próprias ferramentas de teste do projeto e são reproduzíveis com `npm run test:backend` e `npm run test:frontend`.

## Resumo

| Parte | Ferramenta | Testes | Cobertura (linhas) |
|---|---|---|---|
| Backend | Jest 30 + supertest | 795 testes em 56 suítes | **97,66%** (statements) |
| Frontend | Vitest 5 + Testing Library | 537 testes em 55 arquivos | **87,22%** (statements) |
| Projeto inteiro (SonarCloud) | Análise estática | — | **90,5%** |

## Backend (Jest, relatório lcov/Istanbul)
Relatório gerado em `apps/backend/coverage/lcov-report/index.html`.

![Cobertura do backend: 97,66%](cobertura-backend.png)

## Frontend (Vitest, relatório Istanbul)
Relatório gerado em `apps/frontend/coverage/index.html`.

![Cobertura do frontend: 87,22%](cobertura-frontend.png)

## SonarCloud (visão geral do projeto)
Quality Gate aprovado, 0 issues, 90,5% de cobertura e 1,0% de duplicação.
Painel público: https://sonarcloud.io/project/overview?id=gustavovieiira_TCC-USAI2.0

![SonarCloud: Quality Gate aprovado e 90,5% de cobertura](sonarcloud.png)

## Onde estão os testes no código
- Backend: `apps/backend/tests/` (um arquivo por módulo, por exemplo `tests/modules/saques/`).
- Frontend: arquivos `*.test.tsx` ao lado de cada componente, página ou função.
