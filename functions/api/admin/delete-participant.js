import {
  jsonResponse,
  requireAdmin,
  requireDatabase,
  ensureEventStateRow,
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
  if (!Number.isInteger(participantId) || participantId <= 0) {
    return jsonResponse({ error: "Participant invalide." }, 400);
  }

  try {
    const state = await ensureEventStateRow(env.DB);
    if (state.draw_completed) {
      return jsonResponse(
        {
          error:
            "Impossible de supprimer un participant après le tirage. Réinitialise d'abord le tirage si nécessaire.",
        },
        409
      );
    }

    await env.DB.prepare("DELETE FROM participants WHERE id = ?")
      .bind(participantId)
      .run();

    return jsonResponse({ ok: true });
  } catch {
    return jsonResponse(
      { error: "Erreur lors de la suppression du participant." },
      500
    );
  }
}
