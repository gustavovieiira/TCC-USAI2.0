# Evidências de CI/CD (USAI 2.0)

A pipeline roda no GitHub Actions e está versionada no repositório em `.github/workflows/`.
Histórico público de execuções: https://github.com/gustavovieiira/TCC-USAI2.0/actions

```
commit ──> Pull Request ──> CI (testa e valida) ──> merge na main ──> CD (entrega) ──> site atualizado
```

## CI: `.github/workflows/ci.yml`
Roda em todo push e pull request para `main` e `develop`. Três jobs:
- **backend:** instala, audita vulnerabilidades (`npm audit`), lint, testes com cobertura (com MySQL de apoio) e build.
- **frontend:** instala, lint, testes com cobertura e build.
- **sonarcloud:** só começa depois dos dois anteriores e envia a análise de qualidade.

Execução abaixo, com os três jobs aprovados:

![CI: backend, frontend e sonarcloud aprovados](ci-execucao.png)

## CD: `.github/workflows/deploy.yml`
Dispara sozinho quando o CI da `main` termina com sucesso (`workflow_run`). Dois passos:
- **imagens:** constrói as imagens Docker do backend e do frontend e publica no GHCR com a etiqueta do commit.
- **servidor:** atualiza o servidor de produção (`docker compose pull` e `up -d`) e confere se o site responde.

Execução abaixo, disparada automaticamente depois do CI aprovado:

![Deploy: imagens (backend e frontend) e servidor aprovados](cd-deploy-execucao.png)

## Resultado
O site em produção é atualizado a cada merge na `main`, sem passo manual: https://usainet.com.br
