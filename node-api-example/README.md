# API REST — Perfil de Usuário (exemplo)

CRUD simples de perfil de usuário em Node.js/Express, com validação de
payload e persistência em arquivo (substitui um banco real para manter o
exemplo autocontido e fácil de rodar).

## Decisão técnica em destaque

A regra "specialty só existe para certas profissões" é aplicada **tanto no
front-end quanto no back-end** (ver `normalizeProfile` em `server.js`). Isso
evita um bug comum: se o front-end permite que um valor antigo de
`specialty` seja enviado junto com uma `profession` que não deveria tê-lo
(por exemplo, um payload manipulado ou um estado de UI desatualizado), o
back-end zera o campo de qualquer forma antes de persistir — a validação de
negócio não pode depender só do cliente.

## Rodando localmente

```bash
npm install
npm start
```

## Endpoints

| Método | Rota | Descrição |
|---|---|---|
| GET | `/profiles/:id` | Busca um perfil |
| POST | `/profiles` | Cria um perfil |
| PUT | `/profiles/:id` | Atualiza um perfil |
| DELETE | `/profiles/:id` | Remove um perfil |

## Testando

```bash
curl -X POST http://localhost:3000/profiles \
  -H "content-type: application/json" \
  -d '{"name":"Ana","profession":"developer","specialty":"Backend"}'
```
