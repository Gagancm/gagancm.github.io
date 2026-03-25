import { useRef, useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { lockScroll, unlockScroll, forceUnlock } from '../../lib/scrollManager'
import './DesignPage.css'

const PAGE_CONFIG = {
  design: {
    num: '01',
    title: 'Design',
    eyebrow: '01 — Design Projects',
    subtitle: 'UI/UX, Brand Identity, Visual Design & Motion',
    filters: ['All', 'Web Design', 'UI/UX', 'Branding', 'Illustration'],
    dateRange: '2023 — Present',
    projects: [
      {
        id: 1, num: '01', title: 'Portfolio Website', category: 'Web Design',
        tags: ['React', 'Vite', 'Framer Motion', 'CSS'], year: '2025',
        desc: 'Personal portfolio with scroll-driven animations, clip-path wipe reveals, and a bold red-black aesthetic.',
        role: 'Design & Development',
        duration: '3 Months',
        client: 'Personal',
        overview: 'A bold, expressive portfolio built from scratch — scroll-driven clip-path animations, a sticky marquee banner, and section wipe reveals. Every interaction is intentional, from the hero intro sequence to the About card auto-expand system.',
        challenge: 'Creating a portfolio that feels like a designed experience, not just a page. The challenge was building complex scroll-driven animations without libraries like GSAP — using only CSS clip-path, IntersectionObserver, and vanilla JS timing.',
        solution: 'Custom animation orchestrator (heroIntro.js) sequences 8+ timed reveals. CSS clip-path inset() handles all wipe animations with zero JS overhead during scroll. Position:sticky marquee gives lag-free banner at any scroll speed.',
        sections: ['Hero Intro System', 'Scroll-Driven Card Reveals', 'Sticky Marquee Banner', 'Experience Detail Panel', 'Contact Section'],
        behance: 'https://behance.net/gagancm',
        live: null,
      },
      {
        id: 2, num: '02', title: 'FlowSight Dashboard', category: 'UI/UX',
        tags: ['Figma', 'Data Viz', 'Dashboard', 'SaaS'], year: '2024',
        desc: 'AI-powered analytics dashboard — real-time data visualization, dark mode, and modular widget system.',
        role: 'UI/UX Design',
        duration: '6 Weeks',
        client: 'Concept Project',
        overview: 'A comprehensive analytics dashboard designed for AI-powered data insights. Features modular widget layouts, real-time data streaming visualizations, and a sophisticated dark/light theme system.',
        challenge: 'Presenting complex multi-dimensional data in an intuitive interface that both technical and non-technical stakeholders can navigate without training.',
        solution: 'Progressive disclosure pattern — summary cards lead to expandable detail panels. Customizable widget grid lets users build their own view. Color-coded severity system across all charts for instant pattern recognition.',
        sections: ['Dashboard Overview', 'Widget System', 'Data Visualization', 'Settings & Theming'],
        behance: 'https://behance.net/gagancm',
        live: null,
      },
      {
        id: 3, num: '03', title: 'Anavarna Brand Identity', category: 'Branding',
        tags: ['Illustrator', 'Brand Strategy', 'Packaging'], year: '2023',
        desc: 'End-to-end brand identity for a sustainable product brand — logo, packaging, and visual language.',
        role: 'Brand Design',
        duration: '2 Months',
        client: 'Anavarna',
        overview: 'Complete brand identity for Anavarna — a sustainable consumer goods brand. From logo concept to packaging design, every touchpoint communicates the brand\'s commitment to sustainability and modern aesthetics.',
        challenge: 'Creating a brand that communicates sustainability without falling into the typical "green and earthy" cliché, while appealing to a young, design-conscious audience.',
        solution: 'Minimalist geometric logomark with organic curves suggesting growth. Muted earth palette paired with bold typography creates premium feel. Packaging uses recycled kraft with spot UV for tactile contrast.',
        sections: ['Logo Design', 'Color System', 'Typography', 'Packaging Design', 'Brand Guidelines'],
        behance: 'https://behance.net/gagancm',
        live: null,
      },
      {
        id: 4, num: '04', title: 'Fitness App Concept', category: 'UI/UX',
        tags: ['Figma', 'Prototyping', 'iOS', 'Mobile'], year: '2024',
        desc: 'iOS fitness app concept with workout tracking, progress visualization, and social features.',
        role: 'UI/UX Design',
        duration: '4 Weeks',
        client: 'Concept Project',
        overview: 'A modern fitness app concept for iOS — workout tracking with animated progress rings, social challenges, and AI-powered form correction suggestions.',
        challenge: 'Fitness apps are saturated. The challenge was creating an experience that motivates through design — not just data display, but emotional engagement with progress.',
        solution: 'Animated ring visualizations make progress feel tangible. Micro-interactions reward workout completion. Social challenges use competitive psychology without toxic comparison.',
        sections: ['Onboarding Flow', 'Workout Tracking', 'Progress Dashboard', 'Social Features'],
        behance: 'https://behance.net/gagancm',
        live: null,
      },
      {
        id: 5, num: '05', title: 'SaaS Landing Page', category: 'Web Design',
        tags: ['Figma', 'Web Design', 'Conversion'], year: '2024',
        desc: 'High-conversion SaaS landing page design with motion prototypes and responsive layout system.',
        role: 'Web Design',
        duration: '3 Weeks',
        client: 'Concept Project',
        overview: 'A conversion-optimized landing page for a B2B SaaS product. Hero section with animated product demo, social proof strip, feature breakdowns, and a friction-free signup flow.',
        challenge: 'Balancing visual impact with conversion optimization — the page needs to impress and persuade without overwhelming or distracting from the CTA.',
        solution: 'Above-the-fold product demo auto-plays on scroll. Feature sections use progressive reveal to maintain engagement. Sticky CTA bar appears after 40% scroll depth. A/B tested two hero variants.',
        sections: ['Hero Section', 'Feature Breakdown', 'Social Proof', 'Pricing Table', 'CTA Flow'],
        behance: 'https://behance.net/gagancm',
        live: null,
      },
      {
        id: 6, num: '06', title: 'Design System', category: 'UI/UX',
        tags: ['Figma', 'Tokens', 'Components', 'Documentation'], year: '2024',
        desc: 'Scalable component library with design tokens, accessibility standards, and developer handoff specs.',
        role: 'Design Systems',
        duration: '8 Weeks',
        client: 'Internal',
        overview: 'A production-ready design system built in Figma with design tokens, component variants, accessibility annotations, and comprehensive developer handoff documentation.',
        challenge: 'Building a system that scales across multiple products while maintaining consistency — and making it usable for designers and developers with different skill levels.',
        solution: 'Token-first architecture — every visual decision maps to a token. Components use auto-layout with responsive breakpoint variants. Documentation lives alongside components, not in a separate wiki.',
        sections: ['Token Architecture', 'Component Library', 'Accessibility Standards', 'Documentation'],
        behance: 'https://behance.net/gagancm',
        live: null,
      },
      {
        id: 7, num: '07', title: '3D Product Renders', category: 'Illustration',
        tags: ['Blender', '3D', 'Product Viz', 'Lighting'], year: '2023',
        desc: 'Photorealistic 3D product renders and mockups for brand presentations and social media.',
        role: '3D Artist',
        duration: 'Ongoing',
        client: 'Multiple Clients',
        overview: 'Collection of photorealistic 3D product renders created in Blender — from consumer electronics to packaging mockups. Each render is lit and composed for maximum brand impact.',
        challenge: 'Achieving photorealism in Blender while keeping render times practical for client revision cycles.',
        solution: 'HDRI lighting setups with custom area lights for product-specific highlights. Material library built for common surfaces (glass, metal, fabric). Denoising pipeline cuts render time 60% without quality loss.',
        sections: ['Product Renders', 'Lighting Setups', 'Material System'],
        behance: 'https://behance.net/gagancm',
        live: null,
      },
      {
        id: 8, num: '08', title: 'Campaign Visuals', category: 'Branding',
        tags: ['Photoshop', 'Social Media', 'Art Direction'], year: '2023',
        desc: 'Social media campaign design — visual identity, templates, and motion graphics for brand launches.',
        role: 'Art Direction',
        duration: '5 Weeks',
        client: 'Multiple Clients',
        overview: 'Social media campaign design across Instagram, Twitter, and LinkedIn — cohesive visual identity, reusable templates, and animated assets for product launches and brand awareness.',
        challenge: 'Creating a visual system flexible enough for different platforms and content types while maintaining instant brand recognition across feeds.',
        solution: 'Modular grid system with interchangeable content blocks. Bold color-blocking approach ensures visibility in crowded feeds. Animated templates built in After Effects with editable text layers for quick iteration.',
        sections: ['Visual Identity', 'Template System', 'Motion Assets', 'Platform Adaptations'],
        behance: 'https://behance.net/gagancm',
        live: null,
      },
    ],
  },
  development: {
    num: '02',
    title: 'Development',
    eyebrow: '02 — Development Projects',
    subtitle: 'Full-Stack, Front-End, Cloud & DevOps',
    filters: ['All', 'Full-Stack', 'Front-End', 'Cloud & DevOps'],
    dateRange: '2022 — Present',
    projects: [
      {
        id: 1, num: '01', title: 'Portfolio V2', category: 'Front-End',
        tags: ['React', 'Vite', 'Framer Motion', 'CSS'], year: '2025',
        desc: 'Scroll-driven portfolio with custom animation system, clip-path reveals, and sticky marquee.',
        role: 'Front-End Developer', duration: '3 Months', client: 'Personal',
        overview: 'Second iteration of personal portfolio — built with React + Vite, featuring a custom animation orchestrator, scroll-driven reveals, and zero-dependency scroll management.',
        challenge: 'Building performant scroll animations without heavy animation libraries while maintaining 60fps across all devices.',
        solution: 'CSS clip-path transitions with IntersectionObserver triggers. Position:fixed scroll lock pattern for detail panels. Inline script for scroll restoration ensures consistent reload behavior.',
        sections: ['Animation System', 'Scroll Management', 'Section Architecture'],
        behance: null, github: 'https://github.com/Gagancm', live: null,
      },
      {
        id: 2, num: '02', title: 'SIEM Dashboard', category: 'Full-Stack',
        tags: ['React.js', 'Splunk', 'REST API', 'Node.js'], year: '2024',
        desc: 'Enterprise security dashboard integrating Splunk SIEM with real-time threat monitoring and custom alert rules.',
        role: 'Lead Frontend Developer', duration: '12 Months', client: 'Accenture',
        overview: 'Enterprise-scale security operations dashboard — real-time threat feed, custom Splunk query builder, and automated alert escalation workflows.',
        challenge: 'Handling real-time streaming data from Splunk while keeping the UI responsive with thousands of concurrent events.',
        solution: 'WebSocket-based event stream with client-side windowing (react-window). Reusable component library reduced duplicate code by 60%. Code splitting cut initial load time by 40%.',
        sections: ['Real-Time Dashboard', 'Query Builder', 'Alert System', 'Component Library'],
        behance: null, github: null, live: null,
      },
      {
        id: 3, num: '03', title: 'Conifer Health Portal', category: 'Full-Stack',
        tags: ['Angular', 'Blazor', 'MS SQL', 'Python'], year: '2025',
        desc: 'Healthcare data portal with optimized stored procedures, predictive analytics, and streamlined provider workflows.',
        role: 'Software Development Intern', duration: '5 Months', client: 'Conifer Health Solutions',
        overview: 'Healthcare data management portal with optimized SQL workflows, Angular/Blazor frontend, and machine learning models for operational prediction.',
        challenge: 'Healthcare data retrieval was slow due to unoptimized queries hitting multi-million row tables.',
        solution: 'Rewrote stored procedures with proper indexing and query plans — 30% faster data retrieval. Built ML prediction models for patient flow analysis.',
        sections: ['Data Optimization', 'Portal Features', 'ML Integration'],
        behance: null, github: null, live: null,
      },
      {
        id: 4, num: '04', title: 'Self-Hosted Cloud', category: 'Cloud & DevOps',
        tags: ['Docker', 'Traefik', 'Linux', 'Nginx'], year: '2023',
        desc: 'Fully Dockerized self-hosted infrastructure — blog, media server, reverse proxy, and automated backups.',
        role: 'DevOps / Homelab', duration: 'Ongoing', client: 'Personal',
        overview: 'Personal cloud infrastructure running on dedicated hardware — fully Dockerized services including Ghost blog, Jellyfin media server, and various productivity tools behind Traefik reverse proxy.',
        challenge: 'Running production-quality services on personal hardware with zero downtime, automatic SSL, and secure external access.',
        solution: 'Docker Compose orchestration with Traefik for automatic SSL and routing. Watchtower for auto-updates. Borg backup with offsite sync. Fail2ban + UFW for security hardening.',
        sections: ['Architecture', 'Service Stack', 'Security', 'Backup Strategy'],
        behance: null, github: 'https://github.com/Gagancm', live: 'https://overgeared.me',
      },
      {
        id: 5, num: '05', title: 'CI/CD Pipeline', category: 'Cloud & DevOps',
        tags: ['GitHub Actions', 'Docker', 'Terraform', 'AWS'], year: '2023',
        desc: 'Automated build, test, and deploy pipeline with infrastructure-as-code and multi-environment staging.',
        role: 'DevOps Engineer', duration: '6 Weeks', client: 'Personal',
        overview: 'End-to-end CI/CD pipeline using GitHub Actions, Docker, and Terraform. Automated testing, build, and deployment to AWS with staging and production environments.',
        challenge: 'Manual deployments were error-prone and time-consuming. Needed repeatable, auditable infrastructure provisioning.',
        solution: 'GitHub Actions workflows trigger on PR and merge. Docker builds ensure environment parity. Terraform provisions AWS infrastructure. Staging environment mirrors production for safe testing.',
        sections: ['Pipeline Architecture', 'Infrastructure as Code', 'Testing Strategy'],
        behance: null, github: 'https://github.com/Gagancm', live: null,
      },
      {
        id: 6, num: '06', title: 'Component Library', category: 'Front-End',
        tags: ['React', 'TypeScript', 'Storybook', 'CSS Modules'], year: '2024',
        desc: 'Reusable component library with TypeScript, Storybook docs, and automated visual regression tests.',
        role: 'Frontend Engineer', duration: '8 Weeks', client: 'Accenture',
        overview: 'Production-ready React component library with TypeScript, comprehensive Storybook documentation, and Chromatic visual regression testing.',
        challenge: 'Multiple teams were building duplicate components with inconsistent APIs and styling. Needed a single source of truth.',
        solution: 'Compound component patterns for flexible APIs. CSS Modules for style isolation. Storybook for interactive docs. Chromatic catches visual regressions on every PR.',
        sections: ['Component Architecture', 'Documentation', 'Testing', 'Adoption'],
        behance: null, github: null, live: null,
      },
    ],
  },
  other: {
    num: '03',
    title: 'Other',
    eyebrow: '03 — Creative Works',
    subtitle: 'Artworks, Illustrations, Photography & More',
    filters: ['All', 'Illustration', 'Photography', 'Digital Art', 'Sketches'],
    dateRange: '2021 — Present',
    projects: [
      {
        id: 1, num: '01', title: 'Urban Fragments', category: 'Photography',
        tags: ['Street Photography', 'Black & White', 'Urban'], year: '2024',
        desc: 'A street photography series capturing raw moments, textures, and light across city landscapes.',
        role: 'Photographer', duration: 'Ongoing', client: 'Personal',
        overview: 'Urban Fragments is an ongoing street photography series exploring the interplay of light, shadow, and human presence in city environments.',
        challenge: 'Capturing authentic, unposed moments that tell a story in a single frame.',
        solution: 'Shooting exclusively in black & white to strip away distraction and focus on composition, contrast, and emotion.',
        sections: ['City Lights', 'Portraits in Motion', 'Textures & Details'],
        behance: 'https://behance.net/gagancm', github: null, live: null,
      },
      {
        id: 2, num: '02', title: 'Character Concepts', category: 'Illustration',
        tags: ['Procreate', 'Character Design', 'Digital'], year: '2024',
        desc: 'Original character designs and concept art — stylized figures with bold linework and expressive color palettes.',
        role: 'Illustrator', duration: 'Ongoing', client: 'Personal',
        overview: 'A collection of original character designs exploring different styles — from clean vector to gritty textured illustrations.',
        challenge: 'Developing a recognizable personal style while pushing creative boundaries with each piece.',
        solution: 'Iterative sketching process with mood boards per character. Limited color palettes (3-5 colors) force deliberate decisions.',
        sections: ['Character Lineup', 'Process Sketches', 'Color Studies'],
        behance: 'https://behance.net/gagancm', github: null, live: null,
      },
      {
        id: 3, num: '03', title: 'Abstract Compositions', category: 'Digital Art',
        tags: ['Photoshop', 'Abstract', 'Mixed Media'], year: '2023',
        desc: 'Experimental abstract compositions blending photography, texture, and digital manipulation.',
        role: 'Digital Artist', duration: 'Ongoing', client: 'Personal',
        overview: 'Mixed-media abstract pieces combining scanned textures, photography fragments, and digital painting into layered compositions.',
        challenge: 'Creating cohesive compositions from disparate visual elements without it feeling like a collage.',
        solution: 'Unified color grading and noise overlays tie elements together. Each piece starts with a single anchor image that sets the mood.',
        sections: ['Series I — Decay', 'Series II — Signal', 'Process Breakdown'],
        behance: 'https://behance.net/gagancm', github: null, live: null,
      },
      {
        id: 4, num: '04', title: 'Ink & Paper', category: 'Sketches',
        tags: ['Pen & Ink', 'Sketchbook', 'Traditional'], year: '2023',
        desc: 'Traditional pen and ink sketches — architecture studies, figure drawing, and daily doodles.',
        role: 'Artist', duration: 'Ongoing', client: 'Personal',
        overview: 'A curated selection from daily sketchbook practice — architectural studies, quick figure sketches, and freeform doodling.',
        challenge: 'Maintaining a consistent drawing habit while keeping it exploratory and fun, not just technical practice.',
        solution: 'Daily 15-minute sketch sessions with rotating prompts. No erasing allowed — embracing imperfection keeps the work loose and alive.',
        sections: ['Architecture', 'Figures', 'Daily Doodles'],
        behance: 'https://behance.net/gagancm', github: null, live: null,
      },
      {
        id: 5, num: '05', title: 'Nature Close-Ups', category: 'Photography',
        tags: ['Macro', 'Nature', 'Color'], year: '2024',
        desc: 'Macro photography exploring the patterns, colors, and textures found in nature up close.',
        role: 'Photographer', duration: 'Ongoing', client: 'Personal',
        overview: 'Macro photography series revealing the intricate beauty hidden in flowers, insects, water droplets, and natural textures.',
        challenge: 'Achieving sharp focus at extreme close range while maintaining natural-looking lighting.',
        solution: 'Focus stacking technique with natural diffused light. Minimal post-processing to preserve authentic colors.',
        sections: ['Flora', 'Fauna', 'Textures'],
        behance: 'https://behance.net/gagancm', github: null, live: null,
      },
      {
        id: 6, num: '06', title: 'Poster Series', category: 'Illustration',
        tags: ['Illustrator', 'Typography', 'Poster Design'], year: '2023',
        desc: 'Bold typographic poster designs — event posters, movie tributes, and experimental layout compositions.',
        role: 'Graphic Designer', duration: '6 Weeks', client: 'Personal',
        overview: 'A poster series pushing typographic boundaries — each poster explores a different layout philosophy, from Swiss minimalism to brutalist maximalism.',
        challenge: 'Making type the hero while keeping each poster feeling like part of a cohesive series.',
        solution: 'Shared grid system and restricted type palette (2 families max). Color shifts per poster create variety within the system.',
        sections: ['Event Posters', 'Movie Tributes', 'Experimental'],
        behance: 'https://behance.net/gagancm', github: null, live: null,
      },
    ],
  },
}

const NEXT_CATEGORY = {
  design: { id: 'development', label: 'Development' },
  development: { id: 'other', label: 'Other' },
  other: { id: 'design', label: 'Design' },
}

/* ── Project Detail View — Behance-style presentation ── */
function ProjectDetail({ project, onClose }) {
  const detailRef = useRef(null)
  const barRef = useRef(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      const bar = barRef.current
      const content = detailRef.current
      if (!bar || !content) return
      const w = content.parentElement.offsetWidth

      bar.style.transition = 'none'
      bar.style.transform = 'translateX(-15px)'
      content.style.transition = 'none'
      content.style.clipPath = 'inset(0 100% 0 0)'
      void bar.offsetWidth

      const easing = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
      bar.style.transition = `transform 0.7s ${easing}`
      bar.style.transform = `translateX(${w}px)`
      content.style.transition = `clip-path 0.7s ${easing}`
      content.style.clipPath = 'inset(0 0% 0 0)'
    }, 20)
    return () => clearTimeout(timer)
  }, [])

  const handleClose = () => {
    const bar = barRef.current
    const content = detailRef.current
    if (bar && content) {
      const w = content.parentElement.offsetWidth
      bar.style.transition = 'none'
      bar.style.transform = `translateX(${w}px)`
      content.style.transition = 'none'
      content.style.clipPath = 'inset(0 0% 0 0)'
      void bar.offsetWidth

      const easing = 'cubic-bezier(0.76, 0, 0.24, 1)'
      bar.style.transition = `transform 0.7s ${easing}`
      bar.style.transform = 'translateX(-15px)'
      content.style.transition = `clip-path 0.7s ${easing}`
      content.style.clipPath = 'inset(0 100% 0 0)'
    }
    setTimeout(onClose, 700)
  }

  return (
    <div className="pdetail">
      <div className="pdetail__wrap">
        <div ref={detailRef} className="pdetail__inner" style={{ clipPath: 'inset(0 100% 0 0)' }}>

          {/* ── Floating sidebar ── */}
          <motion.div className="pdetail__sidebar"
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8, duration: 0.5 }}>
            <button className="pdetail__sidebar-btn" onClick={handleClose} title="Close">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </button>
            {project.behance && (
              <a href={project.behance} target="_blank" rel="noreferrer" className="pdetail__sidebar-btn" title="Behance">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M3 3h8c1.1 0 2 .3 2.7.9.7.6 1 1.4 1 2.3 0 .8-.2 1.5-.7 2-.5.6-1.1.9-1.9 1.1.9.1 1.7.5 2.3 1.1.6.6.9 1.4.9 2.3 0 1-.4 1.9-1.1 2.5-.8.7-1.8 1-3 1H3V3zm8.2 5.5c.4-.3.6-.8.6-1.3 0-.5-.2-.9-.6-1.2-.4-.3-.9-.4-1.5-.4H6.5v3.3h3.2c.6 0 1.1-.1 1.5-.4zm.3 5.8c.4-.3.7-.8.7-1.4 0-.6-.2-1.1-.7-1.4-.4-.3-1-.5-1.6-.5H6.5v3.8h3.6c.7 0 1.2-.2 1.6-.5zM15 3h6v1.5h-6V3zm3 18c-1.2 0-2.2-.4-3-1.1-.8-.8-1.2-1.7-1.2-2.9 0-1.2.4-2.2 1.2-2.9.8-.8 1.8-1.1 3-1.1s2.2.4 3 1.1c.8.8 1.2 1.7 1.2 2.9 0 1.2-.4 2.2-1.2 2.9-.8.7-1.8 1.1-3 1.1zm0-6.5c-.7 0-1.2.2-1.6.7-.4.4-.6 1-.6 1.8 0 .7.2 1.3.6 1.8.4.4 1 .7 1.6.7.7 0 1.2-.2 1.6-.7.4-.4.6-1 .6-1.8 0-.7-.2-1.3-.6-1.8-.4-.4-1-.7-1.6-.7z" fill="currentColor"/>
                </svg>
              </a>
            )}
            {project.github && (
              <a href={project.github} target="_blank" rel="noreferrer" className="pdetail__sidebar-btn" title="GitHub">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 00-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0020 4.77 5.07 5.07 0 0019.91 1S18.73.65 16 2.48a13.38 13.38 0 00-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 005 4.77a5.44 5.44 0 00-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 009 18.13V22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </a>
            )}
            {project.live && (
              <a href={project.live} target="_blank" rel="noreferrer" className="pdetail__sidebar-btn" title="Live Site">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M7 17L17 7M17 7H7M17 7v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </a>
            )}
            <div className="pdetail__sidebar-sep" />
            <button className="pdetail__sidebar-btn pdetail__sidebar-btn--appreciate" title="Appreciate">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M7 22V11M2 13v7a2 2 0 002 2h12.8a2 2 0 002-1.7l1.4-9A2 2 0 0018.2 9H14V5a3 3 0 00-3-3l-4 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </motion.div>

          {/* ── Presentation content ── */}
          <div className="pdetail__presentation">

            {/* Slide 1 — Hero banner */}
            <motion.div className="pdetail__slide pdetail__slide--hero"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.5 }}>
              <div className="pdetail__slide-inner">
                <span className="pdetail__hero-watermark" aria-hidden="true">{project.num}</span>
                <div className="pdetail__hero-nav">
                  <button type="button" className="pdetail__close-btn" onClick={handleClose}>
                    <span>← Back</span>
                  </button>
                  {project.behance && (
                    <a href={project.behance} target="_blank" rel="noreferrer" className="pdetail__close-btn">
                      <span>View on Behance →</span>
                    </a>
                  )}
                </div>
                <div className="pdetail__hero-top">
                  <span className="pdetail__hero-badge">{project.category}</span>
                  <span className="pdetail__hero-year">{project.year}</span>
                </div>
                <h1 className="pdetail__hero-title">{project.title}</h1>
                <p className="pdetail__hero-tagline">{project.desc}</p>
                <div className="pdetail__hero-meta">
                  {project.tags.map((t, i) => (
                    <span key={i} className="pdetail__hero-tag">{t}</span>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Slide 2 — Info strip */}
            <motion.div className="pdetail__slide pdetail__slide--info"
              initial={{ clipPath: 'inset(0 100% 0 0)' }}
              animate={{ clipPath: 'inset(0 0 0 0)' }}
              transition={{ delay: 0.7, duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}>
              <div className="pdetail__info-grid">
                <div className="pdetail__info-cell">
                  <span className="pdetail__info-num">01</span>
                  <span className="pdetail__info-label">Role</span>
                  <span className="pdetail__info-value">{project.role}</span>
                </div>
                <div className="pdetail__info-cell">
                  <span className="pdetail__info-num">02</span>
                  <span className="pdetail__info-label">Duration</span>
                  <span className="pdetail__info-value">{project.duration}</span>
                </div>
                <div className="pdetail__info-cell">
                  <span className="pdetail__info-num">03</span>
                  <span className="pdetail__info-label">Client</span>
                  <span className="pdetail__info-value">{project.client}</span>
                </div>
                <div className="pdetail__info-cell">
                  <span className="pdetail__info-num">04</span>
                  <span className="pdetail__info-label">Year</span>
                  <span className="pdetail__info-value">{project.year}</span>
                </div>
              </div>
            </motion.div>

            {/* Slide 3 — Cover image */}
            <motion.div className="pdetail__slide pdetail__slide--cover"
              initial={{ clipPath: 'inset(100% 0 0 0)' }}
              animate={{ clipPath: 'inset(0 0 0 0)' }}
              transition={{ delay: 0.85, duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}>
              <div className="pdetail__cover-placeholder">
                <span className="pdetail__cover-label">Project Cover</span>
                <span className="pdetail__cover-sub">Images Coming Soon</span>
              </div>
            </motion.div>

            {/* Slide 4 — Big statement (overview) */}
            <motion.div className="pdetail__slide pdetail__slide--statement"
              initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.95, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
              <p className="pdetail__statement-text">
                {project.overview}
              </p>
            </motion.div>

            {/* Slide 5 — Screen mockups grid */}
            <div className="pdetail__slide pdetail__slide--screens">
              {project.sections.map((sec, i) => (
                <motion.div key={i} className="pdetail__screen-item"
                  initial={{ clipPath: 'inset(0 0 100% 0)' }}
                  animate={{ clipPath: 'inset(0 0 0 0)' }}
                  transition={{ delay: 1.05 + i * 0.1, duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}>
                  <span className="pdetail__screen-num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="pdetail__screen-label">{sec}</span>
                </motion.div>
              ))}
            </div>

            {/* Slide 6 — Challenge & Solution side-by-side */}
            <div className="pdetail__slide pdetail__slide--split">
              <motion.div className="pdetail__split-col"
                initial={{ clipPath: 'inset(0 100% 0 0)' }}
                animate={{ clipPath: 'inset(0 0 0 0)' }}
                transition={{ delay: 1.2, duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}>
                <span className="pdetail__split-eyebrow">The Challenge</span>
                <p className="pdetail__split-text">{project.challenge}</p>
              </motion.div>
              <motion.div className="pdetail__split-col"
                initial={{ clipPath: 'inset(0 100% 0 0)' }}
                animate={{ clipPath: 'inset(0 0 0 0)' }}
                transition={{ delay: 1.35, duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}>
                <span className="pdetail__split-eyebrow">The Solution</span>
                <p className="pdetail__split-text">{project.solution}</p>
              </motion.div>
            </div>

            {/* Slide 7 — Gallery grid (3-col) */}
            <div className="pdetail__slide pdetail__slide--gallery">
              {[1, 2, 3, 4, 5, 6].map(n => (
                <motion.div key={n} className="pdetail__gallery-item"
                  initial={{ clipPath: 'inset(0 0 100% 0)' }}
                  animate={{ clipPath: 'inset(0 0 0 0)' }}
                  transition={{ delay: 1.4 + n * 0.08, duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}>
                  <span className="pdetail__gallery-label">Screen {String(n).padStart(2, '0')}</span>
                </motion.div>
              ))}
            </div>

            {/* Slide 8 — Bottom CTA */}
            <motion.div className="pdetail__slide pdetail__slide--bottom"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ delay: 1.6, duration: 0.5 }}>
              <div className="pdetail__bottom-inner">
                <button className="pdetail__appreciate-btn">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                    <path d="M7 22V11M2 13v7a2 2 0 002 2h12.8a2 2 0 002-1.7l1.4-9A2 2 0 0018.2 9H14V5a3 3 0 00-3-3l-4 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <span>Appreciate This Project</span>
                </button>
                <div className="pdetail__bottom-info">
                  <h3 className="pdetail__bottom-title">{project.title}</h3>
                  <span className="pdetail__bottom-meta">{project.role} — {project.year}</span>
                </div>
                <div className="pdetail__bottom-links">
                  {project.behance && (
                    <a href={project.behance} target="_blank" rel="noreferrer" className="pdetail__bottom-link">
                      <span>Behance</span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                        <path d="M7 17L17 7M17 7H7M17 7v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </a>
                  )}
                  {project.github && (
                    <a href={project.github} target="_blank" rel="noreferrer" className="pdetail__bottom-link">
                      <span>GitHub</span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                        <path d="M7 17L17 7M17 7H7M17 7v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </a>
                  )}
                  {project.live && (
                    <a href={project.live} target="_blank" rel="noreferrer" className="pdetail__bottom-link">
                      <span>Live Site</span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                        <path d="M7 17L17 7M17 7H7M17 7v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </a>
                  )}
                </div>
              </div>
              <div className="pdetail__footer">
                <span className="pdetail__footer-text">Project {project.num} — {project.title}</span>
                <span className="pdetail__footer-text">{project.year}</span>
              </div>
            </motion.div>

          </div>
        </div>
        <div ref={barRef} className="dpage__curtain" />
      </div>
    </div>
  )
}

/* ── Main Page ── */
export default function DesignPage({ category = 'design', onBack, onNavigate }) {
  const config = PAGE_CONFIG[category] || PAGE_CONFIG.design
  const next = NEXT_CATEGORY[category]
  const [closing, setClosing] = useState(false)
  const [activeFilter, setActiveFilter] = useState('All')
  const [filterKey, setFilterKey] = useState(0)
  const [selectedProject, setSelectedProject] = useState(null)
  const curtainRef = useRef(null)
  const contentRef = useRef(null)

  useEffect(() => {
    setClosing(false)
    setActiveFilter('All')
    setFilterKey(0)
    setSelectedProject(null)
    lockScroll()
    const timer = setTimeout(() => {
      const bar = curtainRef.current
      const content = contentRef.current
      if (!bar || !content) return
      const w = content.parentElement.offsetWidth

      bar.style.transition = 'none'
      bar.style.transform = 'translateX(-15px)'
      content.style.transition = 'none'
      content.style.clipPath = 'inset(0 100% 0 0)'
      void bar.offsetWidth

      const easing = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
      bar.style.transition = `transform 0.7s ${easing}`
      bar.style.transform = `translateX(${w}px)`
      content.style.transition = `clip-path 0.7s ${easing}`
      content.style.clipPath = 'inset(0 0% 0 0)'
    }, 20)
    return () => { clearTimeout(timer); forceUnlock() }
  }, [category])

  const handleBack = () => {
    setClosing(true)
    const bar = curtainRef.current
    const content = contentRef.current
    if (bar && content) {
      const w = content.parentElement.offsetWidth
      bar.style.transition = 'none'
      bar.style.transform = `translateX(${w}px)`
      content.style.transition = 'none'
      content.style.clipPath = 'inset(0 0% 0 0)'
      void bar.offsetWidth

      const easing = 'cubic-bezier(0.76, 0, 0.24, 1)'
      bar.style.transition = `transform 0.7s ${easing}`
      bar.style.transform = 'translateX(-15px)'
      content.style.transition = `clip-path 0.7s ${easing}`
      content.style.clipPath = 'inset(0 100% 0 0)'
    }
    setTimeout(() => { unlockScroll(); onBack() }, 700)
  }

  const handleNavigate = (id) => {
    setClosing(true)
    const bar = curtainRef.current
    const content = contentRef.current
    if (bar && content) {
      const w = content.parentElement.offsetWidth
      bar.style.transition = 'none'
      bar.style.transform = `translateX(${w}px)`
      content.style.transition = 'none'
      content.style.clipPath = 'inset(0 0% 0 0)'
      void bar.offsetWidth

      const easing = 'cubic-bezier(0.76, 0, 0.24, 1)'
      bar.style.transition = `transform 0.7s ${easing}`
      bar.style.transform = 'translateX(-15px)'
      content.style.transition = `clip-path 0.7s ${easing}`
      content.style.clipPath = 'inset(0 100% 0 0)'
    }
    setTimeout(() => { onNavigate?.(id) }, 700)
  }

  const filtered = activeFilter === 'All'
    ? config.projects
    : config.projects.filter(p => p.category === activeFilter)

  return (
    <div className="dpage">
      <div className="dpage__panel">
        <div ref={contentRef} className="dpage__inner" style={{ clipPath: 'inset(0 100% 0 0)' }}>

          {/* Header */}
          <div className="dpage__header">
            <span className="dpage__watermark" aria-hidden="true">{config.title}</span>
            <div className="dpage__nav-row">
              <button type="button" className="dpage__back" onClick={handleBack}>
                <span>← Back</span>
              </button>
              <button type="button" className="dpage__next" onClick={() => handleNavigate(next.id)}>
                <span>{next.label} →</span>
              </button>
            </div>
            <motion.span className="dpage__eyebrow"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.35 }}>
              {config.eyebrow}
            </motion.span>
            <motion.h1 className="dpage__title"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.65, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
              {config.title}
            </motion.h1>
            <motion.p className="dpage__subtitle"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ delay: 0.75, duration: 0.35 }}>
              {config.subtitle}
            </motion.p>
            <motion.div className="dpage__meta"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.35 }}>
              <span className="dpage__meta-item">{config.projects.length} Projects</span>
              <span className="dpage__meta-sep" />
              <span className="dpage__meta-item">{config.dateRange}</span>
            </motion.div>
          </div>

          {/* Filters */}
          <motion.div className="dpage__filters"
            initial={{ clipPath: 'inset(0 100% 0 0)' }}
            animate={{ clipPath: 'inset(0 0 0 0)' }}
            transition={{ delay: 0.75, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}>
            {config.filters.map(f => (
              <button key={f} type="button"
                className={`dpage__filter ${activeFilter === f ? 'dpage__filter--active' : ''}`}
                onClick={() => { setActiveFilter(f); setFilterKey(k => k + 1) }}>
                <span>{f}</span>
              </button>
            ))}
          </motion.div>

          {/* Project grid */}
          <div className="dpage__grid">
            <AnimatePresence mode="wait">
            {filtered.map((project, i) => (
              <motion.div key={`${filterKey}-${project.id}`} className="dpage__card"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: 0.1 + i * 0.06, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => {
                  if (category === 'development' && project.github) {
                    window.open(project.github, '_blank')
                  } else if (category === 'development' && project.live) {
                    window.open(project.live, '_blank')
                  } else {
                    setSelectedProject(project)
                  }
                }}>
                <div className="dpage__card-image">
                  <span className="dpage__card-image-label">Preview Coming Soon</span>
                </div>
                <div className="dpage__card-info">
                  <div className="dpage__card-top">
                    <span className="dpage__card-num">{project.num}</span>
                    <span className="dpage__card-category">{project.category}</span>
                    <span className="dpage__card-year">{project.year}</span>
                  </div>
                  <h3 className="dpage__card-title">{project.title}</h3>
                  <p className="dpage__card-desc">{project.desc}</p>
                  <div className="dpage__card-tags">
                    {project.tags.map((t, ti) => <span key={ti} className="dpage__card-tag">{t}</span>)}
                  </div>
                  <div className="dpage__card-action">
                    <span>{category === 'development' ? (project.github ? 'View on GitHub' : project.live ? 'Visit Live Site' : 'View Project') : 'View Project'}</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path d="M7 17L17 7M17 7H7M17 7v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                </div>
              </motion.div>
            ))}
            </AnimatePresence>
          </div>

          {/* Footer */}
          <div className="dpage__footer">
            <span className="dpage__footer-text">
              {filtered.length} of {config.projects.length} projects shown
            </span>
          </div>
        </div>
        <div ref={curtainRef} className="dpage__curtain" />
      </div>

      {/* Project detail overlay */}
      {selectedProject && (
        <ProjectDetail
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      )}
    </div>
  )
}
