import {
  jsonResponse,
  requireAdmin,
  requireDatabase,
  isValidPin,
  generateSalt,
  hashPin,
} from "../../../lib/utils.js";

export async function onRequestPost({ request, env }) {
  const auth = requireAdmin(request, env);
  if (!auth.ok) return auth.response;

  const dbError = requireDatabase(env);
  if (dbError) return dbError;

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Requête invalide." }, 400);
  }

  const participantId = Number(body?.id);
  const newPin = String(body?.newPin || "");

  if (!Number.isInteger(participantId) || participantId <= 0) {
    return jsonResponse({ error: "Participant invalide." }, 400);
  }

  if (!isValidPin(newPin)) {
    return jsonResponse(
      { error: "Le nouveau PIN doit contenir exactement 4 chiffres." },
      400
    );
  }

  try {
    const salt = generateSalt();
    const pinHash = await hashPin(newPin, salt);

    const res = await env.DB.prepare(
      "UPDATE participants SET pin_salt = ?, pin_hash = ? WHERE id = ?"
    )
      .bind(salt, pinHash, participantId)
      .run();

    if (!res.meta?.changes) {
      return jsonResponse({ error: "Participant introuvable." }, 404);
    }

    return jsonResponse({ ok: true });
  } catch {
    return jsonResponse(
      { error: "Erreur lors de la mise à jour du PIN." },
      500
    );
  }
}
