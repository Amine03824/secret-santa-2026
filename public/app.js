(() => {
  const cfg = window.EVENT_CONFIG || {};

  // State
  let mode = "register"; // "register" | "login"
  let pinValue = "";
  let showPinDigits = false;
  let drawCompleted = false;
  let countdownInterval = null;

  // Elements
  const siteGate = document.getElementById("site-gate");
  const siteGateForm = document.getElementById("site-gate-form");
  const sitePasswordInput = document.getElementById("site-password-input");
  const siteGateError = document.getElementById("site-gate-error");
  const mainApp = document.getElementById("main-app");

  const participantCountPill = document.getElementById("participant-count-pill");

  const tabRegister = document.getElementById("tab-register");
  const tabLogin = document.getElementById("tab-login");
  const closedNotice = document.getElementById("closed-notice");

  const authView = document.getElementById("auth-view");
  const authForm = document.getElementById("auth-form");
  const nameInput = document.getElementById("participant-name");
  const pinSlotsEl = document.getElementById("pin-slots");
  const pinPadShell = document.getElementById("pin-pad-shell");
  const keypadGrid = document.getElementById("keypad-grid");
  const pinToggleBtn = document.getElementById("pin-toggle-visibility");
  const pinHint = document.getElementById("pin-hint");
  const authSubmitBtn = document.getElementById("auth-submit-btn");
  const authFeedback = document.getElementById("auth-feedback");

  const resultView = document.getElementById("result-view");
  const resultGreeting = document.getElementById("result-greeting");
  const waitingBlock = document.getElementById("waiting-block");
  const waitingMessage = document.getElementById("waiting-message");
  const revealBlock = document.getElementById("reveal-block");
  const openGiftBtn = document.getElementById("open-gift-btn");
  const revealCard = document.getElementById("reveal-card");
  const revealRecipientName = document.getElementById("reveal-recipient-name");
  const revealReminder = document.getElementById("reveal-reminder");
  const logoutBtn = document.getElementById("logout-btn");

  // --- Snowfall decoration ---
  function initSnow() {
    const layer = document.getElementById("snow-layer");
    if (!layer) return;
    const count = 26;
    for (let i = 0; i < count; i++) {
      const flake = document.createElement("div");
      flake.className = "snowflake";
      const size = 4 + Math.random() * 6;
      flake.style.width = `${size}px`;
      flake.style.height = `${size}px`;
      flake.style.left = `${Math.random() * 100}%`;
      flake.style.animationDuration = `${8 + Math.random() * 10}s`;
      flake.style.animationDelay = `${-Math.random() * 18}s`;
      flake.style.setProperty("--drift", `${(Math.random() - 0.5) * 60}px`);
      layer.appendChild(flake);
    }
  }

  // --- Populate static config ---
  function populateConfig() {
    document.title = cfg.title || "Secret Santa 2026";
    document.getElementById("event-title").textContent =
      cfg.title || "Secret Santa 2026";
    document.getElementById("event-subtitle").textContent =
      cfg.subtitle || "";

    document.getElementById("draw-date-label").textContent =
      cfg.drawDateLabel || "";
    document.getElementById("exchange-date-label").textContent =
      cfg.exchangeDateLabel || "";

    document.getElementById("info-budget").textContent =
      cfg.maxBudget || "16 € maximum";
    document.getElementById("info-exchange-date").textContent =
      cfg.exchangeDateLabel || "";
    document.getElementById("info-location").textContent =
      cfg.location || "À préciser";
    document.getElementById("info-rule").textContent = cfg.extraRule || "";

    const ideasGrid = document.getElementById("ideas-grid");
    ideasGrid.innerHTML = "";
    const ideas = Array.isArray(cfg.giftIdeas) ? cfg.giftIdeas : [];
    for (const idea of ideas) {
      const hasUrl = Boolean(idea.url && idea.url.trim());
      const card = document.createElement(hasUrl ? "a" : "div");
      card.className = "idea-card";
      if (hasUrl) {
        card.href = idea.url;
        card.target = "_blank";
        card.rel = "noopener noreferrer";
      }

      const top = document.createElement("div");
      top.className = "idea-top";

      const icon = document.createElement("span");
      icon.className = "idea-icon";
      icon.textContent = idea.icon || "🎁";

      const title = document.createElement("h3");
      title.className = "idea-title";
      title.textContent = idea.title || "";

      top.appendChild(icon);
      top.appendChild(title);
      card.appendChild(top);

      if (idea.description) {
        const desc = document.createElement("p");
        desc.className = "idea-desc";
        desc.textContent = idea.description;
        card.appendChild(desc);
      }

      if (hasUrl) {
        const tag = document.createElement("span");
        tag.className = "idea-link-tag";
        tag.textContent = `${idea.siteName || "Voir le site"} ↗`;
        card.appendChild(tag);
      }

      ideasGrid.appendChild(card);
    }
  }

  // --- Countdowns ---
  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, "0");
  }

  function updateCountdowns() {
    const now = Date.now();

    // Draw countdown
    const drawTarget = Date.parse(cfg.drawDateISO || "2026-12-04T10:00:00+01:00");
    const drawTiles = document.getElementById("draw-countdown-tiles");
    const drawDoneBanner = document.getElementById("draw-done-banner");

    if (drawCompleted) {
      drawTiles.classList.add("hidden");
      drawDoneBanner.textContent =
        "🎉 Tirage effectué ! Connecte-toi ci-dessous pour découvrir ta personne.";
      drawDoneBanner.classList.remove("hidden");
    } else if (now >= drawTarget) {
      drawTiles.classList.add("hidden");
      drawDoneBanner.textContent =
        "⏳ C'est l'heure ! Le tirage au sort va être lancé d'un instant à l'autre.";
      drawDoneBanner.classList.remove("hidden");
    } else {
      drawTiles.classList.remove("hidden");
      drawDoneBanner.classList.add("hidden");
      const diff = drawTarget - now;
      document.getElementById("draw-days").textContent = Math.floor(
        diff / 86400000
      );
      document.getElementById("draw-hours").textContent = pad2(
        (diff % 86400000) / 3600000
      );
      document.getElementById("draw-mins").textContent = pad2(
        (diff % 3600000) / 60000
      );
      document.getElementById("draw-secs").textContent = pad2(
        (diff % 60000) / 1000
      );
    }

    // Exchange countdown
    const exchTarget = Date.parse(
      cfg.exchangeDateISO || "2026-12-23T15:00:00+01:00"
    );
    const exchTiles = document.getElementById("exchange-countdown-tiles");
    const exchDoneBanner = document.getElementById("exchange-done-banner");

    if (now >= exchTarget) {
      exchTiles.classList.add("hidden");
      exchDoneBanner.classList.remove("hidden");
    } else {
      exchTiles.classList.remove("hidden");
      exchDoneBanner.classList.add("hidden");
      const diff = exchTarget - now;
      document.getElementById("exch-days").textContent = Math.floor(
        diff / 86400000
      );
      document.getElementById("exch-hours").textContent = pad2(
        (diff % 86400000) / 3600000
      );
      document.getElementById("exch-mins").textContent = pad2(
        (diff % 3600000) / 60000
      );
      document.getElementById("exch-secs").textContent = pad2(
        (diff % 60000) / 1000
      );
    }
  }

  // --- Participant count label (strictly "participants") ---
  function updateParticipantCount(count) {
    const n = Number(count || 0);
    if (n === 0) {
      participantCountPill.textContent = "🎄 Aucun participant inscrit pour le moment";
    } else if (n === 1) {
      participantCountPill.textContent = "🎄 Déjà 1 participant inscrit !";
    } else {
      participantCountPill.textContent = `🎄 Déjà ${n} participants inscrits !`;
    }
  }

  // --- Mode switching ---
  function setMode(nextMode) {
    if (drawCompleted && nextMode === "register") {
      nextMode = "login";
    }
    mode = nextMode;
    clearFeedback();

    tabRegister.classList.toggle("active", mode === "register");
    tabRegister.setAttribute("aria-selected", String(mode === "register"));
    tabLogin.classList.toggle("active", mode === "login");
    tabLogin.setAttribute("aria-selected", String(mode === "login"));

    if (mode === "register") {
      authSubmitBtn.textContent = "Valider mon inscription";
      authSubmitBtn.classList.remove("btn-berry");
      pinHint.textContent =
        "Choisis un code à 4 chiffres facile à retenir (clavier ou tactile).";
    } else {
      authSubmitBtn.textContent = drawCompleted
        ? "Découvrir mon tirage 🎁"
        : "Me connecter";
      authSubmitBtn.classList.add("btn-berry");
      pinHint.textContent =
        "Entre le code PIN à 4 chiffres choisi lors de ton inscription.";
    }
  }

  // --- Cute 4-digit PIN Keypad ---
  function renderPinSlots() {
    const slots = pinSlotsEl.querySelectorAll(".pin-slot");
    slots.forEach((slot, idx) => {
      const ch = pinValue[idx];
      slot.classList.toggle("filled", Boolean(ch));
      slot.classList.toggle("active", idx === pinValue.length);
      if (ch) {
        slot.textContent = showPinDigits ? ch : "★";
      } else {
        slot.textContent = "";
      }
    });
  }

  function pushDigit(d) {
    if (pinValue.length >= 4) return;
    pinValue += d;
    renderPinSlots();
    clearFeedback();
  }

  function backspaceDigit() {
    if (!pinValue.length) return;
    pinValue = pinValue.slice(0, -1);
    renderPinSlots();
  }

  function clearPin() {
    pinValue = "";
    renderPinSlots();
  }

  keypadGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    if (btn.dataset.digit !== undefined) {
      pushDigit(btn.dataset.digit);
    } else if (btn.dataset.action === "backspace") {
      backspaceDigit();
    } else if (btn.dataset.action === "clear") {
      clearPin();
    }
  });

  pinToggleBtn.addEventListener("click", () => {
    showPinDigits = !showPinDigits;
    pinToggleBtn.textContent = showPinDigits ? "🙈 Masquer" : "👁️ Afficher";
    renderPinSlots();
  });

  // Physical keyboard support for PIN (when not typing inside the name input)
  document.addEventListener("keydown", (e) => {
    if (mainApp.classList.contains("hidden")) return;
    if (authView.classList.contains("hidden")) return;
    if (document.activeElement === nameInput) {
      if (e.key === "Enter") {
        e.preventDefault();
        pinPadShell.focus();
      }
      return;
    }

    if (/^[0-9]$/.test(e.key)) {
      e.preventDefault();
      pushDigit(e.key);
      const btn = keypadGrid.querySelector(`[data-digit="${e.key}"]`);
      if (btn) {
        btn.classList.add("pressed");
        setTimeout(() => btn.classList.remove("pressed"), 110);
      }
    } else if (e.key === "Backspace") {
      e.preventDefault();
      backspaceDigit();
    } else if (e.key === "Escape") {
      e.preventDefault();
      clearPin();
    } else if (e.key === "Enter" && pinValue.length === 4) {
      e.preventDefault();
      authForm.requestSubmit();
    }
  });

  // --- Feedback helpers ---
  function showFeedback(message, type = "error") {
    authFeedback.textContent = message;
    authFeedback.className = `feedback-msg ${type}`;
    authFeedback.classList.remove("hidden");
  }

  function clearFeedback() {
    authFeedback.classList.add("hidden");
    authFeedback.textContent = "";
  }

  // --- Result view ---
  function showResultView({ participantName, isDrawDone, recipientName, justRegistered }) {
    authView.classList.add("hidden");
    resultView.classList.remove("hidden");

    resultGreeting.textContent = justRegistered
      ? `Bienvenue ${participantName} !`
      : `Bonjour ${participantName} !`;

    if (isDrawDone && recipientName) {
      waitingBlock.classList.add("hidden");
      revealBlock.classList.remove("hidden");
      openGiftBtn.classList.remove("hidden");
      revealCard.classList.add("hidden");

      revealRecipientName.textContent = recipientName;
      revealReminder.textContent = `Budget : ${cfg.maxBudget || "16 € max"} · Rendez-vous le ${cfg.exchangeDateLabel || "23 décembre 2026 à 15h00"} (${cfg.location || ""})`;
    } else {
      revealBlock.classList.add("hidden");
      waitingBlock.classList.remove("hidden");
      waitingMessage.textContent = justRegistered
        ? `Ton inscription est bien enregistrée ! Reviens après le tirage du ${cfg.drawDateLabel || "4 décembre 2026 à 10h00"} pour découvrir à qui tu offres un cadeau.`
        : `Tu es bien inscrit(e) ! Le tirage au sort n'a pas encore été lancé. Reviens le ${cfg.drawDateLabel || "4 décembre 2026 à 10h00"}.`;
    }
  }

  openGiftBtn.addEventListener("click", () => {
    openGiftBtn.classList.add("hidden");
    revealCard.classList.remove("hidden");
  });

  logoutBtn.addEventListener("click", () => {
    resultView.classList.add("hidden");
    authView.classList.remove("hidden");
    clearPin();
    clearFeedback();
  });

  // --- Form submission ---
  tabRegister.addEventListener("click", () => setMode("register"));
  tabLogin.addEventListener("click", () => setMode("login"));

  authForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearFeedback();

    const name = nameInput.value.trim();
    if (name.length < 2) {
      showFeedback("Entre ton prénom (au moins 2 caractères).");
      nameInput.focus();
      return;
    }

    if (pinValue.length !== 4) {
      showFeedback("Entre bien les 4 chiffres de ton code PIN.");
      return;
    }

    authSubmitBtn.disabled = true;
    const endpoint = mode === "register" ? "/api/register" : "/api/login";

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, pin: pinValue }),
      });
      const data = await res.json();

      if (!res.ok) {
        showFeedback(data.error || "Une erreur est survenue.");
        return;
      }

      if (mode === "register") {
        if (typeof data.participantCount === "number") {
          updateParticipantCount(data.participantCount);
        }
        showResultView({
          participantName: data.participantName,
          isDrawDone: false,
          recipientName: null,
          justRegistered: true,
        });
      } else {
        showResultView({
          participantName: data.participantName,
          isDrawDone: Boolean(data.drawCompleted),
          recipientName: data.recipientName,
          justRegistered: false,
        });
      }
    } catch {
      showFeedback("Impossible de contacter le serveur. Réessaie dans un instant.");
    } finally {
      authSubmitBtn.disabled = false;
    }
  });

  // --- Optional Site Password Gate ---
  siteGateForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    siteGateError.classList.add("hidden");

    try {
      const res = await fetch("/api/site-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: sitePasswordInput.value }),
      });
      const data = await res.json();

      if (!res.ok) {
        siteGateError.textContent = data.error || "Mot de passe incorrect.";
        siteGateError.classList.remove("hidden");
        return;
      }

      siteGate.classList.add("hidden");
      await loadStatus();
    } catch {
      siteGateError.textContent = "Erreur réseau.";
      siteGateError.classList.remove("hidden");
    }
  });

  // --- Load status from backend ---
  async function loadStatus() {
    try {
      const res = await fetch("/api/status");
      const data = await res.json();

      if (data.locked) {
        mainApp.classList.add("hidden");
        siteGate.classList.remove("hidden");
        sitePasswordInput.focus();
        return;
      }

      siteGate.classList.add("hidden");
      mainApp.classList.remove("hidden");

      if (!res.ok) {
        participantCountPill.textContent = "⚠️ Base de données non initialisée";
        showFeedback(data.error || "Erreur de configuration.");
        return;
      }

      drawCompleted = Boolean(data.drawCompleted);
      updateParticipantCount(data.participantCount);

      if (drawCompleted) {
        tabRegister.disabled = true;
        closedNotice.classList.remove("hidden");
        setMode("login");
      } else {
        tabRegister.disabled = false;
        closedNotice.classList.add("hidden");
        setMode("register");
      }

      updateCountdowns();
      if (!countdownInterval) {
        countdownInterval = setInterval(updateCountdowns, 1000);
      }
    } catch {
      mainApp.classList.remove("hidden");
      participantCountPill.textContent = "⚠️ Hors ligne";
    }
  }

  // --- Init ---
  initSnow();
  populateConfig();
  renderPinSlots();
  loadStatus();
})();
console.log("ADMIN_PASSWORD défini ?",process.env.ADMIN_PASSWORD,  Boolean(process.env.ADMIN_PASSWORD), "longueur:", process.env.ADMIN_PASSWORD?.length);