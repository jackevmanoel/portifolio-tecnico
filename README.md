# Portfólio Técnico — Jackeliny Vieira

Este repositório reúne exemplos de código que demonstram, de forma genérica e sem dados
proprietários de nenhum empregador, os padrões arquiteturais que aplico no dia a dia em
projetos de e-commerce: extensões de checkout no Shopify, automações serverless e APIs REST.

Todo o código aqui é **original e recriado do zero** para fins de demonstração — nenhum
trecho, schema, nome de campo ou lógica de negócio real de clientes/empregadores foi
copiado ou reaproveitado.

## Módulos

### 1. `checkout-extension-example/`
Shopify Checkout UI Extension em React que captura dados adicionais do cliente
durante o checkout e os anexa como atributos do pedido — o mesmo padrão usado para
levar dados customizados até metafields do cliente via Shopify Flow.

**Stack:** React, Shopify UI Extensions API, TypeScript

### 2. `cloudflare-worker-example/`
Worker que recebe um webhook (ex: submissão de formulário), grava o payload em
Cloudflare KV e dispara uma notificação — o mesmo padrão usado em automações de
lead capture e integrações server-to-server.

**Stack:** Cloudflare Workers, KV, Fetch API

### 3. `node-api-example/`
API REST em Node.js/Express para CRUD de perfil de usuário, com validação de
payload e persistência em arquivo JSON (substitui um banco real só pra manter o
exemplo autocontido) — o mesmo padrão usado em back-ends de suporte a extensões
de conta de cliente.

**Stack:** Node.js, Express

## Por que este formato

Optei por recriar versões genéricas em vez de expor o código real dos projetos em
que trabalhei, por dois motivos: (1) esse código pertence contratualmente aos
empregadores para os quais foi desenvolvido, e (2) muitos trechos contêm lógica de
negócio e credenciais que não deveriam ser públicas. Esses exemplos preservam a
arquitetura e as decisões técnicas, sem nenhum desses riscos.
