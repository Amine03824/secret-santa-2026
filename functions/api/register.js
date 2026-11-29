import {
  jsonResponse,
  isSiteUnlocked,
  requireDatabase,
  ensureEventStateRow,
  cleanDisplayName,
  normalizeName,
  isValidPin,
  generateSalt,
  hashPin,
} from "../../lib/utils.js";

export async function onRequestPost({ request, env }) {
  if (!(await isSiteUnlocked(request, env))) {
    return jsonResponse({ error: "Accès verrouillé." }, 401);
  }

  const dbError = requireDatabase(env);
  if (dbError) return dbError;

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Requête invalide." }, 400);
  }

  const displayName = cleanDisplayName(body?.name);
  const normalized = normalizeName(displayName);
  const pin = String(body?.pin || "");

  if (displayName.length < 2 || displayName.length > 40) {
    return jsonResponse(
      { error: "Ton prénom/nom doit contenir entre 2 et 40 caractères." },
      400
    );
  }

  if (!isValidPin(pin)) {
    return jsonResponse(
      { error: "Le code PIN doit contenir exactement 4 chiffres." },
      400
    );
  }

  try {
    const state = await ensureEventStateRow(env.DB);
    if (state.draw_completed) {
      return jsonResponse(
        {
          error:
            "Les inscriptions sont fermées car le tirage au sort a déjà été effectué.",
        },
        403
      );
    }

    const existing = await env.DB.prepare(
      "SELECT id FROM participants WHERE normalized_name = ?"
    )
      .bind(normalized)
      .first();

    if (existing) {
      return jsonResponse(
        {
          error:
            "Ce prénom est déjà inscrit ! Ajoute l'initiale de ton nom de famille ou connecte-toi.",
        },
        409
      );
    }

    const salt = generateSalt();
    const pinHash = await hashPin(pin, salt);

    await env.DB.prepare(
      "INSERT INTO participants (display_name, normalized_name, pin_salt, pin_hash) VALUES (?, ?, ?, ?)"
    )
      .bind(displayName, normalized, salt, pinHash)
      .run();

    const countRow = await env.DB.prepare(
      "SELECT COUNT(*) AS count FROM participants"
    ).first();

    return jsonResponse(
      {
        ok: true,
        participantName: displayName,
        participantCount: Number(countRow?.count || 0),
      },
      201
    );
  } catch (err) {
    if (String(err?.message || "").includes("UNIQUE")) {
      return jsonResponse(
        {
          error:
            "Ce prénom est déjà inscrit ! Ajoute l'initiale de ton nom de famille.",
        },
        409
      );
    }
    return jsonResponse(
      { error: "Erreur serveur lors de l'inscription." },
      500
    );
  }
}
