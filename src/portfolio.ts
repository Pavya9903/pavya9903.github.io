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
  dtcDemo: {
    question: 'What does the fictional diagnostic code DEMO-014 mean?',
    steps: [
      { label: 'Read the query', text: 'The FastAPI endpoint receives the question and extracts the fictional code from the input.' },
      { label: 'Embed the query', text: 'A sentence-transformer model converts the question into a vector that can be compared with indexed diagnostic records.' },
      { label: 'Retrieve similar records', text: 'FAISS retrieves a synthetic record. DEMO-014 describes a missing fan-status signal in the simulated device.' },
      { label: 'Generate a summary', text: 'DEMO-014 indicates a missing fan-status signal in this simulation. The response cites the synthetic diagnostic record and leaves the root cause open.' },
    ],
  },
  aiConcepts: [
    {
      terms: ['RAG', 'retrieval augmented generation'],
      brief: 'RAG stands for retrieval-augmented generation. It retrieves relevant information before a language model writes an answer.',
      detail: 'A typical pipeline splits documents into chunks, embeds them, and indexes the vectors for search. It retrieves and ranks passages for each question, then passes the best evidence to the model. You can measure retrieval quality and check whether each claim is supported by the returned passages.',
      project: '#project/enterprise-ai-search/document-search',
    },
    {
      terms: ['embeddings', 'embedding', 'vector search', 'vector database', 'FAISS'],
      brief: 'An embedding is a vector that represents the meaning of a piece of text. A vector database indexes those vectors so you can search for similar entries.',
      detail: 'A system embeds records and queries with a compatible model. It then ranks nearby vectors using a similarity measure such as cosine similarity. FAISS is a library for efficient vector indexing and similarity search.',
      project: '#project/dtc-intelligent-analyzer',
    },
    {
      terms: ['text to sql', 'natural language to sql'],
      brief: 'Text-to-SQL translates a natural-language question into a database query.',
      detail: 'Schema descriptions, join rules, filters and example queries help map business terms to tables and columns. Validation compares the generated query with known correct results, including whether it chose the right joins and filters.',
      project: '#project/enterprise-ai-search/text-to-sql',
    },
    {
      terms: ['agentic ai', 'ai agents', 'ai agent', 'langgraph'],
      brief: 'An AI agent can choose a tool, use its result, and decide what step to take next. LangGraph represents that workflow with connected steps and shared state.',
      detail: 'For an enterprise assistant, the first step can classify a question. One branch retrieves document evidence, another generates a database query, and another asks for clarification. The workflow passes the relevant state between steps.',
      project: '#project/enterprise-ai-search',
    },
    {
      terms: ['large language model', 'large language models', 'llm', 'llms', 'generative ai', 'gen ai'],
      brief: 'Generative AI creates content such as text or code. A large language model is one kind of generative model that processes and generates text as tokens.',
      detail: 'A language model generates a response token by token using its training and the supplied context. For factual questions about a specific collection of documents, retrieval gives the model evidence it can use and cite.',
      project: '#project/enterprise-ai-search',
    },
    {
      terms: ['grounding', 'hallucinations', 'hallucination', 'llm evaluation'],
      brief: 'Grounding means tying an answer’s claims to supporting evidence. Evaluation checks whether the system returns relevant evidence and uses it correctly.',
      detail: 'Measure retrieval and answer quality separately. Retrieval checks whether a relevant passage appears among the top results. Answer checks examine factual support, citation coverage and consistency with the expected response.',
      project: '#project/enterprise-ai-search/document-search',
    },
  ],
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
      chatAliases: ['enterprise search', 'financial search', 'finance assistant', 'financial assistant', 'first project'],
      title: 'Enterprise AI Search',
      field: 'Banking & financial services',
      role: 'Senior Generative AI Engineer',
      duration: '10 months',
      featured: {
        problem: 'Finance teams needed a single way to find policy passages and query financial data in plain language, with answers limited to information they could access.',
        contribution: 'I built LangGraph routing to document search, Text-to-SQL and web search, refined retrieval and citations, and worked on permission checks.',
        validation: 'I checked document ranking and citation coverage, compared generated SQL with reference queries, and traced mismatches during system integration testing.',
      },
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
          chatAliases: ['document retrieval', 'doc search', 'hybrid search', 'hybrid retrieval', 'citations', 'reranking'],
          label: 'Document search',
          challenge:
            'I built a document-search flow that retrieves relevant passages and keeps citations tied to the source context.',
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
      chatAliases: ['dtc', 'dtc analyzer', 'intelligent analyzer', 'trouble codes', 'diagnostic records', 'second project'],
      title: 'DTC Intelligent Analyzer',
      field: 'Generative AI · RAG',
      duration: '48 months',
      summary:
        'A RAG application that finds related Diagnostic Trouble Code records and generates a structured summary of the relevant evidence.',
      resumeDetail:
        'I built the Python retrieval pipeline with Sentence Transformers and FAISS, exposed it through FastAPI on Amazon EC2 and used Amazon S3 for diagnostic datasets. I checked generated summaries against the retrieved records.',
      contribution:
        'I built the retrieval pipeline in Python with Sentence Transformers and FAISS, designed structured prompts for the model, and deployed a FastAPI backend on AWS.',
      challenge:
        'Engineers had to look through scattered diagnostic records for code descriptions, trigger conditions, possible causes and recovery notes. The application needed to find related records before generating a useful summary.',
      steps: [
        {
          icon: 'database',
          title: 'DTC data',
          detail:
            'I cleaned and prepared structured diagnostic records, then used Sentence Transformers to create embeddings for semantic search.',
        },
        {
          icon: 'search',
          title: 'FAISS',
          detail:
            'I embedded each incoming question and used FAISS to retrieve the most relevant historical records before calling the model.',
        },
        {
          icon: 'brain',
          title: 'LLM',
          detail:
            'I designed prompts that organize retrieved evidence into a description, possible causes and suggested diagnostic checks.',
        },
        {
          icon: 'file',
          title: 'FastAPI',
          detail: 'I exposed the pipeline through FastAPI, hosted the backend on Amazon EC2 and used Amazon S3 to store diagnostic datasets.',
        },
      ],
      evaluation:
        'I compared generated summaries with the retrieved diagnostic records to check that they reflected the context and stayed supported by the available evidence.',
      impact: 'The workflow brought relevant diagnostic history into one structured response, reducing the need to search several sources manually.',
      tags: ['RAG', 'FAISS', 'Embeddings', 'LLMs'],
      technologies: ['Python', 'Sentence Transformers', 'FAISS', 'FastAPI', 'Amazon EC2', 'Amazon S3', 'LLMs'],
      workflows: [
        {
          id: 'cloud-deployment',
          label: 'AWS deployment',
          chatAliases: ['aws', 'ec2', 's3', 'deploy', 'deployed', 'deployment', 'host', 'hosted', 'hosting', 'cloud'],
          challenge: 'Make the retrieval and generation pipeline available through a shared API.',
          steps: [
            { icon: 'database', title: 'S3', detail: 'I stored CSV inputs and processed diagnostic records in Amazon S3.' },
            { icon: 'layers', title: 'Embed', detail: 'I cleaned the records and generated embeddings with a sentence-transformer model.' },
            { icon: 'search', title: 'FAISS', detail: 'I used the FAISS index to retrieve relevant records for each incoming question.' },
            { icon: 'cpu', title: 'EC2 API', detail: 'I hosted FastAPI on Amazon EC2 to handle the request and return the LLM summary grounded in those records.' },
          ],
          evaluation: 'I checked that the summary matched the diagnostic context retrieved for the question.',
          tags: ['FastAPI', 'Amazon EC2', 'Amazon S3', 'FAISS'],
        },
      ],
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
        'I work on document search and Text-to-SQL for an enterprise AI platform. I improve Python RAG pipelines, investigate retrieval issues through logs and validate model and API responses during integration testing.',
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
export type Project = (typeof portfolio.projects)[number]
