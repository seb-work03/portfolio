import { ArrowDown, ArrowLeft, ArrowUpRight } from 'lucide-react';
import { useEffect } from 'react';
import { ContactButton, FadeIn } from './components';
import { asset, projects, projectPath } from './data';
import type { Project } from './data';
import DeviceShowcase from './DeviceShowcase';
import './project.css';

export default function ProjectPage({ project, onContact }: { project: Project; onContact: () => void }) {
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const home = import.meta.env.BASE_URL;
  useEffect(() => { document.title = `${project.name} | Sebastian Marzola — Anteprima`; }, [project.name]);
  return (
    <main className="case-page">
      <a href="#case-story" className="skip-link">Vai al racconto del progetto</a>
      <header className="case-nav"><a href={`${home}#projects`} className="case-back"><ArrowLeft size={18} /><span>Tutti i progetti</span></a><a href={home} className="case-wordmark">Sebastian<span> Marzola</span></a><ContactButton onClick={onContact} /></header>
      <section className="case-hero" aria-labelledby="case-title">
        <FadeIn y={20}><div className="case-tags">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div></FadeIn>
        <FadeIn delay={0.1} y={35}><h1 id="case-title" className="hero-heading">{project.name}</h1></FadeIn>
        <FadeIn delay={0.2} y={25}><p className="case-intro">{project.description}</p></FadeIn>
        <FadeIn delay={0.3} y={20}><div className="case-hero-links"><a href="#case-story">Esplora il progetto<ArrowDown size={16} /></a>{project.url && <a href={project.url} target="_blank" rel="noopener noreferrer">Visita il sito<ArrowUpRight size={16} /></a>}</div></FadeIn>
      </section>
      <DeviceShowcase project={project} />
      <section id="case-story" className="case-story" aria-labelledby="case-story-heading">
        <aside className="case-story-aside"><img src={asset(project.logo)} alt={`Logo ${project.name}`} width="100" height="100" loading="lazy" /><h2 id="case-story-heading">Dentro<br /><span>il progetto.</span></h2><p>{project.category}</p>{!project.url && <span className="case-private-label">Gestionale interno</span>}</aside>
        <div className="case-story-copy" dangerouslySetInnerHTML={{ __html: project.detailsHtml }} />
      </section>
      <section className="case-gallery" aria-label={`Presentazione di ${project.name}`}><FadeIn y={40}><figure><img src={asset(project.image)} alt={`Presentazione completa di ${project.name}`} width="1440" height="1080" loading="lazy" /><figcaption>{project.name}<span>Progettazione e sviluppo</span></figcaption></figure></FadeIn></section>
      <section className="case-contact"><FadeIn><p>Hai un progetto in mente?</p><h2>Parliamone.<br /><span>Senza impegno.</span></h2><ContactButton onClick={onContact} /></FadeIn></section>
      <a className="case-next" href={projectPath(next)}><span>Il prossimo progetto</span><div><h2>{next.name}</h2><ArrowUpRight strokeWidth={1} aria-hidden="true" /></div></a>
      <footer className="case-footer"><a href={`${home}#projects`}><ArrowLeft size={16} />Torna al portfolio</a><p>© {new Date().getFullYear()} Sebastian Marzola</p><a href="https://www.iubenda.com/privacy-policy/78332323" target="_blank" rel="noopener noreferrer">Privacy Policy</a></footer>
    </main>
  );
}
