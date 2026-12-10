import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { basename, extname } from 'node:path';
import vm from 'node:vm';

// Import only static content: no analytics, secrets, or contact-form scripts.
const repository = new URL('../../../', import.meta.url);
const html = await readFile(new URL('index.html', repository), 'utf8');
function declaration(name) {
  const start = html.indexOf(`const ${name} = [`);
  if (start < 0) throw new Error(`Missing ${name}`);
  const end = html.indexOf('\n];', start);
  return vm.runInNewContext(`(${html.slice(start + `const ${name} = `.length, end + 2)})`, Object.create(null), { timeout: 1000 });
}
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function inline(text) {
  // Preserve only editorial emphasis; no attributes or other HTML are accepted.
  return text.split(/(<\/?(?:strong|em|u)>)/g).map((part) => /^<\/?(?:strong|em|u)>$/.test(part) ? part : escape(part)).join('');
}
function details(text) {
  let list = false;
  let result = '';
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line) { if (list) { result += '</ul>'; list = false; } continue; }
    if (/^[–-]/.test(line)) {
      if (!list) { result += '<ul>'; list = true; }
      result += `<li>${inline(line.replace(/^[–-]\s*/, ''))}</li>`;
    } else {
      if (list) { result += '</ul>'; list = false; }
      result += `<p>${inline(line)}</p>`;
    }
  }
  return result + (list ? '</ul>' : '');
}
const imageDirectory = new URL('../public/images/portfolio/', import.meta.url);
await mkdir(imageDirectory, { recursive: true });
async function copyAsset(source, name) {
  if (!source.startsWith('project/assets/') || source.includes('..')) throw new Error('Unexpected image path');
  const destination = `${name}${extname(basename(source))}`;
  await copyFile(new URL(source, repository), new URL(destination, imageDirectory));
  return `portfolio/${destination}`;
}
const projects = [];
for (const [index, project] of declaration('projects').entries()) {
  const id = String(index + 1).padStart(2, '0');
  const logo = project.logo.match(/src="([^"]+)"/)?.[1];
  projects.push({
    name: project.t,
    category: project.m.join(' / '),
    tags: project.m,
    image: await copyAsset(project.mockup, `project-${id}`),
    logo: await copyAsset(logo, `logo-${id}`),
    url: project.url ?? null,
    description: project.d,
    detailsHtml: details(project.detail),
  });
}
await copyAsset('project/assets/memoji.webp', 'sebastian-memoji');
await copyAsset('project/assets/sebastian marzola.webp', 'sebastian-portrait');
const data = {
  services: declaration('services').map((service) => ({ name: service.t, description: service.d, features: service.b })),
  projects,
  tools: await Promise.all(declaration('tools').map(async (tool, index) => ({ name: tool.name, image: await copyAsset(tool.src, `tool-${String(index + 1).padStart(2, '0')}`) }))),
  steps: declaration('steps').map((step) => ({ label: step.tag.split(' · ')[1], title: step.t.replace(/<[^>]+>/g, ''), description: step.p, metrics: step.k })),
};
await writeFile(new URL('../src/portfolio.json', import.meta.url), JSON.stringify(data, null, 2) + '\n');
console.log(`Imported ${projects.length} projects and ${data.services.length} services from the current portfolio.`);
