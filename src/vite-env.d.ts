/// <reference types="vite/client" />
interface ImportMetaEnv {
  /** URL publique du site, sans « / » final (canonical, Open Graph, statistiques) */
  readonly VITE_SITE_URL?: string;
  /** identifiant du site dans Umami (statistiques) ; vide = pas de statistiques */
  readonly VITE_UMAMI_WEBSITE_ID?: string;
  /** adresse du script Umami (par défaut Umami Cloud) */
  readonly VITE_UMAMI_SCRIPT?: string;
}
