import { defineConfig, type Plugin } from 'vite';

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

export default defineConfig({
  plugins: [inlineCss()],
  build: {
    target: 'es2022',
    // Three.js seul fait ~600 ko non compressé : on le met dans son propre fichier, mis en cache longtemps
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: (id: string) => (id.includes('node_modules/three') ? 'three' : undefined),
      },
    },
  },
  server: { host: true },
});
