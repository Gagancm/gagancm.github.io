import { useEffect, useRef, useState } from 'react'
import './About2.css'

const EDU = [
  {
    school: 'Northeastern University, Boston',
    degree: 'Masters in Computer Software Engineering',
    underline: true,
  },
  {
    school: 'B.I.E.T, India',
    degree: 'B.E in Mechanical Engineering',
    underline: false,
  },
  {
    school: 'Google UX Design Certificate, Coursera',
    degree: null,
    underline: false,
  },
]

const ROLES = [
  'UI/UX Designer',
  'Front-End Developer',
  'Software Engineer',
  'Cloud & DevOps Enthusiast',
  'Cybersecurity Engineer',
]

export default function About2() {
  const sectionRef = useRef(null)
  const contentRef = useRef(null)
  const [revealed, setRevealed] = useState(false)

  // Scroll-linked light gradient
  useEffect(() => {
    const onScroll = () => {
      if (!sectionRef.current) return
      const rect = sectionRef.current.getBoundingClientRect()
      const vh = window.innerHeight
      const progress = Math.max(0, Math.min(1, 1 - rect.top / vh))
      sectionRef.current.style.setProperty('--about2-light-x', `${50 - progress * 15}%`)
      sectionRef.current.style.setProperty('--about2-light-y', `${progress * 40}%`)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Intersection Observer — trigger clip-path reveals
  useEffect(() => {
    if (!contentRef.current) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true)
          obs.disconnect()
        }
      },
      { threshold: 0.15 }
    )
    obs.observe(contentRef.current)
    return () => obs.disconnect()
  }, [])

  return (
    <section className="about2" id="about2" aria-label="About 2" ref={sectionRef}>
      <div className="about2__content" ref={contentRef}>

        {/* Bio paragraphs — left→right wipe */}
        <p className={`about2__description about2__wipe-lr about2__wipe-delay-0 ${revealed ? 'about2__revealed' : ''}`}>
          <span className="about2__highlight">UI/UX Designer</span> and{' '}
          <span className="about2__highlight">Full-Stack Developer</span> with{' '}
          <strong>3+ years</strong> of experience merging creative design with secure development practices.
        </p>

        <p className={`about2__description about2__wipe-lr about2__wipe-delay-1 ${revealed ? 'about2__revealed' : ''}`}>
          I craft intuitive digital experiences while ensuring robust security from concept to deployment.
          Think of me as the architect who builds stunning digital spaces where users feel both delighted and secure.
        </p>

        {/* Roles pill row — bottom→top wipe */}
        <div className={`about2__roles about2__wipe-bt about2__wipe-delay-2 ${revealed ? 'about2__revealed' : ''}`}>
          {ROLES.map((r, i) => (
            <span key={i} className="about2__role-pill">{r}</span>
          ))}
        </div>

        {/* Education list — bottom→top wipe */}
        <div className={`about2__edu about2__wipe-bt about2__wipe-delay-3 ${revealed ? 'about2__revealed' : ''}`}>
          {EDU.map((e, i) => (
            <div key={i} className="about2__edu-item">
              <span className="about2__edu-icon">◈</span>
              <div className="about2__edu-text">
                <span className={`about2__edu-school ${e.underline ? 'about2__edu-school--ul' : ''}`}>
                  {e.school}
                </span>
                {e.degree && <span className="about2__edu-degree">{e.degree}</span>}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}
