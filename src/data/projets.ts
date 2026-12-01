/* ============================================================
   PROJETS — source unique pour le site 2D et la galerie 3D.
   « commandes » = sites clients (N° 01 dans la galerie) ; « creations » = N° 02 à 05.
   ============================================================ */
export interface Commande {
  id: string; nom: string; type: string;
  /** texte détaillé (site 2D) */
  description: string;
  /** texte court (fiche de la galerie) */
  resume: string;
  tags: string[];
  url: string; domaine: string;
  /** page « étude de cas » du site 2D */
  etude: string;
  video: string; poster: string;
  /** capture affichée dans le site 2D / page entière pour l'ordinateur 3D du site 2D */
  apercu: string; page: string;
  accent: string; sousTitre: string; note?: string;
}
export interface Creation {
  id: string; num: string; nom: string;
  /** titre avec le mot mis en valeur, ex. « Gestion de <em>stages</em> » */
  titreHtml: string;
  type: string; accroche: string; description: string; tags: string[];
  lien?: { label: string; href: string; gallery?: boolean };
  video?: string; poster?: string; image?: string; alt: string;
  enCours?: boolean;
}

export const COMMANDES: Commande[] = [
  {
    id: 'impact', nom: 'Impact Académie 92', type: 'Association sportive & humanitaire',
    description: 'Site vitrine mono-page pour une association de Châtillon : présentation des coachs, tarifs et plannings, page légale. Portraits en noir & blanc, mise en couleur au survol.',
    resume: 'Association sportive et humanitaire : planning de la semaine, tarifs, portraits des coachs. Recette visuelle avec Playwright.',
    tags: ['HTML / CSS', 'Single-page', 'Python · PIL', 'QA visuel'],
    url: 'https://impact-academie92.fr/', domaine: 'impact-academie92.fr', etude: '/projets/impact-academie-92.html',
    video: '/media/impact-academie-92.mp4', poster: '/media/impact-academie-92.webp',
    apercu: '/site/shots/impact.jpg', page: '/site/pages/impact.webp', accent: '#D4AF5A', sousTitre: 'Châtillon · 92',
  },
  {
    id: 'boxing', nom: 'Châtillon Boxing Club', type: 'Club de boxe & sports de combat',
    description: "Refonte complète du site du club (ACSC92) sur un thème « arène », et un outil de gestion des adhérents : inscription en ligne, calcul automatique des tarifs, relances de paiement, carte de membre avec QR code.",
    resume: 'Refonte complète au thème sombre (disciplines, coachs, tarifs) et outil de gestion des adhérents : inscription en ligne, tarifs calculés, relances, carte de membre QR code.',
    tags: ['HTML / CSS', 'Notion · Make', 'Inscription en ligne', 'Direction artistique'],
    url: 'https://chatillon-boxing-club.fr/', domaine: 'chatillon-boxing-club.fr', etude: '/projets/chatillon-boxing-club.html',
    video: '/media/acsc92.mp4', poster: '/media/acsc92.webp',
    apercu: '/site/shots/boxing.jpg', page: '/site/pages/boxing.webp', accent: '#C9963F', sousTitre: "Entre dans l'arène",
    note: 'Kick-boxing · Muay Thaï · MMA · Cardio Boxing · Kids',
  },
  {
    id: 'imserada', nom: 'Imserada', type: "Cabinet d'intelligence économique",
    description: "Site vitrine 5 pages pour un cabinet de sécurisation d'opérations à haut risque sur le corridor Europe–Inde. Identité prestige, mur de références clients, page légale conforme RGPD.",
    resume: "Site de 5 pages pour un cabinet d'intelligence économique sur le corridor Europe–Inde. Mur de logos clients, page RGPD.",
    tags: ['HTML / CSS', 'Design responsive', 'Multi-pages', 'RGPD'],
    url: 'https://imserada.fr/', domaine: 'imserada.fr', etude: '/projets/imserada.html',
    video: '/media/imserada.mp4', poster: '/media/imserada.webp',
    apercu: '/site/shots/imserada.jpg', page: '/site/pages/imserada.webp', accent: '#E2C275', sousTitre: 'Europe ↔ India',
  },
];

export const CREATIONS: Creation[] = [
  {
    id: 'pointeo', num: 'N° 02', nom: 'Pointeo', titreHtml: '<em>Pointeo</em>', type: 'Application Windows',
    accroche: 'Met le curseur en valeur pendant vos démos et vos cours.',
    description: "Effets de clic, anneau qui suit la souris, dessin à l'écran, raccourcis clavier. Version gratuite complète, sans filigrane, et une version Pro en achat unique.",
    tags: ['Effets de clic', 'Anneau qui suit la souris', "Dessin à l'écran", 'Raccourcis clavier'],
    lien: { label: 'Télécharger', href: 'https://github.com/Isma0216/Pointeo-releases' },
    video: '/media/pointeo.mp4', poster: '/media/pointeo.webp', alt: 'Démo vidéo de Pointeo',
  },
  {
    id: 'stages', num: 'N° 03', nom: 'Gestion de stages', titreHtml: 'Gestion de <em>stages</em>', type: 'Application web',
    accroche: 'Une application web pour suivre les stages : les élèves déposent leurs comptes rendus, les professeurs les suivent et les commentent.',
    description: 'Connexion selon le rôle : l’administrateur gère les comptes, le professeur suit ses élèves et commente leurs comptes rendus, l’élève rédige et modifie les siens. Tableau de bord avec statistiques, recherche, filtres et statut « vu / non vu », interface noir et or pensée aussi pour mobile.',
    tags: ['PHP', 'MySQL', 'HTML · CSS', '3 rôles', 'Responsive'],
    lien: { label: 'Voir le code sur GitHub', href: 'https://github.com/Isma0216/Application-Web-Gestion-De-Stages' },
    video: '/media/suivistage-demo.mp4', poster: '/media/suivistage-tableau-de-bord.webp', alt: "Démo vidéo de l'application de gestion de stages : tableau de bord, comptes rendus, commentaires",
  },
  {
    id: 'sketchbound', num: 'N° 04', nom: 'Sketchbound', titreHtml: '<em>Sketchbound</em>', type: 'Jeu vidéo',
    accroche: "Un jeu de plateforme de précision où l'on dessine son propre personnage.",
    description: 'Une démo jouable arrivera ici, directement dans le navigateur.',
    tags: ['Phaser', 'TypeScript', 'Support manette'], alt: 'Sketchbound, œuvre en cours', enCours: true,
  },
  {
    id: 'portfolio', num: 'N° 05', nom: 'La galerie 3D', titreHtml: 'Ce <em>portfolio</em>', type: 'Ce portfolio, en 3D',
    accroche: 'Un musée en 3D qui se parcourt sur ordinateur comme sur téléphone.',
    description: "Éclairage, tableaux animés, aliens visiteurs qui se promènent seuls, ciel animé, secrets à trouver. Le rideau s'affiche instantanément pendant que la 3D se charge, avec des réglages allégés sur téléphone.",
    tags: ['Three.js', 'WebGL', 'TypeScript', 'Vite', 'Responsive mobile'],
    lien: { label: 'Visiter la galerie', href: '/galerie/', gallery: true },
    image: '/media/galerie.webp', alt: 'La galerie 3D : couloir, fontaine et aliens visiteurs',
  },
];

/** échappe un texte pour l'insérer dans du HTML */
export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
