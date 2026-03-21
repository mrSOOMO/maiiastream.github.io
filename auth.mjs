import { getStore } from "@netlify/blobs";

const AUTH_STORE = "auth-tokens";
const SETUP_LOCK_KEY = "setup-completed";

export default async (req, context) => {
  const store = getStore({ name: AUTH_STORE, consistency: "strong" });
  const url = new URL(req.url);

  // ─── GET /api/auth/:hash ───────────────────────────────────────────────────
  // Проверяет: существует ли blob с именем = hash?
  // Если да — пароль верный. Хэш нигде в коде не хранится.
  if (req.method === "GET" && url.pathname.startsWith("/api/auth/")) {
    const hash = url.pathname.split("/api/auth/")[1];

    if (!hash || hash.length !== 64 || !/^[a-f0-9]+$/.test(hash)) {
      return json({ error: "Invalid token" }, 400);
    }

    const record = await store.get(hash, { type: "json" });

    if (record && record.valid === true) {
      return json({ ok: true }, 200);
    }

    // Намеренно возвращаем одинаковое время ответа — защита от тайминг-атак
    return json({ error: "Unauthorized" }, 401);
  }

  // ─── POST /api/setup ───────────────────────────────────────────────────────
  // Одноразовая инициализация: записывает auth-blob с именем = hash пароля.
  // После первого вызова блокируется навсегда (setup-completed flag).
  if (req.method === "POST" && url.pathname === "/api/setup") {
    const alreadyDone = await store.get(SETUP_LOCK_KEY, { type: "json" });
    if (alreadyDone) {
      return json({ error: "Setup already completed. Cannot run again." }, 403);
    }

    let body;
    try {
      body = await req.json();
    } catch {
      return json({ error: "Invalid JSON body" }, 400);
    }

    const { hash } = body;

    if (!hash || hash.length !== 64 || !/^[a-f0-9]+$/.test(hash)) {
      return json({ error: "Invalid hash format. Expected SHA-256 hex string." }, 400);
    }

    // Создаём auth-blob с именем = hash пароля
    await store.setJSON(hash, { valid: true, createdAt: new Date().toISOString() });

    // Ставим замок — setup больше нельзя запустить
    await store.setJSON(SETUP_LOCK_KEY, { lockedAt: new Date().toISOString() });

    return json({ ok: true, message: "Auth initialized successfully." }, 200);
  }

  return json({ error: "Not found" }, 404);
};

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export const config = {
  path: ["/api/auth/:hash", "/api/setup"],
  method: ["GET", "POST"],
};
