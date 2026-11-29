(() => {
  const STORAGE_KEY = "ss_admin_pwd";

  const loginCard = document.getElementById("admin-login-card");
  const loginForm = document.getElementById("admin-login-form");
  const passwordInput = document.getElementById("admin-password-input");
  const loginError = document.getElementById("admin-login-error");

  const dashboard = document.getElementById("admin-dashboard");
  const statusText = document.getElementById("admin-status-text");
  const runDrawBtn = document.getElementById("run-draw-btn");
  const resetDrawBtn = document.getElementById("reset-draw-btn");
  const refreshBtn = document.getElementById("refresh-btn");
  const adminFeedback = document.getElementById("admin-feedback");
  const countBadge = document.getElementById("admin-count-badge");
  const listEl = document.getElementById("admin-participants-list");

  let adminPassword = sessionStorage.getItem(STORAGE_KEY) || "";

  function showAdminFeedback(msg, type = "success") {
    adminFeedback.textContent = msg;
    adminFeedback.className = `feedback-msg ${type}`;
    adminFeedback.classList.remove("hidden");
  }

  function clearAdminFeedback() {
    adminFeedback.classList.add("hidden");
  }

  async function adminFetch(url, options = {}) {
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        "X-Admin-Password": adminPassword,
        ...(options.headers || {}),
      },
    });
    const data = await res.json();
    return { res, data };
  }

  async function loadAdminState() {
    clearAdminFeedback();
    const { res, data } = await adminFetch("/api/admin/state");

    if (res.status === 401) {
      sessionStorage.removeItem(STORAGE_KEY);
      adminPassword = "";
      dashboard.classList.add("hidden");
      loginCard.classList.remove("hidden");
      loginError.textContent = data.error || "Mot de passe incorrect.";
      loginError.classList.remove("hidden");
      return false;
    }

    if (!res.ok) {
      loginError.textContent = data.error || "Erreur serveur.";
      loginError.classList.remove("hidden");
      return false;
    }

    loginCard.classList.add("hidden");
    dashboard.classList.remove("hidden");

    const participants = data.participants || [];
    const drawCompleted = Boolean(data.drawCompleted);

    countBadge.textContent = `👥 Participants (${participants.length})`;

    if (drawCompleted) {
      const dateStr = data.drawnAt
        ? new Date(data.drawnAt).toLocaleString("fr-FR")
        : "";
      statusText.textContent = `✅ Tirage au sort effectué ${dateStr ? `le ${dateStr}` : ""}. Les inscriptions sont fermées et chacun peut découvrir son tirage.`;
      runDrawBtn.classList.add("hidden");
      resetDrawBtn.classList.remove("hidden");
    } else {
      statusText.textContent =
        participants.length < 2
          ? "⏳ Inscriptions ouvertes. Il faut au moins 2 participants pour lancer le tirage."
          : `⏳ Inscriptions ouvertes (${participants.length} participants prêts pour le tirage).`;
      runDrawBtn.classList.remove("hidden");
      runDrawBtn.disabled = participants.length < 2;
      resetDrawBtn.classList.add("hidden");
    }

    renderList(participants, drawCompleted);
    return true;
  }

  function renderList(participants, drawCompleted) {
    listEl.innerHTML = "";
    if (!participants.length) {
      const empty = document.createElement("li");
      empty.className = "admin-row";
      empty.textContent = "Aucun participant inscrit pour le moment.";
      listEl.appendChild(empty);
      return;
    }

    for (const p of participants) {
      const li = document.createElement("li");
      li.className = "admin-row";

      const left = document.createElement("div");
      const nameDiv = document.createElement("div");
      nameDiv.className = "admin-row-name";
      nameDiv.textContent = p.display_name;

      const metaDiv = document.createElement("div");
      metaDiv.className = "admin-row-meta";
      metaDiv.textContent = `Inscrit le ${p.created_at}`;

      left.appendChild(nameDiv);
      left.appendChild(metaDiv);

      const actions = document.createElement("div");
      actions.className = "admin-row-actions";

      const resetPinBtn = document.createElement("button");
      resetPinBtn.type = "button";
      resetPinBtn.className = "btn-mini";
      resetPinBtn.textContent = "🔑 Changer PIN";
      resetPinBtn.addEventListener("click", async () => {
        const newPin = prompt(
          `Nouveau code PIN à 4 chiffres pour ${p.display_name} :`
        );
        if (newPin === null) return;
        if (!/^\d{4}$/.test(newPin.trim())) {
          showAdminFeedback("Le PIN doit contenir exactement 4 chiffres.", "error");
          return;
        }
        const { res, data } = await adminFetch("/api/admin/reset-pin", {
          method: "POST",
          body: JSON.stringify({ id: p.id, newPin: newPin.trim() }),
        });
        if (!res.ok) {
          showAdminFeedback(data.error || "Erreur.", "error");
        } else {
          showAdminFeedback(`Code PIN mis à jour pour ${p.display_name}.`, "success");
        }
      });
      actions.appendChild(resetPinBtn);

      if (!drawCompleted) {
        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "btn-mini danger";
        delBtn.textContent = "🗑️ Supprimer";
        delBtn.addEventListener("click", async () => {
          if (!confirm(`Supprimer ${p.display_name} de la liste ?`)) return;
          const { res, data } = await adminFetch(
            "/api/admin/delete-participant",
            {
              method: "POST",
              body: JSON.stringify({ id: p.id }),
            }
          );
          if (!res.ok) {
            showAdminFeedback(data.error || "Erreur.", "error");
          } else {
            await loadAdminState();
            showAdminFeedback(`${p.display_name} a été supprimé(e).`, "success");
          }
        });
        actions.appendChild(delBtn);
      }

      li.appendChild(left);
      li.appendChild(actions);
      listEl.appendChild(li);
    }
  }

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    loginError.classList.add("hidden");
    adminPassword = passwordInput.value.trim();
    const ok = await loadAdminState();
    if (ok) {
      sessionStorage.setItem(STORAGE_KEY, adminPassword);
    }
  });

  runDrawBtn.addEventListener("click", async () => {
    if (
      !confirm(
        "Lancer le tirage au sort aléatoire maintenant ? Les inscriptions seront fermées et personne ne verra les attributions ici."
      )
    ) {
      return;
    }
    runDrawBtn.disabled = true;
    const { res, data } = await adminFetch("/api/admin/draw", {
      method: "POST",
    });
    if (!res.ok) {
      showAdminFeedback(data.error || "Erreur lors du tirage.", "error");
      runDrawBtn.disabled = false;
      return;
    }
    await loadAdminState();
    showAdminFeedback(
      `🎉 Tirage au sort réussi pour ${data.participantCount} participants !`,
      "success"
    );
  });

  resetDrawBtn.addEventListener("click", async () => {
    if (
      !confirm(
        "Attention : réinitialiser le tirage effacera toutes les attributions actuelles et rouvrira les inscriptions. Continuer ?"
      )
    ) {
      return;
    }
    const { res, data } = await adminFetch("/api/admin/reset-draw", {
      method: "POST",
    });
    if (!res.ok) {
      showAdminFeedback(data.error || "Erreur.", "error");
      return;
    }
    await loadAdminState();
    showAdminFeedback("Tirage réinitialisé. Les inscriptions sont rouvertes.", "success");
  });

  refreshBtn.addEventListener("click", loadAdminState);

  if (adminPassword) {
    loadAdminState();
  }
})();
