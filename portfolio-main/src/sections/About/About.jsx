import { useEffect, useRef, useState, useCallback } from 'react'
import './About.css'

/* ── Star particle burst on hover ── */
const STAR_OUTLINE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2l2.4 7.2H22l-6 4.8 2.4 7.2L12 16.4l-6.4 4.8 2.4-7.2-6-4.8h7.6z"/></svg>`
const STAR_FILLED = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.2H22l-6 4.8 2.4 7.2L12 16.4l-6.4 4.8 2.4-7.2-6-4.8h7.6z"/></svg>`
const STAR_4PT = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/></svg>`
const STAR_4PT_OUTLINE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 0l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/></svg>`

const STAR_VARIANTS = [STAR_OUTLINE, STAR_FILLED, STAR_4PT, STAR_4PT_OUTLINE]

function spawnStarsAt(cx, cy) {
  const count = 10 + Math.floor(Math.random() * 6)
  for (let i = 0; i < count; i++) {
    const star = document.createElement('span')
    star.innerHTML = STAR_VARIANTS[Math.floor(Math.random() * STAR_VARIANTS.length)]
    star.className = 'about__star-particle'

    const size = 22 + Math.random() * 30
    const angle = Math.random() * Math.PI * 2
    const dist = 60 + Math.random() * 120
    const dx = Math.cos(angle) * dist
    const dy = Math.sin(angle) * dist
    const rot = Math.random() * 540 - 270
    const dur = 0.6 + Math.random() * 0.5

    star.style.cssText = `
      left:${cx}px;top:${cy}px;width:${size}px;height:${size}px;
      --dx:${dx}px;--dy:${dy}px;--rot:${rot}deg;
      animation:starBurst ${dur}s ease-out forwards;
    `
    document.body.appendChild(star)
    setTimeout(() => star.remove(), dur * 1000)
  }
}

function spawnStars(e) {
  const rect = e.currentTarget.getBoundingClientRect()
  spawnStarsAt(e.clientX || rect.left + rect.width / 2, e.clientY || rect.top + rect.height / 2)
}

const TOOLS_DEV = [
  { name: 'React',      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg' },
  { name: 'TypeScript', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg' },
  { name: 'Node.js',    icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg' },
  { name: 'Python',     icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg' },
  { name: 'AWS',        icon: '/logos/aws.svg' },
  { name: 'Docker',     icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg' },
]

const TOOLS_DESIGN = [
  { name: 'Figma',      icon: '/logos/figma.svg' },
  { name: 'Adobe CC',   icon: '/logos/adobe.svg' },
  { name: 'HTML5',      icon: '/logos/html5.svg' },
  { name: 'CSS3',       icon: '/logos/css3.svg' },
  { name: 'JavaScript', icon: '/logos/js.svg' },
  { name: 'Blender',    icon: '/logos/blender.svg' },
]

const EDU_LIST = [
  { school: 'Northeastern University, Boston', degree: 'Masters in Computer Software Engineering', year: '2024–Present' },
  { school: 'B.I.E.T, India', degree: 'B.E. in Mechanical Engineering', year: '2018–2022' },
  { school: 'Google UX Design Certificate', degree: 'Coursera', year: '2023' },
]

const ROLES_DETAIL = [
  { role: 'UI/UX Designer', desc: 'Crafting pixel-perfect interfaces with Figma, Adobe CC & Blender.' },
  { role: 'Front-End Developer', desc: 'React, TypeScript, Vite — fast, accessible web experiences.' },
  { role: 'Software Engineer', desc: 'Full-stack with Node.js, Python/FastAPI, REST APIs.' },
  { role: 'Cloud & DevOps Engineer', desc: 'AWS, Docker, Terraform, CI/CD pipelines.' },
  { role: 'Cybersecurity Engineer', desc: 'Secure auth, OWASP practices, threat modeling.' },
]

const CARDS = [
  {
    num: '01', title: 'Gagan CM', category: 'Chigateri Mahadeswara',
    brief: 'UI/UX Designer & Full-Stack Developer',
    overview: 'UI/UX Designer & Full-Stack Developer',
    tags: ['3+ Years Experience', 'MS @ Northeastern', 'Boston, MA'],
    description: 'Building intuitive digital experiences — from wireframe to production — while keeping security at the core.',
  },
  {
    num: '02', title: 'Design Skills', category: "I'm always developing my skills",
    brief: 'Figma · Adobe CC · Blender',
    overview: 'Crafting visual experiences that speak.',
    tags: ['Figma', 'Adobe CC', 'HTML5', 'CSS3', 'JavaScript', 'Blender'],
    description: 'UI/UX design from concept to prototype. Motion design, brand identity, and 3D with Blender.',
    tools: 'design',
  },
  {
    num: '03', title: 'Dev Stack', category: 'Full-Stack & Cloud Engineering',
    brief: 'React · TypeScript · AWS',
    overview: 'End-to-end engineering from idea to deploy.',
    tags: ['React', 'TypeScript', 'Node.js', 'Python', 'FastAPI', 'AWS', 'Docker', 'Terraform'],
    description: 'Full-stack apps with modern web tech. Cloud-native on AWS with Docker and Terraform.',
    tools: 'dev', hasGraph: true,
  },
  {
    num: '04', title: 'Education', category: 'Academic Background',
    brief: 'Northeastern · BIET · Google UX',
    overview: 'University student — 2nd semester of Masters.',
    tags: ['Computer Software Eng', 'Mechanical Eng', 'Google UX Cert'],
    hasEdu: true,
  },
  {
    num: '05', title: 'What I Do', category: 'Roles & Disciplines',
    brief: 'Design · Dev · Cloud · Security',
    overview: 'Wearing many hats — wearing them well.',
    tags: ['UI/UX Designer', 'Front-End Developer', 'Software Engineer', 'Cloud & DevOps', 'Cybersecurity'],
    hasRoles: true,
  },
  {
    num: '06', title: 'Connect', category: "Let's Work Together",
    brief: 'Open to opportunities',
    overview: 'Open to full-time, freelance & collaborations.',
    tags: ['Open To Work', 'Freelance', 'Full-Time', 'Remote'],
    hasConnect: true,
  },
]

const LANG_DATA = [
  { lang: 'React / TS', pct: 90, color: '#61DAFB' },
  { lang: 'Python',     pct: 80, color: '#3776AB' },
  { lang: 'Node.js',    pct: 75, color: '#68A063' },
  { lang: 'AWS',        pct: 65, color: '#FF9900' },
  { lang: 'Docker',     pct: 60, color: '#2496ED' },
  { lang: 'Terraform',  pct: 50, color: '#7B42BC' },
]

const CONNECT_LINKS = [
  { href: 'mailto:cm.g@northeastern.edu', icon: '/logos/mail 1.png', label: 'cm.g@northeastern.edu' },
  { href: 'https://linkedin.com/in/gagancm', icon: '/logos/linkedin 1.png', label: 'linkedin.com/in/gagancm' },
  { href: 'https://github.com/Gagancm', icon: '/logos/github.png', label: 'github.com/Gagancm' },
  { href: 'https://behance.net/gagancm', icon: '/logos/behance 1.png', label: 'behance.net/gagancm' },
]

function DetailContent({ card }) {
  return (
    <>
      {card.tools === 'design' && (
        <div className="about__detail-icons">
          {TOOLS_DESIGN.map(t => <img key={t.name} src={t.icon} alt={t.name} title={t.name} />)}
        </div>
      )}
      {card.tools === 'dev' && (
        <div className="about__detail-icons">
          {TOOLS_DEV.map(t => <img key={t.name} src={t.icon} alt={t.name} title={t.name} />)}
        </div>
      )}
      {card.overview && <p className="about__detail-overview">{card.overview}</p>}
      {card.tags && (
        <div className="about__detail-tags">
          {card.tags.map((t, i) => <span key={i}>{t}</span>)}
        </div>
      )}
      {card.description && <p className="about__detail-desc">{card.description}</p>}
      {card.hasGraph && (
        <div className="about__detail-graph">
          {LANG_DATA.map((item, i) => (
            <div key={i} className="about__detail-graph-row">
              <span className="about__detail-graph-label">{item.lang}</span>
              <div className="about__detail-graph-bar-bg">
                <div className="about__detail-graph-bar-fill" style={{ background: item.color, width: `${item.pct}%` }} />
              </div>
              <span className="about__detail-graph-pct">{item.pct}%</span>
            </div>
          ))}
        </div>
      )}
      {card.hasEdu && (
        <div className="about__detail-edu">
          {EDU_LIST.map((e, i) => (
            <div key={i} className="about__detail-edu-item">
              <span className="about__detail-edu-school">{e.school}</span>
              <span className="about__detail-edu-degree">{e.degree}</span>
              <span className="about__detail-edu-year">{e.year}</span>
            </div>
          ))}
        </div>
      )}
      {card.hasRoles && (
        <div className="about__detail-roles">
          {ROLES_DETAIL.map((r, i) => (
            <div key={i} className="about__detail-role">
              <span className="about__detail-role-title">{r.role}</span>
              <span className="about__detail-role-desc">{r.desc}</span>
            </div>
          ))}
        </div>
      )}
      {card.hasConnect && (
        <div className="about__detail-links">
          {CONNECT_LINKS.map((link, i) => (
            <a key={i} href={link.href} target={link.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="about__detail-link">
              <img src={link.icon} alt="" />
              {link.label}
            </a>
          ))}
        </div>
      )}
    </>
  )
}

function AboutRow({ card }) {
  const ref = useRef(null)
  const titleRef = useRef(null)
  const [revealed, setRevealed] = useState(false)
  const hasTriggered = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setRevealed(true)
      },
      { rootMargin: '-15% 0px -35% 0px', threshold: 0 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  // Spawn stars when wipe reveal triggers
  useEffect(() => {
    if (revealed && !hasTriggered.current && titleRef.current) {
      hasTriggered.current = true
      // Delay to match wipe animation midpoint
      setTimeout(() => {
        const rect = titleRef.current.getBoundingClientRect()
        spawnStarsAt(rect.left + rect.width / 2, rect.top + rect.height / 2)
      }, 400)
    }
  }, [revealed])

  const detailCell = (
    <div className={`about__cell about__cell--detail ${revealed ? 'about__cell--revealed' : ''}`} key="detail">
      <div className="about__cell-detail-content">
        <DetailContent card={card} />
      </div>
    </div>
  )

  // Col 1 always blank (behind character). Zig-zag detail between col 2 & col 3.
  // Even (0,2,4): [blank] [info] [BLACK]
  // Odd  (1,3,5): [blank] [BLACK] [info]
  const infoCell = (
    <div className="about__cell about__cell--info" key="info">
      <span className="about__cell-num">{card.num}</span>
      <span className="about__cell-title" ref={titleRef} onMouseEnter={spawnStars}>{card.title}</span>
      <span className="about__cell-cat">{card.category}</span>
      <span className="about__cell-brief">{card.brief}</span>
    </div>
  )

  const cells = card.index % 2 === 0
    ? [<div className="about__cell about__cell--blank" key="blank" />, infoCell, detailCell, <div className="about__cell about__cell--end" key="end" />]
    : [<div className="about__cell about__cell--blank" key="blank" />, detailCell, infoCell, <div className="about__cell about__cell--end" key="end" />]

  return (
    <div ref={ref} className={`about__row ${revealed ? 'about__row--revealed' : ''}`}>
      {cells}
    </div>
  )
}

export default function About() {
  const sectionRef = useRef(null)

  return (
    <section className="about" id="about" aria-label="About" ref={sectionRef}>
      {/* Character overlays column 1 */}
      <div className="about__character" aria-hidden="true">
        <div className="about__character-inner">
          <img src="/about-character.webp" alt="" className="about__character__img" decoding="async" />
        </div>
      </div>

      {/* Full-width 3-column grid */}
      <div className="about__grid">
        {/* Empty top row */}
        <div className="about__row about__row--empty">
          <div className="about__cell about__cell--blank" />
          <div className="about__cell" />
          <div className="about__cell" />
          <div className="about__cell about__cell--end" />
        </div>
        {CARDS.map((card, i) => (
          <AboutRow key={i} card={{ ...card, index: i }} />
        ))}
        {/* Empty bottom row */}
        <div className="about__row about__row--empty">
          <div className="about__cell about__cell--blank" />
          <div className="about__cell" />
          <div className="about__cell" />
          <div className="about__cell about__cell--end" />
        </div>
      </div>
    </section>
  )
}
