import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { asset } from './data';
import type { Project } from './data';
import { FadeIn } from './components';

export default function DeviceShowcase({ project }: { project: Project }) {
  const scene = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: scene, offset: ['start start', 'end end'] });
  const desktop = useTransform(scrollYProgress, [0, 0.45, 1], [
    'perspective(1600px) translate3d(0, 80px, -100px) rotateX(14deg) rotateY(-16deg) rotateZ(-3deg) scale(0.87)',
    'perspective(1600px) translate3d(-2%, 0px, 0px) rotateX(0deg) rotateY(-5deg) rotateZ(0deg) scale(1)',
    'perspective(1600px) translate3d(-7%, -35px, -60px) rotateX(4deg) rotateY(8deg) rotateZ(2deg) scale(0.95)',
  ]);
  const mobile = useTransform(scrollYProgress, [0, 0.45, 1], [
    'perspective(1200px) translate3d(35px, 130px, 0px) rotateX(10deg) rotateY(20deg) rotateZ(9deg) scale(0.86)',
    'perspective(1200px) translate3d(0px, 0px, 50px) rotateX(0deg) rotateY(-7deg) rotateZ(-5deg) scale(1)',
    'perspective(1200px) translate3d(25px, -50px, 20px) rotateX(-4deg) rotateY(-15deg) rotateZ(5deg) scale(0.95)',
  ]);
  const screenshot = project.screens.desktop;
  return (
    <section ref={scene} className={`device-scene ${project.screens.mobile ? '' : 'device-scene-desktop-only'}`} aria-label={`Esperienza digitale di ${project.name}`}>
      <div className="device-scene-sticky">
        <div className="device-scene-caption"><span>{screenshot ? 'Dal grande schermo' : 'Uno strumento su misura'}</span><span>{project.screens.mobile ? 'al palmo della mano.' : 'per il lavoro di ogni giorno.'}</span></div>
        <div className="device-stage">
          <FadeIn className="desktop-position" delay={0.05} y={60}>
            <motion.div className="desktop-object" style={{ transform: reduceMotion ? 'none' : desktop }}>
              <div className="computer-screen"><span className="computer-camera" /><img src={asset(screenshot ?? project.image)} className={screenshot ? 'device-screen-image' : 'device-screen-image device-fallback-image'} alt={`Vista desktop di ${project.name}`} width="1440" height="900" loading="eager" /></div>
              <div className="computer-chin"><span /></div><div className="computer-neck" /><div className="computer-base" />
            </motion.div>
          </FadeIn>
          {project.screens.mobile && <FadeIn className="phone-position" delay={0.2} x={20} y={80}><motion.div className="phone-object" style={{ transform: reduceMotion ? 'none' : mobile }}><div className="phone-screen"><img className="device-screen-image" src={asset(project.screens.mobile)} alt={`Vista smartphone di ${project.name}`} width="390" height="844" loading="eager" /><span className="phone-camera" /><span className="phone-home" /></div><span className="phone-side-button" /></motion.div></FadeIn>}
          <span className="device-ground" aria-hidden="true" />
        </div>
        <p className="device-scroll-cue">{reduceMotion ? 'Design e sviluppo, in ogni dettaglio.' : 'Scorri per esplorare'}<span aria-hidden="true">↓</span></p>
      </div>
    </section>
  );
}
