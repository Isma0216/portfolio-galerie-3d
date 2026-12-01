import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from 'vite';
import { resolve } from 'node:path';

/** Injecte les feuilles de style directement dans chaque page HTML au build :
 *  aucune requête CSS bloquante, le rideau s'affiche dès le premier octet.
 *  (Le fichier CSS reste aussi dans dist/ : plusieurs pages peuvent le partager.) */
function inlineCss(): Plugin {
  return {
    name: 'inline-css',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        for (const [file, chunk] of Object.entries(ctx.bundle)) {
          if (chunk.type !== 'asset' || !file.endsWith('.css')) continue;
          const tag = new RegExp(`<link[^>]+href="/${file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>`);
          if (!tag.test(html)) continue;
          html = html.replace(tag, () => `<style>${chunk.source}</style>`);
        }
        return html;
      },
    },
  };
}

/** Contenu commun : remplace les marqueurs <!--iz:nom--> des pages HTML par le HTML généré depuis
 *  src/data (profil.ts, projets.ts, fiches.ts) via src/site2d/render.ts — en dev comme au build.
 *  Une seule source de contenu pour le site 2D et la galerie 3D. */
function contenuCommun(): Plugin {
  let server: ViteDevServer | undefined;
  return {
    name: 'contenu-commun',
    configureServer(s) {
      server = s;
      // une donnée modifiée → rechargement de la page (le HTML est régénéré)
      s.watcher.on('change', f => { if (/src[\\/](data|site2d[\\/]render)/.test(f)) s.ws.send({ type: 'full-reload' }); });
    },
    transformIndexHtml: {
      order: 'pre',
      async handler(html) {
        const mod = server
          ? (await server.ssrLoadModule('/src/site2d/render.ts')) as typeof import('./src/site2d/render')
          : await import('./src/site2d/render');
        const r = mod.rendu();
        return html.replace(/<!--iz:([\w-]+)-->/g, (_, k: string) => {
          if (!(k in r)) throw new Error(`Marqueur inconnu <!--iz:${k}--> (src/site2d/render.ts)`);
          return r[k];
        });
      },
    },
  };
}

/** pages « étude de cas » du site 2D (dossier projets/) */
const PROJETS = ['impact-academie-92', 'chatillon-boxing-club', 'imserada'];

/** robots.txt + sitemap.xml générés avec l'URL publique (VITE_SITE_URL) */
function seoFiles(site: string): Plugin {
  return {
    name: 'seo-files',
    apply: 'build',
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10);
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n` });
      const urls = ['/', '/galerie/', ...PROJETS.map(p => `/projets/${p}.html`)];
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${site}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n` });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd());
  const site = (env.VITE_SITE_URL || 'https://portfolio-ismael-zerouali.netlify.app').replace(/\/$/, '');
  return {
  plugins: [contenuCommun(), inlineCss(), seoFiles(site)],
  build: {
    target: 'es2022',
    // Three.js seul fait ~600 ko non compressé : on le met dans son propre fichier, mis en cache longtemps
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      // site multi-pages : 2D à la racine, galerie 3D dans /galerie/, études de cas dans /projets/
      input: {
        accueil: resolve(__dirname, 'index.html'),
        galerie: resolve(__dirname, 'galerie/index.html'),
        ...Object.fromEntries(PROJETS.map(p => [p, resolve(__dirname, `projets/${p}.html`)])),
      },
      output: {
        // seulement le cœur de Three.js : les chargeurs glTF / l'export restent dans des fichiers à part, chargés à la demande
        manualChunks: (id: string) => (id.includes('node_modules/three/build/') ? 'three' : undefined),
      },
    },
  },
  server: { host: true },
  };
});
