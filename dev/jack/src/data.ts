import portfolio from './portfolio.json';

export const asset = (name: string) => `${import.meta.env.BASE_URL}images/${name}`;
export const services = portfolio.services;
export const projects = portfolio.projects;
export const previews = projects.map((project) => ({ src: asset(project.image), name: project.name }));
export const heroText = 'Trasformo i tuoi processi in un sistema digitale personalizzato.';
export const heroDescription = 'Sistemi digitali su misura che eliminano attività ripetitive, centralizzano i processi e rendono le aziende più efficienti e scalabili.';
export const aboutText = "Ogni progetto parte dall’analisi dei numeri e dalle persone, non da un template. L’obiettivo è migliorare la performance, semplificare il tuo lavoro e costruire sistemi che crescono insieme a te. Un unico punto di contatto per tutto il progetto. Dalla progettazione allo sviluppo fino all'ottimizzazione, senza passaggi intermedi.";
export const servicesText = 'Sito che attira, e-commerce che vende, gestionale che organizza, automazioni che lavorano anche mentre dormi. Collegati tra loro, da chi li ha costruiti.';
export const projectsText = 'Una selezione di casi in cui sistemi, automazioni ed e-commerce hanno fatto la differenza. Clicca per vedere i dettagli.';
export const contactText = "Raccontami il progetto o il problema che stai cercando di risolvere. Ti rispondo entro 24h con una prima analisi gratuita e un'indicazione di tempi e budget.";
