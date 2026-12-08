# Studio Akari — site vitrine

Site de Studio Akari, studio de création à Poitiers (photos et vidéos pour l'immobilier et les entreprises), réalisé à partir de la maquette Claude Design (« Studio Akari website design »). Adresse prévue : **https://studio-akari.fr**, hébergement **OVHcloud**.

Le site est **statique** : de simples fichiers HTML, CSS et JavaScript, sans outil de compilation ni dépendance.

**Objectif commercial** : obtenir des demandes de rappel qualifiées. Le visiteur découvre les réalisations, comprend les prestations et leur budget de départ, laisse son prénom et son numéro ; Maxance le rappelle et lui envoie un devis personnalisé.

## Pages

| Fichier | Menu | Contenu |
| --- | --- | --- |
| `index.html` | Accueil | Premier écran (vidéo du mandat de Châtellerault), deux entrées (immobilier / entreprise), réalisation à la une, 5 prestations, déroulement d'un projet, le studio et l'équipe, dernier appel « Être rappelé par Maxance » |
| `clients.html` | Réalisations | Portfolio immobilier : fiche Châtellerault (vidéo + photos), autres visites filmées et reportages photo, deux actions finales |
| `formules.html` | Nos prestations | 5 familles de prestations avec prix de départ et boutons contextualisés, formulaire « Parlons de votre projet » (`#contact`) |
| `mentions-legales.html` | — | Mentions légales et politique de confidentialité |
| `404.html` | — | Page affichée pour une adresse inexistante |

Le bouton doré « Parler de mon projet » (en-tête et menu mobile) mène au formulaire ; le numéro de téléphone reste cliquable dans l'en-tête, le menu mobile, le formulaire et le pied de page.

## Liens directs pour la prospection et les publicités

| Destination | Lien |
| --- | --- |
| Projet de Châtellerault (photos + vidéo) | https://studio-akari.fr/clients.html#chatellerault |
| Prestations immobilières | https://studio-akari.fr/formules.html#immobilier |
| Vidéos courtes et films d'entreprise | https://studio-akari.fr/formules.html#entreprises |
| Gestion des réseaux sociaux | https://studio-akari.fr/formules.html#reseaux-sociaux |
| Sites vitrines | https://studio-akari.fr/formules.html#site-vitrine |
| Shooting photo/vidéo | https://studio-akari.fr/formules.html#shooting |
| Formulaire de rappel | https://studio-akari.fr/formules.html#contact |

Pour ouvrir le formulaire avec une prestation déjà indiquée, ajoutez `?projet=…` avant `#contact` : `immobilier`, `video-immobiliere`, `reportage-photo`, `videos-courtes`, `film-entreprise`, `reseaux-sociaux`, `site-vitrine`, `shooting`. Exemple : https://studio-akari.fr/formules.html?projet=reseaux-sociaux#contact

Anciens liens conservés : `clients.html#immobilier` (haut du portfolio), `#realisations` (autres réalisations), `#entreprises` (redirigé vers `formules.html#entreprises`), `#videos`, `#annonces` ; `formules.html#offres`, `#offre-photo` (→ reportage photo immobilier), `#offre-shorts` (→ vidéos courtes), `#offre-film` (→ film d'entreprise), `#contact` ; `index.html#studio`, `#equipe`, `#prestations`, `#methode`. Les paramètres `?service=video|photo`, `?offre=photo|shorts|film`, `?secteur=immobilier` et `?formule=…` présélectionnent la prestation correspondante dans le formulaire.

## Tarifs publics

Seuls les prix d'entrée suivants sont publiés (« À partir de », hors taxes, avec leur unité) : vidéo immobilière 320 € HT pour une vidéo à l'unité ; reportage photo immobilier sur devis ; vidéo courte 160 € HT ; film de présentation 800 € HT ; gestion des réseaux sociaux 240 € HT par mois ; site vitrine 900 € HT ; shooting 250 € HT la demi-journée. La grille complète reste interne : ne pas publier de grille par quantité, de remises, de prix d'options ni de simulateur, y compris dans un élément masqué ou dans le JavaScript.

## Organisation des fichiers

```
assets/
  css/style.css      Toute la mise en forme (couleurs de la charte en haut du fichier)
  js/main.js         Menu mobile, barre de progression, animations, vidéos, visionneuse photo
  js/contact.js      Formulaire « Parlons de votre projet » (page formules.html uniquement)
  fonts/             Polices Archivo et Noto Serif JP, hébergées avec le site
  img/               Logo, icônes et image de partage sur les réseaux sociaux
.htaccess            Réglages du serveur OVH : https, redirection www, page 404, cache
favicon.ico, robots.txt, sitemap.xml, site.webmanifest
```

## État du site

Prêt pour validation de l'aperçu. Aucun outil de mesure d'audience n'est installé (pas de cookies) : le suivi des clics et des envois n'est donc pas mesuré sur le site ; l'indicateur fiable est le nombre de demandes reçues sur `contact@studio-akari.fr` / dans Formspree.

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
| Accueil, Réalisations — vidéo de Châtellerault (vignette de nuit / vignette vue aérienne) | `assets/videos/chatellerault.mp4`, `chatellerault-apercu-*.jpg`, `chatellerault-vue-aerienne-apercu-*.jpg` |
| Réalisations — visites filmées de Château-Larcher (217 m²) et de Poitiers (longère, 181 m²) | `assets/videos/chateau-larcher.*`, `assets/videos/poitiers.*` |
| Accueil, Réalisations, Nos prestations — reportage photo de Châtellerault | `assets/img/annonces/chatellerault-1…5-*.jpg` |
| Réalisations — reportages photo de Jaunay-Marigny (160 m²) et de Poitiers (maison de maître, 209 m²) | `assets/img/annonces/jaunay-marigny-*.jpg`, `assets/img/annonces/poitiers-*.jpg` |
| Accueil — le studio (salle de rendez-vous) | `assets/img/photos/studio-salle-*.jpg` |
| Accueil — l'équipe ; formulaire — portrait de Maxance | `assets/img/photos/equipe-*.jpg` |
| Nos prestations — shooting (plateau du studio) | `assets/img/photos/studio-plateau-*.jpg` |
| Nos prestations — fond du formulaire | `assets/img/photos/contact-fond-*.jpg` |

Les vidéos (720 × 1280, H.264) ne se chargent qu'au clic ; avant, une vignette légère (360, 540 ou 720 px selon l'écran) s'affiche. La vidéo de Poitiers (longère) et les photos de Poitiers (maison de maître) concernent **deux biens différents**, de même que Château-Larcher et Jaunay-Marigny : ne pas les regrouper.

Chaque photo de reportage existe en 400, 800 et 1500 px ; un clic ouvre la visionneuse plein écran. **Quand un bien est vendu**, son annonce disparaît d'efficity : retirez le lien « L'annonce » de sa fiche dans `clients.html`.

**Mise en ligne** : le dossier `assets/videos` pèse près de 50 Mo. Une fois envoyé chez OVH, inutile de le renvoyer à chaque mise à jour, sauf quand une vignette change.

## Modifier les couleurs ou les textes

- Les couleurs de la charte (or `#D6B86B`, or foncé `#C79B47`, noirs `#1A1A1A` / `#232323`) sont définies en haut de `assets/css/style.css`.
- Les textes se modifient directement dans les fichiers HTML.
- Les animations respectent le réglage « réduire les animations » de l'appareil du visiteur.
- Après une modification de `style.css`, `main.js` ou `contact.js`, changez le numéro `?v=…` qui suit leur nom dans les pages HTML (par exemple la date du jour) : les visiteurs récupèrent ainsi la nouvelle version au lieu de celle gardée en mémoire par leur navigateur.
