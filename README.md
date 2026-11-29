# Secret Santa 2026 🎄🎁

Site Secret Santa en français hébergé gratuitement sur **Cloudflare Pages** avec une base de données **Cloudflare D1** (SQLite).

## Ce que tu peux personnaliser facilement
Tout le contenu modifiable se trouve dans un seul fichier : **`public/config.js`**
- Lieu de l'échange (`location`)
- Budget max (`maxBudget`)
- Dates et heures du tirage et de l'échange (`drawDateISO`, `exchangeDateISO`)
- Liste des **idées cadeaux & sites web** (`giftIdeas`)

---

## Déploiement sur Cloudflare Pages (100 % navigateur, 0 €)

### 1. Mettre le projet sur GitHub
1. Crée un dépôt GitHub (public ou privé).
2. Envoie tous les fichiers de ce dossier à la racine du dépôt (`public/`, `functions/`, `lib/`, `schema.sql`, etc.).

### 2. Créer la base de données Cloudflare D1
1. Va sur le dashboard Cloudflare → **Storage & Databases** → **D1 SQL Database**.
2. Clique sur **Create** et nomme-la par exemple `secret-santa-db`.
3. Ouvre ta base → onglet **Console**.
4. Copie-colle le contenu du fichier `schema.sql` et clique sur **Execute**.

### 3. Déployer le site sur Cloudflare Pages
1. Va dans **Workers & Pages** → **Create** → onglet **Pages** → **Connect to Git**.
2. Sélectionne ton dépôt GitHub.
3. Configuration du build :
   - **Framework preset** : `None`
   - **Build command** : *(laisser vide)*
   - **Build output directory** : `public`
4. Clique sur **Save and Deploy**.

### 4. Connecter la base D1 et les mots de passe
Dans ton projet Cloudflare Pages → **Settings** :
1. **Bindings** (ou **Functions > D1 database bindings**) :
   - Clique sur **Add binding** → **D1 database**
   - **Variable name** : `DB` *(exactement en majuscules)*
   - **D1 database** : sélectionne `secret-santa-db`
2. **Variables and Secrets** :
   - Ajoute `ADMIN_PASSWORD` (obligatoire) : ton mot de passe pour accéder à `/admin` et lancer le tirage.
   - *(Optionnel)* Ajoute `SITE_PASSWORD` : si tu le remplis, tout le site demandera ce mot de passe avant d'afficher quoi que ce soit. Si tu le laisses vide, le site est directement accessible via le lien.
3. Va dans **Deployments** et clique sur **Retry deployment** (sur le dernier déploiement) pour activer les bindings et variables.

---

## Comment faire le tirage le 4 décembre
1. Ouvre `https://ton-site.pages.dev/admin`.
2. Connecte-toi avec ton `ADMIN_PASSWORD`.
3. Vérifie la liste des participants (tu peux supprimer un doublon ou changer un PIN oublié).
4. Clique sur **Lancer le tirage au sort aléatoire** — le serveur mélange aléatoirement tout le monde en boucle fermée (personne ne tombe sur soi-même) **sans jamais t'afficher les résultats**.
5. Si tu veux faire des tests avant de partager le lien, tu peux utiliser **Réinitialiser le tirage** puis supprimer tes participants de test !
