# Studio Akari — site vitrine

Site de Studio Akari, studio de création à Poitiers (photos et vidéos pour l'immobilier et les entreprises), réalisé à partir de la maquette Claude Design (« Studio Akari website design »). Adresse prévue : **https://studio-akari.fr**, hébergement **OVHcloud**.

Le site est **statique** : de simples fichiers HTML, CSS et JavaScript, sans outil de compilation ni dépendance.

**Objectif commercial** : obtenir des demandes de rappel qualifiées. Le visiteur découvre les réalisations, comprend les prestations et leur budget de départ, laisse son prénom et son numéro ; Maxance le rappelle et lui envoie un devis personnalisé.

## Pages

| Fichier | Menu | Contenu |
| --- | --- | --- |
| `index.html` | Accueil | Premier écran (titre, boutons et vidéo d'ambiance du studio en fond, sans son, avec bouton pause), deux entrées (immobilier / entreprise), carrousel des 3 visites filmées (Châtellerault, Château-Larcher, Poitiers), 5 prestations, déroulement d'un projet, le studio (titre « Révéler / ce qui vous rend / unique. », un style par ligne) et l'équipe, contact final en deux colonnes (titre à gauche, carte de Maxance et boutons à droite) |
| `clients.html` | Réalisations | Portfolio immobilier : fiche Châtellerault (vidéo + photos), autres visites filmées et reportages photo, deux actions finales |
| `formules.html` | Nos prestations | Menu cliquable des 5 familles (colonne collante à gauche sur ordinateur, barre de pastilles sous l'en-tête sur téléphone, rubrique lue mise en surbrillance), une fiche par offre avec son prix de départ et son bouton (immobilier : 3 offres + « Pour compléter votre reportage »), formulaire « Parlons de votre projet » (`#contact`) |
| `mentions-legales.html` | — | Mentions légales et politique de confidentialité |
| `404.html` | — | Page affichée pour une adresse inexistante |

Le bouton doré « Parler de mon projet » (en-tête et menu mobile) mène au formulaire ; le numéro de téléphone (**06 73 02 12 74** depuis le 15 décembre 2026) reste cliquable dans l'en-tête, le menu mobile, le formulaire et le pied de page.

## Liens directs pour la prospection et les publicités

| Destination | Lien |
| --- | --- |
| Projet de Châtellerault (photos + vidéo) | https://studio-akari.fr/clients.html#chatellerault |
| Prestations immobilières (3 offres) | https://studio-akari.fr/formules.html#immobilier |
| Reportage photo immobilier | https://studio-akari.fr/formules.html#reportage-photo |
| Vidéo immobilière | https://studio-akari.fr/formules.html#video-immobiliere |
| Reportage photo + vidéo | https://studio-akari.fr/formules.html#photo-video |
| Pour compléter votre reportage (IA, plans 2D, Matterport) | https://studio-akari.fr/formules.html#complements |
| Plans 2D / visite virtuelle 3D Matterport | https://studio-akari.fr/formules.html#plans-2d / https://studio-akari.fr/formules.html#matterport |
| Vidéos courtes et films d'entreprise | https://studio-akari.fr/formules.html#entreprises |
| Film + formats courts (tournage commun) | https://studio-akari.fr/formules.html#tournage-commun |
| Gestion des réseaux sociaux | https://studio-akari.fr/formules.html#reseaux-sociaux |
| Charte éditoriale | https://studio-akari.fr/formules.html#charte-editoriale |
| Sites vitrines (création) | https://studio-akari.fr/formules.html#site-vitrine |
| Maintenance de site | https://studio-akari.fr/formules.html#maintenance-site |
| Shooting photo & vidéo pour entreprise | https://studio-akari.fr/formules.html#shooting |
| Formulaire de rappel | https://studio-akari.fr/formules.html#contact |

Pour ouvrir le formulaire avec une prestation déjà indiquée, ajoutez `?projet=…` avant `#contact`. Chaque bouton transmet à Maxance le nom précis de la prestation :

| `?projet=` | Intitulé reçu dans la demande |
| --- | --- |
| `reportage-photo` | Reportage photo immobilier |
| `video-immobiliere` | Vidéo immobilière |
| `photo-video` | Reportage photo + vidéo pour un même bien |
| `projections-ia` | Projections d'aménagement par IA |
| `plan-2d-reproduction` | Reproduction d'un plan 2D existant |
| `plan-2d-mesures` | Création d'un plan 2D avec prise de mesures |
| `matterport` | Visite virtuelle 3D Matterport |
| `matterport-prolongation` | Prolongation de l'hébergement Matterport |
| `options-immobilier` | Options pour compléter un reportage immobilier |
| `immobilier` | Mandat immobilier (offre à préciser) — anciens liens uniquement |
| `videos-courtes` | Vidéo courte d'entreprise |
| `film-entreprise` | Film de présentation d'entreprise |
| `tournage-commun` | Film et vidéos courtes lors d'un tournage commun |
| `reseaux-sociaux` | Gestion des réseaux sociaux |
| `charte-editoriale` | Charte éditoriale pour les réseaux sociaux |
| `site-vitrine` | Création de site vitrine |
| `maintenance-site` | Maintenance mensuelle de site vitrine |
| `shooting` | Shooting photo & vidéo pour entreprise |
| `autre` | Autre projet |

Exemple : https://studio-akari.fr/formules.html?projet=matterport#contact

Anciens liens conservés : `clients.html#immobilier` (haut du portfolio), `#realisations` (autres réalisations), `#entreprises` (redirigé vers `formules.html#entreprises`), `#videos`, `#annonces` ; `formules.html#offres`, `#offre-photo` (→ reportage photo immobilier), `#offre-shorts` (→ vidéos courtes), `#offre-film` (→ film d'entreprise), `#contact` ; `index.html#studio`, `#equipe`, `#prestations`, `#methode`. Les paramètres `?service=video|photo`, `?offre=photo|shorts|film`, `?secteur=immobilier` et `?formule=…` (`complete` → reportage photo + vidéo) présélectionnent la prestation correspondante dans le formulaire.

## Tarifs publics

Seuls les prix d'entrée suivants sont publiés, uniquement sur la page « Nos prestations » (« À partir de », hors taxes, avec leur unité) :

| Prestation | Formulation publique |
| --- | --- |
| Reportage photo immobilier | À partir de 120 € HT pour 20 photos |
| Vidéo immobilière | À partir de 320 € HT pour une vidéo à l'unité |
| Reportage photo + vidéo | À partir de 396 € HT pour un même bien |
| Vidéo courte d'entreprise | À partir de 160 € HT pour une vidéo courte |
| Film de présentation d'entreprise | À partir de 840 € HT pour un film |
| Gestion des réseaux sociaux | À partir de 310 € HT par mois pour 4 publications classiques |
| Création de site vitrine | À partir de 1 000 € HT pour un site vitrine jusqu'à 5 pages |
| Shooting photo & vidéo pour entreprise | À partir de 400 € HT la demi-journée, post-production comprise |

Les options (projections IA, plans 2D, Matterport, charte éditoriale, maintenance, tournage commun) sont annoncées sans prix : « précisé au devis ». La grille complète reste interne : ne pas publier de grille par quantité, de remises, d'acomptes, de frais, de prix d'options, de simulateur ni de référence comptable, y compris dans un élément masqué ou dans le JavaScript. Aucune vue aérienne par drone n'a de tarif autonome : elle est annoncée « lorsque les conditions le permettent ».

## Organisation des fichiers

```
assets/
  css/style.css      Toute la mise en forme (couleurs de la charte en haut du fichier)
  js/main.js         Menu mobile, barre de progression, animations, vidéos, visionneuse photo
  js/contact.js      Formulaire « Parlons de votre projet » (page formules.html uniquement)
  js/audience.js     Bandeau cookies et mesure d'audience Google Analytics (seulement après accord)
  fonts/             Polices Archivo et Noto Serif JP, hébergées avec le site
  img/               Logo, icônes et image de partage sur les réseaux sociaux
.htaccess            Réglages du serveur OVH : https, redirection www, page 404, cache
favicon.ico, robots.txt, sitemap.xml, site.webmanifest
```

## État du site

Aperçu validé le 10 décembre 2026 (nouvelle grille tarifaire), puis le 11 décembre 2026 (carrousel des 3 visites filmées sur l'accueil). Mise à jour du 15 décembre 2026 (nouveau numéro, photo du studio en fond de l'accueil, titre du studio, contact horizontal, affichage des Réalisations, menu de la page Nos prestations, contrôle d'affichage de 320 à 1920 px) : aperçu validé le 15 décembre 2026, paquet de mise en ligne `studio-akari-mise-a-jour-15-decembre.zip` remis (site complet sans les 3 grandes vidéos). Mise à jour du 22 décembre 2026 (vidéo d'ambiance du studio en fond du premier écran à la place de la photo de l'enseigne ; la vidéo de Châtellerault quitte le premier écran mais reste dans le carrousel et dans Réalisations) : aperçu validé le 22 décembre 2026, paquet de mise en ligne `studio-akari-mise-a-jour-22-decembre.zip` remis (site complet sans les 3 grandes vidéos ; à supprimer sur le serveur : `studio-enseigne-800.jpg` et `studio-enseigne-1600.jpg`). Mesure d'audience Google Analytics avec bandeau de consentement (voir plus bas) : aperçu validé le 22 décembre 2026, paquet de mise en ligne `studio-akari-mise-a-jour-22-decembre-analytics.zip` remis (site complet sans les 3 grandes vidéos, il remplace le premier paquet du 22 décembre).

## Mesure d'audience (Google Analytics)

Le site utilise **Google Analytics 4** (propriété « studio-akari.fr », ID de mesure `G-RLGWEF6Z59`, défini en haut de `assets/js/audience.js`), **uniquement si le visiteur l'accepte**, comme l'exige la CNIL :

- À la première visite, un bandeau propose « Refuser » ou « Accepter » (même taille, même style). Tant que le visiteur n'a pas accepté, aucun script Google n'est chargé et aucun cookie n'est déposé. Son choix est gardé 6 mois, puis redemandé. Il peut changer d'avis à tout moment avec « Gérer les cookies » (bas de chaque page et mentions légales) ; refuser après avoir accepté efface les cookies `_ga`.
- Réglages : signaux Google et publicité désactivés, cookies limités à 13 mois. Dans Google Analytics, régler la conservation des données sur 14 mois (Admin → Collecte et modification des données → Conservation des données).
- Les visiteurs qui refusent ne sont pas comptés : les chiffres sont donc un peu en dessous de la réalité. Les demandes reçues dans Formspree restent l'indicateur le plus sûr.

Ce qui est mesuré, en plus des pages vues et de la provenance des visites (événements visibles dans Rapports → Engagement → Événements) :

| Événement | Quand | Précisions envoyées |
| --- | --- | --- |
| `generate_lead` | une demande est bien envoyée par le formulaire | `projet` (ex. `video-immobiliere`), `mode` (`rappel` ou `email`) |
| `clic_telephone` | clic sur le numéro | `emplacement` (en-tête, menu mobile, pied de page, page…) |
| `clic_email` | clic sur l'adresse e-mail | `emplacement` |
| `clic_contact` | clic sur un bouton menant au formulaire | `emplacement`, `bouton` (texte du bouton), `projet` |

Jamais de prénom, de numéro, d'adresse e-mail ni de message : ces informations ne vont qu'à Formspree.

Dans Google Analytics :
- **Événements clés** : Admin → Événements → activer « Marquer comme événement clé » pour `generate_lead` et `clic_telephone` (ils apparaissent après leur premier déclenchement).
- **Voir les précisions** (`projet`, `emplacement`, `bouton`, `mode`) dans les rapports : Admin → Définitions personnalisées → Créer une dimension personnalisée (portée « Événement ») pour chacune.
- **Search Console** : Admin → Associations de produits → Search Console, pour voir les recherches Google qui mènent au site.

**Liens depuis les réseaux sociaux** : pour savoir quel réseau amène des visites, ajouter des paramètres UTM aux liens publiés, par exemple `https://studio-akari.fr/?utm_source=instagram&utm_medium=social&utm_campaign=bio` (remplacer `instagram` par `facebook`, `tiktok` ou `linkedin`, et `bio` par le nom de la publication ou de la campagne). Cela fonctionne aussi avec les liens directs ci-dessus, en plaçant les paramètres avant le `#` : `https://studio-akari.fr/clients.html?utm_source=instagram&utm_medium=social&utm_campaign=chatellerault#chatellerault`.

## Réseaux sociaux

Les liens Instagram, Facebook et LinkedIn sont dans la colonne « Suivre » du pied de page de chaque page, et dans les données structurées de `index.html` (`sameAs`). Pour changer une adresse, remplacez-la partout avec la fonction « Rechercher / remplacer » de votre éditeur.

## Voir le site sur son ordinateur

Double-cliquez sur `index.html`. Pour un rendu identique à la mise en ligne, lancez un petit serveur dans le dossier :

```
python3 -m http.server 8000
```

puis ouvrez http://localhost:8000.

## Formulaire « Parlons de votre projet » (Formspree)

Le formulaire de `formules.html#contact` est relié au formulaire Formspree `xrpeoqlb` (`https://formspree.io/f/xrpeoqlb`).

- **Parcours principal — être rappelé** : prénom et téléphone obligatoires, quelques mots facultatifs ; bouton « Demander mon rappel ».
- **Parcours alternatif** : le lien « Je préfère être contacté par e-mail » demande le prénom et l'e-mail (téléphone facultatif) ; bouton « Envoyer ma demande ».
- **Prestation d'origine** : quand le visiteur arrive depuis un bouton de prestation, le formulaire affiche « Votre projet : … » (modifiable). Maxance la reçoit dans le champ `projet` et dans l'objet de l'e-mail (ex. « Demande de rappel — Gestion des réseaux sociaux — Camille »).
- **Confirmation** affichée seulement après une réponse positive de Formspree. En cas d'échec, les champs sont conservés, un bouton « Réessayer l'envoi » et les coordonnées directes s'affichent.
- **Anti-spam** : champ piège `_gotcha`. **Sans JavaScript**, le formulaire est envoyé directement à Formspree en mode rappel.

**Premier test après la mise en ligne** : envoyez une demande depuis https://studio-akari.fr/formules.html#contact (mode rappel puis mode e-mail). Si elle n'arrive pas, regardez dans votre espace Formspree (onglet *Submissions*), puis vos courriers indésirables. Si le site affiche « L'envoi n'a pas abouti », vérifiez dans les réglages du formulaire Formspree que la protection reCAPTCHA est désactivée : elle peut bloquer les envois faits en arrière-plan.

## Mise en ligne sur OVHcloud

### 1. Vérifier l'hébergement et le certificat HTTPS

Dans l'espace client OVHcloud, rubrique *Web Cloud* › *Hébergements* › votre hébergement :

- onglet **Multisite** : `studio-akari.fr` et `www.studio-akari.fr` doivent pointer vers le dossier `www`, avec la colonne **SSL** activée ;
- onglet **Informations générales** : le certificat SSL doit être actif (le certificat Let's Encrypt est inclus).

⚠️ Le fichier `.htaccess` redirige tout le trafic vers `https://studio-akari.fr`. Si le certificat HTTPS n'est pas encore actif, le site sera inaccessible : attendez qu'il le soit avant d'envoyer ce fichier.

### 2. Envoyer les fichiers par FTP

1. Onglet **FTP - SSH** : notez le *serveur FTP* (du type `ftp.clusterXXX.hosting.ovh.net`) et l'*identifiant* ; définissez un mot de passe si besoin.
2. Installez [FileZilla](https://filezilla-project.org) et connectez-vous avec ces informations (port 21).
3. Ouvrez le dossier `www` sur le serveur et envoyez-y :
   - `index.html`, `clients.html`, `formules.html`, `mentions-legales.html`, `404.html`
   - le dossier `assets`
   - `favicon.ico`, `robots.txt`, `sitemap.xml`, `site.webmanifest`
   - `.htaccess` (fichier caché : dans FileZilla, vérifiez qu'il apparaît bien côté serveur après l'envoi)
4. Remplacez le fichier `index.html` d'OVH s'il existe, mais **ne supprimez pas** le fichier `.ovhconfig` présent dans `www`.
5. Inutile d'envoyer `README.md`.

Ouvrez ensuite https://studio-akari.fr : vérifiez la navigation, le formulaire, et qu'une adresse inventée (ex. https://studio-akari.fr/test) affiche bien la page 404.

### 3. Après la mise en ligne

- Déclarez le site dans [Google Search Console](https://search.google.com/search-console) et soumettez `https://studio-akari.fr/sitemap.xml`.
- Créez la fiche [Google Business Profile](https://www.google.com/business/) de Studio Akari (Poitiers) en y indiquant l'adresse du site : c'est elle qui fait apparaître le studio dans les recherches locales et sur Google Maps.
- Une fois le site vérifié en https, vous pouvez activer la ligne `Strict-Transport-Security` (commentée) dans `.htaccess`.

## Photos et vidéos du site

Seuls des contenus dont la provenance est confirmée sont publiés : les reportages réalisés pour Morgan Louis-Eugène, les photos du studio et les portraits de l'équipe.

| Emplacement | Fichiers |
| --- | --- |
| Accueil (carrousel), Réalisations — vidéo de Châtellerault (vignette de nuit / vignette vue aérienne) | `assets/videos/chatellerault.mp4`, `chatellerault-apercu-*.jpg`, `chatellerault-vue-aerienne-apercu-*.jpg` |
| Accueil (carrousel), Réalisations — visites filmées de Château-Larcher (217 m²) et de Poitiers (longère, 181 m²) | `assets/videos/chateau-larcher.*`, `assets/videos/poitiers.*` |
| Accueil — extraits animés du carrousel (4 s, sans son, 360 × 640, 170 à 350 Ko) | `assets/videos/chatellerault-extrait.mp4`, `chateau-larcher-extrait.mp4`, `poitiers-extrait.mp4` |
| Accueil, Réalisations, Nos prestations — reportage photo de Châtellerault | `assets/img/annonces/chatellerault-1…5-*.jpg` |
| Réalisations — reportages photo de Jaunay-Marigny (160 m²) et de Poitiers (maison de maître, 209 m²) | `assets/img/annonces/jaunay-marigny-*.jpg`, `assets/img/annonces/poitiers-*.jpg` |
| Accueil — vidéo d'ambiance en fond du premier écran (matériel et enseigne du studio, 12 s en boucle, sans son ; ordinateur 1600 × 900, 2,3 Mo ; téléphone recadré 540 × 960, 1 Mo) et ses images fixes | `assets/videos/fond-accueil-1600.mp4`, `fond-accueil-540.mp4`, `fond-accueil-apercu-800.jpg`, `-1600.jpg`, `-540.jpg` |
| Accueil — le studio (salle de rendez-vous) | `assets/img/photos/studio-salle-*.jpg` |
| Accueil — l'équipe ; contact final et formulaire — portrait de Maxance | `assets/img/photos/equipe-*.jpg` |
| Nos prestations — shooting (plateau du studio) | `assets/img/photos/studio-plateau-*.jpg` |
| Nos prestations — fond du formulaire | `assets/img/photos/contact-fond-*.jpg` |

La vidéo d'ambiance de l'accueil démarre seule, sans son ; elle s'arrête quand elle sort de l'écran et le visiteur peut la mettre en pause (bouton rond en bas à droite). Si le visiteur a demandé moins d'animations, active l'économiseur de données ou n'a pas JavaScript, seule son image fixe s'affiche et la vidéo n'est pas téléchargée. Le voile sombre (plus marqué derrière le texte, plus léger à droite) a été réglé pour que le texte reste lisible sur chaque image du film ; pour changer de vidéo, garder des images sans texte lisible et refaire les deux versions avec `ffmpeg -i video.mov -an -vf fps=25,scale=1600:900 -c:v libx264 -crf 29 -movflags +faststart fond-accueil-1600.mp4` et `ffmpeg -i video.mov -an -vf fps=25,crop=ih*9/16:ih,scale=540:960 -c:v libx264 -crf 28 -movflags +faststart fond-accueil-540.mp4`.

Les vidéos des mandats (720 × 1280, H.264) ne se chargent qu'au clic ; avant, une vignette légère (360, 540 ou 720 px selon l'écran) s'affiche. Dans le carrousel de l'accueil, seul l'extrait animé du bien affiché se charge, et seulement quand le carrousel est à l'écran ; il ne se charge pas du tout si le visiteur a demandé moins d'animations ou active l'économiseur de données. Pour ajouter un bien au carrousel : liste `VISITES` du générateur de l'accueil, puis un extrait de 4 s créé avec `ffmpeg -ss <début> -t 4 -i video.mp4 -an -vf scale=360:640,fps=25 -c:v libx264 -crf 30 -movflags +faststart nom-extrait.mp4`. La vidéo de Poitiers (longère) et les photos de Poitiers (maison de maître) concernent **deux biens différents**, de même que Château-Larcher et Jaunay-Marigny : ne pas les regrouper.

Chaque photo de reportage existe en 400, 800 et 1500 px ; un clic ouvre la visionneuse plein écran. **Quand un bien est vendu**, son annonce disparaît d'efficity : retirez le lien « L'annonce » de sa fiche dans `clients.html`.

**Mise en ligne** : le dossier `assets/videos` pèse près de 50 Mo. Une fois envoyé chez OVH, inutile de le renvoyer à chaque mise à jour, sauf quand une vignette, un extrait ou la vidéo d'ambiance de l'accueil change.

## Modifier les couleurs ou les textes

- Les couleurs de la charte (or `#D6B86B`, or foncé `#C79B47`, noirs `#1A1A1A` / `#232323`) sont définies en haut de `assets/css/style.css`.
- Les textes se modifient directement dans les fichiers HTML.
- Les animations respectent le réglage « réduire les animations » de l'appareil du visiteur.
- Après une modification de `style.css`, `main.js` ou `contact.js`, changez le numéro `?v=…` qui suit leur nom dans les pages HTML (par exemple la date du jour) : les visiteurs récupèrent ainsi la nouvelle version au lieu de celle gardée en mémoire par leur navigateur.
