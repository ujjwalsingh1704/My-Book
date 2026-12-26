import { useEffect, useRef, useState } from 'react';
import { projects } from './projects';
import ProjectArt from './ProjectArt';
import Scene from './Scene';
import './portfolio.css';

const sections = [['Home', 'home'], ['Work', 'work'], ['About', 'about'], ['Contact', 'contact']];

function SoundControl() {
  const [on, setOn] = useState(false);
  const audio = useRef(null);
  useEffect(() => () => { audio.current?.close(); }, []);
  async function toggle() {
    if (on) {
      await audio.current?.suspend();
      setOn(false);
      return;
    }
    try {
      if (!audio.current) {
        const ctx = new AudioContext();
        const volume = ctx.createGain();
        volume.gain.value = 0.018;
        volume.connect(ctx.destination);
        [110, 164.81, 220].forEach((frequency, i) => {
          const oscillator = ctx.createOscillator();
          oscillator.type = 'sine';
          oscillator.frequency.value = frequency;
          const gain = ctx.createGain();
          gain.gain.value = 0.4 / (i + 1);
          oscillator.connect(gain).connect(volume);
          oscillator.start();
        });
        audio.current = ctx;
      }
      await audio.current.resume();
      setOn(true);
    } catch { setOn(false); }
  }
  return <button className="quiet-button" onClick={toggle} aria-pressed={on}>Sound {on ? 'on' : 'off'}</button>;
}

function Header() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const close = (event) => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);
  return <header className="site-header">
    <a className="monogram" href="#home" aria-label="Ujjwal Singh, home" onClick={() => setOpen(false)}>US</a>
    <div className="header-actions"><SoundControl />
      <button className="quiet-button" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
    </div>
    {open && <nav id="site-menu" className="menu-panel" aria-label="Main navigation">
      {sections.map(([label, id], i) => <a key={id} href={'#' + id} onClick={() => setOpen(false)}><small>0{i + 1}</small>{label}<span>↗</span></a>)}
    </nav>}
  </header>;
}

function Hero() {
  const journey = useRef(null);
  const progress = useRef(0);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = journey.current;
      if (!el) return;
      const distance = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : Math.max(0, Math.min(1, -el.getBoundingClientRect().top / distance));
      progress.current = p;
      el.style.setProperty('--journey', String(p));
      el.dataset.travelling = p > .08 ? 'true' : 'false';
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.cancelAnimationFrame(frame);
    };
  }, []);
  return <section id="home" className="journey" ref={journey}><div className="hero">
    <div className="hero-scene" aria-hidden="true"><Scene progress={progress} /></div>
    <div className="hero-shade" />
    <div className="hero-copy">
      <h1>I build ideas,<br /><em>then bring them to life.</em></h1>
      <p className="hero-name">Ujjwal Singh</p>
      <p className="hero-role">Software engineer <span>/</span> Full stack developer</p>
      <a className="pill light" href="#work">See the work <span>↗</span></a>
    </div>
    <a className="scroll-cue" href="#work"><span>Scroll down</span><b>⌄</b></a>
    <div className="journey-progress" aria-hidden="true"><span>Exploring projects</span><i><b /></i></div>
  </div></section>;
}

function Work() {
  return <section id="work" className="work-section">
    <div className="section-intro"><span className="eyebrow">01 / Selected work</span><h2>Projects</h2></div>
    {projects.map((project, i) => <article className="project-stage" key={project.repo}>
      <div className="project-visual"><ProjectArt index={i} /></div>
      <div className="project-copy">
        <p className="eyebrow">{String(i + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</p>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <p className="project-stack">{project.stack}</p>
        <a className="pill" href={`https://github.com/ujjwalsingh1704/${project.repo}`} target="_blank" rel="noreferrer">View code <span>↗</span></a>
      </div>
    </article>)}
  </section>;
}

function About() {
  return <section id="about" className="about-section content-section">
    <span className="eyebrow">02 / About</span>
    <h2>Behind the code.</h2>
    <div className="about-grid"><div>
      <p className="lead">I’m Ujjwal, an aspiring software engineer building full stack applications and AI-powered tools.</p>
      <p>I’m pursuing a B.E. in Electronics and Communication at Nitte Meenakshi Institute of Technology, Bengaluru, with graduation expected in 2027.</p>
      <h3>Experience</h3><p>Full Stack Web Developer Intern at Kogniti Minds Private Limited · May–June 2025</p>
      <p>Developed web application features, integrated frontend components with backend APIs and worked with database operations.</p>
    </div><div className="skills-panel"><h3>Toolkit</h3>
      {['Java', 'JavaScript', 'Python', 'SQL', 'Spring Boot', 'React', 'Next.js', 'Node.js', 'PostgreSQL', 'MongoDB', 'Docker', 'Kubernetes'].map(skill => <span className="skill" key={skill}>{skill}</span>)}
      <h3>Highlights</h3><p>Paytm AI Ideathon finalist · Code Conspiracy Hackathon first place · 100+ LeetCode problems solved</p>
    </div></div>
  </section>;
}

function Contact() {
  return <footer id="contact" className="content-section contact-section">
    <span className="eyebrow">03 / Contact</span><h2>Let’s talk.</h2>
    <p>Have a project or opportunity in mind?</p>
    <div className="contact-links"><a className="pill light" href="mailto:maharishisingh1703@gmail.com">Email me ↗</a>
      <a className="pill" href="https://www.linkedin.com/in/ujjwal-singh-956153281/" target="_blank" rel="noreferrer">LinkedIn ↗</a>
      <a className="pill" href="https://github.com/ujjwalsingh1704" target="_blank" rel="noreferrer">GitHub ↗</a></div>
    <div className="footer-line"><span>© Ujjwal Singh · <a href="https://sketchfab.com/3d-models/tenhun-falling-spaceman-fanart-9fd80b6a259f41fd99e6f56eee686dc5" target="_blank" rel="noreferrer">Astronaut by wallmasterr, CC BY 4.0</a></span><a href="#home">Back to top ↑</a></div>
  </footer>;
}

export default function App() {
  return <><Header /><main><Hero /><Work /><About /></main><Contact /></>;
}
