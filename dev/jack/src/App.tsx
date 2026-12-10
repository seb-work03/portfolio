import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { ArrowDown, ArrowUpRight, Mail, X } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { AnimatedText, ContactButton, FadeIn, Magnet, useMarquee } from './components';
import { aboutText, asset, contactText, previews, projects, projectsText, services, servicesText } from './data';
import ProcessSection from './ProcessSection';
import ToolsSection from './ToolsSection';

type Project = (typeof projects)[number];
type Overlay = { type: 'contact' } | { type: 'project'; project: Project } | null;

function HeroSection({ onContact }: { onContact: () => void }) {
  return (
    <section className="hero relative flex h-screen flex-col" aria-labelledby="hero-heading">
      <FadeIn delay={0} y={-20} className="hero-navigation relative z-30">
        <nav className="flex justify-between px-6 pt-6 font-medium uppercase tracking-wider text-silver md:px-10 md:pt-8" aria-label="Navigazione principale">
          <a href="#about">Chi sono</a><a href="#services">Servizi</a><a href="#projects">Progetti</a><a href="#contact" onClick={(event) => { event.preventDefault(); onContact(); }}>Contatti</a>
        </nav>
      </FadeIn>
      <div className="heading-window overflow-hidden">
        <FadeIn delay={0.15} y={40}>
          <h1 id="hero-heading" className="hero-heading hero-title hero-statement w-full font-black uppercase leading-none tracking-tight"><span>Web fatto</span><span>su misura.</span></h1>
        </FadeIn>
      </div>
      <div className="hero-portrait absolute left-1/2 z-10 w-[280px] sm:w-[360px] md:w-[440px] lg:w-[520px]">
        <FadeIn delay={0.6} y={30}>
          <Magnet><img src={asset('portfolio/sebastian-portrait.webp')} alt="Sebastian Marzola, sviluppatore web" width="1080" height="1080" fetchPriority="high" className="hero-photo block w-full" /></Magnet>
        </FadeIn>
      </div>
      <div className="hero-bottom relative z-20 mt-auto flex items-end justify-between gap-5 px-6 pb-7 sm:pb-8 md:px-10 md:pb-10">
        <FadeIn delay={0.35} y={20}>
          <div className="hero-signature"><p>Sebastian <span>Marzola</span></p><span className="hero-signature-role">Sviluppatore Web</span></div>
        </FadeIn>
        <FadeIn delay={0.5} y={20}><ContactButton onClick={onContact} /></FadeIn>
      </div>
      <a href="#work" className="scroll-hint" aria-label="Scopri i miei lavori"><ArrowDown size={18} strokeWidth={1.5} /></a>
    </section>
  );
}

function MarqueeSection() {
  const section = useRef<HTMLElement>(null);
  const rows = useRef<(HTMLDivElement | null)[]>([]);
  useMarquee(section, rows);
  return (
    <section ref={section} id="work" className="marquee-section overflow-clip bg-ink pb-10 pt-24 sm:pt-32 md:pt-40" aria-label="Una selezione dei miei progetti">
      {[previews.slice(0, 5), previews.slice(5)].map((row, rowIndex) => (
        <div className="marquee-window" key={rowIndex}>
          <div className="marquee-row flex w-max gap-3" ref={(element) => { rows.current[rowIndex] = element; }}>
            {[...row, ...row, ...row].map((preview, index) => (
              <div key={index} className="preview-tile block shrink-0 overflow-hidden rounded-2xl" aria-hidden="true">
                <img src={preview.src} alt="" width="420" height="270" loading="lazy" decoding="async" className="h-full w-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

function AboutSection({ onContact }: { onContact: () => void }) {
  return (
    <section id="about" className="about-section relative flex min-h-screen items-center justify-center px-5 py-20 sm:px-8 md:px-10" aria-labelledby="about-heading">
      <div className="decoration decoration-moon"><FadeIn delay={0.1} x={-80} y={0} duration={0.9}><img src={asset('moon.png')} alt="" width="210" height="210" loading="lazy" /></FadeIn></div>
      <div className="decoration decoration-object"><FadeIn delay={0.25} x={-80} y={0} duration={0.9}><img src={asset('object.png')} alt="" width="180" height="180" loading="lazy" /></FadeIn></div>
      <div className="decoration decoration-lego"><FadeIn delay={0.15} x={80} y={0} duration={0.9}><img src={asset('lego.png')} alt="" width="210" height="210" loading="lazy" /></FadeIn></div>
      <div className="decoration decoration-group"><FadeIn delay={0.3} x={80} y={0} duration={0.9}><img src={asset('group.png')} alt="" width="220" height="220" loading="lazy" /></FadeIn></div>
      <div className="about-content relative z-10 flex flex-col items-center text-center">
        <div className="flex flex-col items-center gap-10 sm:gap-14 md:gap-16">
          <FadeIn y={40}><h2 id="about-heading" className="hero-heading section-heading">Chi sono</h2></FadeIn>
          <p className="about-introduction">Piacere, Sebastian.</p>
          <AnimatedText text={aboutText} />
        </div>
        <FadeIn><ContactButton onClick={onContact} /></FadeIn>
      </div>
    </section>
  );
}

function ServicesSection() {
  return (
    <section id="services" className="services-section relative rounded-t-[40px] px-5 py-20 sm:rounded-t-[50px] sm:px-8 sm:py-24 md:rounded-t-[60px] md:px-10 md:py-32" aria-labelledby="services-heading">
      <FadeIn><h2 id="services-heading" className="hero-heading section-heading text-center">Servizi</h2><p className="section-introduction">{servicesText}</p></FadeIn>
      <div className="mx-auto max-w-5xl">
        {services.map((service, index) => (
          <FadeIn key={service.name} delay={index * 0.1}>
            <article className="service-row grid items-center border-t border-silver/15 py-8 sm:py-10 md:py-12">
              <span className="service-number font-black leading-none" aria-hidden="true">0{index + 1}</span>
              <div><h3 className="service-name font-medium uppercase">{service.name}</h3><p className="service-description mt-3 max-w-2xl font-light leading-relaxed text-silver/70">{service.description}</p><ul className="service-features">{service.features.map((feature) => <li key={feature}>{feature}</li>)}</ul></div>
            </article>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}

function ProjectCard({ project, index, progress, onOpen }: {
  project: Project;
  index: number;
  progress: ReturnType<typeof useScroll>['scrollYProgress'];
  onOpen: (project: Project) => void;
}) {
  const reduceMotion = useReducedMotion();
  const targetScale = 1 - ((projects.length - 1 - index) / Math.max(1, projects.length - 1)) * 0.09;
  const scale = useTransform(progress, [index / projects.length, 1], [1, targetScale]);
  return (
    <div className="project-scene sticky top-24 md:top-32" style={{ zIndex: index + 1 }}>
      <motion.article className="project-card relative border-2 border-silver bg-ink p-4 sm:p-6 md:p-8" style={{ scale: reduceMotion ? 1 : scale, top: reduceMotion ? 0 : index * 10, transformOrigin: 'top center' }}>
        <div className="project-top flex items-center">
          <span className="project-number font-black leading-none" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
          <div className="project-title"><p className="project-category font-light">{project.category}</p><h3 className="font-medium uppercase">{project.name}</h3></div>
          <button type="button" className="live-button ml-auto inline-flex items-center justify-center gap-3 rounded-full border-2 border-silver font-medium uppercase tracking-widest hover:bg-silver/10" onClick={() => onOpen(project)} aria-label={`Scopri il progetto: ${project.name}`}>Scopri il progetto<ArrowUpRight size={17} aria-hidden="true" /></button>
        </div>
        <div className="project-gallery">
          <div className="project-gallery-left">
            <div className="project-brand"><img src={asset(project.logo)} alt={`Logo ${project.name}`} loading="lazy" decoding="async" width="160" height="160" /></div>
            <div className="project-summary"><p>{project.description}</p></div>
          </div>
          <img className="project-mockup" src={asset(project.image)} alt={`Mockup del progetto ${project.name} sviluppato da Sebastian Marzola`} loading="lazy" decoding="async" width="1440" height="1080" />
        </div>
      </motion.article>
    </div>
  );
}

function ProjectsSection({ onOpen }: { onOpen: (project: Project) => void }) {
  const stack = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: stack, offset: ['start start', 'end end'] });
  return (
    <section id="projects" className="projects-section relative z-10 -mt-10 rounded-t-[40px] bg-ink px-5 pb-20 pt-20 sm:-mt-12 sm:rounded-t-[50px] sm:px-8 sm:pt-24 md:-mt-14 md:rounded-t-[60px] md:px-10 md:pt-32" aria-labelledby="projects-heading">
      <FadeIn><h2 id="projects-heading" className="hero-heading section-heading text-center">Progetti</h2><p className="section-introduction">{projectsText}</p></FadeIn>
      <div ref={stack} className="project-stack">
        {projects.map((project, index) => <ProjectCard key={project.name} project={project} index={index} progress={scrollYProgress} onOpen={onOpen} />)}
      </div>
    </section>
  );
}

function OverlayDialog({ overlay, onClose }: { overlay: Overlay; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!overlay || !dialog) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus({ preventScroll: true });
    };
  }, [overlay]);
  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
  }
  return (
    <dialog ref={ref} className="overlay-dialog" onCancel={(event) => { event.preventDefault(); onClose(); }} onClick={closeOnBackdrop} aria-labelledby="dialog-heading">
      <button type="button" className="dialog-close" onClick={onClose} aria-label="Chiudi finestra"><X size={24} /></button>
      {overlay?.type === 'contact' && <div className="contact-dialog-content">
        <h2 id="dialog-heading" className="hero-heading">Parliamone.<br />Senza impegno.</h2>
        <p>{contactText}</p>
        <a className="email-link" href="mailto:info@sebastian-marzola.it?subject=Parliamo%20del%20tuo%20progetto"><Mail size={20} />info@sebastian-marzola.it<ArrowUpRight size={20} /></a>
        <a className="contact-social" href="https://www.linkedin.com/in/sebastian-marzola" target="_blank" rel="noopener noreferrer">Sebastian Marzola su LinkedIn<ArrowUpRight size={18} /></a>
      </div>}
      {overlay?.type === 'project' && <div className="project-dialog-content">
        <p className="text-silver/60">{overlay.project.category}</p>
        <h2 id="dialog-heading" className="hero-heading">{overlay.project.name}</h2>
        <p>{overlay.project.description}</p>
        {overlay.project.url && <a className="live-button project-visit" href={overlay.project.url} target="_blank" rel="noopener noreferrer">Visita il sito<ArrowUpRight size={18} /></a>}
        <div className="dialog-gallery"><img src={asset(overlay.project.image)} alt={`Mockup ${overlay.project.name}`} /></div>
        <div className="project-details" dangerouslySetInnerHTML={{ __html: overlay.project.detailsHtml }} />
      </div>}
    </dialog>
  );
}

export default function App() {
  const [overlay, setOverlay] = useState<Overlay>(null);
  const openContact = () => setOverlay({ type: 'contact' });
  return (
    <>
      <a href="#about" className="skip-link">Vai al contenuto</a>
      <main className="page-wrapper bg-ink text-silver">
        <HeroSection onContact={openContact} />
        <MarqueeSection />
        <AboutSection onContact={openContact} />
        <ServicesSection />
        <ProcessSection />
        <ProjectsSection onOpen={(project) => setOverlay({ type: 'project', project })} />
        <ToolsSection />
        <footer id="contact" className="flex flex-wrap items-center justify-between gap-6 px-6 pb-8 pt-12 text-sm text-silver/60 md:px-10">
          <a href="#hero-heading" aria-label="Sebastian Marzola, torna in alto" className="text-2xl font-black uppercase text-silver">Sebastian.</a>
          <button type="button" onClick={openContact} className="inline-flex items-center gap-2 text-silver">Parliamo del tuo progetto<ArrowUpRight size={16} /></button>
          <a href="https://www.iubenda.com/privacy-policy/78332323" target="_blank" rel="noopener noreferrer">Privacy Policy</a>
          <p>© {new Date().getFullYear()} Sebastian Marzola</p>
        </footer>
      </main>
      <OverlayDialog overlay={overlay} onClose={() => setOverlay(null)} />
    </>
  );
}
