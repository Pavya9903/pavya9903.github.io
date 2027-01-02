// Serverless endpoint scaffold for Vercel/Netlify-style runtimes.
// Set GROQ_API_KEY in the hosting provider's environment variables; never ship it to the browser.
const knowledge = `Pavan Thorat is a Generative AI Engineer with five years of software engineering experience. His public portfolio focuses on enterprise Generative AI, RAG, Agentic AI, Text-to-SQL, Python, LangChain, LangGraph, embeddings, vector databases and cloud AI services. Projects include Enterprise AI Search and a Generative AI RAG analyzer. Contact: thoratp8605@gmail.com, +91 8605181153, WhatsApp https://wa.me/918605181153. Education: Bachelor of Technology / Engineering from K K Wagh College of Engineering, Nashik (2021).`

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 })
  const key = process.env.GROQ_API_KEY
  if (!key) return Response.json({ error: 'Chat service is not configured' }, { status: 503 })
  const body = (await request.json()) as { message?: string }
  if (!body.message?.trim()) return Response.json({ error: 'Message is required' }, { status: 400 })
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'llama-3.3-70b-versatile', temperature: 0.2, messages: [
      { role: 'system', content: `Answer only from this verified portfolio context. Never invent qualifications, employers, metrics or projects. If the answer is missing, say so and direct the visitor to contact Pavan.\n\n${knowledge}` },
      { role: 'user', content: body.message },
    ] }),
  })
  if (!response.ok) return Response.json({ error: 'The assistant is temporarily unavailable' }, { status: 502 })
  const result = await response.json() as { choices?: Array<{ message?: { content?: string } }> }
  return Response.json({ answer: result.choices?.[0]?.message?.content || 'I could not find an answer in the portfolio.' })
}
