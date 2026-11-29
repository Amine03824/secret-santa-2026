import {
  jsonResponse,
  isSiteUnlocked,
  requireDatabase,
  ensureEventStateRow,
} from "../../lib/utils.js";

export async function onRequestGet({ request, env }) {
  const unlocked = await isSiteUnlocked(request, env);
  if (!unlocked) {
    return jsonResponse({ locked: true });
  }

  const dbError = requireDatabase(env);
  if (dbError) return dbError;

  try {
    const state = await ensureEventStateRow(env.DB);
    const countRow = await env.DB.prepare(
      "SELECT COUNT(*) AS count FROM participants"
    ).first();

    return jsonResponse({
      locked: false,
      drawCompleted: Boolean(state.draw_completed),
      drawnAt: state.drawn_at || null,
      participantCount: Number(countRow?.count || 0),
    });
  } catch (err) {
    return jsonResponse(
      {
        error:
          "Impossible de lire la base de données. As-tu exécuté schema.sql dans D1 ?",
      },
      500
    );
  }
}
