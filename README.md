# Simplon Secret Santa 2026 🎄🎁

Application web Secret Santa en français conçue pour la promo Simplon Paris (`simplonsecretsanta.lol`), hébergée **gratuitement** sur **Cloudflare Pages** avec des **Pages Functions** et une base de données **Cloudflare D1** (SQLite serverless).

Développée en **JavaScript, CSS et HTML natifs** (zéro dépendance externe, zéro framework lourd), avec un thème sombre **« Night Forest & Gold »** (vert sapin, dorures, effets de neige, responsive).

---

## ✨ Fonctionnalités & sécurité

* **Inscription simple :** prénom + code PIN à 4 chiffres, sans création de compte ni e-mail.
* **Normalisation des prénoms :** suppression automatique des accents, espaces superflus et majuscules (`Raphaël` → `raphael`) pour éviter les doublons.
* **Double porte de sécurité (Web Crypto API native) :**
  * `SITE_PASSWORD` *(optionnel)* : protège l'accès au site et dépose un cookie de session `ss_site_auth` signé en `HMAC-SHA256` (`HttpOnly`, `SameSite=Lax`, `Secure`, valable 30 jours).
  * `ADMIN_PASSWORD` *(obligatoire)* : protège l'espace organisateur `/admin` et ses routes API.
* **Protection des PIN :** chaque code PIN est haché en `SHA-256` avec un sel aléatoire unique de 16 octets (jamais stocké en clair) et comparé en temps constant (`timingSafeEqual`).
* **Tirage aléatoire sans spoil :** mélange cryptographique (`crypto.getRandomValues`) en boucle fermée (personne ne tombe sur soi-même), sans afficher les attributions à l'organisateur.
* **Configuration centralisée :** toutes les dates, règles et idées cadeaux se modifient dans un seul fichier (`public/config.js`).

---

## 🗂️ Architecture du projet

```text
secret-santa-2026/
├── public/                 # Front-end statique servi par Cloudflare Pages
│   ├── index.html          # Page principale (accès site, inscription, connexion, résultats)
│   ├── app.js              # Logique client (comptes à rebours, formulaires, appels API)
│   ├── admin.html          # Interface organisateur (/admin)
│   ├── admin.js            # Logique de gestion admin (tirage, reset PIN, suppression)
│   ├── config.js           # Configuration de l'événement (dates, budget, idées cadeaux)
│   └── styles.css          # Thème "Night Forest & Gold" & animations
├── functions/
│   └── api/                # Back-end serverless (Cloudflare Pages Functions)
│       ├── admin/          # Routes protégées par X-Admin-Password (tirage, reset, gestion)
│       ├── site-auth.js    # Vérification de SITE_PASSWORD & création du cookie HMAC
│       ├── register.js     # Inscription d'un participant (prénom + PIN)
│       ├── login.js        # Connexion participant & récupération de son attribution
│       └── status.js       # État de l'événement (tirage effectué ou non, compteurs)
├── lib/                    # Utilitaires partagés (crypto, cookies, auth, helpers D1)
├── schema.sql              # Schéma SQLite pour initialiser Cloudflare D1
├── wrangler.toml           # Configuration Cloudflare / Wrangler
└── README.md
```

---

## 🎨 Personnalisation rapide

Tout le contenu modifiable se trouve dans **`public/config.js`** (éditable directement depuis GitHub) :
* Titre et sous-titre (`title`, `subtitle`)
* Dates et heures ISO du tirage et de l'échange (`drawDateISO`, `exchangeDateISO` + leurs libellés)
* Lieu (`location`), budget max (`maxBudget`) et consignes (`extraRule`)
* Liste des **idées cadeaux & boutiques** (`giftIdeas`)

---

## 🚀 Déploiement complet (0 € d'hébergement)

### 1. Mettre le projet sur GitHub
1. Crée un dépôt GitHub (public ou privé).
2. Pousse tous les fichiers à la racine du dépôt (`public/`, `functions/`, `lib/`, `schema.sql`, `wrangler.toml`, etc.).

### 2. Créer la base de données gratuite Cloudflare D1
1. Dans le dashboard Cloudflare, va dans **Storage & Databases** → **D1 SQL Database**.
2. Clique sur **Create** et nomme-la par exemple `secret-santa-db`.
3. Ouvre la base → onglet **Console**.
4. Copie-colle tout le contenu de `schema.sql` et clique sur **Execute** :
   * Crée la table `participants` (`id`, `display_name`, `normalized_name`, `pin_salt`, `pin_hash`, `assigned_to_id`, `created_at`).
   * Crée et initialise la table `event_state` (`id = 1`, `draw_completed`, `drawn_at`).

### 3. Déployer sur Cloudflare Pages
1. Va dans **Workers & Pages** → **Create** → onglet **Pages** → **Connect to Git**.
2. Sélectionne ton dépôt GitHub.
3. Renseigne la configuration de build :
   * **Framework preset :** `None`
   * **Build command :** *(laisser vide)*
   * **Build output directory :** `public`
4. Clique sur **Save and Deploy**. Chaque `git push` sur `main` redéploiera automatiquement le site.

### 4. Connecter la base D1 et les variables d'environnement
Dans ton projet Cloudflare Pages → **Settings** :
1. **Bindings** *(ou Functions > D1 database bindings)* :
   * Clique sur **Add binding** → **D1 database**.
   * **Variable name :** `DB` *(exactement en majuscules)*.
   * **D1 database :** sélectionne ta base `secret-santa-db`.
2. **Variables and Secrets** *(pense bien à les ajouter dans l'onglet **Production**, séparé de Preview)* :
   * `ADMIN_PASSWORD` *(obligatoire)* : mot de passe de la page `/admin`.
     > ⚠️ **Important :** utilise **uniquement des caractères ASCII** (lettres sans accent, chiffres, symboles simples). N'y mets **ni accents (`é`, `è`, `à`…), ni `€`, ni emojis** (voir section dépannage ci-dessous).
   * `SITE_PASSWORD` *(optionnel)* : mot de passe global pour verrouiller l'accès au site. Laisse vide pour un accès libre.
3. **Obligatoire :** va dans **Deployments**, clique sur `...` sur le dernier déploiement puis **Retry deployment**. Sur Cloudflare Pages, les nouveaux bindings et variables ne s'appliquent qu'après un redéploiement.

### 5. Brancher un nom de domaine personnalisé (ex. Porkbun)
1. Achète un domaine (ex. `simplonsecretsanta.lol` sur **Porkbun**).
2. Dans ton projet Cloudflare Pages, ouvre l'onglet **Custom domains** → **Set up a custom domain**.
3. Suis les instructions pour relier les DNS Porkbun à Cloudflare (via les nameservers Cloudflare ou un enregistrement `CNAME` vers `<ton-projet>.pages.dev`).
4. Cloudflare génère et renouvelle automatiquement le certificat **HTTPS / SSL**.

---

## 🎲 Faire le tirage au sort

1. Ouvre `https://ton-domaine/admin` et connecte-toi avec `ADMIN_PASSWORD`.
2. Vérifie la liste des inscrits (possibilité de supprimer un doublon ou de réinitialiser le PIN d'un participant qui l'aurait oublié).
3. Clique sur **Lancer le tirage au sort aléatoire** : tout le monde est appairé en boucle fermée sans jamais dévoiler les paires à l'écran.
4. Pour tester avant l'ouverture officielle, tu peux lancer un tirage de test, utiliser **Réinitialiser le tirage**, puis supprimer tes comptes de test.

---

## 🛠️ Dépannage & requêtes D1 utiles (RETEX)

### `ADMIN_PASSWORD` refusé alors que `SITE_PASSWORD` fonctionne
* **Cause :** `SITE_PASSWORD` transite dans le **corps JSON** (encodé en **UTF-8**), alors que `ADMIN_PASSWORD` est envoyé dans un **header HTTP** (`X-Admin-Password`). Dans le navigateur (`fetch`), les headers HTTP sont limités à **ASCII / ISO-8859-1** (1 octet par caractère) : un caractère accentué (`é`, `ë`, `à`…) ne correspond donc plus aux 2 octets UTF-8 stockés dans `env.ADMIN_PASSWORD` côté Cloudflare, et un caractère hors Latin-1 (`€`, emoji) fait planter la requête.
* **Solution :** définir un `ADMIN_PASSWORD` 100 % ASCII dans **Production**, puis faire un **Retry deployment**.

### Consulter les logs en direct sur Cloudflare Pages
Les `console.log()` des Pages Functions utilisent `context.env` (et non `process.env`) et ne sont visibles qu'en flux temps réel :
* Depuis le dashboard : **Deployments** → dernier déploiement → **View details** → **Functions** (démarrer le stream **avant** de tester).
* Ou en CLI : `npx wrangler pages deployment tail`.

### Requêtes SQL dans la console D1 (sans se spoiler le tirage)
Utiles si un participant a un souci ou qu'une vérification ciblée est nécessaire dans **D1 > Console** :

```sql
-- Voir uniquement la liste des inscrits (zéro spoil)
SELECT display_name FROM participants;

-- Savoir uniquement QUI offre un cadeau à une personne précise (ex. Raphaël)
SELECT giver.display_name AS offre_a
FROM participants AS giver
JOIN participants AS receiver ON giver.assigned_to_id = receiver.id
WHERE receiver.normalized_name LIKE '%raphael%';

-- Savoir uniquement À QUI une personne précise doit offrir (ex. Raphaël)
SELECT receiver.display_name AS recoit_de
FROM participants AS giver
JOIN participants AS receiver ON giver.assigned_to_id = receiver.id
WHERE giver.normalized_name LIKE '%raphael%';
```
