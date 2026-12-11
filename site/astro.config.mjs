import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// One source, three builds. THEME selects palette, fonts and the output folder.
const DIRS = { rivage: 'new-4', nuit: 'new-5', lumiere: 'new-6' };
const theme = process.env.THEME || 'rivage';
const dir = DIRS[theme];
if (!dir) throw new Error(`Unknown THEME "${theme}". Use rivage, nuit or lumiere.`);

export default defineConfig({
  site: 'https://www.cabinetdentairemeyrin.com',
  base: `/site-cabinetmeyrin-new-v3/${dir}`,
  trailingSlash: 'always',
  output: 'static',
  outDir: `../${dir}`,
  build: { format: 'directory', assets: 'static', inlineStylesheets: 'never' },
  compressHTML: true,
  integrations: [react()],
});
