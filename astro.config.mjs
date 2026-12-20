// @ts-check
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// Astro solo hashea los scripts que procesa; los `<script is:inline>` se hashean aquí.
const inlineScriptHashes = readdirSync('src', { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.astro'))
  .flatMap((file) =>
    [...readFileSync(`src/${file}`, 'utf8').matchAll(/<script is:inline>([\s\S]*?)<\/script>/g)],
  )
  .map(([, body]) => /** @type {`sha256-${string}`} */ (`sha256-${createHash('sha256').update(body).digest('base64')}`));

// https://astro.build/config
export default defineConfig({
  site: process.env.SITE_URL || 'http://localhost:4321',
  trailingSlash: 'always',

  security: { csp: { scriptDirective: { hashes: inlineScriptHashes } } },

  vite: {
    plugins: [tailwindcss()],
  },

  integrations: [sitemap()],
});
