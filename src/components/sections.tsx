import type { CSSProperties } from "react";
import SplitText from "./SplitText";
import TagSphere from "./TagSphere";
import WorkList from "./WorkList";
import Rota from "./Rota";
import { Clock, CopyEmail, Rotator, Typewriter } from "./widgets";
import SealOrbit from "./SealOrbit";
import { HeroScene } from "./three";
import FountainLazy from "./contact/FountainLazy";
import Coin from "./about/Coin";
import Manifesto from "./about/Manifesto";
import Triad from "./about/Triad";
import { toRoman } from "@/lib/roman";
import {
  fasti, learning, marqueeSkills, marqueeTaglines, profile, projects,
  socials, softSkills, stats, techOrbit, toolkit,
} from "@/lib/data";

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/* ---------- Nav ---------- */
export function Nav() {
  return (
    <header className="nav" id="nav">
      <a href="#top" className="nav__logo" data-magnetic>
        {profile.initials}<sup>©</sup>
      </a>
      <nav className="nav__links">
        <a href="#about">About</a>
        <a href="#experience">Experience</a>
        <a href="#skills">Skills</a>
        <a href="#work">Work</a>
      </nav>
      <div className="nav__time mono">
        <span className="dot" />
        <Clock />
        &nbsp;IST · India
      </div>
      <a href="#contact" className="btn-pill" data-magnetic>
        <span>Toss a coin</span>
      </a>
    </header>
  );
}

/* ---------- 01 Hero ---------- */
export function Hero() {
  return (
    <section className="hero">
      <div className="hero__blob" />
      <HeroScene />
      <p className="hero__eyebrow mono reveal">(I) — Portfolio · MMXXVI</p>

      <h1 className="hero__title" data-cursor="text">
        <span className="line"><SplitText text={profile.firstName} delay={350} /></span>
        <span className="line line--indent">
          <SplitText text={profile.lastName} delay={550} />
          <em className="serif hero__amp">&amp;co.</em>
        </span>
      </h1>

      <div className="hero__role reveal" style={d(200)}>
        <span className="mono">I&apos;m a</span>
        <Rotator words={profile.roles} />
      </div>

      <div className="hero__foot">
        <p className="hero__intro reveal" style={d(350)}>{profile.intro}</p>
        <a href="#about" className="badge" aria-label="Scroll to about section">
          <svg viewBox="0 0 200 200" aria-hidden="true">
            <defs>
              <path id="badgeCircle" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
            </defs>
            <text>
              <textPath href="#badgeCircle" textLength="485">
                open to work ✦ scroll to explore ✦ open to work ✦ scroll to explore ✦
              </textPath>
            </text>
          </svg>
          <span className="badge__arrow">↓</span>
        </a>
      </div>
    </section>
  );
}

/* ---------- Marquees ---------- */
export function Marquees() {
  const skills = (
    <span>
      {marqueeSkills.map((s) => (
        <span key={s} style={{ padding: 0 }}>
          {s} <em>✦</em>{" "}
        </span>
      ))}
    </span>
  );
  const tags = (
    <span>
      {marqueeTaglines.map((t) => (
        <span key={t} style={{ padding: 0 }}>
          <em>{t}</em> —{" "}
        </span>
      ))}
    </span>
  );
  return (
    <div className="marquees" id="marquees" aria-hidden="true">
      <div className="marquee marquee--red">
        <div className="marquee__track">{skills}{skills}</div>
      </div>
      <div className="marquee marquee--stone">
        <div className="marquee__track">{tags}{tags}</div>
      </div>
    </div>
  );
}

/* ---------- 02 About — "De Me" ---------- */
export function About() {
  return (
    <section className="section about" id="about">
      <header className="section__head">
        <span className="mono">(II)</span>
        <h2 className="section__title">
          <SplitText text="About" /> <em className="serif">me</em>
        </h2>
      </header>

      {/* coin portrait + scroll-scrubbed manifesto */}
      <div className="about__intro">
        <Coin />
        <Manifesto />
      </div>

      {/* Vitruvius' triad */}
      <Triad />

      {/* Fasti — the ledger */}
      <div className="fasti">
        <div className="fasti__head reveal">
          <span className="mono">At a glance</span>
          <h3>By the <em className="serif">numbers</em></h3>
        </div>

        <div className="fasti__stats">
          {stats.map((s, i) => (
            <div key={s.label} className="numerus reveal" style={{ "--d": `${i * 90}ms` } as CSSProperties} tabIndex={0}>
              <span className="numerus__roll">
                <span className="numerus__ar"><span data-count={s.value}>0</span>{s.suffix && <sup>{s.suffix}</sup>}</span>
                <span className="numerus__ro">{toRoman(s.value)}</span>
              </span>
              <span className="numerus__latin">{s.label}</span>
              <span className="numerus__cap">{s.caption}</span>
            </div>
          ))}
        </div>

        <dl className="ledger">
          <div className="ledger__row reveal">
            <dt>Status</dt>
            <dd><span className="dot" /> {profile.availability}</dd>
          </div>
          <div className="ledger__row reveal">
            <dt>Based in</dt>
            <dd>{fasti.domus}</dd>
          </div>
          <div className="ledger__row reveal">
            <dt>Learning</dt>
            <dd>Currently learning <em className="ledger__typer"><Typewriter phrases={learning} /></em></dd>
          </div>
          <div className="ledger__row reveal">
            <dt>Toolkit</dt>
            <dd className="chips">
              {toolkit.map((t) => <span key={t} className="chip" data-cursor="hover">{t}</span>)}
            </dd>
          </div>
          <div className="ledger__row reveal">
            <dt>Achievement</dt>
            <dd>{fasti.honores}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

/* ---------- 04 Skills ---------- */
export function Skills() {
  return (
    <section className="section" id="skills">
      <header className="section__head">
        <span className="mono">(IV)</span>
        <h2 className="section__title">
          <SplitText text="Skills" /> <em className="serif">&amp; craft</em>
        </h2>
      </header>

      <Rota />

      <div className="skills__lower">
        <div className="virtutes">
          <div className="virtutes__copy reveal">
            <span className="mono">Soft skills</span>
            <h3>Sealed <em className="serif">&amp;</em> certified</h3>
            <p>The qualities colleagues vouch for, circling the person behind them. Drag to spin the ring, or click a seal to bring it forward.</p>
          </div>
          <SealOrbit items={softSkills} />
        </div>

        <div className="orbit">
          <div className="orbit__copy reveal">
            <span className="mono">Tech stack · in 3D</span>
            <h3>Everything <em className="serif">in my</em> orbit</h3>
            <p>Hover to steer the globe, or grab it and give it a spin.</p>
          </div>
          <TagSphere tags={techOrbit} />
        </div>
      </div>
    </section>
  );
}

/* ---------- 05 Work ---------- */
export function Work() {
  return (
    <section className="section" id="work">
      <header className="section__head">
        <span className="mono">(V)</span>
        <h2 className="section__title">
          <SplitText text="Selected" /> <em className="serif">work</em>
        </h2>
      </header>
      <WorkList projects={projects} />
    </section>
  );
}

/* ---------- 06 Contact ---------- */
export function Contact() {
  return (
    <section className="contact" id="contact">
      <div className="contact__head">
        <div className="contact__copy">
          <p className="mono reveal">(VI) — Get in touch</p>
          <h2 className="contact__title">
            <SplitText text="Toss" /> <em className="serif">a</em> <SplitText text="coin." />
          </h2>
          <p className="contact__lede reveal">No forms — pick a coin, write a note, flick it into the fountain. I reply to every one.</p>
        </div>
        <div className="contact__reach">
          <CopyEmail email={profile.email} />
          <div className="socials reveal">
            {socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">{s.label} ↗</a>
            ))}
            <a href={profile.cvUrl} download>Résumé ↓</a>
          </div>
        </div>
      </div>
      <FountainLazy />
    </section>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <span>© MMXXVI {profile.firstName} {profile.lastName}</span>
      <span className="footer__vale"><em>Ave atque vale</em> — thanks for visiting</span>
      <a href="#top" className="footer__top">Back to top <b aria-hidden="true">↑</b></a>
    </footer>
  );
}
