import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { slugify } from './src/routes.ts';

function staticProjectPages(): Plugin {
  let outputDirectory = '';
  const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  return {
    name: 'static-project-pages',
    apply: 'build',
    configResolved(config) { outputDirectory = resolve(config.root, config.build.outDir); },
    async closeBundle() {
      const html = await readFile(resolve(outputDirectory, 'index.html'), 'utf8');
      const data = JSON.parse(await readFile(new URL('./src/portfolio.json', import.meta.url), 'utf8')) as { projects: { name: string; description: string }[] };
      await Promise.all(data.projects.map(async (project) => {
        const directory = resolve(outputDirectory, 'progetti', slugify(project.name));
        await mkdir(directory, { recursive: true });
        const page = html.replace(/<title>.*?<\/title>/, `<title>${escape(project.name)} | Sebastian Marzola — Anteprima</title>`)
          .replace(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${escape(project.description)}" />`);
        await writeFile(resolve(directory, 'index.html'), page);
      }));
    },
  };
}

export default defineConfig({
  plugins: [react(), staticProjectPages()],
  base: '/dev/jack/',
});
