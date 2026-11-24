import { defineConfig, loadEnv, type Plugin } from 'vite';

/** Injecte la feuille de style principale directement dans index.html au build :
 *  aucune requête CSS bloquante, le rideau s'affiche dès le premier octet. */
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
          delete ctx.bundle[file];
        }
        return html;
      },
    },
  };
}

/** robots.txt + sitemap.xml générés avec l'URL publique (VITE_SITE_URL) */
function seoFiles(site: string): Plugin {
  return {
    name: 'seo-files',
    apply: 'build',
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10);
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n` });
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${site}/</loc><lastmod>${today}</lastmod></url>\n</urlset>\n` });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd());
  const site = (env.VITE_SITE_URL || 'https://portfolio-ismael-zerouali.netlify.app').replace(/\/$/, '');
  return {
  plugins: [inlineCss(), seoFiles(site)],
  build: {
    target: 'es2022',
    // Three.js seul fait ~600 ko non compressé : on le met dans son propre fichier, mis en cache longtemps
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        // seulement le cœur de Three.js : les chargeurs glTF / l'export restent dans des fichiers à part, chargés à la demande
        manualChunks: (id: string) => (id.includes('node_modules/three/build/') ? 'three' : undefined),
      },
    },
  },
  server: { host: true },
  };
});
