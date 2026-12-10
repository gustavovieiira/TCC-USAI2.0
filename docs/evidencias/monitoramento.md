# Evidências da estratégia de monitoramento (USAI 2.0)

O sistema é monitorado em produção com **Prometheus** (coleta), **Grafana** (painéis) e dois exportadores:
**node-exporter** (saúde do servidor) e **cAdvisor** (consumo de cada contêiner). O backend expõe métricas próprias em `/metrics`
(biblioteca `prom-client`), acessível só pela rede interna.

```
backend /metrics ──┐
node-exporter ─────┼──> Prometheus (coleta a cada 15 s, guarda 7 dias) ──> Grafana (4 painéis em português)
cAdvisor ──────────┘
```

Arquivos no repositório:
- `infra/prometheus.yml` e `infra/producao/prometheus.yml`: alvos e intervalo de coleta.
- `infra/grafana/dashboards/*.json`: os 4 painéis versionados.
- `infra/grafana/provisioning/`: fonte de dados e painéis carregados automaticamente.
- `infra/producao/docker-compose.yml`: serviços `prometheus`, `node-exporter`, `cadvisor` e `grafana`.

Prints tirados do Grafana de produção (https://monitor.usainet.com.br, acesso protegido por login) em 03/12/2026.

## 1. Visão geral: "Está tudo bem com a USAI?"
Aplicação e monitoramento no ar, 8 contêineres rodando, requisições por minuto, 0,00% de erros do servidor, velocidade (p95) e uso de CPU, memória, disco e swap.

![Painel Visão geral](grafana-visao-geral.jpg)

## 2. API (backend)
Requisições por rota, resultado das requisições (2xx e 4xx), erros 5xx, velocidade (p95), acessos negados (401/403) e bloqueios por excesso de tentativas (429).

![Painel API (backend)](grafana-backend.jpg)

## 3. Contêineres
Memória e CPU de cada um dos 8 contêineres (caddy, frontend, backend, mysql, prometheus, grafana, node-exporter e cadvisor), medidos pelo cAdvisor.

![Painel Contêineres](grafana-conteineres.jpg)

## 4. Servidor (infraestrutura)
Saúde da máquina virtual (1 processador, 2 GB de memória, 50 GB de disco): tempo ligado, carga, CPU, memória, disco e swap.

![Painel Servidor](grafana-servidor.jpg)
