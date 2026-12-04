# Demonstracao SAST controlada

A regra `.semgrep.yml` identifica atribuicoes diretas a `innerHTML`, uma fonte comum de DOM-based XSS quando o valor vem de usuario ou outra origem nao confiavel.

## Demonstracao temporaria da falha

Crie temporariamente `src/security-demo.js` com este trecho:

```js
export function renderUserMessage(element, messageFromUser) {
  // Vulnerabilidade intencional apenas para o laboratorio: nao manter no produto.
  element.innerHTML = messageFromUser;
}
```

Na raiz do projeto, execute no PowerShell:

```powershell
docker run --rm -v "${PWD}:/src" semgrep/semgrep semgrep scan --config /src/.semgrep.yml --error /src
```

O resultado esperado e um alerta com o identificador `digital-gamers-no-untrusted-innerhtml`. Salve uma captura do alerta para a entrega.

## Correcao

Troque `innerHTML` por `textContent`:

```js
export function renderUserMessage(element, messageFromUser) {
  element.textContent = messageFromUser;
}
```

Execute novamente o comando Semgrep. O resultado esperado e nenhuma ocorrencia dessa regra. Mantenha somente a versao corrigida no branch principal; a versao vulneravel e apenas um exercicio controlado.
