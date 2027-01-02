// Public copy only. This file also supplies the downloadable PDF and search metadata.
import type { Design } from './design'

type Workflow = {
  id: string
  label: string
  chatAliases: string[]
  summary: string
  contribution: string
  challenge: string
  steps: { icon: string; title: string; detail: string }[]
  evaluation: string
  tags: string[]
}

export type Project = Omit<Workflow, 'label'> & {
  label?: string
  title: string
  field: string
  role?: string
  duration?: string
  resumeDetail: string
  impact?: string
  technologies?: string[]
  workflows?: Workflow[]
}

const finAssist = {
  id: 'finassist',
  chatAliases: ['enterprise search', 'financial search', 'finance assistant', 'financial assistant', 'finassist', 'enterprise ai search'],
  title: 'FinAssist – AI Financial Assistant',
  field: 'Banking & financial services',
  role: 'Senior Generative AI Engineer',
  duration: '10 months',
  contribution:
    'I worked across document search, Text-to-SQL and web search. I refined retrieval and query routing, traced answers back to source passages, validated model outputs and investigated inconsistent responses with API checks and application logs.',
  summary:
    'An AI assistant that lets finance teams search documents, check citations and query financial databases in plain language.',
  resumeDetail:
    'I used LangGraph to route questions to specialized tools and applied user permissions to the results. I improved document search with FAISS and hybrid retrieval, traced citations to source passages and evaluated Text-to-SQL queries against reference SQL. I also reduced delays in web search by removing duplicate URL checks and tuning timeouts.',
  label: 'Overview',
  challenge:
    'Finance teams had to search across documents with prose and tables, then switch tools for database questions. The assistant needed to route each natural-language question to the right source, produce consistent answers and respect users’ access rights.',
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
        'I integrated document retrieval, web search and Text-to-SQL. Document search combines keyword and semantic matches to find relevant passages, while SQL uses schema context and examples to translate questions about structured data.',
    },
    {
      icon: 'message',
      title: 'Answer',
      detail:
        'I refined prompts so the model based its answers on information the user could access and cited supporting passages for document questions.',
    },
  ],
  evaluation:
    'During system integration testing, I compared generated answers with expected results and checked API responses. I used application logs to trace whether a mismatch came from retrieval, prompt execution or answer generation and documented discrepancies for the team.',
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
      chatAliases: ['docsearch', 'enterprise docsearch rag system', 'enterprise document search', 'document search', 'document retrieval', 'doc search', 'rag system', 'hybrid search', 'hybrid retrieval', 'citations', 'reranking'],
      label: 'DocSearch (RAG)',
      summary: 'Finds relevant passages in enterprise documents using hybrid retrieval, reranking, and answers grounded in citations.',
      contribution: 'I prepared searchable chunks, preserved source metadata, tuned retrieval and reranking, and checked whether citations supported the answer.',
      challenge:
        'Relevant passages could be spread across prose and tables. Finance teams needed to find those passages and verify answers against the original documents.',
      steps: [
        {
          icon: 'file',
          title: 'Chunks',
          detail: 'I processed text from enterprise documents into searchable chunks, preserved source metadata and examined retrieval for content spread across prose and tables.',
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
      chatAliases: ['enterprise text to sql system', 'sql', 'oracle', 'database queries', 'schema metadata', 'joins'],
      label: 'Text-to-SQL',
      summary: 'Turns business questions into SQL using schema context, join rules, filters, and representative queries.',
      contribution: 'I extracted Oracle schema metadata, explored descriptions in business terms, analyzed join and filter patterns, and compared generated SQL with reference queries.',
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
      id: 'agentic-ai',
      label: 'Agentic AI (LangGraph)',
      chatAliases: ['agentic ai', 'langgraph workflows', 'langgraph', 'agent workflow', 'tool routing'],
      summary: 'Routes questions to document search, Text-to-SQL, or web search and carries relevant context into follow-ups.',
      contribution: 'I refined intent prompts and routing rules, used LangGraph to track conversation state, and integrated the retrieval and query tools.',
      challenge: 'A single conversation can switch between document evidence, database questions, web search, and follow-ups. Each turn needs the right tool and context.',
      steps: [
        { icon: 'brain', title: 'Classify', detail: 'Classify the question and decide whether it needs a tool.' },
        { icon: 'layers', title: 'State', detail: 'Keep relevant conversation context available to later steps.' },
        { icon: 'route', title: 'Route', detail: 'Send the request to document search, Text-to-SQL, or web search.' },
        { icon: 'message', title: 'Respond', detail: 'Use the tool result to draft an answer and preserve context for follow-ups.' },
      ],
      evaluation: 'I compared generated answers with expected results during integration testing and inspected application logs to trace incorrect routes or inconsistent answers.',
      tags: ['Python', 'LangGraph', 'Tool routing', 'LLMs'],
    },
    {
      id: 'web-search',
      chatAliases: ['web lookup', 'url checks', 'search latency', 'web sources'],
      label: 'Web search',
      summary: 'Looks up external information as one of the tools available to FinAssist.',
      contribution: 'I profiled the search workflow, removed duplicate URL checks, tuned timeouts and moved blocking requests to worker threads.',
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
} satisfies Project

const dtcAnalyzer = {
  id: 'dtc-analyzer',
  chatAliases: ['dtc', 'dtc analyzer', 'dtc intelligent analyzer', 'diagnostic trouble code', 'diagnostic assistant', 'automotive diagnostics'],
  title: 'DTC Intelligent Analyzer',
  field: 'Automotive diagnostics',
  role: 'Generative AI Engineer',
  contribution:
    'I designed a grounded RAG workflow for diagnostic trouble codes. I cleaned structured records, generated Sentence Transformer embeddings, indexed them in FAISS, retrieved the closest diagnostic context and passed that context to an LLM with grounding instructions.',
  summary:
    'A grounded RAG assistant that helps engineers understand diagnostic trouble codes by retrieving relevant records and generating focused explanations.',
  resumeDetail:
    'I processed structured DTC records, converted descriptions into vector embeddings and used FAISS for cosine-similarity retrieval. The assistant supplies the retrieved diagnostic context to an LLM so explanations stay tied to available records.',
  challenge:
    'Diagnostic engineers needed to identify DTC meanings, understand possible fault context and search large structured datasets without repeatedly looking up records by hand.',
  steps: [
    {
      icon: 'file',
      title: 'Prepare records',
      detail: 'I cleaned and normalized structured DTC records and preserved the code, description and related metadata for retrieval.',
    },
    {
      icon: 'brain',
      title: 'Embed',
      detail: 'I used Sentence Transformers to convert diagnostic descriptions into searchable vector representations.',
    },
    {
      icon: 'database',
      title: 'Retrieve',
      detail: 'I indexed the vectors in FAISS and retrieved the most similar diagnostic records for each question.',
    },
    {
      icon: 'message',
      title: 'Explain',
      detail: 'I passed the retrieved records to an LLM with grounding instructions so the response explains only the available diagnostic context.',
    },
  ],
  evaluation:
    'I checked whether the retrieved records matched the requested DTC and whether generated explanations stayed grounded in those records. Unsupported details were treated as a retrieval or prompt issue to investigate.',
  impact:
    'The workflow simplified diagnostic information lookup and demonstrated how a grounded GenAI assistant can support engineers working with DTC data.',
  tags: ['RAG', 'FAISS', 'Sentence Transformers', 'DTC', 'Python'],
  technologies: ['Python', 'LangChain', 'Sentence Transformers', 'FAISS', 'Hugging Face', 'LLMs', 'RAG', 'Pandas', 'NumPy'],
} satisfies Project

export const portfolio = {
  design: 'conversation' as Design,
  aiEndpoint: 'https://pavan-thorat-ai.thorat9903-d40.workers.dev',
  name: 'Pavan Thorat',
  title: 'Generative AI Engineer',
  location: 'Pune, Maharashtra',
  engineeringExperience: 'Five years of software engineering experience',
  experienceYears: '5 years',
  focus: 'Generative AI, enterprise RAG, Agentic AI and Text-to-SQL',
  intro:
    'I build enterprise Generative AI systems with large language models (LLMs), retrieval-augmented generation (RAG), Agentic AI and Text-to-SQL.',
  homeIntroduction:
    'At Wipro, I work on Python-based document search and natural-language database queries. I use hybrid retrieval and reranking to find relevant evidence, and LangGraph to route questions to the right tool. I validate results against source passages and reference SQL, then use application logs to trace unexpected answers.',
  profile: {
    summary:
      'I’m a Generative AI engineer with five years of software engineering experience. At Wipro, I build and improve Python-based applications that help people find answers in documents and query structured enterprise data.',
    interests:
      'I’m interested in making AI answers reliable enough for everyday use, from ranking the right evidence to tracing why a response changed.',
    specialties: [
      { title: 'Retrieval and grounding', detail: 'I work across document ingestion, chunking, embeddings, hybrid retrieval and prompts that cite supporting passages.' },
      { title: 'Agents and data tools', detail: 'I use LangGraph to route questions to document search and Text-to-SQL, and work with FastAPI, Vertex AI and Azure OpenAI.' },
      { title: 'Evaluation and debugging', detail: 'I check retrieval relevance, compare generated answers with expected results, and use API tests and application logs to investigate inconsistent responses.' },
    ],
  },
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
    { id: 'about', label: 'About' },
    { id: 'experience', label: 'Experience' },
    { id: 'projects', label: 'Projects' },
    { id: 'skills', label: 'Skills' },
    { id: 'ask-pavan-ai', label: 'Ask Pavan AI' },
    { id: 'learnings', label: 'Learnings' },
  ],
  stack: ['Python', 'OpenAI', 'LangChain', 'Hugging Face', 'TensorFlow', 'Google Cloud'],
  chatPrompts: ['How does FinAssist work?', 'Where has Pavan used RAG?', 'How can I contact Pavan?'],
  learnings: [
    { title: 'How to evaluate RAG retrieval', href: '#project/finassist/document-search', summary: 'Measure whether relevant passages appear in the top results, then check that citations support the answer.', takeaway: 'Start with questions linked to known passages. Use Precision@K and mean reciprocal rank to check retrieval, then verify answer faithfulness separately.' },
    { title: 'Routing tools with LangGraph', href: '#project/finassist/agentic-ai', summary: 'Use intent and conversation state to choose the right tool for each turn.', takeaway: 'Test one example per route and a follow-up that depends on prior state. Inspect logs to separate routing failures from downstream tool errors.' },
    { title: 'Validating Text-to-SQL outputs', href: '#project/finassist/text-to-sql', summary: 'Work from reference queries to check tables, relationships, joins, and filters.', takeaway: 'Use representative business questions and compare generated SQL with reference queries. Review any difference in selected tables, joins, or filters before interpreting the result.' },
  ],
  architectureDemo: {
    question: 'Can I expense a home office monitor?',
    steps: [
      { label: 'Intent detection', text: 'The question asks about a policy, so the router classifies it as a document lookup.' },
      { label: 'Tool selection', text: 'The router selects document search and passes the question to the retrieval tool.' },
      { label: 'Retrieval', text: 'Fictional Workplace Guide §4.2: One external monitor per employee is eligible for reimbursement with manager approval and a receipt.' },
      { label: 'Answer', text: 'Yes. You can expense one external monitor with manager approval and a receipt. Source: Fictional Workplace Guide §4.2.' },
    ],
  },
  sqlDemo: {
    question: 'How many fictional invoices were paid last month?',
    steps: [
      { label: 'Read the question', text: 'Identify the requested count, payment status, and reporting period.' },
      { label: 'Choose a schema', text: 'Use the fictional invoice table, its payment status, and its payment date.' },
      { label: 'Generate SQL', text: 'Count invoice records marked paid within the requested date range.' },
      { label: 'Validate', text: 'Compare the table, status filter, and date range against a known reference query.' },
    ],
  },
  agentDemo: {
    question: 'What is the fictional monitor policy, and what approval does it need?',
    steps: [
      { label: 'Classify', text: 'Classify the question as a policy lookup.' },
      { label: 'Track context', text: 'Retain the monitor policy topic so the approval follow-up can use the same context.' },
      { label: 'Route', text: 'Send the question to document search and retrieve the fictional policy passage.' },
      { label: 'Answer', text: 'Use the retrieved passage to explain the requirement for manager approval.' },
    ],
  },
  finAssistDemo: {
    question: 'Can I see the fictional travel policy and last month’s paid expense totals?',
    steps: [
      { label: 'Interpret', text: 'The request asks for a travel policy and a total from expense records.' },
      { label: 'Check access', text: 'In this example, the visitor has access to the policy guide and their department’s expense records.' },
      { label: 'Look up evidence', text: 'Document search retrieves the fictional travel policy, and Text-to-SQL totals paid expenses for the authorized department.' },
      { label: 'Answer', text: 'Fictional example: Travel claims require a receipt under Guide §3.1. Your department’s paid expenses last month totaled $1,240.' },
    ],
  },
  dtcDemo: {
    question: 'What does the fictional DTC P0420 indicate?',
    steps: [
      { label: 'Normalize', text: 'Read the DTC code and normalize the visitor question before searching the structured diagnostic records.' },
      { label: 'Embed', text: 'Encode the question and diagnostic descriptions with compatible sentence embeddings.' },
      { label: 'Retrieve', text: 'FAISS returns the closest fictional diagnostic records for the requested code and fault context.' },
      { label: 'Answer', text: 'The grounded LLM explains the DTC using only the retrieved record and clearly separates unavailable details.' },
    ],
  },
  aiConcepts: [
    {
      terms: ['RAG', 'retrieval augmented generation'],
      brief: 'RAG stands for retrieval-augmented generation. It retrieves relevant information before a language model writes an answer.',
      detail: 'A typical pipeline splits documents into chunks, embeds them, and indexes the vectors for search. It retrieves and ranks passages for each question, then passes the best evidence to the model. You can measure retrieval quality and check whether each claim is supported by the returned passages.',
      project: '#project/finassist/document-search',
    },
    {
      terms: ['embeddings', 'embedding', 'vector search', 'vector database', 'FAISS'],
      brief: 'An embedding is a vector that represents the meaning of a piece of text. A vector database indexes those vectors so you can search for similar entries.',
      detail: 'A system embeds records and queries with a compatible model. It then ranks nearby vectors using a similarity measure such as cosine similarity. FAISS is a library for efficient vector indexing and similarity search.',
      project: '#project/finassist/document-search',
    },
    {
      terms: ['text to sql', 'natural language to sql'],
      brief: 'Text-to-SQL translates a natural-language question into a database query.',
      detail: 'Schema descriptions, join rules, filters and example queries help map business terms to tables and columns. Validation compares the generated query with known correct results, including whether it chose the right joins and filters.',
      project: '#project/finassist/text-to-sql',
    },
    {
      terms: ['agentic ai', 'ai agents', 'ai agent', 'langgraph'],
      brief: 'An AI agent can choose a tool, use its result, and decide what step to take next. LangGraph represents that workflow with connected steps and shared state.',
      detail: 'For an enterprise assistant, the first step can classify a question. One branch retrieves document evidence, another generates a database query, and another asks for clarification. The workflow passes the relevant state between steps.',
      project: '#project/finassist/agentic-ai',
    },
    {
      terms: ['large language model', 'large language models', 'llm', 'llms', 'generative ai', 'gen ai'],
      brief: 'Generative AI creates content such as text or code. A large language model is one kind of generative model that processes and generates text as tokens.',
      detail: 'A language model generates a response token by token using its training and the supplied context. For factual questions about a specific collection of documents, retrieval gives the model evidence it can use and cite.',
      project: '#project/finassist',
    },
    {
      terms: ['grounding', 'hallucinations', 'hallucination', 'llm evaluation'],
      brief: 'Grounding means tying an answer’s claims to supporting evidence. Evaluation checks whether the system returns relevant evidence and uses it correctly.',
      detail: 'Measure retrieval and answer quality separately. Retrieval checks whether a relevant passage appears among the top results. Answer checks examine factual support, citation coverage and consistency with the expected response.',
      project: '#project/finassist/document-search',
    },
  ],
  ragDemo: {
    title: 'RAG in motion',
    steps: [
      { label: 'Query', text: '“How does DocSearch find a relevant passage?”' },
      { label: 'Embed', text: 'An embedding represents the meaning of the question as a vector.' },
      { label: 'Retrieve', text: 'Hybrid search identifies candidate passages for reranking.' },
      { label: 'Generate', text: 'The model uses the retrieved passage to draft an answer.' },
      {
        label: 'Answer',
        text: 'The answer summarizes the relevant policy and cites the source passage.',
      },
    ],
  },
  projects: [finAssist, dtcAnalyzer] as Project[],
  background:
    'I have five years of software engineering experience. My current focus is building enterprise applications with large language models, RAG, Agentic AI and Text-to-SQL. I use Python, LangChain, LangGraph and cloud AI services to connect language models to trusted information and tools.',
  experience: [
    {
      role: 'Software Developer',
      company: 'Wipro',
      logo: 'wipro-logo.png',
      period: 'Apr 2026 – Present',
      summary:
        'I work on document search and Text-to-SQL for an enterprise AI platform. I improve Python RAG pipelines, investigate retrieval issues through logs and validate model and API responses during integration testing.',
      tags: ['Python', 'RAG', 'Vertex AI', 'REST APIs'],
    },
    {
      role: 'Gen AI Engineer',
      company: 'KPIT',
      logo: 'kpit-logo.png',
      period: 'Nov 2021 – Mar 2026',
      summary:
        'I built LLM applications and Python automation tools using embeddings, vector search and structured prompts. I integrated AI services and deployed scalable solutions in the cloud.',
      tags: ['LLMs', 'Embeddings', 'Vector databases', 'Agentic AI'],
    },
  ],
  education: {
    degree: 'Bachelor’s degree in Electronics Engineering',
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
