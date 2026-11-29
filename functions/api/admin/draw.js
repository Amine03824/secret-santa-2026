import {
  jsonResponse,
  requireAdmin,
  requireDatabase,
  ensureEventStateRow,
  cryptoShuffle,
} from "../../../lib/utils.js";

export async function onRequestPost({ request, env }) {
  const auth = requireAdmin(request, env);
  if (!auth.ok) return auth.response;

  const dbError = requireDatabase(env);
  if (dbError) return dbError;

  try {
    const state = await ensureEventStateRow(env.DB);
    if (state.draw_completed) {
      return jsonResponse(
        { error: "Le tirage au sort a déjà été effectué." },
        409
      );
    }

    const { results } = await env.DB.prepare(
      "SELECT id FROM participants"
    ).all();

    if (!results || results.length < 2) {
      return jsonResponse(
        { error: "Il faut au moins 2 participants inscrits pour lancer le tirage." },
        400
      );
    }

    // Single randomized circular ring:
    // shuffled[i] gives to shuffled[(i + 1) % n]
    // Guarantees nobody draws themselves and everyone gives/receives exactly once.
    const shuffled = cryptoShuffle(results);
    const nowIso = new Date().toISOString();

    const statements = [];
    for (let i = 0; i < shuffled.length; i++) {
      const giver = shuffled[i];
      const receiver = shuffled[(i + 1) % shuffled.length];
      statements.push(
        env.DB.prepare(
          "UPDATE participants SET assigned_to_id = ? WHERE id = ?"
        ).bind(receiver.id, giver.id)
      );
    }

    statements.push(
      env.DB.prepare(
        "UPDATE event_state SET draw_completed = 1, drawn_at = ? WHERE id = 1"
      ).bind(nowIso)
    );

    await env.DB.batch(statements);

    return jsonResponse({
      ok: true,
      drawCompleted: true,
      drawnAt: nowIso,
      participantCount: shuffled.length,
    });
  } catch {
    return jsonResponse(
      { error: "Erreur lors du tirage au sort." },
      500
    );
  }
}
