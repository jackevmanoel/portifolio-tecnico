/**
 * Worker de exemplo: recebe um webhook de formulário (ex: lead capture),
 * valida o payload, grava em KV com uma chave idempotente e dispara
 * uma notificação por e-mail via API externa.
 *
 * Espelha o padrão usado em automações reais de captura de lead:
 * webhook -> validação -> storage -> notificação, com round-robin
 * de destinatário para distribuir carga entre uma equipe.
 */

export default {
  async fetch(request, env, ctx) {
    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405 });
    }

    let payload;
    try {
      payload = await request.json();
    } catch {
      return jsonError("Invalid JSON body", 400);
    }

    const validationError = validatePayload(payload);
    if (validationError) {
      return jsonError(validationError, 422);
    }

    // Chave idempotente: evita gravar o mesmo lead duas vezes se o
    // webhook for reenviado (comum em integrações de terceiros).
    const idempotencyKey = `lead:${payload.source}:${payload.externalId}`;

    const existing = await env.LEADS_KV.get(idempotencyKey);
    if (existing) {
      return new Response(JSON.stringify({ status: "duplicate", ignored: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }

    const record = {
      ...payload,
      receivedAt: new Date().toISOString(),
      assignedTo: pickAssignee(payload, env),
    };

    await env.LEADS_KV.put(idempotencyKey, JSON.stringify(record), {
      expirationTtl: 60 * 60 * 24 * 30, // 30 dias
    });

    ctx.waitUntil(notifyAssignee(record, env));

    return new Response(JSON.stringify({ status: "ok", assignedTo: record.assignedTo }), {
      status: 201,
      headers: { "content-type": "application/json" },
    });
  },
};

function validatePayload(payload) {
  if (!payload || typeof payload !== "object") return "Payload ausente";
  if (!payload.source) return "Campo 'source' é obrigatório";
  if (!payload.externalId) return "Campo 'externalId' é obrigatório";
  if (!payload.contact || !payload.contact.email) return "Campo 'contact.email' é obrigatório";
  return null;
}

// Round-robin simples baseado em hash do externalId — determinístico,
// então o mesmo lead sempre cai com o mesmo responsável mesmo se o
// webhook for reprocessado.
function pickAssignee(payload, env) {
  const team = (env.TEAM_MEMBERS || "member-a,member-b,member-c").split(",");
  const hash = [...payload.externalId].reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return team[hash % team.length];
}

async function notifyAssignee(record, env) {
  if (!env.NOTIFY_API_KEY) return; // sem chave configurada, pula silenciosamente

  await fetch("https://api.example-email-provider.com/send", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${env.NOTIFY_API_KEY}`,
    },
    body: JSON.stringify({
      to: `${record.assignedTo}@example.com`,
      subject: `Novo lead: ${record.contact.email}`,
      text: `Lead recebido de ${record.source} às ${record.receivedAt}`,
    }),
  });
}

function jsonError(message, status) {
  return new Response(JSON.stringify({ status: "error", message }), {
    status,
    headers: { "content-type": "application/json" },
  });
}
