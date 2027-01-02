import { portfolio as data } from './portfolio'
import { projectHref, type ProjectTarget } from './projectLinks'

type Link = { label: string; href: string }
type AiConcept = (typeof data.aiConcepts)[number]
export type ChatTopic =
  | ({ kind: 'project' } & ProjectTarget)
  | { kind: 'concept'; concept: AiConcept }
  | { kind: 'experience'; company?: string }
  | { kind: 'projects' | 'rag' | 'skills' | 'education' | 'contact' | 'resume' | 'profile' | 'location' }

export type PortfolioReply = { text: string; links?: Link[]; topic?: ChatTopic }

const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const mentions = (question: string, terms: string[]) =>
  terms.some((term) => ` ${question} `.includes(` ${normalize(term)} `))

const enterprise = data.projects.find(({ id }) => id === 'finassist')!
const docSearch = enterprise.workflows!.find(({ id }) => id === 'document-search')!
const docSearchIndex = enterprise.workflows!.indexOf(docSearch) + 1
const workflowFor = (project: ProjectTarget['project'], question: string) =>
  (project.workflows?.findIndex(({ label, chatAliases }) => mentions(question, [label, ...chatAliases])) ?? -1) + 1

function caseLink(project: ProjectTarget['project'], workflowIndex = 0): Link {
  const workflow = project.workflows?.[workflowIndex - 1]
  return {
    label: workflow ? `Open ${workflow.label} workflow` : `Open ${project.title} case study`,
    href: projectHref(project, workflowIndex),
  }
}

const validation = /\b(test\w*|validat\w*|evaluat\w*|accuracy|benchmark\w*|precision|mrr|metrics?)\b/
const followUp = /^(and |how (did|does|was|were|is)|what (about|did|were|was)|which |why |tell me more|go deeper|can you explain)|\b(it|that|this|there|those|its)\b/
const greeting = /^(?:h+i+|he+y+|he+l+o+|hiya|yo|namaste|good (?:morning|afternoon|evening))\b/
const commonName = /^(?:there|pavan(?: thorat)?|pavan ai|bot|everyone)$/
const assistantIntro = 'I’m Pavan’s portfolio guide. Ask me what he built, how he tested it, or how to get in touch.'
const detailRequest = /\b(in detail|more detail\w*|detailed|tell me more|go deeper|elaborate|expand on|break it down|step by step|deep dive|full (?:details|overview))\b/
const detailOnly = /^(?:please )?(?:tell me more|more detail\w*|give me (?:more|full) detail\w*|go deeper|elaborate|expand on (?:it|that)|break it down|explain (?:it |that )?(?:in detail|step by step))(?: please)?$/

function generalConcept(question: string) {
  const asksForDefinition = /^(?:(?:can|could|would) you )?(?:what (?:is|are|does)|define|explain|describe|tell me about)\b/.test(question)
  const refersToPortfolio = /\b(pavan|he|his|your|project\w*|case stud\w*|finassist|docsearch|enterprise)\b/.test(question)
  if (!refersToPortfolio && asksForDefinition) {
    const matches = data.aiConcepts
      .flatMap((concept) => concept.terms.map((term) => ({ concept, term })))
      .filter(({ term }) => mentions(question, [term]))
    return matches.sort((a, b) => b.term.length - a.term.length)[0]?.concept
  }
  return data.aiConcepts.find(({ terms }) => terms.some((term) => normalize(term) === question))
}

function findTopic(question: string, previous?: ChatTopic): ChatTopic | undefined {
  if (previous && detailOnly.test(question)) return previous
  if (/\b(contact|email|e mail|phone|mobile|whatsapp|whats app|linkedin|reach|call|hire|interview)\b|\b(?:your|his|pavan s) number\b/.test(question)) return { kind: 'contact' }
  if (/\b(resume|cv|download)\b/.test(question)) return { kind: 'resume' }
  if (/\b(education|degree|college|graduat\w*|studied)\b/.test(question)) return { kind: 'education' }
  if (/\b(where (?:is|are) (?:pavan(?: thorat)?|he|you) (?:based|located)|where (?:does|do) (?:pavan(?: thorat)?|he|you) live|(?:his|pavan s|your) location|working from|based in (?:pune|maharashtra))\b|^(?:location|where is pavan(?: thorat)?)$/.test(question)) {
    return { kind: 'location' }
  }

  const project = data.projects.find(({ title, chatAliases }) => mentions(question, [title, ...chatAliases]))
  const workflowIndex = workflowFor(enterprise, question)
  if (project) return { kind: 'project', project, workflowIndex: workflowFor(project, question) }

  const concept = generalConcept(question)
  if (concept) return { kind: 'concept', concept }

  const job = data.experience.find(({ company }) => mentions(question, [company]))
  if (job) return { kind: 'experience', company: job.company }
  if (previous?.kind === 'project' && /^(show|send|share|open|give).{0,35}\blink\b|^link please$/.test(question)) {
    return previous
  }

  if (workflowIndex) return { kind: 'project', project: enterprise, workflowIndex }
  if (/\b(projects?|case studies)\b/.test(question) && !/\b(rag|it|that|this)\b/.test(question)) return { kind: 'projects' }
  if (previous?.kind === 'project' && followUp.test(question)
    && (validation.test(question) || /\b(measure\w*|tools?|technolog\w*|stack|architect\w*|step\w*|retriev\w*|work\w*|build|built|result\w*|impact|challenges?|duration|long|role|more|there|it|explain|problem)\b/.test(question))) return previous

  if (/\b(rag|retrieval augmented generation|faiss|retrieval|embeddings)\b/.test(question)) return { kind: 'rag' }
  if (/\b(agentic ai|langgraph|tool routing)\b/.test(question) && /\b(build|built|used|workflow|route|agent\w*)\b/.test(question)) {
    return { kind: 'project', project: enterprise, workflowIndex: 0 }
  }
  if (/\b(skills?|expertise|stack|technolog\w*|tools?|python|openai|langchain|langgraph|tensorflow|hugging face)\b/.test(question)) return { kind: 'skills' }
  if (/\b(experience|career|employment|worked|work history|current role|employer)\b/.test(question)) return { kind: 'experience' }
  if (/\b(where does (?:he|pavan) work|(?:he|pavan) (?:work|working) (?:now|currently))\b/.test(question)) {
    return { kind: 'experience', company: data.experience[0].company }
  }
  if (/\b(who is (?:pavan|he)|who s pavan|about (?:pavan|him|yourself)|introduce yourself|background|what does (?:he|pavan) do)\b/.test(question)) return { kind: 'profile' }
  if (previous && followUp.test(question) && /\b(more|there|it|that|validation|testing|link|details)\b/.test(question)) return previous
  if (/\bwhat (?:has|did) (?:he|pavan) (?:built|build|made|make)\b/.test(question)) return { kind: 'projects' }
}

function contactAnswer(question: string): PortfolioReply {
  const links = data.links
  const contact: Link = { label: 'See contact links', href: '#contact' }
  if (/\b(whatsapp|whats app)\b/.test(question)) {
    return { text: `You can reach Pavan on WhatsApp at ${links.phone}.`, links: [{ label: 'Open WhatsApp', href: 'https://wa.me/' + links.whatsapp }] }
  }
  if (/\blinkedin\b/.test(question)) {
    return { text: 'You can connect with Pavan on LinkedIn.', links: [{ label: 'Open LinkedIn profile', href: links.linkedin }] }
  }
  if (/\b(phone|mobile|call|number)\b/.test(question)) {
    return { text: `You can call Pavan at ${links.phone}.`, links: [{ label: 'Call Pavan', href: 'tel:' + links.phone.replaceAll(' ', '') }] }
  }
  return {
    text: /\b(e ?mail)\b/.test(question)
      ? `Pavan’s email address is ${links.email}.`
      : `You can email Pavan at ${links.email} or call ${links.phone}. His About section also has WhatsApp and LinkedIn links.`,
    links: [{ label: 'Email Pavan', href: 'mailto:' + links.email }, contact],
  }
}

function answerProject(question: string, target: ProjectTarget, detailed: boolean): PortfolioReply {
  const { project, workflowIndex } = target
  const workflow = project.workflows?.[workflowIndex - 1]
  const view = workflow ?? project
  const subject = workflow ? `${project.title} · ${workflow.label}` : project.title
  const links = [caseLink(project, workflowIndex)]
  const excerpt = (copy: string) => `From Pavan’s case study for ${subject}:\n\n“${copy}”`

  if (/\b(link|open|show me the case study)\b/.test(question)) return { text: `Here is the case study for ${subject}.`, links }
  if (validation.test(question) || /\b(how well|how fast|percentage|how much|success rate)\b/.test(question)) {
    return { text: excerpt(view.evaluation), links }
  }
  if (/\b(tools?|tech stack|technolog\w*|libraries|frameworks)\b/.test(question)) {
    return { text: `${subject} lists ${(workflow ? view.tags : project.technologies ?? view.tags).join(', ')}.`, links }
  }
  if (/\b(how long|duration|months?)\b/.test(question)) {
    return { text: project.duration ? `The portfolio lists ${project.title} as a ${project.duration} project.` : 'A separate duration is unavailable for this workstream.', links }
  }
  if (/\b(role|responsib\w*|personally|contribut\w*|what did .*build)\b/.test(question)) {
    return { text: excerpt(view.contribution), links }
  }
  if (/\b(challenges?|problem|why was|what needed)\b/.test(question)) return { text: excerpt(view.challenge), links }
  if (/\b(impact|outcome|result\w*|what changed)\b/.test(question)) return { text: excerpt(workflow ? workflow.evaluation : project.impact ?? view.evaluation), links }
  if (detailed) {
    const steps = view.steps.map(({ title, detail }) => `${title}: ${detail}`).join('\n')
    return {
      text: [
        subject,
        `Challenge: ${view.challenge}`,
        `Pavan’s contribution: ${view.contribution}\n\n${steps}`,
        `How it was validated: ${view.evaluation}`,
      ].join('\n\n'),
      links,
    }
  }
  if (/\b(architect\w*|steps?|pipeline|how does .*work|how did it work|tool routing)\b/.test(question)) {
    const steps = view.steps.map(({ title, detail }) => `${title}: ${detail}`).join('\n')
    return { text: `${subject}\n\n${steps}`, links }
  }
  const flow = view.steps.map(({ title }) => title).join(' → ')
  return { text: `${workflow ? subject + '\n\n' : ''}${view.summary}\n\nArchitecture: ${flow}.`, links }
}

export function answerPortfolio(message: string, previous?: ChatTopic): PortfolioReply {
  const normalized = normalize(message.normalize('NFD').replace(/\p{Diacritic}/gu, ''))
    .replace(/\bwhat s\b/g, 'what is')
  const greets = greeting.test(normalized)
  const question = normalized.replace(greeting, '').trim()
  const detailed = detailRequest.test(question)
  if (greets && (!question || commonName.test(question) || /^there (?:pavan|friend)$/.test(question))) {
    return { text: `Hi! ${assistantIntro}`, links: [{ label: 'Explore projects', href: '#projects' }] }
  }
  if (/^(?:how are you(?: doing)?|who are you|what are you|what can (?:you do|i ask(?: you)?)|how can you help(?: me)?|can you help(?: me)?)$/.test(question)) {
    return { text: assistantIntro, links: [{ label: 'Explore projects', href: '#projects' }] }
  }
  if (/^(?:thanks(?: a lot)?|thank you(?: so much)?|cheers|got it)(?: pavan)?$/.test(question)) {
    return { text: 'You’re welcome! I’m happy to answer another question about Pavan’s work.' }
  }
  const topic = findTopic(question, previous)
  if (!topic) return {
    text: 'I can help with Pavan’s work and general AI topics. Try “What is RAG?”, “Explain FinAssist in detail”, or “How does the DTC analyzer work?”.',
    links: [{ label: 'Explore projects', href: '#projects' }, { label: 'Contact Pavan', href: '#contact' }],
  }

  switch (topic.kind) {
    case 'project':
      return { ...answerProject(question, topic, detailed), topic }
    case 'concept':
      return {
        text: detailed ? `${topic.concept.brief}\n\n${topic.concept.detail}` : topic.concept.brief,
        links: [{ label: 'See how Pavan applied it', href: topic.concept.project }],
        topic,
      }
    case 'projects':
      {
        const projectSummary = data.projects.map((project) => `${project.title}: ${project.summary}`).join('\n\n')
      return {
        text: `${projectSummary}\n\nFinAssist’s core workflows are DocSearch, Text-to-SQL, and Agentic AI with LangGraph.`,
        links: data.projects.flatMap((project) => [caseLink(project), ...(project === enterprise ? enterprise.workflows!.slice(0, 3).map((_, index) => caseLink(enterprise, index + 1)) : [])]),
        topic,
      }
      }
    case 'rag': {
      const text = validation.test(question)
        ? docSearch.evaluation
        : `FinAssist uses RAG in its DocSearch workflow. ${docSearch.summary}`
      return {
        text,
        links: [caseLink(enterprise, docSearchIndex), caseLink(enterprise)],
        topic,
      }
    }
    case 'experience': {
      const jobs = data.experience.filter(({ company }) => !topic.company || company === topic.company)
      const roles = jobs.map(({ role, company, period, summary }) => `${role} at ${company} · ${period}\n“${summary}”`)
      const overview = `${data.engineeringExperience}. Current focus: ${data.focus}.`
      const text = detailed || topic.company ? [overview, ...roles].join('\n\n') : `${overview}\n\n${data.experience[0].summary}`
      return { text, links: [{ label: 'View experience', href: '#experience' }], topic }
    }
    case 'skills': {
      const matches = data.skills.filter(({ title, items }) => mentions(question, [title, ...items]))
      const groups = matches.length ? matches : data.skills
      return { text: groups.map(({ title, items }) => `${title}: ${items.join(', ')}.`).join('\n'), links: [{ label: 'View technical skills', href: '#skills' }], topic }
    }
    case 'education':
      return { text: `Pavan completed a ${data.education.degree} at ${data.education.school} in ${data.education.year}.`, links: [{ label: 'View education', href: '#experience' }], topic }
    case 'location':
      return { text: `Pavan is based in ${data.location}.`, links: [{ label: 'About Pavan', href: '#about' }], topic }
    case 'contact':
      return { ...contactAnswer(question), topic }
    case 'resume':
      return { text: 'Here’s Pavan’s public résumé.', links: [{ label: 'Download résumé', href: './' + data.resume }], topic }
    case 'profile': {
      const overview = `${data.name} is a ${data.title} with ${data.engineeringExperience.toLowerCase()}. He works on enterprise document search, RAG and Text-to-SQL at Wipro.`
      const details = [
        `Education: ${data.education.degree}, ${data.education.school} (${data.education.year}).`,
        ...data.profile.specialties.map(({ title, detail }) => `${title}: ${detail}`),
        data.profile.interests,
      ]
      return { text: detailed ? [overview, ...details].join('\n\n') : overview, links: [{ label: 'About Pavan', href: '#about' }], topic }
    }
  }
}
