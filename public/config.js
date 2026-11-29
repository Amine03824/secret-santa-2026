// ============================================================
// CONFIGURATION DE TON SECRET SANTA
// Tu peux modifier ce fichier directement sur GitHub !
// ============================================================

window.EVENT_CONFIG = {
  title: "Simplon Secret Santa 2026 🎁",
  subtitle: "SELECT * FROM t_cadeaux;",

  // Dates au format ISO avec fuseau horaire de Paris (+01:00 en décembre)
  drawDateISO: "2026-12-04T10:00:00+01:00",
  drawDateLabel: "4 décembre 2026 à 10h00",

  exchangeDateISO: "2026-12-23T15:00:00+01:00",
  exchangeDateLabel: "23 décembre 2026 à 15h00",

  // Infos pratiques
  maxBudget: "16 € MAXIMUM!",
  location: "Locaux de Simplon",
  extraRule:
    "Inscris-toi avant le tirage avec ton prénom et un code PIN à 4 chiffres que tu retiendras facilement.",

  // ============================================================
  // SECTION PARTAGÉE : IDÉES CADEAUX & SITES (16 € MAX)
  // Ajoute, modifie ou supprime les éléments de cette liste !
  // Laisse url: "" si tu ne veux pas de lien cliquable.
  // ============================================================
giftIdeas : [
  {
    icon: "♻️",
    title: "Trouvailles seconde main",
    description: "Vaisselle rétro, livres, petits objets déco uniques et solidaires à tout petit prix.",
    siteName: "Emmaüs",
    url: "https://emmaus-france.org/acheter/",
  },
  {
    icon: "🏷️",
    title: "Déco & petits gadgets",
    description: "Plaids, cadres, bougies, jeux ou petits gadgets improbables sans dépasser le budget.",
    siteName: "Action",
    url: "https://www.action.com/fr-fr/",
  },
  {
    icon: "🧴",
    title: "Soins & snacks du monde",
    description: "Masques visage, bonbons du monde, accessoires cheveux ou petits produits du quotidien.",
    siteName: "Normal",
    url: "https://www.normal.fr/",
  },
  {
    icon: "🏠",
    title: "Maison & gourmandises",
    description: "Thés, chocolats, bougies parfumées ou petite déco sympa à prix discount.",
    siteName: "B&M",
    url: "https://bmstores.fr/",
  },
  {
    icon: "🛍️",
    title: "Déco & jeux d'apéro",
    description: "Mugs humoristiques, coussins, petits jeux d'apéro ou accessoires de fête.",
    siteName: "Gifi",
    url: "https://www.gifi.fr/",
  },
  {
    icon: "📚",
    title: "Livres & mangas d'occasion",
    description: "Romans de poche, mangas, beaux livres ou vinyles de seconde main à prix mini.",
    siteName: "Gibert",
    url: "https://www.gibert.com/",
  },
  {
    icon: "🧸",
    title: "Peluches & objets kawaii",
    description: "Accessoires pop, mini-peluches, gourdes ou gadgets mignons à tout petit prix.",
    siteName: "Miniso",
    url: "https://www.miniso.fr/",
  },
  {
    icon: "🕯️",
    title: "Bougies & papeterie",
    description: "Bougies parfumées, chaussettes rigolotes, carnets, guirlandes ou lampes d'ambiance.",
    siteName: "Hema",
    url: "https://www.hema.com/fr-fr",
  },
  {
    icon: "✒️",
    title: "Papeterie & rangement",
    description: "Stylos gel, carnets épurés, boîtes de rangement, snacks japonais ou chaussettes douces.",
    siteName: "Muji",
    url: "https://www.muji.eu/fr",
  },
  {
    icon: "🪴",
    title: "Petites plantes & cactus",
    description: "Succulentes, petits cactus, cache-pots sympas ou coffrets de graines à faire pousser.",
    siteName: "Truffaut",
    url: "https://www.truffaut.com/",
  },
  {
    icon: "☕",
    title: "Thés & chocolats",
    description: "Coffrets de thé, chocolats artisanaux, sirops d'hiver ou mugs originaux à moins de 16 €.",
    siteName: "Nature & Découvertes",
    url: "https://www.natureetdecouvertes.com/",
  },
  {
    icon: "📚",
    title: "La fnac quoi..",
    description: "Tout est dans le titre si avec tout ça vous avez po d'idée c'est plus ma faute !",
    siteName: "Fnac",
    url: "https://www.fnac.com/",
  }
],
};
