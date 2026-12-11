const FALLBACK_MESSAGE = 'AI service temporarily unavailable. Please try again.'

async function callGroqFunction(payload) {
  const response = await fetch('/.netlify/functions/groq-chat', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || FALLBACK_MESSAGE)
  return data
}

export async function analyzeDocument(chunks, onProgress = () => {}) {
  if (!chunks.length) throw new Error('No readable text was extracted from this document.')
  if (chunks.length > 24) throw new Error('This document exceeds the safe analysis limit (204,000 extracted characters). No partial analysis was produced.')
  const reports = []
  for (let index = 0; index < chunks.length; index += 1) {
    onProgress(index + 1, chunks.length)
    const result = await callGroqFunction({ action: 'analyze-chunk', ...chunks[index] })
    reports.push(`Source reference: ${chunks[index].reference}\n${result.content}`)
  }
  onProgress(chunks.length, chunks.length, true)
  const { content } = await callGroqFunction({ action: 'synthesize-analysis', reports })
  const pageReferences = [...new Set(chunks.map(({ reference }) => reference).filter((reference) => reference.startsWith('PDF page ')))]
  return pageReferences.length
    ? `${content}\n\n### PDF source pages processed\n${pageReferences.map((reference) => `- ${reference}`).join('\n')}`
    : content
}

export async function sendMessageToGroq(conversation) {
  const messages = Array.isArray(conversation) ? conversation : [{ role: 'user', content: conversation }]
  const { content } = await callGroqFunction({ messages })
  return content
}

export async function summarizeDocument(text) {
  try {
    const { content } = await callGroqFunction({ action: 'summarize', text })
    return content
  } catch {
    return 'Failed to summarize document.'
  }
}
