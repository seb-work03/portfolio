import { FadeIn } from './components';
import { asset, tools } from './data';

export default function ToolsSection() {
  return <section id="tools" className="tools-section" aria-labelledby="tools-heading">
    <FadeIn><h2 id="tools-heading" className="hero-heading section-heading text-center">Strumenti</h2><p className="section-introduction">Strumenti &amp; stack che uso ogni giorno.</p></FadeIn>
    <div className="tools-marquee">
      <div className="tools-track">
        {[0, 1].map((copy) => <ul key={copy} className="tools-group" aria-hidden={copy === 1 ? true : undefined}>{tools.map((tool) => <li key={tool.name} className="tool-item"><div className="tool-object"><span className="tool-object-edge" /><img src={asset(tool.image)} alt="" width="96" height="96" loading="lazy" /></div><span className="tool-name">{tool.name}</span></li>)}</ul>)}
      </div>
    </div>
  </section>;
}
