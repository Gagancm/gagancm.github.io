import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion'
import './About.css'

const TOOLS_DEV = [
  { name: 'React',      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg' },
  { name: 'TypeScript', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg' },
  { name: 'Node.js',    icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg' },
  { name: 'Python',     icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg' },
  { name: 'AWS',        icon: '/aws.svg' },
  { name: 'Docker',     icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg' },
]

const TOOLS_DESIGN = [
  { name: 'Figma',      icon: '/figma.svg' },
  { name: 'Adobe CC',   icon: '/adobe.svg' },
  { name: 'HTML5',      icon: '/html5.svg' },
  { name: 'CSS3',       icon: '/css3.svg' },
  { name: 'JavaScript', icon: '/js.svg' },
  { name: 'Blender',    icon: '/blender.svg' },
]

const EDU_LIST = [
  { school: 'Northeastern University, Boston', degree: 'Masters in Computer Software Engineering', year: '2024–Present' },
  { school: 'B.I.E.T, India', degree: 'B.E. in Mechanical Engineering', year: '2018–2022' },
  { school: 'Google UX Design Certificate', degree: 'Coursera', year: '2023' },
]

const ROLES_DETAIL = [
  { role: 'UI/UX Designer', desc: 'Crafting pixel-perfect interfaces with Figma, Adobe CC & Blender. From wireframes to prototypes to production.' },
  { role: 'Front-End Developer', desc: 'React, TypeScript, Vite — building fast, accessible, and visually polished web experiences.' },
  { role: 'Software Engineer', desc: 'Full-stack with Node.js, Python/FastAPI, REST APIs and relational databases.' },
  { role: 'Cloud & DevOps', desc: 'AWS, Docker, Terraform, CI/CD pipelines — shipping reliably to production.' },
  { role: 'Cybersecurity', desc: 'Security-first mindset: secure authentication, OWASP practices, threat modeling.' },
]

const cardVariants = {
  hidden: { y: '100%', opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] }
  }
}

const expandVariants = {
  collapsed: { height: 0, opacity: 0 },
  expanded: {
    height: 'auto',
    opacity: 1,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
  }
}

function ShowcaseCard({
  index,
  className,
  style,
  title,
  category,
  overview,
  tags,
  description,
  hasImage,
  showDevTools,
  showDesignTools,
  showConnectIcons,
  children,
  open,
  onToggle,
  cardRef,
  elRef,
}) {
  const [chevHover, setChevHover] = useState(false)
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          obs.disconnect()
        }
      },
      { threshold: 0.15 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const handleRootRef = (node) => {
    ref.current = node
    if (elRef) elRef.current = node
    if (cardRef) cardRef.current = node
  }

  return (
    <motion.div
      ref={handleRootRef}
      className={`about__card ${className || ''} ${open ? 'about__card--open' : ''}`}
      style={style}
      initial="hidden"
      animate={visible ? 'visible' : 'hidden'}
      variants={cardVariants}
      custom={index}
    >
      {hasImage && (
        <div className="about__card-img-wrap">
          <div className="about__card-img">
            <div className="about__card-img-inner" />
            <div className="about__card-img-label">
              <span className="about__card-img-title">{title}</span>
              <span className="about__card-img-cat">{category}</span>
            </div>
          </div>
        </div>
      )}

      {!hasImage && (
        <div className={`about__card-header${!showConnectIcons && !showDevTools && !showDesignTools ? ' about__card-header--compact' : ''}`}>
          {showConnectIcons && (
            <div className="about__card-connect-icons">
              <img src="/mail 1.png" alt="Email" className="about__card-connect-icon" />
              <img src="/linkedin 1.png" alt="LinkedIn" className="about__card-connect-icon" />
              <img src="/github.png" alt="GitHub" className="about__card-connect-icon" />
              <img src="/behance 1.png" alt="Behance" className="about__card-connect-icon" />
            </div>
          )}
          {showDevTools && (
            <div className="about__card-tool-icons">
              {TOOLS_DEV.map(t => (
                <img key={t.name} src={t.icon} alt={t.name} className="about__card-tool-icon" title={t.name} />
              ))}
            </div>
          )}
          {showDesignTools && (
            <div className="about__card-tool-icons">
              {TOOLS_DESIGN.map(t => (
                <img key={t.name} src={t.icon} alt={t.name} className="about__card-tool-icon" title={t.name} />
              ))}
            </div>
          )}
          <span className="about__card-img-title">{title}</span>
          <span className="about__card-img-cat">{category}</span>
        </div>
      )}

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className="about__card-details"
            key="details"
            initial="collapsed"
            animate="expanded"
            exit="collapsed"
            variants={expandVariants}
            style={{ overflow: 'hidden' }}
          >
            <div className="about__card-details-inner">
              {overview && <p className="about__card-overview">{overview}</p>}
              {tags && (
                <div className="about__card-tags">
                  {tags.map((t, i) => (
                    <motion.span
                      key={i}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 + i * 0.04, duration: 0.3, ease: 'easeOut' }}
                    >
                      {t}
                    </motion.span>
                  ))}
                </div>
              )}
              {description && (
                <motion.p
                  className="about__card-desc"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.35, ease: 'easeOut' }}
                >
                  {description}
                </motion.p>
              )}
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        className={`about__card-chevron ${chevHover ? 'about__card-chevron--hover' : ''}`}
        onClick={onToggle}
        onMouseEnter={() => setChevHover(true)}
        onMouseLeave={() => setChevHover(false)}
      >
        <motion.svg
          width="28" height="28" viewBox="0 0 24 24" fill="none"
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        </motion.svg>
        {chevHover && (
          <motion.span
            className="about__card-chevron-label"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {open ? 'Close' : 'View'}
          </motion.span>
        )}
      </button>
    </motion.div>
  )
}

const GAP = 20
const TOP = 68 + 15 + 8

export default function About() {
  const sectionRef = useRef(null)
  const card1Ref   = useRef(null)
  const cardRefs   = [useRef(null), useRef(null), useRef(null), useRef(null), useRef(null), useRef(null)]
  const [scrollY, setScrollY] = useState(0)
  const [cardH,   setCardH]   = useState(352)
  const cardHRef = useRef(352)
  const [openCard, setOpenCard] = useState(null)
  const manualRef = useRef(false)
  const manualTimerRef = useRef(null)

  const toggleCard = (id) => {
    manualRef.current = true
    clearTimeout(manualTimerRef.current)
    manualTimerRef.current = setTimeout(() => { manualRef.current = false }, 2000)
    setOpenCard(prev => prev === id ? null : id)
  }
  const cardHLockedRef = useRef(false)

  useEffect(() => {
    if (card1Ref.current && !cardHLockedRef.current) {
      const h = card1Ref.current.offsetHeight
      setCardH(h)
      cardHRef.current = h
      cardHLockedRef.current = true
    }
  }, [])

  useEffect(() => {
    const getScrollY = () => window.scrollY

    const onScroll = () => {
      const sy = getScrollY()
      setScrollY(sy)
      if (!manualRef.current) {
        const vh = window.innerHeight || 800
        const threshold = vh * 0.30
        const sectionOffsetTop = sectionRef.current ? sectionRef.current.offsetTop : 0
        let autoOpen = null
        for (let i = 0; i < cardRefs.length; i++) {
          const el = cardRefs[i].current
          if (!el) continue
          const cardAbsTop = sectionOffsetTop + el.offsetTop
          const cardViewportTop = cardAbsTop - sy
          if (cardViewportTop < threshold) autoOpen = i
        }
        setOpenCard(autoOpen)
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const getTranslate = (startFraction, lag = 0) => {
    const vh = window.innerHeight || 800
    const start = vh * startFraction
    const end   = vh * (startFraction + 0.8)
    const p = Math.max(0, Math.min(1, (scrollY - start) / (end - start)))
    const eased = 1 - Math.pow(1 - p, 2)
    return (1 - Math.max(0, eased - lag)) * 100
  }

  const pos = [
    TOP,
    TOP + (cardH + GAP),
    TOP + (cardH + GAP) * 2,
    TOP + (cardH + GAP) * 3,
    TOP + (cardH + GAP) * 4,
    TOP + (cardH + GAP) * 5,
  ]

  const ty = [
    getTranslate(0.5,  0),
    getTranslate(0.5,  0.15),
    getTranslate(0.9,  0),
    getTranslate(0.9,  0.15),
    getTranslate(1.3,  0),
    getTranslate(1.3,  0.15),
  ]

  return (
    <section className="about" id="about" aria-label="About" ref={sectionRef}>
      <div className="about__clip">

        <ShowcaseCard
          index={0}
          cardRef={card1Ref}
          className="about__card--right"
          style={{ top: pos[0] }}
          elRef={cardRefs[0]}
          open={openCard === 0} onToggle={() => toggleCard(0)}
          title="Gagan CM"
          category="Chigateri Mahadeswara"
          hasImage={true}
          overview="UI/UX Designer & Full-Stack Developer"
          tags={['3+ Years Experience', 'MS @ Northeastern', 'Boston, MA']}
          expandedMaxHeight={300}
          description="Building intuitive digital experiences — from wireframe to production — while keeping security at the core."
        />

        <ShowcaseCard
          index={1}
          className="about__card--left"
          style={{ top: pos[1] }}
          elRef={cardRefs[1]}
          open={openCard === 1} onToggle={() => toggleCard(1)}
          title="Design Skills"
          category="I'm always developing my skills"
          hasImage={false}
          showDesignTools={true}
          overview="Crafting visual experiences that speak."
          tags={['Figma', 'Adobe CC', 'HTML5', 'CSS3', 'JavaScript', 'Blender']}
          expandedMaxHeight={340}
          description="UI/UX design from concept to prototype. Motion design, brand identity, and 3D with Blender."
        />

        <ShowcaseCard
          index={2}
          className="about__card--right"
          style={{ top: pos[2] }}
          elRef={cardRefs[2]}
          open={openCard === 2} onToggle={() => toggleCard(2)}
          title="Dev Stack"
          category="Full-Stack & Cloud Engineering"
          hasImage={false}
          showDevTools={true}
          overview="End-to-end engineering from idea to deploy."
          tags={['React', 'TypeScript', 'Node.js', 'Python', 'FastAPI', 'AWS', 'Docker', 'Terraform']}
          expandedMaxHeight={520}
          description="Full-stack applications built with modern web tech. Cloud-native deployments on AWS with Docker and Terraform."
        >
          <div className="about__card-lang-graph">
            {[
              { lang: 'React / TS', pct: 90, color: '#61DAFB' },
              { lang: 'Python',     pct: 80, color: '#3776AB' },
              { lang: 'Node.js',    pct: 75, color: '#68A063' },
              { lang: 'AWS',        pct: 65, color: '#FF9900' },
              { lang: 'Docker',     pct: 60, color: '#2496ED' },
              { lang: 'Terraform',  pct: 50, color: '#7B42BC' },
            ].map((item, i) => (
              <motion.div
                key={i}
                className="about__card-lang-row"
                initial={{ opacity: 0, x: -12 }}
                animate={openCard === 2 ? { opacity: 1, x: 0 } : { opacity: 0, x: -12 }}
                transition={{ delay: 0.15 + i * 0.06, duration: 0.35, ease: 'easeOut' }}
              >
                <span className="about__card-lang-label">{item.lang}</span>
                <div className="about__card-lang-bar-bg">
                  <motion.div
                    className="about__card-lang-bar-fill"
                    style={{ background: item.color }}
                    initial={{ width: 0 }}
                    animate={openCard === 2 ? { width: `${item.pct}%` } : { width: 0 }}
                    transition={{ delay: 0.2 + i * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
                <span className="about__card-lang-pct">{item.pct}%</span>
              </motion.div>
            ))}
          </div>
        </ShowcaseCard>

        <ShowcaseCard
          index={3}
          className="about__card--left"
          style={{ top: pos[3] }}
          elRef={cardRefs[3]}
          open={openCard === 3} onToggle={() => toggleCard(3)}
          title="Education"
          category="Academic Background"
          hasImage={false}
          overview="University student — 2nd semester of Masters."
          tags={['Computer Software Eng', 'Mechanical Eng', 'Google UX Cert']}
          expandedMaxHeight={480}
        >
          <div className="about__card-edu-list">
            {EDU_LIST.map((e, i) => (
              <motion.div
                key={i}
                className="about__card-edu-item"
                initial={{ opacity: 0, y: 10 }}
                animate={openCard === 3 ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                transition={{ delay: 0.1 + i * 0.08, duration: 0.35, ease: 'easeOut' }}
              >
                <div className="about__card-edu-dot" />
                <div className="about__card-edu-body">
                  <span className="about__card-edu-school">{e.school}</span>
                  <span className="about__card-edu-degree">{e.degree}</span>
                  <span className="about__card-edu-year">{e.year}</span>
                </div>
              </motion.div>
            ))}
          </div>
          <p className="about__card-desc" style={{ marginTop: 4 }}>
            Merging engineering rigor with design thinking.
          </p>
        </ShowcaseCard>

        <ShowcaseCard
          index={4}
          className="about__card--right"
          style={{ top: pos[4] }}
          elRef={cardRefs[4]}
          open={openCard === 4} onToggle={() => toggleCard(4)}
          title="What I Do"
          category="Roles & Disciplines"
          hasImage={false}
          overview="Wearing many hats — wearing them well."
          tags={['UI/UX Designer', 'Front-End Dev', 'Software Engineer', 'DevOps', 'Cybersecurity']}
          expandedMaxHeight={560}
        >
          <div className="about__card-roles-list">
            {ROLES_DETAIL.map((r, i) => (
              <motion.div
                key={i}
                className="about__card-role-item"
                initial={{ opacity: 0, x: 12 }}
                animate={openCard === 4 ? { opacity: 1, x: 0 } : { opacity: 0, x: 12 }}
                transition={{ delay: 0.1 + i * 0.07, duration: 0.35, ease: 'easeOut' }}
              >
                <span className="about__card-role-title">{r.role}</span>
                <span className="about__card-role-desc">{r.desc}</span>
              </motion.div>
            ))}
          </div>
        </ShowcaseCard>

        <ShowcaseCard
          index={5}
          className="about__card--left"
          style={{ top: pos[5] }}
          elRef={cardRefs[5]}
          open={openCard === 5} onToggle={() => toggleCard(5)}
          title="Connect"
          category="Let's Work Together"
          hasImage={false}
          showConnectIcons={true}
          overview="Open to full-time, freelance & collaborations."
          tags={['Open To Work', 'Freelance', 'Full-Time', 'Remote']}
          expandedMaxHeight={400}
        >
          <div className="about__card-links">
            {[
              { href: 'mailto:cm.g@northeastern.edu', icon: '/mail 1.png', label: 'cm.g@northeastern.edu' },
              { href: 'https://linkedin.com/in/gagancm', icon: '/linkedin 1.png', label: 'linkedin.com/in/gagancm' },
              { href: 'https://github.com/Gagancm', icon: '/github.png', label: 'github.com/Gagancm' },
              { href: 'https://behance.net/gagancm', icon: '/behance 1.png', label: 'behance.net/gagancm' },
            ].map((link, i) => (
              <motion.a
                key={i}
                href={link.href}
                target={link.href.startsWith('http') ? '_blank' : undefined}
                rel="noreferrer"
                className="about__card-link"
                initial={{ opacity: 0, y: 8 }}
                animate={openCard === 5 ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                transition={{ delay: 0.1 + i * 0.07, duration: 0.3, ease: 'easeOut' }}
              >
                <img src={link.icon} className="about__card-link-icon" alt="" />
                {link.label}
              </motion.a>
            ))}
          </div>
        </ShowcaseCard>

      </div>
    </section>
  )
}
