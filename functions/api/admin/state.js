import {
  jsonResponse,
  requireAdmin,
  requireDatabase,
  ensureEventStateRow,
} from "../../../lib/utils.js";

export async function onRequestGet({ request, env }) {
  const auth = requireAdmin(request, env);
  if (!auth.ok) return auth.response;

  const dbError = requireDatabase(env);
  if (dbError) return dbError;

  try {
    const state = await ensureEventStateRow(env.DB);
    // Spoiler-free: never selects assigned_to_id
    const { results } = await env.DB.prepare(
      "SELECT id, display_name, created_at FROM participants ORDER BY created_at ASC"
    ).all();

    return jsonResponse({
      ok: true,
      drawCompleted: Boolean(state.draw_completed),
      drawnAt: state.drawn_at || null,
      participants: results || [],
    });
  } catch {
    return jsonResponse(
      { error: "Impossible de charger l'état de l'événement." },
      500
    );
  }
}
