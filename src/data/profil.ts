/* ============================================================
   PROFIL — source unique pour le site 2D et la galerie 3D
   (identité, offres, parcours, outils, contact). Infos alignées sur le profil Malt.
   Modifier ici change les deux sites : la galerie (fiches) et le site 2D (généré au build, vite.config.ts).
   ============================================================ */
export interface Etape { quand: string; titre: string; detail: string }
export interface Service { id: 'sites' | 'ecommerce' | 'automatisation' | 'sur-mesure'; titre: string; texte: string; points: string[] }

export const PROFIL = {
  nom: 'Ismaël Zerouali',
  titre: 'Développeur full-stack',
  specialites: 'Sites web, IA & SaaS',
  ville: 'Châtillon (92)',
  zone: 'Hauts-de-Seine · Paris et alentours',
  depuis: 2023,
  accroche: "Un site qui vous ramène des clients, des tâches automatisées qui vous font gagner des heures, ou un outil métier qui vous appartient au lieu d'empiler les abonnements.",
  pour: 'commerces, indépendants, associations et PME',
  contact: {
    tel: '06 41 88 14 27',
    telIntl: '+33641881427',
    mail: 'ismael.zerouali06@gmail.com',
    github: 'https://github.com/Isma0216',
    linkedin: 'https://www.linkedin.com/in/isma%C3%ABl-zerouali-2b8475330/',
    malt: 'https://www.malt.fr/profile/ismaelzerouali',
  },
  services: [
    { id: 'sites', titre: 'Sites vitrines & landing pages', texte: 'Rapides, responsive et optimisés pour Google : de la première maquette à la mise en ligne, référencement compris.', points: ['Design sur mesure', 'SEO', 'Mise en ligne'] },
    { id: 'ecommerce', titre: 'Sites e-commerce', texte: 'Une boutique en ligne adaptée à votre activité, rapide sur ordinateur comme sur téléphone.', points: ['Boutique en ligne', 'Responsive', 'SEO'] },
    { id: 'automatisation', titre: 'Automatisations & IA', texte: 'Formulaires connectés, relances automatiques, synchronisation de vos outils et chatbots : moins de tâches répétitives.', points: ['Make', 'Notion', 'API', 'Chatbots'] },
    { id: 'sur-mesure', titre: 'Applications sur mesure', texte: "Votre propre outil, adapté à votre façon de travailler et payé une fois, au lieu d'empiler les abonnements.", points: ['SaaS personnalisé', 'Angular', 'NestJS'] },
  ] satisfies Service[],
  atouts: [
    'Un seul interlocuteur, du premier appel à la mise en ligne',
    'Des échanges clairs, sans jargon, et des points réguliers',
    'Un livrable testé sur ordinateur et sur mobile avant la mise en ligne',
  ],
  parcours: [
    { quand: 'Depuis sept. 2026', titre: 'Alternance · Studio Mistigri', detail: 'Développeur web & automatisation' },
    { quand: "2026 — aujourd'hui", titre: 'ESGI · Ingénierie du web', detail: '3e année, en alternance' },
    { quand: 'Depuis 2023', titre: 'Micro-entreprise · Développeur freelance', detail: "Sites et outils web pour commerces, associations et PME d'Île-de-France" },
    { quand: 'Mai — juil. 2026', titre: 'Bénévolat · deux associations de Châtillon', detail: 'Châtillon Boxing Club et Impact Académie 92' },
    { quand: 'Janv. — févr. 2026', titre: 'Stage · C-SRD', detail: 'Site imserada.fr, de l’intégration à la mise en production' },
    { quand: 'Juin — juil. 2025', titre: 'Stage · Studio Mistigri', detail: 'Application web, corrections de bugs' },
    { quand: '2024 — 2026', titre: 'BTS SIO · option SLAM', detail: 'Lycée Paul Lapie, Courbevoie' },
  ] satisfies Etape[],
  outils: ['Angular', 'NestJS', 'Node.js', 'TypeScript', 'JavaScript', 'HTML · CSS', 'PHP', 'Python', 'MySQL', 'Docker', 'Git', 'Linux', 'Make', 'Notion', 'Playwright', 'Figma', 'Three.js', 'SEO'],
  langues: [['Français', 'langue maternelle'], ['Anglais', 'professionnel'], ['Arabe', 'notions']] as [string, string][],
};
