import { defineConfig } from 'astro/config';

// The design lab: one static site, one page per design, served from lab/dist by the
// alluvium-design-previews Worker. Run every command from website/ (see package.json).
export default defineConfig({
  site: 'https://alluvium.johnwardsinternet.lol',
  trailingSlash: 'always',
  compressHTML: true,
  devToolbar: { enabled: false },
  server: { port: 4321 },
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
});
