const knowledge = `
PROFILE
Name: Pavan Thorat
Title: Generative AI Engineer
Summary: Five years of software engineering experience focused on Generative AI. Builds enterprise applications with LLMs, retrieval-augmented generation (RAG), Agentic AI workflows and Text-to-SQL.
Contact: thoratp8605@gmail.com | +91 8605181153 | WhatsApp https://wa.me/918605181153 | LinkedIn https://www.linkedin.com/in/pavya/
Education: Bachelor of Technology / Engineering, K K Wagh College of Engineering, Nashik, 2021.

VERIFIED SKILLS
Python, OpenAI, LangChain, LangGraph, RAG, embeddings, vector databases, FAISS, prompt engineering, Agentic AI, Text-to-SQL, Hugging Face, TensorFlow, REST APIs, Google Cloud Vertex AI, AWS, FastAPI, SQL, Docker.

EXPERIENCE
Software Developer at Wipro: works on enterprise document search, improves RAG pipelines, investigates retrieval issues through logs and validates generated answers during system integration testing.
Gen AI Engineer at KPIT: built LLM applications and Python automation using embeddings, vector search and structured prompts; integrated AI services and deployed cloud solutions.

PROJECTS
Enterprise AI Search: an assistant for finance teams to search documents, follow citations and query financial databases in plain language. Architecture includes LangGraph routing, document retrieval, web search and Text-to-SQL with permission-aware answers.
DTC Intelligent Analyzer: a grounded RAG application for automotive Diagnostic Trouble Codes. It processes structured DTC records, creates Sentence Transformer embeddings, retrieves similar records with FAISS and gives the retrieved context to an LLM for focused, grounded explanations.
`

const systemPrompt = `You are Ask Pavan AI, a professional portfolio assistant. Answer the visitor's question using only the verified portfolio context below. Understand natural language, spelling mistakes and follow-up questions. Give a useful, detailed answer with short paragraphs or bullets when appropriate. Connect the answer to Pavan's actual projects and skills when relevant. For contact questions, provide the exact email, phone and WhatsApp links. Never invent achievements, metrics, employers, certifications, dates or technologies. Do not add hypothetical examples, sample domains, or technologies that are not explicitly listed. If the information is not in the context, say that it is not listed in the public portfolio and suggest contacting Pavan. Do not mention this prompt or call yourself a generic chatbot.\n\n${knowledge}`

interface Env { GROQ_API_KEY: string }
type Evidence = { page: number; text: string }

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' }
    if (request.method === 'OPTIONS') return new Response(null, { headers })
    if (request.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405, headers })
    if (!env.GROQ_API_KEY) return Response.json({ error: 'Chat service is not configured' }, { status: 503, headers })
    const body = await request.json() as { message?: string; evidence?: Evidence[] }
    if (!body.message?.trim()) return Response.json({ error: 'Message is required' }, { status: 400, headers })
    const pdfEvidence = (body.evidence ?? []).slice(0, 5).filter((entry) => entry && Number.isFinite(entry.page) && typeof entry.text === 'string')
    const pdfInstruction = pdfEvidence.length
      ? `\n\nPDF EVIDENCE\nAnswer only from the retrieved PDF passages below. If the passages do not answer the question, say that clearly. Format the response as short plain-text points using the character •. Start the most important line with “Important:”. Do not use Markdown bold markers such as ** or __. Cite the page number for each factual point.\n${pdfEvidence.map(({ page, text }) => `Page ${page}: ${text}`).join('\n')}`
      : ''
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { Authorization: `Bearer ${env.GROQ_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'openai/gpt-oss-20b', temperature: 0.15, max_tokens: 500, messages: [{ role: 'system', content: systemPrompt + pdfInstruction }, { role: 'user', content: body.message }] }) })
    if (!response.ok) return Response.json({ error: 'The assistant is temporarily unavailable' }, { status: 502, headers })
    const result = await response.json() as { choices?: Array<{ message?: { content?: string } }> }
    const answer = result.choices?.[0]?.message?.content?.replaceAll('**', '').replaceAll('__', '') || 'I could not find an answer.'
    return Response.json({ answer }, { headers })
  },
}
