# Portfolio / Pause

Next.js / React / TypeScript / Tailwind, PostgreSQL, Docker Compose. Les rubriques font apparaître un aperçu au survol ou au focus ; clic ou Entrée ouvre leur contenu, et Échap retourne au menu. Le mode de mouvement réduit fige la vidéo.

## Démarrage

1. Créez `.env` et le dossier `media/`. Choisissez deux secrets aléatoires (par exemple `openssl rand -hex 32` pour chacun). Un mot de passe de base en hex ne nécessite pas d'encodage dans l'URL.
2. Générez le hash du mot de passe administrateur (au moins 12 caractères) sans le mettre dans l'historique. Lancez `bash` avant de coller le bloc si votre terminal utilise zsh :
   ```bash
   read -rs -p 'Mot de passe admin : ' PASS; echo
   printf '%s' "$PASS" | node -e "const c=require('node:crypto'),f=require('node:fs'),s=c.randomBytes(16).toString('hex'),p=f.readFileSync(0,'utf8');if(p.length<12)throw new Error('12 caractères minimum');console.log(s+':'+c.scryptSync(p,s,64).toString('hex'))"
   unset PASS
   ```
3. Renseignez :
   ```dotenv
   DB_PASSWORD=<secret-hex-pour-la-base>
   DATABASE_URL=postgresql://portfolio:<meme-secret>@db:5432/portfolio
   SESSION_SECRET=<autre-secret-long-aleatoire>
   ADMIN_PASSWORD_HASH=<sel:hash-produit-par-la-commande>
   APP_ORIGIN=http://localhost:8080
   INSECURE_LOCAL_COOKIE=1
   ```
4. Lancez `docker compose up --build -d`, puis ouvrez `http://localhost:8080/parametres`. En production, utilisez HTTPS, configurez l'origine publique exacte dans `APP_ORIGIN` et supprimez `INSECURE_LOCAL_COOKIE`. Ce dernier est réservé aux essais locaux. PostgreSQL n'est pas exposé par Compose. Sauvegardez le volume `portfolio_db`. Les échecs de connexion sont limités par processus : gardez une seule instance derrière le reverse proxy et activez une limite côté proxy pour un site public. Les sessions expirent après 8 h ; en cas de compromission, changez le mot de passe **et** le secret de session.

Importez votre JSON dans l'éditeur si souhaité. Enregistrer un brouillon ne change pas la page publique ; publier copie la version éditée. Les données, les vidéos et les secrets restent hors Git. Les contenus publiés sont visibles aux visiteurs : n'y publiez que ce que vous souhaitez partager.

Vidéo facultative à monter dans `media/background.mp4`. Le décor de référence est disponible sur le [site officiel Atlus](https://p3re.jp/en/resources/img/top/fv_movie2_1aaf21a0de60678450744da0dbaf9ef4.mp4) ; il n'est pas redistribué et le site ne le charge pas automatiquement. Vérifiez vos droits avant une diffusion publique. Sans fichier, un fond graphique intégré reste visible.

## Études de cas et captures

Dans **Paramètres → Projets**, ouvrez **Étude de cas et captures** pour compléter une fiche. Les champs habituels restent valables et les anciennes entrées fonctionnent sans migration. La page d’un projet peut être partagée via son lien `/projets/<identifiant>`. Un identifiant de lien explicite (facultatif, minuscules, chiffres et tirets) le conserve même si vous renommez le projet.

Vous pouvez aussi importer un JSON. Dans une entrée de `projects`, les propriétés facultatives sont :

- `slug` pour l’identifiant du lien.
- `caseStudy` pour les textes `problem`, `use`, `contribution`, `tech`, `evidence` et `status`.
- `screenshots` pour les captures. Chaque capture a un `file` relatif, une description d’image `alt` et, si utile, une légende `caption`. Voir `portfolio.example.json`.

Copiez les captures dans `media/projects/` sur le serveur, sans les ajouter à Git. Par exemple, `media/projects/projet-exemple/vue.webp` se référence par `projet-exemple/vue.webp`. Utilisez des minuscules, chiffres, tirets ou underscores, et une extension `.jpg`, `.jpeg`, `.png`, `.webp` ou `.avif`. Maximum 8 captures par projet et 12 Mio par fichier. Docker Compose monte déjà le répertoire en lecture seule. La variable facultative `PORTFOLIO_PROJECT_MEDIA` permet de changer le chemin dans le conteneur (par défaut `/media/projects`).

Seules les images référencées par les projets **publiés** sont servies. Préparez des captures à partager publiquement : retirez les informations privées ou les secrets avant de les publier.

Tests des règles d’import et des identifiants : `npm test` (Node 24, comme dans le conteneur).
