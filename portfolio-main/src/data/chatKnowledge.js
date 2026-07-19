/*
 * Chat knowledge base, distilled from D:\AI\professional_knowledge_base and
 * technical_knowledge_base (2026-02-09). Each topic: keywords that trigger it
 * (single words score 1, phrases score 2) and a chat-sized answer.
 * Answers use short lead lines + newline bullet lines (bubble CSS is
 * white-space: pre-line). The bot speaks ABOUT Gagan in third person.
 */

export const TOPICS = [
  {
    id: 'about',
    keywords: ['who is', 'who are', 'gagan', 'yourself', 'himself', 'intro', 'introduce', 'introduction', 'about you', 'about him', 'about gagan', 'background', 'summary', 'bio'],
    answer: "Gagan is a designer-engineer in Boston, finishing his MS at Northeastern (Dec 2026).\n\nHis mix is rare: UX design roots, full-stack engineering, security ops at Accenture, and now AI. Most people have one or two of those. He has the set.",
  },
  {
    id: 'skills',
    keywords: ['skill', 'skills', 'stack', 'tech stack', 'technologies', 'tools', 'languages', 'what can he do', 'good at', 'know', 'expertise', 'proficient'],
    answer: "Quick map of his stack:\n\n✦ Frontend: React, TypeScript, Tailwind\n✦ Backend: Python (FastAPI), Node.js, SQL\n✦ Cloud: AWS, Terraform, Docker, CI/CD\n✦ Security: Splunk, Sentinel, CompTIA Security+\n✦ Design: Figma, Adobe Creative Suite\n\nWant details on any of these? Just ask.",
  },
  {
    id: 'experience',
    keywords: ['experience', 'work history', 'career', 'worked', 'companies', 'employment', 'job history', 'professional', 'past work', 'previous'],
    answer: "3+ years of professional experience:\n\n✦ Conifer Health (2025): Software Developer Co-op, healthcare data + C#/.NET\n✦ Accenture (2022 to 2024): React frontends + SIEM security\n✦ Basic First (2021): UX Designer\n✦ Freelance design, 2.5 years alongside\n\nThe Experience section on this page has the full story.",
  },
  {
    id: 'conifer',
    keywords: ['conifer', 'internship', 'intern', 'co-op', 'coop', 'healthcare', 'hospital', 'medical', 'sql server', 'stored procedure', 'blazor'],
    answer: "At Conifer Health (Jul to Nov 2025) he built the backend for a clinician-facing OB dashboard:\n\n✦ MS SQL stored procedures + C#/Blazor services, HIPAA environment\n✦ Cut data retrieval times by 30%\n✦ Found and fixed a data integrity bug that was corrupting billing records",
  },
  {
    id: 'accenture',
    keywords: ['accenture', 'siem', 'splunk', 'sentinel', 'cyware', 'threat', 'enterprise', 'analyst'],
    answer: "2.5 years at Accenture (2022 to 2024, Bangalore):\n\n✦ Built responsive React frontends\n✦ Integrated Cyware threat intel into client SIEM stacks (Splunk, Azure Sentinel)\n✦ 92% detection accuracy, 30% faster incident response",
  },
  {
    id: 'education',
    keywords: ['education', 'education background', 'degree', 'university', 'college', 'northeastern', 'masters', 'ms', 'study', 'studying', 'student', 'school', 'graduate', 'graduation', 'academic'],
    answer: "Currently: MS in Computer Software Engineering at Northeastern, Boston (graduating Dec 2026).\n\nBefore that: BE in Mechanical Engineering (India) and a Google UX Design Certificate.\n\nMechanical to software to design. The plot has range.",
  },
  {
    id: 'projects',
    keywords: ['project', 'projects', 'built', 'build', 'portfolio', 'work samples', 'made', 'showcase', 'best work', 'github'],
    answer: "The highlights:\n\n✦ Arcis: open-source security middleware, on npm + PyPI\n✦ Responza: AI voice triage, 2nd at BU Questrom hackathon\n✦ RoboSight: computer vision pipeline, 2nd at Hack-Nation\n✦ FlowSight: 5 AI agents, built in 48h at IBM Dev Day\n✦ SharedLM: deployed multi-LLM chat platform\n\nTap See projects below, or ask me about any of these.",
  },
  {
    id: 'arcis',
    keywords: ['arcis', 'middleware', 'open source', 'library', 'npm', 'pypi', 'security library'],
    answer: "Arcis is his open-source security middleware: one install, 20+ attack vectors covered, including prompt injection for AI apps.\n\n✦ SDKs in TypeScript, Python, and Go, plus a Rust CLI\n✦ 3,388+ cross-SDK tests\n✦ Published on npm and PyPI\n\nDocs: gagancm.github.io/arcis",
  },
  {
    id: 'responza',
    keywords: ['responza', 'voice', 'voice ai', '911', '311', 'emergency', 'triage', 'multilingual', 'questrom'],
    answer: "Responza is AI voice triage for city emergency lines. 2nd place at the BU Questrom GenAI Hackathon (2026).\n\n✦ Auto-detects English, Spanish, Mandarin, Hindi\n✦ Escalates real emergencies to 911, files 311 tickets for the rest\n✦ Live operator dashboard with map + streaming transcripts\n\nStack: FastAPI, React, Vapi, Deepgram, ElevenLabs.",
  },
  {
    id: 'flowsight',
    keywords: ['flowsight', 'watsonx', 'ibm', 'workflow', 'multi-agent', 'agents'],
    answer: "FlowSight was built in 48 hours at the IBM Dev Day hackathon:\n\n✦ 5 AI agents orchestrated with IBM watsonx\n✦ Ingests GitHub, Jira, Slack, and Teams data\n✦ Detects engineering bottlenecks and recommends fixes with confidence scores",
  },
  {
    id: 'robosight',
    keywords: ['robosight', 'computer vision', 'yolo', 'sam3', 'robot', 'robotics', 'vision', 'cv pipeline', 'hack-nation', 'hacknation'],
    answer: "RoboSight turns raw video into ground-truth data for humanoid robots.\n\n✦ 3 vision models in parallel: YOLO, SAM3, LFM2.5-VL\n✦ Accepts plain-English corrections, no GPU re-runs needed\n✦ 2nd place + Most Creative at Hack-Nation (1,500+ participants)\n\nBuilt in 12 hours on zero sleep.",
  },
  {
    id: 'sharedlm',
    keywords: ['sharedlm', 'shared lm', 'multi-llm', 'llm chat', 'mem0', 'electron app'],
    answer: "SharedLM is a deployed multi-LLM chat platform:\n\n✦ One interface for OpenAI, Anthropic, and Mistral\n✦ Memory persists across models (Mem0)\n✦ Web app + Electron desktop app\n\nLive at shared-lm.vercel.app",
  },
  {
    id: 'alphaearth',
    keywords: ['alphaearth', 'alpha earth', 'satellite', 'insurance', 'geospatial', 'earth engine', 'climate'],
    answer: "AlphaEarth automates climate insurance claims from satellite imagery. Gagan was the frontend lead.\n\n✦ Flood, wildfire, and roof damage detection from Sentinel-2, Landsat, MODIS\n✦ Real-time parametric triggers + disaster mapping\n✦ React, TypeScript, Google Earth Engine, Claude",
  },
  {
    id: 'hackathons',
    keywords: ['hackathon', 'hackathons', 'award', 'awards', 'win', 'wins', 'won', 'achievement', 'achievements', 'prize', 'competition', 'recognition'],
    answer: "Three podium finishes:\n\n✦ Responza: 2nd place, BU Questrom GenAI Hackathon (2026)\n✦ RoboSight: 2nd place + Most Creative, Hack-Nation Global AI (1,500+ participants)\n✦ FlowSight: built in 48 hours at IBM Dev Day\n\nThe Achievements section on this page has the details.",
  },
  {
    id: 'security',
    keywords: ['security', 'cybersecurity', 'cyber', 'owasp', 'pentest', 'comptia', 'infosec', 'appsec'],
    answer: "Security runs through everything he does:\n\n✦ CompTIA Security+ and A+ certified\n✦ 2.5 years of SIEM and threat intel work at Accenture\n✦ Arcis, his own security middleware, with prompt injection detection for AI apps",
  },
  {
    id: 'ai',
    keywords: ['ai', 'ml', 'machine learning', 'llm', 'rag', 'artificial intelligence', 'gpt', 'claude', 'gemini', 'model', 'agentic'],
    answer: "His AI work covers most of the map:\n\n✦ Multi-agent systems: FlowSight (IBM watsonx)\n✦ RAG: Soros-chatbot (Gemini + embeddings)\n✦ Computer vision: RoboSight (YOLO, SAM3)\n✦ Voice AI: Responza (Deepgram, ElevenLabs)\n✦ AI security: prompt injection detection in Arcis",
  },
  {
    id: 'design',
    keywords: ['design', 'ux', 'ui', 'figma', 'designer', 'adobe', 'photoshop', 'illustrator', 'behance', 'brand', 'graphic', 'creative', 'blender', 'procreate'],
    answer: "Design is where he started:\n\n✦ UX Designer at Basic First: dashboards, payment portals\n✦ 2.5 years of freelance brand + UI work\n✦ Tools: Figma, Photoshop, Illustrator, Procreate, Blender\n\nSee behance.net/gagancm, or the Design section right here.",
  },
  {
    id: 'cloud',
    keywords: ['cloud', 'devops', 'aws', 'terraform', 'docker', 'kubernetes', 'infrastructure', 'homelab', 'self-hosting', 'ci/cd', 'cicd', 'deploy', 'deployment'],
    answer: "Cloud and DevOps highlights:\n\n✦ Production-grade AWS built entirely with Terraform (VPC, auto-scaling, KMS)\n✦ Packer AMI builds + GitHub Actions CI/CD\n✦ 2 years running his own Dockerized home lab with Traefik",
  },
  {
    id: 'contact',
    keywords: ['contact', 'email', 'reach', 'linkedin', 'connect', 'get in touch', 'talk', 'message', 'call'],
    answer: "Fastest way: email cm.g@northeastern.edu (the Email me button below copies it).\n\nAlso:\n✦ linkedin.com/in/gagancm\n✦ github.com/Gagancm\n✦ behance.net/gagancm\n\nHe replies quickly.",
  },
  {
    id: 'hire',
    keywords: ['hire', 'hiring', 'available', 'availability', 'open to work', 'opportunity', 'opportunities', 'recruit', 'freelance', 'full-time', 'full time', 'job', 'position', 'role', 'intern for'],
    answer: "Yes! Open to full-time roles, freelance projects, and collaborations.\n\n✦ Based in Boston, MS from Northeastern (Dec 2026)\n✦ Best fit: full-stack, frontend/React, platform/DevOps, AI/ML, UX engineering\n\nEmail cm.g@northeastern.edu to start the conversation.",
  },
  {
    id: 'resume',
    keywords: ['resume', 'cv', 'download resume'],
    answer: "Email cm.g@northeastern.edu or message him on linkedin.com/in/gagancm and he'll send the latest resume right over.",
  },
  {
    id: 'location',
    keywords: ['location', 'located', 'where', 'boston', 'india', 'live', 'based', 'relocate', 'remote'],
    answer: "Boston, MA, at Northeastern University. Originally from Karnataka, India.\n\nHe's worked remote, hybrid, and on-site, so location is flexible.",
  },
  {
    id: 'certifications',
    keywords: ['certification', 'certifications', 'certified', 'certificate', 'security+', 'comptia'],
    answer: "Three that matter:\n\n✦ CompTIA Security+\n✦ CompTIA A+\n✦ Google UX Design Certificate\n\nThe security certs back up real SIEM work at Accenture.",
  },
  {
    id: 'website',
    keywords: ['website', 'this website', 'this site', 'this portfolio', 'site built', 'website built', 'built this', 'made this', 'react site', 'animations'],
    answer: "Hand-built with React 19 + Vite. No template.\n\n✦ Custom clip-path wipe animations, all handwritten\n✦ 3 themes (try the dot button, top-left)\n✦ Sanity CMS for projects, GitHub Pages hosting\n\nThis chatbot is part of it too.",
  },
  {
    id: 'hobbies',
    keywords: ['hobby', 'hobbies', 'fun', 'free time', 'interests', 'outside work', 'personal'],
    answer: "Outside work:\n\n✦ Runs a self-hosted home lab (Dockerized media server + blog)\n✦ Writes at overgeared.me\n✦ Draws and designs in Procreate\n✦ Builds hackathon projects on zero sleep (documented)",
  },
]

/* Small talk, checked before topic matching */
export const SMALLTALK = [
  {
    id: 'greeting',
    test: (t) => /^(h+e+l+l*o+w*|he+y+a*|hi+y*a*|yo+|sup+|hola|namaste|good\s*(morning|afternoon|evening)|greetings|wass?up)\b/.test(t) || /^(h+e+l+o+)\b/.test(t),
    answers: [
      "Hey! Ask me anything about Gagan: skills, experience, projects, hackathon wins, or how to reach him.",
      "Hello! I know Gagan's work inside out. Try asking about his projects, experience, or skills.",
    ],
  },
  {
    id: 'thanks',
    test: (t) => /\b(thanks?|thank you|thx|ty|appreciate)\b/.test(t),
    answers: [
      "Anytime! Anything else you want to know about Gagan?",
      "You're welcome! The Email me button below is the fastest way to reach the real one.",
    ],
  },
  {
    id: 'bye',
    test: (t) => /\b(bye+|goodbye|see ya|see you|later|cya)\b/.test(t),
    answers: [
      "Bye! If anything comes up, cm.g@northeastern.edu reaches the real Gagan.",
    ],
  },
  {
    id: 'bot-identity',
    test: (t) => /\b(who are you|what are you|are you (a )?(bot|ai|robot|human)|chatbot|your name)\b/.test(t),
    answers: [
      "I'm Gagan's digital twin: a small bot living in this portfolio, trained on his real resume and project history.\n\nAsk me about his skills, experience, projects, or awards.",
    ],
  },
  {
    id: 'help',
    test: (t) => /\b(help|what can you (do|answer)|options|commands)\b/.test(t),
    answers: [
      "I can answer questions about:\n\n✦ Skills and tech stack\n✦ Work experience and education\n✦ Projects (Arcis, Responza, FlowSight, RoboSight...)\n✦ Hackathon wins and certifications\n✦ How to hire or contact him\n\nFire away!",
    ],
  },
]

export const FALLBACKS = [
  "Hmm, that one's outside my training data.\n\nI'm solid on: skills, experience, projects, education, hackathon wins, and how to contact Gagan.",
  "I don't have a good answer for that yet.\n\nTry asking about his skills, work history, or projects. Or use the quick buttons below.",
]
