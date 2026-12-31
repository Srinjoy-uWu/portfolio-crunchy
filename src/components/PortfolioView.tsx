import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowLeft,
  ArrowUpRight,
  Box,
  ChevronDown,
  Compass,
  Mail,
  Send,
} from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { allCityLandmarks } from '../content/districts';
import type { DistrictId } from '../content/districts';
import {
  aspirations,
  certifications,
  educationEntries,
  experienceEntries,
  freelanceLinks,
  skillGroups,
  socialLinks,
  spokenLanguages,
} from '../content/portfolioData';
import { profile } from '../content/profile';
import type { AppMode, TimeOfDay } from '../content/profile';
import { projects } from '../content/projects';
import { InviteParticles } from './InviteParticles';
import { LocationMapCard } from './LocationMapCard';
import { MusicToggle } from './MusicToggle';
import { TimeOfDayToggle } from './TimeOfDayToggle';
import type { MusicTrackId } from '../utils/ambientAudio';
import { sendContactMessage, trackEvent } from '../utils/telemetry';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const Showcase3DModal = lazy(() => import('./Showcase3DModal'));

const NAV_SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'education', label: 'Education' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'resume', label: 'Resume' },
  { id: 'contact', label: 'Contact' },
] as const;

interface PortfolioViewProps {
  timeOfDay: TimeOfDay;
  onTimeChange: (next: TimeOfDay) => void;
  musicTrack: MusicTrackId;
  onMusicChange: (next: MusicTrackId) => void;
  onNavigate: (next: AppMode, district?: DistrictId) => void;
}

const CATEGORIES = [
  'All',
  'AI & Machine Learning',
  'Software & Applications',
  'Engineering & Robotics',
  'Hackathons & Experiments',
] as const;

export function PortfolioView({
  timeOfDay,
  onTimeChange,
  musicTrack,
  onMusicChange,
  onNavigate,
}: PortfolioViewProps) {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const motifSlowRef = useRef<HTMLDivElement | null>(null);
  const motifFastRef = useRef<HTMLDivElement | null>(null);
  const [filter, setFilter] = useState<string>('All');
  const [inspectProjectId, setInspectProjectId] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>('about');
  const [scrolled, setScrolled] = useState(false);
  const [isNarrow, setIsNarrow] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 420 : false
  );

  // Track narrow phone width so the header never clips Day/Dusk/Night at 320px
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 420px)');
    const sync = () => setIsNarrow(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Track scroll depth to collapse Postcard / Explore World to crisp icons
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 90);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll-spy for crisp active underline + focus dimming of off-center sections
  useEffect(() => {
    const sections = NAV_SECTIONS.map(({ id }) => document.getElementById(id)).filter(
      Boolean
    ) as HTMLElement[];

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            setActiveSection(el.id);
            el.classList.add('is-in-focus');
            el.classList.remove('is-out-focus');
          } else {
            el.classList.remove('is-in-focus');
            el.classList.add('is-out-focus');
          }
        }
      },
      { rootMargin: '-18% 0px -22% 0px', threshold: 0.1 }
    );
    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Choreographed GSAP entrance + reading progress hairline + parallax cultural motifs
  useGSAP(
    () => {
      const prefersReduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
      if (prefersReduced) return;

      if (progressRef.current) {
        gsap.to(progressRef.current, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: pageRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.2,
          },
        });
      }

      if (motifSlowRef.current) {
        gsap.to(motifSlowRef.current, {
          y: -110,
          rotation: 10,
          ease: 'none',
          scrollTrigger: {
            trigger: pageRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.6,
          },
        });
      }

      if (motifFastRef.current) {
        gsap.to(motifFastRef.current, {
          y: -210,
          rotation: -14,
          ease: 'none',
          scrollTrigger: {
            trigger: pageRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.4,
          },
        });
      }

      gsap.fromTo(
        '.folio-hero > *',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );

      gsap.utils.toArray<HTMLElement>('.folio-section').forEach((sec) => {
        gsap.fromTo(
          sec,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: sec,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });
    },
    { scope: pageRef }
  );

  // Accessible Contact Form state (client validation — ready for serverless email endpoint)
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [intent, setIntent] = useState<'contact' | 'freelance'>('contact');
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{ kind: 'success' | 'demo' | 'error'; text: string } | null>(null);
  const [contactHighlighted, setContactHighlighted] = useState(false);
  const [contactInView, setContactInView] = useState(false);
  const [profilesOpen, setProfilesOpen] = useState(false);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  // Trigger staggered warm glow on GitHub / LinkedIn / Email when #contact enters view
  useEffect(() => {
    const el = document.getElementById('contact');
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setContactInView(true);
      },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const focusContactForm = (prefill?: string) => {
    setIntent(prefill ? 'freelance' : 'contact');
    if (prefill && !message.trim()) setMessage(prefill);
    setContactHighlighted(true);
    nameInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 320);
    window.setTimeout(() => setContactHighlighted(false), 2200);
  };

  const bazaarLandmark =
    allCityLandmarks.find((l) => l.districtId === 'bazaar') ?? allCityLandmarks[0];

  const visibleProjects =
    filter === 'All' ? projects : projects.filter((p) => p.category === filter);

  const handleContactSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: { name?: string; email?: string; message?: string } = {};
    if (!name.trim()) nextErrors.name = 'Please enter your name so I know who to reply to.';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = 'Please enter a valid email address (for example, you@example.com).';
    }
    if (message.trim().length < 10) {
      nextErrors.message = 'Please add a short message of at least 10 characters.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    setSubmitStatus(null);
    const result = await sendContactMessage({
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
      intent,
      website: honeypot,
    });
    setSubmitting(false);

    if (!result.ok) {
      setSubmitStatus({ kind: 'error', text: result.error || 'Could not send message.' });
      return;
    }

    if (result.mode === 'unconfigured') {
      setSubmitStatus({
        kind: 'demo',
        text: 'Validation passed! Connect VITE_API_URL to your Render FastAPI service to store & email submissions live.',
      });
    } else {
      setSubmitStatus({
        kind: 'success',
        text: 'Message received — thank you for reaching out! I’ll reply to your email soon.',
      });
      setName('');
      setEmail('');
      setMessage('');
    }
  };

  return (
    <div ref={pageRef} className="folio-page">
      {/* Editorial Parallax Cultural Print Backdrop (Portfolio Page Only) */}
      <div className="folio-cultural-bg" aria-hidden="true">
        <div className="folio-jali-grid" />
        <div className="folio-motif-border-left" />
        <div className="folio-motif-border-right" />

        <div ref={motifSlowRef} className="folio-motif-layer">
          {/* Bengal Terracotta Scalloped Heritage Arch Engraving */}
          <svg
            className="folio-arch-watermark folio-arch-top-right"
            viewBox="0 0 320 420"
            fill="none"
          >
            <rect x="18" y="18" width="284" height="384" stroke="currentColor" strokeWidth="1.2" />
            <rect x="28" y="28" width="264" height="364" stroke="currentColor" strokeWidth="0.7" strokeDasharray="4 4" />
            <path
              d="M62 392 V188 C62 128 110 104 128 84 C142 68 152 54 160 44 C168 54 178 68 192 84 C210 104 258 128 258 188 V392"
              stroke="currentColor"
              strokeWidth="1.4"
            />
            <path
              d="M80 392 V194 C80 144 118 122 136 102 C148 88 154 78 160 68 C166 78 172 88 184 102 C202 122 240 144 240 194 V392"
              stroke="currentColor"
              strokeWidth="0.9"
            />
            <circle cx="160" cy="148" r="22" stroke="currentColor" strokeWidth="0.9" />
            <path d="M160 120 V176 M132 148 H188" stroke="currentColor" strokeWidth="0.6" />
            {Array.from({ length: 7 }).map((_, i) => (
              <rect
                key={i}
                x={62 + i * 32}
                y={336}
                width={20}
                height={34}
                rx={10}
                stroke="currentColor"
                strokeWidth="0.7"
              />
            ))}
          </svg>
        </div>

        <div ref={motifFastRef} className="folio-motif-layer">
          {/* Heritage Jali Arch Window Frame */}
          <svg
            className="folio-arch-watermark folio-arch-mid-left"
            viewBox="0 0 300 380"
            fill="none"
          >
            <path
              d="M36 350 V160 C36 96 96 68 150 28 C204 68 264 96 264 160 V350 Z"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <path
              d="M54 336 V166 C54 112 104 88 150 52 C196 88 246 112 246 166 V336 Z"
              stroke="currentColor"
              strokeWidth="0.8"
            />
            {Array.from({ length: 5 }).map((_, r) =>
              Array.from({ length: 3 }).map((__, c) => (
                <path
                  key={`${r}-${c}`}
                  d={`M${96 + c * 42} ${150 + r * 36} L${108 + c * 42} ${164 + r * 36} L${96 + c * 42} ${178 + r * 36} L${84 + c * 42} ${164 + r * 36} Z`}
                  stroke="currentColor"
                  strokeWidth="0.7"
                />
              ))
            )}
          </svg>

          {/* Subtle Archival Lotus Seal Engraving */}
          <svg
            className="folio-arch-watermark folio-lotus-bottom"
            viewBox="0 0 280 220"
            fill="none"
          >
            <path
              d="M140 28 C162 66 174 102 140 162 C106 102 118 66 140 28 Z"
              stroke="currentColor"
              strokeWidth="1.1"
            />
            <path
              d="M140 162 C98 140 66 102 58 58 C94 64 126 98 140 162 Z"
              stroke="currentColor"
              strokeWidth="1"
            />
            <path
              d="M140 162 C182 140 214 102 222 58 C186 64 154 98 140 162 Z"
              stroke="currentColor"
              strokeWidth="1"
            />
            <path
              d="M140 162 C82 162 34 140 18 110 C56 104 104 122 140 162 Z"
              stroke="currentColor"
              strokeWidth="0.9"
            />
            <path
              d="M140 162 C198 162 246 140 262 110 C224 104 176 122 140 162 Z"
              stroke="currentColor"
              strokeWidth="0.9"
            />
            <line x1="24" y1="184" x2="256" y2="184" stroke="currentColor" strokeWidth="1" strokeDasharray="5 5" />
            <circle cx="140" cy="184" r="4" fill="currentColor" />
          </svg>
        </div>
      </div>

      {/* Subtle top & bottom viewport fade masks — top fade appears ONLY after scrolling */}
      <div
        className={`folio-edge-fade folio-edge-fade-top ${scrolled ? 'is-visible' : ''}`}
        aria-hidden="true"
      />
      <div className="folio-edge-fade folio-edge-fade-bottom" aria-hidden="true" />

      {/* Fixed Reactive Glass Editorial Header — Collapses action buttons smoothly on scroll */}
      <header className={`folio-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="folio-header-inner">
          <div className="folio-brand-row">
            <button
              type="button"
              className="hud-btn"
              title="Back to Postcard"
              aria-label="Back to Postcard"
              onClick={() => onNavigate('entry')}
            >
              <ArrowLeft size={16} />
              <span className="folio-btn-label">Postcard</span>
            </button>
            <button
              type="button"
              className="hud-btn hud-btn-primary"
              title="Explore 2.5D World"
              aria-label="Explore 2.5D World"
              onClick={() => onNavigate('world', 'main-street')}
            >
              <Compass size={16} />
              <span className="folio-btn-label">Explore World</span>
            </button>
          </div>

          <nav className="folio-nav-links" aria-label="Portfolio sections">
            {NAV_SECTIONS.map((sec) => (
              <a
                key={sec.id}
                className={`folio-nav-link ${activeSection === sec.id ? 'is-active' : ''}`}
                href={`#${sec.id}`}
              >
                {sec.label}
              </a>
            ))}
          </nav>

          <div className="control-cluster">
            <MusicToggle value={musicTrack} onChange={onMusicChange} />
            <TimeOfDayToggle
              value={timeOfDay}
              onChange={onTimeChange}
              compact={scrolled || isNarrow}
            />
          </div>
        </div>
        <div ref={progressRef} className="folio-scroll-progress" aria-hidden="true" />
      </header>

      <main className="folio-main">
        {/* 00 — Editorial Hero */}
        <section className="folio-hero" aria-label="Introduction">
          <div>
            <p className="folio-eyebrow">Editorial Archive · Dual-Mode Portfolio</p>
            <h1 className="folio-title">{profile.brandName}</h1>
            <p className="folio-lead">
              <strong>{profile.penName}</strong> · Based at <strong>{profile.locationLine}</strong>.
              Building software, exploring AI/ML, and crafting interactive web experiences.
            </p>
            <div className="folio-hero-ctas">
              <a className="btn btn-primary" href="#projects">
                <Box size={17} />
                <span>View Projects</span>
              </a>
              <a className="btn btn-secondary-light" href="#contact">
                <Mail size={17} />
                <span>Contact</span>
              </a>
            </div>
          </div>

          <aside className="folio-hero-card" aria-label="Quick details">
            <div className="folio-meta-row">
              <span className="folio-meta-key">Alias</span>
              <span className="folio-meta-val">{profile.penName}</span>
            </div>
            <div className="folio-meta-row">
              <span className="folio-meta-key">Current Address</span>
              <span className="folio-meta-val">{profile.locationLine}</span>
            </div>
            <div className="folio-meta-row">
              <span className="folio-meta-key">Focus Areas</span>
              <span className="folio-meta-val">Software · AI/ML · Robotics</span>
            </div>
            <div className="folio-meta-row">
              <span className="folio-meta-key">Sections</span>
              <span className="folio-meta-val">Projects · Career · Life · Aspirations</span>
            </div>
          </aside>
        </section>

        {/* 01 — About */}
        <section id="about" className="folio-section">
          <div className="folio-section-head">
            <div>
              <span className="folio-section-num">01 / About</span>
              <h2 className="folio-section-title">Confused about life</h2>
            </div>
            <button
              type="button"
              className="btn btn-secondary-light"
              onClick={() => onNavigate('world', 'adda')}
            >
              <span>Open in World</span>
              <ArrowUpRight size={16} />
            </button>
          </div>
          <p className="folio-body-copy">{profile.aboutBody}</p>
        </section>

        {/* 02 — Education & Experience */}
        <section id="education" className="folio-section">
          <div className="folio-section-head">
            <div>
              <span className="folio-section-num">02 / Education &amp; Roles</span>
              <h2 className="folio-section-title">Academic Journey &amp; Leadership</h2>
            </div>
            <button
              type="button"
              className="btn btn-secondary-light"
              onClick={() => onNavigate('world', 'bhagalpur-para')}
            >
              <span>Visit Campus</span>
              <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="folio-edu-list">
            {educationEntries.map((edu) => (
              <article key={edu.id} className="folio-edu-item">
                <div>
                  <h3 className="folio-edu-name">{edu.institution}</h3>
                  <p className="folio-edu-program">{edu.program}</p>
                  <p className="folio-edu-note">
                    {edu.location} · {edu.period} · <strong>{edu.grade}</strong>
                  </p>
                </div>
                <span
                  className={`folio-badge ${
                    edu.status === 'Current'
                      ? 'folio-badge-current'
                      : 'folio-badge-placeholder'
                  }`}
                >
                  {edu.status}
                </span>
              </article>
            ))}
          </div>

          <h3 className="folio-section-title" style={{ fontSize: '1.35rem', marginTop: 32, marginBottom: 12 }}>
            Clubs &amp; Experience
          </h3>
          <div className="folio-compact-grid">
            {experienceEntries.map((exp) => (
              <article key={exp.id} className="folio-compact-item">
                <div className="folio-compact-head">
                  <h4 className="folio-compact-title">{exp.org}</h4>
                  <span className="folio-compact-meta mono-data">{exp.period}</span>
                </div>
                <p className="folio-compact-sub">{exp.role}</p>
              </article>
            ))}
          </div>

          <h3 className="folio-section-title" style={{ fontSize: '1.35rem', marginTop: 32, marginBottom: 12 }}>
            Achievements &amp; Certifications
          </h3>
          <div className="folio-compact-grid">
            {certifications.map((cert) => (
              <article key={cert.id} className="folio-compact-item">
                <div className="folio-compact-head">
                  <h4 className="folio-compact-title">{cert.title}</h4>
                </div>
                <p className="folio-compact-sub">
                  {cert.issuer} · {cert.meta}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* 03 — Projects */}
        <section id="projects" className="folio-section">
          <div className="folio-section-head">
            <div>
              <span className="folio-section-num">03 / Projects</span>
              <h2 className="folio-section-title">Selected Works</h2>
            </div>
            <div className="folio-filter-row" role="tablist" aria-label="Filter projects">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={filter === cat}
                  className={`folio-filter-btn ${filter === cat ? 'is-active' : ''}`}
                  onClick={() => setFilter(cat)}
                >
                  {cat === 'All' ? 'All' : cat.split(' & ')[0]}
                </button>
              ))}
            </div>
          </div>

          <p className="folio-body-copy" style={{ marginBottom: 24, fontSize: '0.94rem' }}>
            {profile.projectsAiNote}
          </p>

          <div className="folio-project-grid">
            {visibleProjects.map((proj) => (
              <article key={proj.id} className="folio-project-card">
                <div>
                  <div
                    className="folio-project-swatch"
                    style={{ background: proj.boxColor }}
                    aria-hidden="true"
                  />
                  <span className="folio-project-cat">{proj.category}</span>
                  <h3 className="folio-project-name">{proj.name}</h3>
                  <p className="folio-project-summary">{proj.summary}</p>
                  <div className="folio-tech-row">
                    {proj.technologies.map((tech) => (
                      <span key={tech} className="folio-tech-chip">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="folio-project-footer">
                  <span className="folio-badge folio-badge-placeholder">
                    {proj.status}
                  </span>
                  <button
                    type="button"
                    className="btn btn-secondary-light"
                    style={{ minHeight: 38, padding: '0 14px', fontSize: '0.86rem' }}
                    onClick={() => setInspectProjectId(proj.id)}
                  >
                    <Box size={15} />
                    <span>Inspect</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 04 — Skills */}
        <section id="skills" className="folio-section">
          <div className="folio-section-head">
            <div>
              <span className="folio-section-num">04 / Skills &amp; Technologies</span>
              <h2 className="folio-section-title">A lot to learn yet</h2>
            </div>
          </div>

          <div className="folio-skills-grid">
            {skillGroups.map((group) => (
              <article key={group.id} className="folio-skill-card">
                <span className="folio-skill-tier">{group.tier}</span>
                <h3 className="folio-skill-title">{group.label}</h3>
                <ul className="folio-skill-list">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <p className="folio-body-copy" style={{ marginTop: 28, fontSize: '0.94rem' }}>
            <strong>Languages:</strong>{' '}
            {spokenLanguages.map((l) => `${l.language} (${l.level})`).join(' · ')}
          </p>
        </section>

        {/* 05 — Resume */}
        <section id="resume" className="folio-section">
          <div className="folio-resume-card">
            <div>
              <span className="folio-eyebrow" style={{ color: '#D5B778' }}>
                05 / Resume
              </span>
              <h2 className="folio-resume-title">Curriculum Vitae</h2>
              <p className="folio-resume-copy">
                Single-page ATS-friendly resume featuring education, projects, campus leadership,
                achievements, skills, and certifications (public copy without phone number).
              </p>
            </div>
            <div className="folio-hero-ctas" style={{ marginTop: 0 }}>
              <a
                className="btn btn-primary"
                href="/assets/resume.pdf"
                target="_blank"
                rel="noreferrer"
              >
                <ArrowUpRight size={17} />
                <span>View Resume</span>
              </a>
              <a
                className="btn btn-secondary-dark"
                href="/assets/resume.pdf"
                download="Srinjoy_Das_Resume.pdf"
                onClick={() => trackEvent('resume_download', 'pdf')}
              >
                <Box size={17} />
                <span>Download PDF</span>
              </a>
            </div>
          </div>
        </section>

        {/* 06 — Future Aspirations */}
        <section className="folio-section">
          <div className="folio-section-head">
            <div>
              <span className="folio-section-num">06 / Riverfront Direction</span>
              <h2 className="folio-section-title">Aspirations &amp; Next Chapters</h2>
            </div>
            <button
              type="button"
              className="btn btn-secondary-light"
              onClick={() => onNavigate('world', 'riverfront')}
            >
              <span>Open Aspirations</span>
              <ArrowUpRight size={16} />
            </button>
          </div>
          <p className="folio-body-copy">
            Long-term directions — explicitly marked as goals rather than completed milestones:
          </p>
          <ul className="folio-aspirations">
            {aspirations.map((goal) => (
              <li key={goal}>{goal}</li>
            ))}
          </ul>
        </section>

        {/* 07 — Contact */}
        <section id="contact" className="folio-section">
          {/* Warm animated closing prompt with fluid firefly particles */}
          <div className="folio-contact-invite">
            <InviteParticles />
            <div className="folio-invite-copy">
              <span className="folio-invite-kicker">
                <span className="folio-invite-dot" aria-hidden="true" />
                07 / End of the Folio
              </span>
              <h2 className="folio-invite-title">Did you like the website?</h2>
              <p className="folio-invite-sub">
                Want to collaborate, hire me, or commission a project? Drop me a note — I’m open to freelance &amp; engineering work.
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, position: 'relative', zIndex: 1 }}>
              <button
                type="button"
                className="btn btn-primary folio-invite-btn"
                onClick={() => focusContactForm()}
              >
                <span>Contact Me</span>
                <ArrowUpRight size={17} />
              </button>
              <button
                type="button"
                className="btn btn-secondary-dark folio-invite-btn"
                onClick={() =>
                  focusContactForm(
                    'Hi Srinjoy, I’d like to discuss a freelance project / opportunity.'
                  )
                }
              >
                <span>Hire for Freelance</span>
                <ArrowUpRight size={17} />
              </button>
            </div>
          </div>

          <div className="folio-contact-grid">
            <div>
              <p className="folio-body-copy">
                Connect via verified social profiles below, or send a note through the form.
                The form validates cleanly on the client and is ready to wire to a serverless
                email endpoint with rate limiting before launch.
              </p>
              <div className="folio-social-list">
                {socialLinks.map((link, idx) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target={link.url.startsWith('http') ? '_blank' : undefined}
                    rel={link.url.startsWith('http') ? 'noreferrer' : undefined}
                    className={`folio-social-item ${contactInView ? 'is-glowing' : ''}`}
                    style={{ animationDelay: `${Math.min(idx, 4) * 0.2 + 0.15}s`, textDecoration: 'none', color: 'inherit' }}
                  >
                    <div>
                      <strong>{link.label}</strong>
                      <div style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                        {link.handle}
                      </div>
                    </div>
                    {link.id === 'email' ? (
                      <Mail size={16} color="var(--accent)" aria-hidden="true" />
                    ) : (
                      <ArrowUpRight size={16} color="var(--accent)" aria-hidden="true" />
                    )}
                  </a>
                ))}

                {/* Expandable Freelance Profiles Accordion */}
                <div className="folio-expand-card">
                  <button
                    type="button"
                    className="folio-expand-trigger"
                    aria-expanded={profilesOpen}
                    onClick={() => setProfilesOpen((o) => !o)}
                  >
                    <div>
                      <strong>Freelance Profiles</strong>
                      <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                        Freelance India Club · Freelancer
                      </div>
                    </div>
                    <ChevronDown
                      size={18}
                      className={`folio-expand-chevron ${profilesOpen ? 'is-open' : ''}`}
                      aria-hidden="true"
                    />
                  </button>

                  <div className={`folio-expand-body ${profilesOpen ? 'is-open' : ''}`}>
                    <div className="folio-expand-inner">
                      {freelanceLinks.map((link) => (
                        <a
                          key={link.id}
                          href={link.url}
                          target="_blank"
                          rel="noreferrer"
                          className="folio-social-item"
                          style={{ textDecoration: 'none', color: 'inherit' }}
                        >
                          <div>
                            <strong>{link.label}</strong>
                            <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                              {link.handle}
                            </div>
                          </div>
                          <ArrowUpRight size={16} color="var(--accent)" aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <form
                className={`folio-form ${contactHighlighted ? 'is-highlighted' : ''}`}
                onSubmit={handleContactSubmit}
                noValidate
              >
              <div className="folio-field">
                <label className="folio-label" htmlFor="contact-name">
                  Name
                </label>
                <input
                  ref={nameInputRef}
                  id="contact-name"
                  className="folio-input"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                />
                {errors.name && <p className="folio-field-error">{errors.name}</p>}
              </div>

              <div className="folio-field">
                <label className="folio-label" htmlFor="contact-email">
                  Email
                </label>
                <input
                  id="contact-email"
                  className="folio-input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
                {errors.email && <p className="folio-field-error">{errors.email}</p>}
              </div>

              <div className="folio-field">
                <label className="folio-label" htmlFor="contact-message">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  className="folio-textarea"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write a quick note about a project, opportunity, or idea…"
                />
                {errors.message && <p className="folio-field-error">{errors.message}</p>}
              </div>

                {/* Invisible honeypot field against automated spam bots */}
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="sr-only"
                  aria-hidden="true"
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary"
                  style={{ alignSelf: 'flex-start', opacity: submitting ? 0.72 : 1 }}
                >
                  <Send size={16} />
                  <span>{submitting ? 'Sending…' : 'Send Message'}</span>
                </button>

                {submitStatus && (
                  <p
                    className={
                      submitStatus.kind === 'error'
                        ? 'folio-field-error'
                        : 'folio-form-notice'
                    }
                    role="status"
                  >
                    {submitStatus.text}
                  </p>
                )}
              </form>

              <LocationMapCard />
            </div>
          </div>
        </section>

        <footer
          style={{
            padding: '28px 0 8px',
            borderTop: '1px solid var(--rule-paper)',
            textAlign: 'center',
            fontSize: '0.88rem',
            color: 'var(--ink-secondary)',
          }}
        >
          <div>{profile.footerColophon}</div>
          <div style={{ marginTop: 6, fontSize: '0.78rem', opacity: 0.78 }}>
            Optional anonymous usage events only when backend is connected — no ads or personal trackers.
          </div>
        </footer>
      </main>

      {inspectProjectId && (
        <Suspense
          fallback={
            <div className="showcase-backdrop" role="status">
              <div className="hud-btn hud-btn-primary">Loading showcase…</div>
            </div>
          }
        >
          <Showcase3DModal
            landmark={bazaarLandmark}
            initialProjectId={inspectProjectId}
            onClose={() => setInspectProjectId(null)}
            onOpenPortfolio={() => setInspectProjectId(null)}
          />
        </Suspense>
      )}
    </div>
  );
}
