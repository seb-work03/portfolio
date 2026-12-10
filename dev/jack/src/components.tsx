import { useEffect, useRef } from 'react';
import type { ComponentPropsWithoutRef, CSSProperties, ReactNode, RefObject } from 'react';
import { Phone } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

type FadeInProps = {
  children: ReactNode;
  delay?: number;
  duration?: number;
  x?: number;
  y?: number;
  className?: string;
};

export function FadeIn({ children, delay = 0, duration = 0.7, x = 0, y = 30, className }: FadeInProps) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, transform: `translate3d(${x}px, ${y}px, 0)` }}
      whileInView={{ opacity: 1, transform: 'translate3d(0, 0, 0)' }}
      viewport={{ once: true, margin: '50px', amount: 0 }}
      transition={{ delay: reduceMotion ? 0 : delay, duration: reduceMotion ? 0 : duration, ease: [0.25, 0.1, 0.25, 1] }}
    >{children}</motion.div>
  );
}

export function ContactButton(props: ComponentPropsWithoutRef<'button'>) {
  return <button type="button" {...props} className={`contact-button ${props.className ?? ''}`} aria-label="Contattami">
    <span className="button-outline" aria-hidden="true" />
    <span className="button-content"><Phone className="button-phone" size={18} aria-hidden="true" /><span className="button-letters" aria-hidden="true">{[...'Contattami'].map((letter, index) => <span key={index} style={{ '--letter-index': index } as CSSProperties}>{letter}</span>)}</span></span>
  </button>;
}

export function Magnet({ children, padding = 150, strength = 3 }: { children: ReactNode; padding?: number; strength?: number }) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    if (reduceMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let frame = 0;
    const reset = () => {
      if (!innerRef.current) return;
      innerRef.current.style.transition = 'transform 0.6s ease-in-out';
      innerRef.current.style.transform = 'translate3d(0, 0, 0)';
    };
    const move = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const outer = outerRef.current;
        const inner = innerRef.current;
        if (!outer || !inner) return;
        const rect = outer.getBoundingClientRect();
        const x = event.clientX - rect.left - rect.width / 2;
        const y = event.clientY - rect.top - rect.height / 2;
        if (Math.abs(x) < rect.width / 2 + padding && Math.abs(y) < rect.height / 2 + padding) {
          inner.style.transition = 'transform 0.3s ease-out';
          inner.style.transform = `translate3d(${x / strength}px, ${y / strength}px, 0)`;
        } else reset();
      });
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', reset);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', reset);
    };
  }, [padding, strength, reduceMotion]);
  return <div ref={outerRef}><div ref={innerRef} className="magnet-inner">{children}</div></div>;
}

function Character({ character, index, total, progress }: {
  character: string;
  index: number;
  total: number;
  progress: ReturnType<typeof useScroll>['scrollYProgress'];
}) {
  const opacity = useTransform(progress, [index / total, (index + 1) / total], [0.2, 1]);
  return <span className="reveal-character"><span className="invisible">{character}</span><motion.span style={{ opacity }} className="absolute inset-0">{character}</motion.span></span>;
}

export function AnimatedText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.8', 'end 0.2'] });
  let cursor = 0;
  return (
    <p ref={ref} className="about-copy">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{text.split(' ').map((word, wordIndex) => {
        const start = cursor;
        cursor += word.length + 1;
        return <span key={wordIndex}><span className="inline-block">{[...word].map((character, i) => reduceMotion
          ? <span key={i}>{character}</span>
          : <Character key={i} character={character} index={start + i} total={text.length} progress={scrollYProgress} />)}</span>{' '}</span>;
      })}</span>
    </p>
  );
}

export function useMarquee(section: RefObject<HTMLElement>, rows: RefObject<(HTMLDivElement | null)[]>) {
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    if (reduceMotion) return;
    let frame = 0;
    let sectionTop = 0;
    const measure = () => {
      sectionTop = (section.current?.getBoundingClientRect().top ?? 0) + window.scrollY;
      update();
    };
    const render = () => {
      if (!section.current) return;
      const top = sectionTop - window.scrollY;
      if (top > window.innerHeight + 200 || top + section.current.offsetHeight < -200) return;
      const offset = (window.scrollY - sectionTop + window.innerHeight) * 0.3;
      rows.current?.forEach((row, i) => {
        if (!row) return;
        const cycle = row.scrollWidth / 3;
        const distance = ((offset - 200) % cycle + cycle) % cycle;
        row.style.transform = `translate3d(${i === 0 ? -cycle + distance : -distance}px, 0, 0)`;
      });
    };
    function update() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(render);
    }
    measure();
    const observer = new ResizeObserver(measure);
    if (section.current) observer.observe(section.current);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', measure);
    };
  }, [section, rows, reduceMotion]);
}
