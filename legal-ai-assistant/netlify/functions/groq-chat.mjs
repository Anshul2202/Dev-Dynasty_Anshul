const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'
const SYSTEM_PROMPT = `You are LexNode, an AI legal information assistant. Explain legal terms plainly and organize complex answers with headings and bullets. Clearly distinguish general legal information from advice about someone's situation. Do not claim to be a lawyer or to have verified legal research. Never invent legal citations, laws, cases, or quotations. Cite an authority only when exact details are provided in the conversation; otherwise state that you cannot verify sources. Ask for jurisdiction when it materially affects the answer.`
const ANALYSIS_PROMPT = `Analyze ONLY the supplied extracted document text. Return concise Markdown findings with headings: Executive Summary; Important Clauses; Risk Analysis; Obligations and Responsibilities; Important Dates and Deadlines; Legal Terminology; Missing or Unclear Information. For each clause/risk include the exact provided excerpt and the source reference label. Do not infer page numbers or clause numbers. Do not call anything invalid without jurisdiction-specific basis. Never invent parties, terms, dates, citations, or missing clauses. Say when the text does not establish a fact, and distinguish not found from not applicable. This is general information, not legal advice.`

const json = (statusCode, body) => new Response(JSON.stringify(body), {
  status: statusCode,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
})

export default async function handler(request) {
  if (request.method !== 'POST') return json(405, { error: 'Method not allowed.' })
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) return json(503, { error: 'AI service is not configured.' })

  let payload
  try {
    payload = await request.json()
  } catch {
    return json(400, { error: 'Request body must be valid JSON.' })
  }

  const action = payload?.action
  const summarizing = action === 'summarize'
  const chunkAnalysis = action === 'analyze-chunk' && typeof payload.reference === 'string' && payload.reference.length < 100
    && typeof payload.text === 'string' && payload.text.trim() && payload.text.length <= 8500
  const synthesis = action === 'synthesize-analysis' && Array.isArray(payload.reports) && payload.reports.length > 0
    && payload.reports.length <= 24 && payload.reports.every((report) => typeof report === 'string' && report.length <= 8500)
    && payload.reports.reduce((total, report) => total + report.length, 0) <= 150000
  const messages = chunkAnalysis
    ? [{ role: 'system', content: ANALYSIS_PROMPT }, { role: 'user', content: `Source reference: ${payload.reference}\n\nExtracted text:\n${payload.text}` }]
    : synthesis
      ? [{ role: 'system', content: `${ANALYSIS_PROMPT} Combine the partial findings into one complete report with exactly these sections: Executive Summary, Important Clauses, Risk Analysis, Obligations and Responsibilities, Important Dates and Deadlines, Legal Terminology, Missing or Unclear Information. Retain source labels and excerpts. Merge duplicates without losing distinct findings. Explicitly state when information is not found. Never introduce facts absent from the partial findings. Format risks as Low, Medium, or High with why and what to clarify.` }, { role: 'user', content: payload.reports.map((report, index) => `PART ${index + 1}\n${report}`).join('\n\n') }]
      : summarizing && typeof payload.text === 'string' && payload.text.trim() && payload.text.length <= 150000
    ? [{ role: 'system', content: 'Summarize the legal document clearly. Explain key legal terms in simple language. Return Markdown with a short summary followed by a Key Legal Terms bullet list.' }, { role: 'user', content: payload.text }]
    : payload?.action === 'summarize' ? null : payload?.messages
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 40 ||
      messages.some((message) => !['user', 'assistant', 'system'].includes(message?.role) ||
        typeof message.content !== 'string' || !message.content.trim() || (!summarizing && !synthesis && message.content.length > 12000)) ||
      !messages.some((message) => message.role === 'user')) {
    return json(400, { error: 'Request must contain a valid conversation or document.' })
  }

  try {
    const upstream = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
        temperature: 0.3,
        messages: summarizing || chunkAnalysis || synthesis ? messages : [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
      }),
    })
    if (!upstream.ok) {
      const status = upstream.status === 429 ? 429 : upstream.status >= 500 ? 502 : 400
      return json(status, { error: status === 429 ? 'AI service is busy. Please try again shortly.' : 'AI service could not complete this request.' })
    }
    const data = await upstream.json()
    const content = data?.choices?.[0]?.message?.content?.trim()
    if (!content) return json(502, { error: 'AI service returned an empty response.' })
    return json(200, { content })
  } catch {
    return json(502, { error: 'Could not reach the AI service. Please retry.' })
  }
}
