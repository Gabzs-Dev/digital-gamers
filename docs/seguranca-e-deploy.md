# Digital Gamers — Seguranca e estrategia de deploy

## 1. Objetivo

Esta etapa acrescenta verificacoes de seguranca ao fluxo DevOps: SAST, SCA, analise da imagem Docker, DAST e protecao dos logs. A estrategia escolhida para o Kubernetes e Rolling Update, com verificacao de disponibilidade e procedimento de rollback.

## 2. Ferramentas

| Camada | Ferramenta | Finalidade |
|---|---|---|
| SAST | GitHub CodeQL e Semgrep | Analise estatica do codigo e regra didatica para uso inseguro de `innerHTML` |
| SCA | `npm audit` e Dependabot | Identificar vulnerabilidades conhecidas nas dependencias e propor atualizacoes |
| Imagem | Trivy | Procurar vulnerabilidades em pacotes do sistema e bibliotecas da imagem |
| DAST | OWASP ZAP Baseline | Verificacoes dinamicas passivas contra a aplicacao iniciada em ambiente temporario |
| Logs | Logger JSON do servidor | Evitar gravacao de dados pessoais, credenciais e dados de pagamento |
| Deploy | Kubernetes Rolling Update | Atualizar Pods gradualmente e permitir rollback |

## 3. Pipeline

O workflow `.github/workflows/devsecops.yml` representa o fluxo:

Commit / Pull Request → Build e testes → SAST → SCA → Docker Build → Trivy → Deploy temporario → DAST → Publicacao da imagem no GHCR (branch `main`) → Deploy Kubernetes remoto opcional.

O workflow nao declara que um deploy remoto ocorreu quando o segredo `KUBE_CONFIG_B64` nao esta configurado. O Minikube instalado no computador do estudante e local e nao fica acessivel automaticamente a um runner hospedado do GitHub; nesse caso, o deploy Kubernetes e realizado manualmente seguindo a secao 7.

## 4. SAST

O CodeQL analisa JavaScript/TypeScript e publica alertas na area Security / Code scanning. Esse envio exige que o repositorio tenha suporte ao Code Scanning habilitado (repositorios publicos com acesso de escrita ou repositorios privados com GitHub Advanced Security). O Semgrep executa a regra local `.semgrep.yml`, que sinaliza atribuicoes diretas a `innerHTML`, e funciona como verificacao SAST independente. Se o repositorio privado nao tiver Code Scanning disponivel, mantenha o Semgrep como a verificacao SAST obrigatoria e remova temporariamente o job `sast` do CodeQL ou configure `upload: never` no passo de analise.

Para demonstrar uma falha controlada, siga `security/sast-demo.md`: adicione temporariamente a atribuicao insegura, execute a verificacao e registre a evidencia. Depois corrija para `textContent`, execute novamente e mantenha apenas o codigo corrigido no branch principal.

## 5. SCA e imagem

Na raiz do projeto:

```powershell
npm ci
npm audit
npm audit --audit-level=high
```

O `npm audit` compara as dependencias instaladas com avisos de vulnerabilidades conhecidos. Analise o relatorio antes de executar `npm audit fix`; nao use `--force` sem verificar alteracoes de versao e testes.

O workflow utiliza Trivy para analisar a imagem Docker e interromper a etapa se encontrar vulnerabilidades High/Critical corrigiveis. O relatorio pode variar conforme as versoes atuais da imagem base e das dependencias.

## 6. DAST

A etapa de DAST inicia uma instancia temporaria da imagem e executa OWASP ZAP Baseline contra `http://localhost:8082`. E uma verificacao passiva de baseline; nao substitui um teste de penetracao completo. Examine os alertas, confirme se sao aplicaveis e corrija configuracoes ou codigo antes de liberar uma versao.

Para executar manualmente o ambiente de observabilidade:

```powershell
docker compose -f docker-compose.observability.yml up -d --build
```

A aplicacao deve responder em `http://localhost:8082/health`.

## 7. Rolling Update e rollback no Minikube

O manifesto `infrastructure/kubernetes/deployment-security.yaml` usa duas replicas, `maxUnavailable: 0`, `maxSurge: 1`, readinessProbe e livenessProbe. Ajuste o Service existente para selecionar `app: digital-gamers` e apontar `targetPort: 3000`. Para o primeiro deploy, aplique esse manifesto com `kubectl apply -f infrastructure/kubernetes/deployment-security.yaml`. A esteira atualiza um Deployment ja existente; nao cria o cluster nem configura o acesso a partir do zero.

Para uma implantacao local, primeiro construa e carregue a imagem:

```powershell
docker build -t digital-gamers:1.0.0 .
minikube image load digital-gamers:1.0.0
kubectl apply -f infrastructure/kubernetes/deployment-security.yaml
kubectl rollout status deployment/digital-gamers
kubectl get pods -l app=digital-gamers
```

Para testar uma atualizacao, construa uma segunda versao corrigida com uma tag diferente, carregue-a no Minikube e atualize a imagem do Deployment:

```powershell
docker build -t digital-gamers:1.0.1 .
minikube image load digital-gamers:1.0.1
kubectl set image deployment/digital-gamers digital-gamers=digital-gamers:1.0.1
kubectl rollout status deployment/digital-gamers
```

### Simulacao controlada de falha e rollback

Apenas no cluster local de laboratorio, tente apontar o Deployment para uma imagem inexistente. Isso simula uma nova versao que nao pode ser iniciada:

```powershell
kubectl set image deployment/digital-gamers digital-gamers=digital-gamers:versao-inexistente
kubectl get pods -l app=digital-gamers
kubectl describe deployment digital-gamers
kubectl rollout history deployment/digital-gamers
```

Registre o estado de falha (por exemplo, `ErrImagePull` ou `ImagePullBackOff`). Depois restaure a versao anterior:

```powershell
kubectl rollout undo deployment/digital-gamers
kubectl rollout status deployment/digital-gamers
kubectl get pods -l app=digital-gamers
```

Confirme que as replicas voltaram a ficar `Ready` e que a aplicacao responde pelo Service. O nome do Deployment e do container deve coincidir com o manifesto aplicado.

## 8. Seguranca dos logs

Siga `security/logging-policy.md`. Em especial, nao registre corpo de requisicao, cabecalhos, cookies, senhas, CPF, cartoes ou tokens. No middleware de erro do `server.js`, substitua `err.message` por mensagem generica para evitar vazamento de detalhes internos.

## 9. Evidencias a anexar

Criar `docs/evidencias/` e incluir capturas reais de:

1. SAST: alerta na demonstracao e resultado apos a correcao.
2. SCA: relatorio de `npm audit` e atualizacao/correcao aplicada, quando houver.
3. Trivy: resultado do scan da imagem.
4. DAST: relatorio ZAP Baseline e tratamento dos alertas.
5. Logs: exemplo de log JSON sem valores sensiveis.
6. Rolling Update: replicas antes/depois da atualizacao.
7. Falha: Pod com erro e eventos/describe que demonstram o problema.
8. Rollback: historico e Pods `Ready` apos `kubectl rollout undo`.
9. GitHub Actions: execucao da pipeline com os jobs de seguranca.

Nao marque uma evidencia como concluida ate realizar o teste no seu ambiente.
