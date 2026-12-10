import { mkdir, writeFile, copyFile } from 'node:fs/promises';

const root = new URL('../public/images/', import.meta.url);
await mkdir(root, { recursive: true });
const figma = 'https://shrug-person-78902957.figma.site/_components/v2/';
const hero = `${figma}d24c01ad3a56fc65e942a1f501eb73db42d7cf9a/Rectangle_40443.81459862.png`;
const decorationRoot = `${figma}ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/`;
const decorations = [
  ['moon.png', 'moon_icon.11395d36.png'],
  ['object.png', 'p59_1.4659672e.png'],
  ['lego.png', 'lego_icon-1.703bb594.png'],
  ['group.png', 'Group_134-1.2e04f3ce.png'],
];
const projectFiles = [
  'hf_20260412_055344_5eff02e0-87a5-41ce-b64f-eb08da8f33db.png',
  'hf_20260412_055431_11d841fd-8b41-46a5-82e4-b04f2407a7d8.png',
  'hf_20260412_055451_e317bf2d-28d4-48cc-86b0-6f72f25b6327.png',
  'hf_20260412_055654_911201c5-36d9-4bc6-bac7-331adfce159f.png',
  'hf_20260412_055723_5ceda0b8-d9c2-4665-b2e3-83ba19ba76d1.png',
  'hf_20260412_055753_adc5dcbd-a8e6-49c0-b43a-9b030d835cea.png',
  'hf_20260412_055759_963cfb0b-4bd1-4b0f-9d0a-09bd6cf95b2f.png',
  'hf_20260412_060108_438f781a-9846-4dcc-89ab-c4e6cb830f5b.png',
  'hf_20260412_055818_9d062121-ad7e-46b9-999a-1a6a692ef1ee.png',
];
export const gifSources = [
  'hero-space-voyage-preview-eECLH3Yc.gif',
  'hero-codenest-preview-Cgppc2qV.gif',
  'hero-vex-ventures-preview-BczMFIiw.gif',
  'hero-stellar-ai-v2-preview-DjvxjG3C.gif',
  'hero-asme-preview-B_nGDnTP.gif',
  'hero-transform-data-preview-Cx5OU29N.gif',
  'hero-vitara-preview-Cjz2QYyU.gif',
  'hero-terra-preview-BFjrCr7T.gif',
  'hero-skyelite-preview-DHaZIgUv.gif',
  'hero-aethera-preview-DknSlcTa.gif',
  'hero-designpro-preview-D8c5_een.gif',
  'hero-stellar-ai-preview-D3HL6bw1.gif',
  'hero-xportfolio-preview-D4A8maiC.gif',
  'hero-orbit-web3-preview-BXt4OttD.gif',
  'hero-nexora-preview-cx5HmUgo.gif',
  'hero-evr-ventures-preview-DZxeVFEX.gif',
  'hero-planet-orbit-preview-DWAP8Z1P.gif',
  'hero-new-era-preview-CocuDUm9.gif',
  'hero-wealth-preview-B70idl_u.gif',
  'hero-luminex-preview-CxOP7ce6.gif',
  'hero-celestia-preview-0yO3jXO8.gif',
].map((name) => `https://motionsites.ai/assets/${name}`);

async function download(name, url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) {
    throw new Error(`${response.status} ${url}`);
  }
  await writeFile(new URL(name, root), Buffer.from(await response.arrayBuffer()));
  console.log(`Downloaded ${name}`);
}
await download('portrait.png', hero);
await Promise.all(decorations.map(([name, path]) => download(name, decorationRoot + path)));
await Promise.all(projectFiles.map((file, index) => {
  const source = `https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/${file}`;
  const url = `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(source)}&w=1280&q=85`;
  return download(`project-0${Math.floor(index / 3) + 1}-${index % 3 + 1}.webp`, url);
}));
const report = await Promise.all(gifSources.map(async (url, index) => {
  const name = `preview-${String(index + 1).padStart(2, '0')}.webp`;
  try {
    // Extension is only a local asset name: browsers decode from the file header.
    await download(name, url);
    return { url, status: 'original' };
  } catch (error) {
    const fallback = `project-0${index % 3 + 1}-${Math.floor(index / 3) % 3 + 1}.webp`;
    await copyFile(new URL(fallback, root), new URL(name, root));
    console.log(`Fallback ${name}: ${error.message}`);
    return { url, status: 'fallback', fallback };
  }
}));
await writeFile(new URL('../asset-report.json', import.meta.url), JSON.stringify(report, null, 2) + '\n');
