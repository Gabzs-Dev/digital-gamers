Digital Gamers — Documentação de Observabilidade

Objetivo
Esta documentação descreve a camada de observabilidade demonstrativa adicionada ao projeto Digital Gamers. A solução reúne logs estruturados em JSON, métricas da aplicação, visualização em dashboard e regras de alerta usando Prometheus e Grafana.

O projeto original é uma aplicação React/Vite. Para disponibilizar métricas e logs do servidor, foi acrescentado um servidor Node.js com Express, que serve os arquivos compilados do frontend e expõe os endpoints de monitoramento.

Componentes
- Node.js/Express: serve a aplicação compilada e disponibiliza /health e /metrics.
- prom-client: publica métricas do processo Node.js e das requisições HTTP no formato Prometheus.
- Prometheus: coleta as métricas e avalia as regras definidas em observability/prometheus/alerts.yml.
- Grafana: utiliza o Prometheus como fonte de dados e carrega o dashboard configurado em observability/grafana/dashboards/.
- Docker Compose: inicia a aplicação, o Prometheus e o Grafana em ambiente local.