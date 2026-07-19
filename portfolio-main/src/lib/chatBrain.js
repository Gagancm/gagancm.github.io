import { TOPICS, SMALLTALK, FALLBACKS } from '../data/chatKnowledge.js'

/*
 * Tiny client-side intent matcher. Normalizes the input, checks small talk
 * first (regex, typo-tolerant), then scores every topic by keyword hits:
 * single words score 1, phrases score 2, best score wins.
 */

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

function normalize(raw) {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9+#./\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function getBotReply(raw) {
  const text = normalize(raw)
  if (!text) return pick(FALLBACKS)

  const wordCount = text.split(' ').length
  for (const st of SMALLTALK) {
    if (!st.test(text)) continue
    // A greeting only counts when the message IS a greeting; "hi tell me
    // about X" should fall through to topic matching.
    if (st.id === 'greeting' && wordCount > 3) continue
    return pick(st.answers)
  }

  const padded = ` ${text} `
  let best = null
  let bestScore = 0

  for (const topic of TOPICS) {
    let score = 0
    for (const kw of topic.keywords) {
      if (padded.includes(` ${kw} `)) score += kw.includes(' ') ? 2 : 1
    }
    if (score > bestScore) {
      best = topic
      bestScore = score
    }
  }

  return best ? best.answer : pick(FALLBACKS)
}

/* Typing delay scaled to answer length so long answers feel typed */
export function typingDelayFor(answer) {
  return Math.min(1600, 500 + answer.length * 3)
}
