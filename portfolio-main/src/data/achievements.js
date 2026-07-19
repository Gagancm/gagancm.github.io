/*
 * Real achievements (updated 2026-07-17 from Gagan's LinkedIn posts).
 * Fields:
 *   event / org / date  - where and when
 *   place               - badge text
 *   project / tagline   - what was built
 *   description         - 2-3 outcome-focused sentences
 *   tech                - chip labels
 *   links               - [{ label, href }]
 *   image / imageAlt    - event photo (put file in public/, e.g. "/achievements/responza.webp");
 *                         null shows the bordered empty slot
 *   stats               - four { value, label } tiles
 *   keyDecisions        - technical decisions that shaped the build
 */
const ACHIEVEMENTS = [
  {
    event: 'BU Questrom GenAI Hackathon',
    org: 'Boston University · Questrom School of Business',
    date: 'April 2026',
    place: '2nd Place',
    project: 'Responza',
    tagline: 'Multilingual AI Voice Agent for 911 Triage',
    description:
      'A multilingual AI voice agent that acts as a first responder for non-emergency 911 calls. It answers callers in their own language, detects true emergencies and routes them straight to 911, and turns everything else into structured city service reports, cutting operator overload. Built with teammate Siddhraj Parmar.',
    tech: ['FastAPI', 'React', 'TypeScript', 'Vapi', 'Deepgram', 'ElevenLabs'],
    links: [
      { label: 'View on GitHub', href: 'https://github.com/Gagancm/Responza' },
    ],
    image: '/achievements/responza.jpg',
    imageAlt: 'Responza team at the BU Questrom Generative AI Hackathon winners screen',
    stats: [
      { value: '4', label: 'Languages Detected' },
      { value: '911', label: 'Auto-Escalation' },
      { value: '311', label: 'Tickets Automated' },
      { value: '24h', label: 'Dedup Window' },
    ],
    keyDecisions: [
      'Voice pipeline split across best-in-class services: Vapi orchestration, Deepgram transcription, ElevenLabs multilingual speech',
      'Emergency classifier escalates chest pain, fire, and accident calls straight to 911; everything else becomes a structured 311 ticket',
      '24-hour deduplication keeps repeat reports from flooding operators',
      'Live operator dashboard streams transcripts, AI summaries, and a city map in real time',
    ],
  },
  {
    event: 'Hack-Nation Global AI Hackathon',
    org: '4th Hack-Nation · Challenge 8: World2Data',
    date: 'January 2026',
    place: '2nd Place + Most Creative',
    project: 'RoboSight',
    tagline: 'AI Ground-Truth Pipeline for Humanoid Robots',
    description:
      'Training robots to understand the real world needs mountains of labeled video, and manual annotation is painfully slow. RoboSight runs three vision models in parallel (YOLO, SAM3, LFM2.5-VL) to turn raw video into structured ground truth for robot navigation automatically. Built in 12 hours on zero sleep with Raghav Gali and Sujay Sanakka Nagarajappa, placing 2nd among ~300 submissions worldwide.',
    tech: ['FastAPI', 'React', 'YOLO', 'SAM3', 'LFM2.5-VL', 'Modal GPU', 'OpenCV'],
    links: [
      { label: 'Watch Demo', href: 'https://lnkd.in/eBu_2RZv' },
    ],
    image: '/achievements/robosight.jpg',
    imageAlt: 'RoboSight winning the Creativity Award at the Hack-Nation Global AI Hackathon',
    stats: [
      { value: '12h', label: 'Build Time' },
      { value: '1,500+', label: 'Participants' },
      { value: '3', label: 'Vision Models' },
      { value: '2', label: 'Awards Won' },
    ],
    keyDecisions: [
      'Three vision models fused in parallel instead of trusting any single model',
      'Human-in-the-loop calibration: plain-English corrections retune the pipeline without re-running GPU inference',
      'Temporal state machine tracks object state across frames for consistent labels',
      'Dual GPU backend: Modal cloud (T4/A100) with a local NVIDIA fallback',
    ],
  },
]

export default ACHIEVEMENTS
