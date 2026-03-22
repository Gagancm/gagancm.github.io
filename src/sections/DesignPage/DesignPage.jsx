import { useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import './DesignPage.css'

const projects = [
  { id: 1, title: 'Portfolio Website', desc: 'Personal portfolio with liquid glass UI', category: 'Web Design', image: null },
  { id: 2, title: 'FlowSight Dashboard', desc: 'AI analytics dashboard design', category: 'UI/UX', image: null },
  { id: 3, title: 'Brand Identity', desc: 'Complete branding package', category: 'Branding', image: null },
  { id: 4, title: 'Mobile App', desc: 'iOS app concept design', category: 'UI/UX', image: null },
  { id: 5, title: 'Marketing Site', desc: 'Landing page design', category: 'Web Design', image: null },
  { id: 6, title: 'Design System', desc: 'Component library & tokens', category: 'UI/UX', image: null },
  { id: 7, title: 'Illustration Pack', desc: 'Custom illustration set', category: 'Illustration', image: null },
  { id: 8, title: 'Social Media', desc: 'Campaign visual design', category: 'Branding', image: null },
  { id: 9, title: 'Pitch Deck', desc: 'Startup presentation design', category: 'Branding', image: null },
  { id: 10, title: '3D Mockups', desc: 'Product visualization', category: 'Illustration', image: null },
]

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
}

function BentoCard({ project, index, isInView }) {
  const [hovered, setHovered] = useState(false)

  return (
    <motion.div
      className={`bento__card bento__card--${project.id}`}
      variants={fadeUp}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      custom={index}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="bento__card-glass" />

      <div className="bento__card-image">
        {project.image ? (
          <img src={project.image} alt={project.title} />
        ) : (
          <div className="bento__card-placeholder" />
        )}
      </div>

      <div className={`bento__card-overlay ${hovered ? 'revealed' : ''}`}>
        <span className="bento__card-category">{project.category}</span>
        <h3 className="bento__card-title">{project.title}</h3>
        <p className="bento__card-desc">{project.desc}</p>
      </div>
    </motion.div>
  )
}

export default function DesignPage({ onBack }) {
  const contentRef = useRef(null)
  const isInView = useInView(contentRef, { once: true, margin: '-50px' })
  const [closing, setClosing] = useState(false)

  const handleBack = () => {
    setClosing(true)
    setTimeout(onBack, 600)
  }

  return (
    <div className={`design-page ${closing ? 'closing' : ''}`}>
      <button className="design-page__back" onClick={handleBack}>← Back</button>

      <div className="design-page__content" ref={contentRef}>
        <div className="design-page__title-row">
          <motion.h2
            className="design-page__title"
            variants={fadeUp}
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
            custom={0}
          >
            Design Projects
          </motion.h2>
        </div>

        <div className="bento__grid">
          {projects.map((project, i) => (
            <BentoCard key={project.id} project={project} index={i + 1} isInView={isInView} />
          ))}
        </div>
      </div>
    </div>
  )
}