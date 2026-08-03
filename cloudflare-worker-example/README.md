# Cloudflare Worker — Lead Capture (exemplo)

Worker que recebe um webhook de formulário, valida o payload, grava em
Cloudflare KV com chave idempotente e distribui o lead entre uma equipe via
round-robin determinístico, disparando notificação assíncrona.

## Decisões técnicas em destaque

- **Idempotência via chave composta** (`lead:{source}:{externalId}`): webhooks
  de provedores externos frequentemente reenviam o mesmo evento — sem essa
  checagem, o mesmo lead seria gravado (e notificado) múltiplas vezes.
- **Round-robin determinístico por hash**, não por contador em memória: como
  Workers não garantem estado compartilhado entre execuções sem KV/Durable
  Objects, um hash do `externalId` garante que o mesmo lead sempre caia no
  mesmo responsável, mesmo se o webhook for reprocessado.
- **Notificação via `ctx.waitUntil`**: a resposta ao webhook não espera o
  envio do e-mail terminar, reduzindo latência percebida pelo emissor do
  webhook sem perder a notificação (o Worker continua rodando em background).

## Rodando localmente

```bash
npm install -g wrangler
wrangler kv:namespace create LEADS_KV
# copiar o id gerado para wrangler.toml
wrangler dev
```

## Testando

```bash
curl -X POST http://localhost:8787 \
  -H "content-type: application/json" \
  -d '{"source":"instagram","externalId":"abc123","contact":{"email":"teste@exemplo.com"}}'
```
