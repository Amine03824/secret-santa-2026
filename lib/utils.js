const encoder = new TextEncoder();

export function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

export function normalizeName(name) {
  return String(name || "")
    .trim()
    .replace(/\s+/g, " ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function cleanDisplayName(name) {
  return String(name || "")
    .trim()
    .replace(/\s+/g, " ");
}

export function isValidPin(pin) {
  return typeof pin === "string" && /^\d{4}$/.test(pin);
}

function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function generateSalt() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

export async function hashPin(pin, salt) {
  const data = encoder.encode(`${salt}:${pin}`);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return bytesToHex(new Uint8Array(hashBuffer));
}

export function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

// --- Optional Site-Wide Password (SITE_PASSWORD env var) ---

async function computeSiteToken(sitePassword) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(sitePassword),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode("secret-santa-site-access-v1")
  );
  return bytesToHex(new Uint8Array(sig));
}

function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    cookies[key] = decodeURIComponent(val);
  }
  return cookies;
}

export async function isSiteUnlocked(request, env) {
  const sitePassword = (env.SITE_PASSWORD || "").trim();
  if (!sitePassword) return true;

  const cookies = parseCookies(request.headers.get("Cookie"));
  const token = cookies.ss_site_auth;
  if (!token) return false;

  const expected = await computeSiteToken(sitePassword);
  return timingSafeEqual(token, expected);
}

export async function makeSiteAuthCookie(sitePassword, request) {
  const token = await computeSiteToken(sitePassword);
  const isHttps = new URL(request.url).protocol === "https:";
  const secureFlag = isHttps ? "; Secure" : "";
  // 30 days
  return `ss_site_auth=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${secureFlag}`;
}

export function requireAdmin(request, env) {
  const adminPassword = (env.ADMIN_PASSWORD || "").trim();
  if (!adminPassword) {
    return {
      ok: false,
      response: jsonResponse(
        {
          error:
            "ADMIN_PASSWORD n'est pas configuré dans les variables d'environnement Cloudflare Pages.",
        },
        500
      ),
    };
  }

  const provided = (request.headers.get("X-Admin-Password") || "").trim();
  if (!provided || !timingSafeEqual(provided, adminPassword)) {
    return {
      ok: false,
      response: jsonResponse({ error: "Mot de passe organisateur incorrect." }, 401),
    };
  }

  return { ok: true };
}

export function requireDatabase(env) {
  if (!env.DB) {
    return jsonResponse(
      {
        error:
          "Base de données D1 non connectée. Ajoute le binding 'DB' dans Cloudflare Pages.",
      },
      500
    );
  }
  return null;
}

export async function ensureEventStateRow(db) {
  let state = await db
    .prepare("SELECT draw_completed, drawn_at FROM event_state WHERE id = 1")
    .first();

  if (!state) {
    await db
      .prepare("INSERT OR IGNORE INTO event_state (id, draw_completed, drawn_at) VALUES (1, 0, NULL)")
      .run();
    state = { draw_completed: 0, drawn_at: null };
  }
  return state;
}

export function cryptoShuffle(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const rand = new Uint32Array(1);
    crypto.getRandomValues(rand);
    const j = rand[0] % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
