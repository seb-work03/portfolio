import portfolio from './portfolio.json';
import screens from './screens.json';
import { slugify } from './routes';

export const asset = (name: string) => `${import.meta.env.BASE_URL}images/${name}`;
export const services = portfolio.services;
const screenMap: Record<string, { desktop?: string; mobile?: string }> = screens;
export const projects = portfolio.projects.map((project) => ({ ...project, slug: slugify(project.name), screens: screenMap[slugify(project.name)] ?? {} }));
export type Project = (typeof projects)[number];
export const projectPath = (project: Pick<Project, 'slug'>) => `${import.meta.env.BASE_URL}progetti/${project.slug}/`;
export const tools = portfolio.tools;
export const steps = portfolio.steps;
export const previews = [
  { src: asset('home-previews/rush-ristorazione.jpg'), name: 'Rush AI — Ristorazione' },
  { src: asset('home-previews/vertical-sport.jpg'), name: 'Vertical Sport' },
  { src: asset('home-previews/henneha.jpg'), name: 'Henneha' },
  { src: asset('home-previews/animatrail.jpg'), name: 'Animatrail' },
  { src: asset('home-previews/panozzo-editore-v2.jpg'), name: 'Panozzo Editore' },
  { src: asset('home-previews/aletheia.jpg'), name: 'Aletheia Marketing' },
  { src: asset('home-previews/vidi-creative-studios.jpg'), name: 'ViDi Creative Studios' },
  { src: asset('home-previews/sbam.jpg'), name: 'SBAM Studio' },
];
export const heroText = 'Trasformo i tuoi processi in un sistema digitale personalizzato.';
export const heroDescription = 'Sistemi digitali su misura che eliminano attività ripetitive, centralizzano i processi e rendono le aziende più efficienti e scalabili.';
export const aboutText = "Sono Sebastian Marzola e il web è il posto in cui do forma alle idee. Mi piace capire cosa c’è dietro un progetto: le persone, il loro lavoro e quei passaggi che si potrebbero rendere più semplici. Oggi progetto e sviluppo siti, e-commerce e strumenti su misura, collegando design, codice e automazioni. Seguo il lavoro in prima persona, dall’idea iniziale ai dettagli dell’esperienza finale. Cerco un equilibrio tra ciò che funziona bene e ciò che è piacevole da usare, perché un buon progetto digitale dovrebbe fare entrambe le cose.";
export const servicesText = 'Sito che attira, e-commerce che vende, gestionale che organizza, automazioni che lavorano anche mentre dormi. Collegati tra loro, da chi li ha costruiti.';
export const projectsText = 'Una selezione di casi in cui sistemi, automazioni ed e-commerce hanno fatto la differenza. Clicca per vedere i dettagli.';
export const contactText = "Raccontami il progetto o il problema che stai cercando di risolvere. Ti rispondo entro 24h con una prima analisi gratuita e un'indicazione di tempi e budget.";
