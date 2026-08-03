const express = require("express");
const { randomUUID } = require("crypto");
const store = require("./store");

const app = express();
app.use(express.json());

/**
 * API REST de exemplo para CRUD de perfil de usuário — mesmo padrão
 * usado em back-ends de suporte a extensões de conta de cliente:
 * validação de payload, persistência simples e respostas consistentes.
 */

app.get("/profiles/:id", async (req, res) => {
  const profile = await store.get(req.params.id);
  if (!profile) return res.status(404).json({ error: "Perfil não encontrado" });
  res.json(profile);
});

app.post("/profiles", async (req, res) => {
  const validationError = validateProfile(req.body);
  if (validationError) return res.status(422).json({ error: validationError });

  const profile = {
    id: randomUUID(),
    ...normalizeProfile(req.body),
    createdAt: new Date().toISOString(),
  };

  await store.save(profile);
  res.status(201).json(profile);
});

app.put("/profiles/:id", async (req, res) => {
  const existing = await store.get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Perfil não encontrado" });

  const validationError = validateProfile(req.body);
  if (validationError) return res.status(422).json({ error: validationError });

  const updated = {
    ...existing,
    ...normalizeProfile(req.body),
    updatedAt: new Date().toISOString(),
  };

  await store.save(updated);
  res.json(updated);
});

app.delete("/profiles/:id", async (req, res) => {
  const deleted = await store.remove(req.params.id);
  if (!deleted) return res.status(404).json({ error: "Perfil não encontrado" });
  res.status(204).send();
});

// Regras de negócio: "specialty" só faz sentido para certas profissões.
// Ao normalizar o payload de entrada, garantimos que o campo é limpo
// no back-end também — não confiamos só no front-end pra essa regra.
function normalizeProfile(body) {
  const requiresSpecialty = ["designer", "developer"].includes(body.profession);
  return {
    name: body.name,
    profession: body.profession,
    specialty: requiresSpecialty ? body.specialty ?? null : null,
  };
}

function validateProfile(body) {
  if (!body || typeof body !== "object") return "Corpo da requisição ausente";
  if (!body.name || typeof body.name !== "string") return "Campo 'name' é obrigatório";
  if (!body.profession || typeof body.profession !== "string") return "Campo 'profession' é obrigatório";
  return null;
}

const PORT = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(PORT, () => console.log(`API rodando na porta ${PORT}`));
}

module.exports = app;
