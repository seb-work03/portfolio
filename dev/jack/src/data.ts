export const asset = (name: string) => `${import.meta.env.BASE_URL}images/${name}`;

export const services = [
  { name: '3D Modeling', description: 'Creation of detailed objects, characters, or environments tailored to specific client needs, ideal for games, products, and visualizations.' },
  { name: 'Rendering', description: 'High-quality, photorealistic renders that showcase designs with custom lighting, textures, and materials to bring concepts to life.' },
  { name: 'Motion Design', description: 'Dynamic animations and motion graphics that add energy and storytelling to brands, products, and digital experiences.' },
  { name: 'Branding', description: 'Crafting cohesive visual identities — from logos to full brand systems — that communicate a clear and memorable presence.' },
  { name: 'Web Design', description: 'Designing clean, modern, and conversion-focused websites with attention to layout, typography, and user experience.' },
];

export const projects = [
  {
    name: 'Nextlevel Studio', category: 'Client',
    images: ['project-01-1.webp', 'project-01-2.webp', 'project-01-3.webp'],
    description: 'A new dimension for Nextlevel Studio. Sculptural forms, tactile materials, and considered art direction come together in a complete visual world.',
  },
  {
    name: 'Aura Brand Identity', category: 'Personal',
    images: ['project-02-1.webp', 'project-02-2.webp', 'project-02-3.webp'],
    description: 'An exploration of identity through form and feeling. A distinctive visual language shaped by light, color, and a playful approach to three-dimensional design.',
  },
  {
    name: 'Solaris Digital', category: 'Client',
    images: ['project-03-1.webp', 'project-03-2.webp', 'project-03-3.webp'],
    description: 'A bold digital world for Solaris. Expressive imagery and a cohesive design direction turn an ambitious idea into an unmistakable presence.',
  },
];

// Original source URLs are retained in scripts/assets.mjs. Unavailable GIFs
// use the supplied project artwork; successful GIFs are stored locally.
export const previews = Array.from({ length: 21 }, (_, index) => ({
  src: asset(`preview-${String(index + 1).padStart(2, '0')}.webp`),
  fallback: asset(projects[index % projects.length].images[Math.floor(index / 3) % 3]),
}));

export const aboutText = "With more than five years of experience in design, i focus on branding, web design, and user experience, i truly enjoy working with businesses that aim to stand out and present their best image. Let's build something incredible together!";
