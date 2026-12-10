import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { FadeIn } from './components';
import { steps } from './data';

export default function ProcessSection() {
  const journey = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const nodes = useRef<(HTMLButtonElement | null)[]>([]);
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    if (reduceMotion) return;
    let frame = 0;
    let start = 0;
    let distance = 0;
    let scrollDistance = 1;
    const render = () => {
      const progress = Math.min(1, Math.max(0, (window.scrollY - start) / scrollDistance));
      if (track.current) track.current.style.transform = `translate3d(${-progress * distance}px, 0, 0)`;
      if (fill.current) fill.current.style.transform = `scaleX(${progress})`;
      nodes.current.forEach((node, index) => {
        if (!node) return;
        node.dataset.active = String(progress >= index / (steps.length - 1) - 0.001);
        if (index === Math.round(progress * (steps.length - 1))) node.setAttribute('aria-current', 'step');
        else node.removeAttribute('aria-current');
      });
    };
    const measure = () => {
      if (!journey.current || !track.current) return;
      start = journey.current.getBoundingClientRect().top + window.scrollY;
      scrollDistance = journey.current.offsetHeight - (journey.current.firstElementChild?.getBoundingClientRect().height ?? window.innerHeight);
      distance = Math.max(0, track.current.scrollWidth - window.innerWidth);
      render();
    };
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(render);
    };
    measure();
    const resize = new ResizeObserver(measure);
    if (journey.current) resize.observe(journey.current);
    if (track.current) resize.observe(track.current);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', measure);
    };
  }, [reduceMotion]);

  function goToStep(index: number) {
    if (reduceMotion) {
      track.current?.children[index]?.scrollIntoView({ block: 'center' });
      return;
    }
    if (!journey.current) return;
    const top = journey.current.getBoundingClientRect().top + window.scrollY;
    const stickyHeight = journey.current.firstElementChild?.getBoundingClientRect().height ?? window.innerHeight;
    window.scrollTo({ top: top + (journey.current.offsetHeight - stickyHeight) * index / (steps.length - 1), behavior: 'smooth' });
  }

  return (
    <section id="process" className="process-section" aria-labelledby="process-heading">
      <FadeIn><h2 id="process-heading" className="hero-heading section-heading text-center">Processo</h2><p className="section-introduction">Dal primo brief alla consegna, un percorso chiaro con obiettivi definiti in ogni fase.</p></FadeIn>
      <div ref={journey} className="process-journey">
        <div className="process-sticky">
          <div className="process-caption"><span>Il mio metodo</span><p>5 step. <em>Zero sorprese.</em></p></div>
          <div className="process-window">
            <ol ref={track} className="process-track">
              {steps.map((step, index) => <li className="process-card" key={step.label}>
                <span className="process-number" aria-hidden="true">0{index + 1}</span>
                <div className="process-card-content"><h3>{step.title}</h3><p>{step.description}</p><dl className="process-metrics">{step.metrics.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></div>
              </li>)}
            </ol>
          </div>
          <nav className="process-progress" aria-label="Fasi del processo">
            <span className="process-progress-track" aria-hidden="true"><span ref={fill} className="process-progress-fill" /></span>
            {steps.map((step, index) => <button key={step.label} type="button" ref={(node) => { nodes.current[index] = node; }} data-active={index === 0} onClick={() => goToStep(index)} aria-label={`Vai alla fase ${index + 1}: ${step.label}`}><span className="process-dot" aria-hidden="true" /><span>{step.label}</span></button>)}
          </nav>
        </div>
      </div>
    </section>
  );
}
