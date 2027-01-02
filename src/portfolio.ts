// Public copy only. This file also supplies the downloadable PDF and search metadata.
import type { Design } from './design'

export const portfolio = {
  design: 'conversation' as Design,
  name: 'Pavan Thorat',
  title: 'Generative AI Engineer',
  engineeringExperience: 'Five years of software engineering experience',
  focus: 'Generative AI, enterprise RAG, Agentic AI and Text-to-SQL',
  intro:
    'I build enterprise Generative AI systems with large language models (LLMs), retrieval-augmented generation (RAG), Agentic AI and Text-to-SQL.',
  description:
    'Pavan Thorat, Generative AI Engineer. Explore enterprise AI engineering projects in RAG, Agentic AI, document intelligence and Text-to-SQL.',
  links: {
    github: '',
    linkedin: 'https://www.linkedin.com/in/pavya/',
    email: 'thoratp8605@gmail.com',
    phone: '+91 8605181153',
    whatsapp: '918605181153',
  },
  resume: 'Pavan-Thorat-Resume.pdf',
  headings: {
    projects: { label: 'Portfolio', title: 'Projects' },
    experience: { label: 'Career', title: 'Experience' },
    skills: { label: 'Expertise', title: 'Technical skills' },
    contact: { label: 'Contact', title: 'Get in touch' },
  },
  navigation: [
    { id: 'home', label: 'Home' },
    { id: 'projects', label: 'Projects' },
    { id: 'experience', label: 'Experience' },
    { id: 'skills', label: 'Skills' },
    { id: 'about', label: 'About' },
    { id: 'contact', label: 'Contact' },
  ],
  stack: ['Python', 'OpenAI', 'LangChain', 'Hugging Face', 'TensorFlow', 'Google Cloud'],
  chatPrompts: ['How does Enterprise AI Search work?', 'Where has Pavan used RAG?', 'How can I contact Pavan?'],
  architectureDemo: {
    question: 'Can I expense a home office monitor?',
    steps: [
      { label: 'Intent detection', text: 'The question asks about a policy, so the router classifies it as a document lookup.' },
      { label: 'Tool selection', text: 'The router selects document search and passes the question to the retrieval tool.' },
      { label: 'Retrieval', text: 'Fictional Workplace Guide §4.2: One external monitor per employee is eligible for reimbursement with manager approval and a receipt.' },
      { label: 'Answer', text: 'Yes. You can expense one external monitor with manager approval and a receipt. Source: Fictional Workplace Guide §4.2.' },
    ],
  },
  ragDemo: {
    title: 'RAG in motion',
    steps: [
      { label: 'Query', text: '“How does the DTC analyzer find similar trouble codes?”' },
      { label: 'Embed', text: 'An embedding represents the meaning of the question as a vector.' },
      { label: 'Retrieve', text: 'Search finds the passage about FAISS in the DTC case study.' },
      { label: 'Generate', text: 'The model uses the retrieved passage to draft an answer.' },
      {
        label: 'Answer',
        text: 'FAISS compares embeddings to find similar trouble codes.',
      },
    ],
  },
  projects: [
    {
      id: 'enterprise-ai-search',
      chatAliases: ['enterprise search', 'financial search', 'finance assistant', 'financial assistant', 'finassist'],
      title: 'Enterprise AI Search',
      field: 'Banking & financial services',
      role: 'Senior Generative AI Engineer',
      duration: '10 months',
      featured: {
        problem: 'Finance teams needed a single way to find policy passages and query financial data in plain language, with answers limited to information they could access.',
        contribution: 'I built LangGraph routing to document search, Text-to-SQL and web search, refined retrieval and citations, and worked on permission checks.',
        validation: 'I checked document ranking and citation coverage, compared generated SQL with reference queries, and traced mismatches during system integration testing.',
      },
      summary:
        'An AI assistant that lets finance teams search documents, check citations and query financial databases in plain language.',
      resumeDetail:
        'I used LangGraph to route questions to specialized tools and applied user permissions to the results. I improved document search with FAISS and hybrid retrieval, traced citations to source passages and evaluated Text-to-SQL queries against reference SQL. I also reduced delays in web search by removing duplicate URL checks and tuning timeouts.',
      label: 'Overview',
      challenge:
        'A banking employee might need a passage from a policy, a summary of a report or a figure from a database. Keyword search missed relevant passages, and database queries required SQL. Each answer also had to respect the employee’s access rights.',
      steps: [
        {
          icon: 'brain',
          title: 'Intent',
          detail:
            'I refined the prompts and decision order an LLM used to distinguish document searches, SQL queries, summaries and conversational questions.',
        },
        {
          icon: 'route',
          title: 'LangGraph',
          detail:
            'I used LangGraph to track conversation state and route each request to the appropriate tool, preserving context across follow-up questions.',
        },
        {
          icon: 'layers',
          title: 'Tools',
          detail:
            'I integrated document retrieval, web search and Text-to-SQL into the assistant. I also worked on permission checks and automated access notifications.',
        },
        {
          icon: 'message',
          title: 'Answer',
          detail:
            'I refined prompts so the model based its answers on information the user could access and cited supporting passages for document questions.',
        },
      ],
      evaluation:
        'During system integration testing, I compared answers with expected results. I traced production issues through application logs and documented discrepancies in Jira for developers, testers and business stakeholders.',
      impact:
        'Finance teams could use one conversation to find source documents and explore financial data without writing SQL or switching between search tools.',
      tags: ['LangGraph', 'RAG', 'Text-to-SQL', 'Azure OpenAI'],
      technologies: [
        'Python',
        'LangChain',
        'LangGraph',
        'Azure OpenAI',
        'Vertex AI',
        'Gemini',
        'RAG',
        'FAISS',
        'SQL',
        'FastAPI',
        'REST APIs',
        'Docker',
      ],
      workflows: [
        {
          id: 'document-search',
          chatAliases: ['document retrieval', 'doc search', 'hybrid search', 'hybrid retrieval', 'citations', 'reranking'],
          label: 'Document search',
          challenge:
            'I built a document-search flow that retrieves relevant passages and keeps citations tied to the source context.',
          steps: [
            {
              icon: 'file',
              title: 'Chunks',
              detail: 'I preserved document names and metadata while creating searchable chunks.',
            },
            {
              icon: 'database',
              title: 'FAISS',
              detail:
                'I embedded passages, indexed them in FAISS and combined semantic and keyword search.',
            },
            {
              icon: 'layers',
              title: 'Rerank',
              detail:
                'I tuned retrieval and reranking to improve relevance and reduce duplicate chunks.',
            },
            {
              icon: 'search',
              title: 'Cite',
              detail: 'I connected citations to the supporting document passages used by the answer.',
            },
          ],
          evaluation:
            'I evaluated ranking with Precision@K and mean reciprocal rank (MRR). I also checked whether answers stayed faithful to the sources and whether citations covered the relevant claims.',
          tags: ['Sentence Transformers', 'FAISS', 'Hybrid search', 'Reranking'],
        },
        {
          id: 'text-to-sql',
          chatAliases: ['sql', 'oracle', 'database queries', 'schema metadata', 'joins'],
          label: 'Text-to-SQL',
          challenge:
            'Finance teams used business terms that differed from Oracle table and column names. Even a valid SQL query could select the wrong tables, joins or filters.',
          steps: [
            {
              icon: 'database',
              title: 'Schema',
              detail:
                'I extracted Oracle schema metadata and prototyped an LLM workflow to describe frequently used tables and columns in business terms.',
            },
            {
              icon: 'layers',
              title: 'Rules',
              detail:
                'I analyzed historical queries and built prototypes to extract join pairs, filters and reusable business rules.',
            },
            {
              icon: 'message',
              title: 'Examples',
              detail:
                'I paired representative business questions with SQL examples to show the model how to apply database-specific patterns.',
            },
            {
              icon: 'code',
              title: 'SQL',
              detail:
                'I supplied the model with schema descriptions, relationships and examples to translate natural-language questions into SQL.',
            },
          ],
          evaluation:
            'I compared generated SQL with reference queries for a set of business questions. When tables, filters or joins differed, I traced the mismatch and revised the schema context and prompts.',
          tags: ['Oracle', 'SQL', 'Schema metadata', 'Few-shot prompting'],
        },
        {
          id: 'web-search',
          chatAliases: ['web lookup', 'url checks', 'search latency', 'web sources'],
          label: 'Web search',
          challenge:
            'External web sources could slow down answers. I investigated the search workflow and improved its handling of network requests.',
          steps: [
            {
              icon: 'test',
              title: 'Profile',
              detail: 'I added timing logs to measure how long each search operation took.',
            },
            {
              icon: 'globe',
              title: 'URLs',
              detail:
                'I identified and removed repeated requests that checked the same URL for availability.',
            },
            {
              icon: 'code',
              title: 'Timeouts',
              detail:
                'I centralized timeout settings and adjusted how long the workflow waited for slow sources.',
            },
            {
              icon: 'layers',
              title: 'Workers',
              detail:
                'I moved blocking operations to worker threads so other work could continue during network requests.',
            },
          ],
          evaluation:
            'The optimized workflow returned results sooner in development tests. The baseline came from a separate integration environment, so the timing comparison was not a controlled benchmark.',
          tags: ['Python', 'Web search APIs', 'Multithreading', 'Logging'],
        },
      ],
    },
    {
      id: 'dtc-intelligent-analyzer',
      chatAliases: ['dtc', 'dtc analyzer', 'intelligent analyzer', 'trouble codes', 'diagnostic records'],
      title: 'DTC Intelligent Analyzer',
      field: 'Generative AI · RAG',
      duration: '48 months',
      summary:
        'A grounded RAG application that retrieves similar records and uses an LLM to summarize the most relevant context.',
      challenge:
        'Users needed concise, grounded explanations from a large structured dataset. Search had to surface relevant records before the model generated a response.',
      steps: [
        {
          icon: 'database',
          title: 'DTC data',
          detail:
            'I created embeddings from structured records so the application could search by semantic similarity.',
        },
        {
          icon: 'search',
          title: 'FAISS',
          detail:
            'I integrated FAISS to retrieve relevant records and supply context for the language model.',
        },
        {
          icon: 'brain',
          title: 'LLM',
          detail:
            'I designed structured prompts that use retrieved records to produce a focused, context-aware summary.',
        },
        {
          icon: 'file',
          title: 'Summary',
          detail: 'I built an API layer so enterprise tools could use the analysis.',
        },
      ],
      evaluation:
        'I evaluated how well the summaries matched the diagnostic context. Grounding the model in retrieved records reduced hallucinations.',
      tags: ['RAG', 'FAISS', 'Embeddings', 'LLMs'],
    },
  ],
  background:
    'I have five years of software engineering experience. My current focus is building enterprise applications with large language models, RAG, Agentic AI and Text-to-SQL. I use Python, LangChain, LangGraph and cloud AI services to connect language models to trusted information and tools.',
  experience: [
    {
      role: 'Software Developer',
      company: 'Wipro',
      period: 'Apr 2026 – Present',
      summary:
        'I work on document search for an enterprise AI platform. I improve RAG pipelines, investigate retrieval issues through logs and validate generated answers during system integration testing.',
      tags: ['Python', 'RAG', 'Vertex AI', 'REST APIs'],
    },
    {
      role: 'Gen AI Engineer',
      company: 'KPIT',
      period: 'Nov 2021 – Mar 2026',
      summary:
        'I built LLM applications and Python automation tools using embeddings, vector search and structured prompts. I integrated AI services and deployed scalable solutions in the cloud.',
      tags: ['LLMs', 'Embeddings', 'Vector databases', 'Agentic AI'],
    },
  ],
  education: {
    degree: 'Bachelor of Technology / Engineering',
    school: 'K K Wagh College of Engineering, Nashik',
    year: '2021',
  },
  languages: ['English', 'Hindi'],
  skills: [
    {
      icon: 'brain',
      title: 'Generative AI',
      items: ['LLMs', 'Prompt engineering', 'Fine-tuning', 'Chatbots', 'OpenAI', 'Gemini'],
    },
    {
      icon: 'database',
      title: 'Retrieval & orchestration',
      items: ['RAG', 'Embeddings', 'Vector databases', 'FAISS', 'LangChain', 'LangGraph'],
    },
    {
      icon: 'layers',
      title: 'Machine learning',
      items: ['Deep learning', 'TensorFlow', 'Hugging Face'],
    },
    {
      icon: 'code',
      title: 'Software & cloud',
      items: ['Python', 'REST APIs', 'JSON', 'Git', 'AWS', 'Google Cloud Vertex AI'],
    },
    {
      icon: 'cpu',
      title: 'Agentic AI',
      items: ['LangGraph workflows', 'Tool routing', 'State management', 'Intent classification'],
    },
    {
      icon: 'test',
      title: 'Testing & debugging',
      items: ['SIT', 'Log analysis', 'Response validation', 'Latency optimization', 'Jira'],
    },
  ],
  contact: 'Interested in RAG, Agentic AI or enterprise Text-to-SQL? Let’s talk.',
}
export type Project = (typeof portfolio.projects)[number]
