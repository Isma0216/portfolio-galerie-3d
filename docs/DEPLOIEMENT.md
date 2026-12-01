# Déploiement, nom de domaine et statistiques

## 1. Récupérer et lancer le projet (WSL Ubuntu)

```bash
cd ~
unzip /mnt/c/Users/<ton-utilisateur-windows>/Downloads/portfolio-galerie-3d.zip
cd portfolio-galerie-3d
node -v                # il faut 20.19 ou plus (sinon : nvm install --lts)
npm install
npm run dev            # http://localhost:5173
npm run build          # compile dans dist/
npm run preview        # http://localhost:4173 (la version compilée)
```

Travaille dans ton home Linux (`~`), pas dans `/mnt/c` : c'est beaucoup plus rapide.

### Tester sur téléphone (même Wi-Fi)

Par défaut, WSL2 n'est pas joignable depuis le réseau. Sur Windows 11 :
1. Crée le fichier `C:\Users\<toi>\.wslconfig` avec :
   ```ini
   [wsl2]
   networkingMode=mirrored
   ```
2. Dans PowerShell : `wsl --shutdown`, puis rouvre Ubuntu.
3. `npm run dev`, puis sur le téléphone : `http://<IP-de-ton-PC>:5173` (IP visible avec `ipconfig` dans PowerShell). Autorise Node dans le pare-feu Windows si une fenêtre le demande.

Sinon, utilise un « deploy preview » Netlify (section 3).

## 2. Mettre le code sur GitHub

```bash
# crée d'abord un dépôt vide sur github.com (privé ou public), nommé portfolio-galerie-3d
git remote add origin git@github.com:Isma0216/portfolio-galerie-3d.git
git push -u origin main
```

## 3. Netlify

### Option A (conseillée) : remplacer ton portfolio actuel (même adresse `portfolio-ismael-zerouali.netlify.app`)
Le site 2D garde les mêmes adresses qu'avant (`/`, `/projets/imserada.html`…) : les liens existants (LinkedIn, CV) continuent de marcher, et la galerie arrive en plus sur `/galerie/`.
1. Netlify › ton site actuel › *Project configuration › Build & deploy › Continuous deployment* › **Link repository** (ou *Manage repository*) → choisis `portfolio-galerie-3d`.
2. Les réglages sont lus dans `netlify.toml` (commande `npm run build`, dossier `dist`, Node 22) : rien à saisir.
3. *Deploys › Trigger deploy*.

### Option B : nouveau site
*Add new project › Import an existing project › GitHub* → `portfolio-galerie-3d` → *Deploy*.

### À savoir sur le plan gratuit
Les comptes Netlify créés depuis septembre 2025 ont **300 crédits par mois**. Une mise en production en coûte 15, et 1 Go de bande passante en coûte 20, soit environ 15 Go par mois au maximum. Si les crédits sont épuisés, le site est mis en pause jusqu'au mois suivant. Les comptes plus anciens gardent leur ancien plan.
- Une visite complète pèse environ 1 Mo (Three.js compressé, polices, images), et environ 3 Mo si on regarde les vidéos.
- **Ne pousse pas sur `main` à chaque petite modification.** Travaille sur une branche (`git checkout -b dev`) : Netlify en fait des *deploy previews* gratuites et illimitées. Fusionne dans `main` quand c'est prêt.
- Surveille *Team › Usage & billing*.

En-têtes déjà configurés dans `netlify.toml` : cache d'un an sur les fichiers versionnés, sécurité (CSP, anti-iframe, nosniff).

## 4. Nom de domaine

### Acheter
Par exemple chez **OVHcloud** : un `.fr` coûte 4,99 € HT la première année, puis 7,79 € HT par an. Un `.com` coûte 7,99 € HT, puis environ 13,50 € HT. Exemples de noms : `ismael-zerouali.fr`, `zerouali.dev`.
Tu peux aussi acheter directement dans Netlify (*Domains › Register a domain*) : c'est plus simple, mais souvent plus cher.

### Brancher sur Netlify (domaine acheté chez OVH)
1. Netlify › ton site › *Domain management › Add a domain* → `ismael-zerouali.fr` → *Verify* › *Add domain*. Ajoute aussi `www.ismael-zerouali.fr`.
2. Chez OVH › *Noms de domaine › ton domaine › Zone DNS* :
   - modifie l'enregistrement **A** de `@` (racine) → `75.2.60.5` (supprime les autres A/AAAA de la racine) ;
   - **CNAME** `www` → `portfolio-ismael-zerouali.netlify.app.` (avec le point final).
   Netlify affiche ces valeurs exactes dans *Domain management › Awaiting external DNS* : en cas de différence, suis Netlify.
3. Attends la propagation (de quelques minutes à quelques heures). Netlify active le **HTTPS gratuit** (Let's Encrypt) tout seul. Clique *Set as primary domain* sur la version sans `www` : l'autre redirige automatiquement.
4. Dans le fichier **`.env`** du projet, remplace l'URL :
   ```
   VITE_SITE_URL=https://ismael-zerouali.fr
   ```
   puis `git commit -am "chore: nom de domaine" && git push`. L'URL est utilisée pour la balise canonical, l'aperçu Open Graph (LinkedIn), le `sitemap.xml` et les statistiques.
5. Google Search Console : ajoute le domaine et soumets `https://ismael-zerouali.fr/sitemap.xml`.

## 5. Statistiques de visite

### Les options

| | Umami Cloud (Hobby) | Plausible Cloud | Umami auto-hébergé |
|---|---|---|---|
| Coût | **Gratuit** | à partir de 9 $/mois (10 000 pages vues) | logiciel gratuit + serveur (VPS ~5 €/mois) |
| Limites | 100 000 événements/mois, 1 site, 6 mois d'historique | 3 ans d'historique | celles de ton serveur |
| Événements personnalisés | oui, avec propriétés | oui | oui |
| Cookies / bandeau | aucun / pas besoin | aucun / pas besoin | aucun / pas besoin |
| Difficulté | ★☆☆ (5 min) | ★☆☆ (5 min) | ★★★ (Docker, base de données, mises à jour, sauvegardes) |

**Je recommande Umami Cloud (Hobby).** C'est gratuit, sans serveur à maintenir, et ça gère les événements personnalisés avec des propriétés (quelle fiche, quel lien), ce dont tu as besoin. 100 000 événements correspondent à environ 10 000 visites par mois. Si un jour tu veux garder plus de 6 mois d'historique, passe au plan payant ou à ta propre instance sur ton VPS (même code, il suffit de changer l'adresse du script).

Vie privée : Umami ne dépose rien sur l'appareil (ni cookie ni stockage local), ne conserve pas l'adresse IP et ne montre que des chiffres agrégés. Il n'y a donc pas de bandeau de consentement à afficher. Ajoute tout de même une phrase dans tes mentions légales, par exemple : « Ce site mesure son audience avec Umami, sans cookie et sans conserver d'adresse IP. »

### Mise en place (5 minutes)
1. Crée un compte sur **cloud.umami.is/signup**. Choisis la région **EU** si on te la propose.
2. *Settings › Websites › Add website* : nom « Portfolio », domaine `ismael-zerouali.fr` (ou l'adresse Netlify en attendant).
3. *Edit* sur le site › copie le **Website ID**.
4. Colle-le dans `.env` :
   ```
   VITE_UMAMI_WEBSITE_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
   ```
   puis commit et push. Rien n'est compté en local : le script ne mesure que le domaine de `VITE_SITE_URL`.

### Ce que tu verras dans Umami

| Ta question | Où regarder |
|---|---|
| Visites par jour | Tableau de bord (courbe *Visitors* / *Visits*) |
| PC ou téléphone | *Devices* (+ événement `entree-galerie` › `appareil`) |
| Provenance (LinkedIn, Malt, GitHub, Google…) | *Referrers* et *UTM* (voir plus bas) |
| Fiches les plus ouvertes | *Events* › `fiche` › propriété `fiche` |
| Temps passé | *Visit duration*, `duree-visite` (temps total par tranche), `temps-fiche` (par fiche) |
| Clics CV / GitHub / téléphone / e-mail | *Events* › `clic` › propriété `cible` |
| Mode simple, visite guidée | événements `mode-simple` (depuis le rideau ou la galerie), `visite-guidee` (début, terminée, arrêtée) |
| Secrets trouvés | `secret` › propriétés `secret` et `total` |
| Passages entre le site 2D et la galerie 3D | `bascule` › propriété `vers` (`3d` ou `2d`) ; les pages `/` et `/galerie/` dans *Pages* |
| Clics sur le site 2D vs la galerie | `clic` › propriété `site` (`2d` ou `3d`) |

Les événements sont envoyés depuis `src/analytics/umami.ts` (communs aux deux sites) et `src/analytics/track.ts` (galerie, qui écoute le bus `src/core/events.ts`). La liste complète est en tête du fichier.

### Liens de provenance (important)
L'application LinkedIn et certaines messageries masquent la provenance. Mets donc des liens marqués partout où tu partages ton portfolio :

| Où | Lien |
|---|---|
| Profil LinkedIn, posts | `https://ismael-zerouali.fr/?utm_source=linkedin` |
| Profil Malt | `https://ismael-zerouali.fr/?utm_source=malt` |
| README GitHub, profil | `https://ismael-zerouali.fr/?utm_source=github` |
| CV PDF | `https://ismael-zerouali.fr/?utm_source=cv` |
| Signature e-mail | `https://ismael-zerouali.fr/?utm_source=email` |

Umami les regroupe dans *UTM › Source*. Google est reconnu automatiquement.

Note : certains bloqueurs de publicité bloquent aussi Umami. Les chiffres sont donc un peu en dessous de la réalité, comme avec tous ces outils.

## 6. Avant de publier : à faire de ton côté

- [ ] Déposer le **CV** dans `public/cv/` et renseigner `src/data/site.ts` (`cv: 'cv/Ismael-Zerouali-CV.pdf'`).
- [ ] Vérifier que les captures et vidéos de « Gestion de stages » (`public/media/suivistage*`) ne contiennent que des **données fictives** : on y voit des noms d'élèves.
- [ ] Ajouter des **mentions légales** : ton site présente ton activité de micro-entrepreneur. Il faut y indiquer ton nom, ton SIRET, une adresse de contact et l'hébergeur (Netlify, Inc., avec l'adresse postale indiquée sur netlify.com), plus la phrase sur Umami.
