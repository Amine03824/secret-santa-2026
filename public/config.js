// ============================================================
// CONFIGURATION DE TON SECRET SANTA
// Tu peux modifier ce fichier directement sur GitHub !
// ============================================================

window.EVENT_CONFIG = {
  title: "Secret Santa 2026",
  subtitle: "Un petit cadeau, un grand sourire",

  // Dates au format ISO avec fuseau horaire de Paris (+01:00 en décembre)
  drawDateISO: "2026-12-04T10:00:00+01:00",
  drawDateLabel: "4 décembre 2026 à 10h00",

  exchangeDateISO: "2026-12-23T15:00:00+01:00",
  exchangeDateLabel: "23 décembre 2026 à 15h00",

  // Infos pratiques
  maxBudget: "16 € maximum",
  location: "À préciser ici (modifie public/config.js)",
  extraRule:
    "Inscris-toi avant le tirage avec ton prénom et un code PIN à 4 chiffres que tu retiendras facilement.",

  // ============================================================
  // SECTION PARTAGÉE : IDÉES CADEAUX & SITES (16 € MAX)
  // Ajoute, modifie ou supprime les éléments de cette liste !
  // Laisse url: "" si tu ne veux pas de lien cliquable.
  // ============================================================
  giftIdeas: [
    {
      icon: "☕",
      title: "Mugs, thés & gourmandises",
      description:
        "Coffrets de thé, chocolats artisanaux, sirops d'hiver ou mugs originaux à moins de 16 €.",
      siteName: "Nature & Découvertes",
      url: "https://www.natureetdecouvertes.com/",
    },
    {
      icon: "🎲",
      title: "Petits jeux de société",
      description:
        "Skyjo, Trio, 6 qui prend, Uno No Mercy... des jeux rapides et fun dans le budget.",
      siteName: "Philibert",
      url: "https://www.philibertnet.com/",
    },
    {
      icon: "🕯️",
      title: "Déco cosy & gadgets mignons",
      description:
        "Bougies parfumées, chaussettes rigolotes, carnets, plantes miniatures ou lampes d'ambiance.",
      siteName: "Hema",
      url: "https://www.hema.com/fr-fr",
    },
    {
      icon: "📚",
      title: "Livres de poche, BD & mangas",
      description:
        "Un bon roman de poche, un tome 1 de manga ou une petite BD illustrée.",
      siteName: "Fnac",
      url: "https://www.fnac.com/",
    },
  ],
};
