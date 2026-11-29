import {
  jsonResponse,
  timingSafeEqual,
  makeSiteAuthCookie,
} from "../../lib/utils.js";

export async function onRequestPost({ request, env }) {
  const sitePassword = (env.SITE_PASSWORD || "").trim();
  if (!sitePassword) {
    return jsonResponse({ ok: true });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Requête invalide." }, 400);
  }

  const password = String(body?.password || "").trim();
  if (!timingSafeEqual(password, sitePassword)) {
    return jsonResponse({ error: "Mot de passe incorrect." }, 401);
  }

  const cookie = await makeSiteAuthCookie(sitePassword, request);
  return jsonResponse({ ok: true }, 200, { "Set-Cookie": cookie });
}
