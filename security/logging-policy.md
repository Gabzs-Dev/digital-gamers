# Politica de seguranca dos logs

## Regras para o Digital Gamers

1. Nao registrar `req.body`, cabecalhos completos, cookies, tokens, Authorization ou variaveis de ambiente.
2. Nao incluir CPF, numero de cartao, senha ou dados de pagamento em mensagens de log.
3. Nao registrar a URL completa; usar apenas a rota normalizada (por exemplo, `/api/checkout`). Isso evita guardar valores de query string.
4. Ao tratar excecoes, usar mensagem generica. Nao imprimir `err.message` diretamente, pois uma biblioteca pode incluir dados internos ou valores sensiveis.
5. Manter o `trace_id` para correlacionar a resposta HTTP com o log, sem incluir dados pessoais no identificador.

## Ajuste no `server.js`

No middleware de erro, substitua a mensagem baseada em `err.message` por uma mensagem fixa:

```js
writeStructuredLog({
  timestamp: new Date().toISOString(),
  level: 'ERROR',
  action: 'unhandled_error',
  error_code: 'INTERNAL_ERROR',
  message: 'Falha interna da aplicacao. Detalhes tecnicos omitidos por seguranca.',
  trace_id: req.traceId || null,
});
```

Nao adicione `req.body`, `req.headers`, `req.cookies` ou `err.stack` ao objeto do log.

## Como verificar

Gere uma requisicao de teste contendo valores ficticios nos campos `cpf`, `card_number` e `password`, sem usar dados reais. Verifique `docker logs digital-gamers-monitoring-app` e confirme que esses valores nao aparecem. O servidor atual nao registra o corpo do checkout; preserve esse comportamento.
