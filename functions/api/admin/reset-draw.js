import {
  jsonResponse,
  requireAdmin,
  requireDatabase,
} from "../../../lib/utils.js";

export async function onRequestPost({ request, env }) {
  const auth = requireAdmin(request, env);
  if (!auth.ok) return auth.response;

  const dbError = requireDatabase(env);
  if (dbError) return dbError;

  try {
    await env.DB.batch([
      env.DB.prepare("UPDATE participants SET assigned_to_id = NULL"),
      env.DB.prepare(
        "UPDATE event_state SET draw_completed = 0, drawn_at = NULL WHERE id = 1"
      ),
    ]);

    return jsonResponse({ ok: true, drawCompleted: false });
  } catch {
    return jsonResponse(
      { error: "Erreur lors de la réinitialisation du tirage." },
      500
    );
  }
}
