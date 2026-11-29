import {
  jsonResponse,
  isSiteUnlocked,
  requireDatabase,
  ensureEventStateRow,
  normalizeName,
  isValidPin,
  hashPin,
  timingSafeEqual,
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

  const normalized = normalizeName(body?.name);
  const pin = String(body?.pin || "");

  if (!normalized || !isValidPin(pin)) {
    return jsonResponse(
      { error: "Entre ton prénom et ton code PIN à 4 chiffres." },
      400
    );
  }

  try {
    const participant = await env.DB.prepare(
      "SELECT id, display_name, pin_salt, pin_hash, assigned_to_id FROM participants WHERE normalized_name = ?"
    )
      .bind(normalized)
      .first();

    if (!participant) {
      return jsonResponse(
        { error: "Prénom introuvable ou code PIN incorrect." },
        401
      );
    }

    const computedHash = await hashPin(pin, participant.pin_salt);
    if (!timingSafeEqual(computedHash, participant.pin_hash)) {
      return jsonResponse(
        { error: "Prénom introuvable ou code PIN incorrect." },
        401
      );
    }

    const state = await ensureEventStateRow(env.DB);

    if (!state.draw_completed || !participant.assigned_to_id) {
      return jsonResponse({
        ok: true,
        participantName: participant.display_name,
        drawCompleted: false,
        recipientName: null,
      });
    }

    const recipient = await env.DB.prepare(
      "SELECT display_name FROM participants WHERE id = ?"
    )
      .bind(participant.assigned_to_id)
      .first();

    return jsonResponse({
      ok: true,
      participantName: participant.display_name,
      drawCompleted: true,
      drawnAt: state.drawn_at || null,
      recipientName: recipient ? recipient.display_name : null,
    });
  } catch {
    return jsonResponse(
      { error: "Erreur serveur lors de la connexion." },
      500
    );
  }
}
