import type {
  AppState,
  DailyHabitKey,
  DailyHabitLog,
  EnglishTemplateItem,
  JourneyPhase,
  RoadmapProject,
  ScheduleTemplateItem,
  SubjectTrack,
} from '../types/tracker';
import { AI_ROADMAP_90_DAYS } from './aiRoadmap90';

export const TARGET_ROLES = [
  'AI Application Developer',
  'Generative AI Developer',
  'Junior AI Engineer',
  'Python AI Developer',
  'LLM Application Developer',
  'AI Automation Developer',
];

export interface HabitDefinition {
  key: DailyHabitKey;
  title: string;
  targetSummary: string;
  defaultMinutes: number;
  countLabel?: string;
  defaultCount?: number;
  startsAtDay?: number;
  weeklyTarget?: number;
  subItems?: string[];
}

export const HABIT_DEFINITIONS: HabitDefinition[] = [
  {
    key: 'aiAutomation',
    title: 'AI Automation / n8n',
    targetSummary: '90 min daily',
    defaultMinutes: 90,
    subItems: [
      'n8n basics',
      'Webhooks & API integration',
      'LLM integration',
      'Agent workflows',
      'Automation project',
    ],
  },
  {
    key: 'english',
    title: 'English Communication',
    targetSummary: '30 min daily (10m listen · 10m speak · 10m record & review)',
    defaultMinutes: 30,
    subItems: [
      '10 min listening',
      '10 min speaking',
      '10 min recording and reviewing',
    ],
  },
  {
    key: 'dsa',
    title: 'DSA (Python)',
    targetSummary: '1 problem daily',
    defaultMinutes: 45,
    countLabel: 'Problems',
    defaultCount: 1,
  },
  {
    key: 'aptitude',
    title: 'Aptitude',
    targetSummary: '5–10 questions daily',
    defaultMinutes: 25,
    countLabel: 'Questions',
    defaultCount: 5,
  },
  {
    key: 'sql',
    title: 'SQL Practice',
    targetSummary: '3 queries daily (from Day 16)',
    defaultMinutes: 25,
    countLabel: 'Queries',
    defaultCount: 3,
    startsAtDay: 16,
  },
  {
    key: 'javaRevision',
    title: 'Java Revision',
    targetSummary: 'Twice weekly (secondary maintenance)',
    defaultMinutes: 30,
    weeklyTarget: 2,
  },
  {
    key: 'jobSearch',
    title: 'Job Search & Applications',
    targetSummary: 'Apply daily (target 3–5 quality roles)',
    defaultMinutes: 30,
    countLabel: 'Applied',
    defaultCount: 3,
  },
];

export function createEmptyHabitLog(date: string): DailyHabitLog {
  return {
    date,
    habits: {
      aiAutomation: { completed: false, minutesSpent: 90, notes: '' },
      english: { completed: false, minutesSpent: 30, notes: '' },
      dsa: { completed: false, minutesSpent: 45, countValue: 0, notes: '' },
      aptitude: { completed: false, minutesSpent: 25, countValue: 0, notes: '' },
      sql: { completed: false, minutesSpent: 25, countValue: 0, notes: '' },
      javaRevision: { completed: false, minutesSpent: 30, notes: '' },
      jobSearch: { completed: false, minutesSpent: 30, countValue: 0, notes: '' },
    },
  };
}

export const DEFAULT_SCHEDULE_TEMPLATES: ScheduleTemplateItem[] = [
  {
    id: 'tpl-wakeup',
    time: '05:30',
    title: 'Wake up & Morning Mobility',
    durationMinutes: 15,
    category: 'Routine',
    isStudyTask: false,
    active: true,
  },
  {
    id: 'tpl-exercise',
    time: '05:45',
    title: 'Exercise & Fitness',
    durationMinutes: 45,
    category: 'Fitness',
    isStudyTask: false,
    active: true,
  },
  {
    id: 'tpl-breakfast',
    time: '06:30',
    title: 'Breakfast & Getting Ready',
    durationMinutes: 45,
    category: 'Routine',
    isStudyTask: false,
    active: true,
  },
  {
    id: 'tpl-core-ai',
    time: '07:15',
    title: 'Core AI Roadmap Module & Coding Task',
    durationMinutes: 150,
    category: 'Python',
    isStudyTask: true,
    active: true,
  },
  {
    id: 'tpl-break-1',
    time: '09:45',
    title: 'Short Break',
    durationMinutes: 15,
    category: 'Routine',
    isStudyTask: false,
    active: true,
  },
  {
    id: 'tpl-dsa-python',
    time: '10:00',
    title: 'DSA in Python (1 Problem)',
    durationMinutes: 45,
    category: 'DSA',
    isStudyTask: true,
    active: true,
  },
  {
    id: 'tpl-sql-aptitude',
    time: '10:45',
    title: 'Aptitude (5–10 Qs) & SQL (3 Queries from Day 16)',
    durationMinutes: 45,
    category: 'SQL',
    isStudyTask: true,
    active: true,
  },
  {
    id: 'tpl-lunch',
    time: '12:00',
    title: 'Lunch & Rest',
    durationMinutes: 60,
    category: 'Routine',
    isStudyTask: false,
    active: true,
  },
  {
    id: 'tpl-n8n',
    time: '13:30',
    title: 'AI Automation / n8n Workflow Practice',
    durationMinutes: 90,
    category: 'AI Automation',
    isStudyTask: true,
    active: true,
  },
  {
    id: 'tpl-projects',
    time: '15:15',
    title: 'Portfolio Project Build & GitHub Commits',
    durationMinutes: 60,
    category: 'Projects',
    isStudyTask: true,
    active: true,
  },
  {
    id: 'tpl-english',
    time: '16:15',
    title: 'English Communication (10m Listen · 10m Speak · 10m Record)',
    durationMinutes: 30,
    category: 'English',
    isStudyTask: true,
    active: true,
  },
  {
    id: 'tpl-jobs',
    time: '16:45',
    title: 'Job Search & Applications (3–5 Quality Roles)',
    durationMinutes: 30,
    category: 'Job Applications',
    isStudyTask: true,
    active: true,
  },
  {
    id: 'tpl-java-rev',
    time: '19:30',
    title: 'Java Revision (Twice Weekly)',
    durationMinutes: 30,
    category: 'Java Revision',
    isStudyTask: true,
    active: true,
  },
  {
    id: 'tpl-review',
    time: '21:15',
    title: 'Daily Review & Next-Day Planning',
    durationMinutes: 20,
    category: 'Review',
    isStudyTask: true,
    active: true,
  },
  {
    id: 'tpl-sleep',
    time: '22:15',
    title: 'Sleep',
    durationMinutes: 0,
    category: 'Routine',
    isStudyTask: false,
    active: true,
  },
];

export const DEFAULT_ENGLISH_TEMPLATE: EnglishTemplateItem[] = [
  { id: 'eng-listening', title: 'Listening', durationMinutes: 10 },
  { id: 'eng-speaking', title: 'Speaking', durationMinutes: 10 },
  { id: 'eng-recording', title: 'Recording & reviewing', durationMinutes: 10 },
];

export const DEFAULT_PHASES: JourneyPhase[] = [
  {
    id: 'phase-1',
    name: 'Phase 1',
    title: 'Python Fundamentals',
    startDay: 1,
    endDay: 15,
    description:
      'Python setup, variables, data types, operators, conditions, loops, strings, collections, functions, OOP, exceptions, file/JSON handling, modules, venvs, and practice.',
    goals: [
      'Master Python syntax, collections, comprehensions, and OOP cleanly',
      'Build modular scripts with JSON/file I/O, venvs, and pytest tests',
      'Ship Python Practice Repository with clean README',
    ],
  },
  {
    id: 'phase-2',
    name: 'Phase 2',
    title: 'AI/ML Fundamentals',
    startDay: 16,
    endDay: 25,
    description:
      'AI/ML/DL/GenAI taxonomy, statistics & probability, NumPy, Pandas, data cleaning & visualization, supervised/unsupervised learning, evaluation, and Wine classification mini-project.',
    goals: [
      'Master NumPy vectorization and Pandas EDA workflows',
      'Build zero-leakage Scikit-Learn pipelines and evaluate metrics accurately',
      'Ship Wine Classification mini-project + begin daily 3 SQL queries',
    ],
  },
  {
    id: 'phase-3',
    name: 'Phase 3',
    title: 'Backend, APIs and LLM Fundamentals',
    startDay: 26,
    endDay: 35,
    description:
      'Client-server architecture, HTTP/JSON/REST, Python Requests, FastAPI & Pydantic, SQL CRUD, env vars & API keys, LLM tokens/context/temperature, and building an LLM Chatbot API.',
    goals: [
      'Build validated REST APIs using FastAPI, Pydantic, and SQLite CRUD',
      'Understand tokens, context windows, temperature, and safe secret management',
      'Ship tested AI Chatbot API project',
    ],
  },
  {
    id: 'phase-4',
    name: 'Phase 4',
    title: 'Generative AI and RAG',
    startDay: 36,
    endDay: 50,
    description:
      'Prompt engineering, structured outputs, hallucination mitigation, transformers/tokenization, embeddings, chunking, FAISS/Chroma, top-k retrieval, RAG architecture, LangChain, and PDF Q&A assistant.',
    goals: [
      'Extract schema-valid structured outputs grounded strictly in context',
      'Build persistent FAISS/Chroma vector ingestion and top-k retrieval pipelines',
      'Ship end-to-end RAG PDF Assistant with citations and evaluation',
    ],
  },
  {
    id: 'phase-5',
    name: 'Phase 5',
    title: 'Agentic AI and LangGraph',
    startDay: 51,
    endDay: 63,
    description:
      'AI agents, tool calling, external API tools, agent state & memory, LangGraph nodes/edges, conditional routing, ToolNode, checkpointing, HITL approval, multi-agent patterns, evaluation, and mini AI agent.',
    goals: [
      'Build stateful LangGraph workflows with conditional routing and SqliteSaver checkpoints',
      'Enforce Human-in-the-Loop (HITL) approval before sensitive actions',
      'Ship evaluated Agentic AI Assistant project',
    ],
  },
  {
    id: 'phase-6',
    name: 'Phase 6',
    title: 'Main Project – AI Job Application Assistant',
    startDay: 64,
    endDay: 76,
    description:
      'Resume PDF & JD parsing, skill extraction, embedding matching, RAG recommendations, structured LLM drafts, LangGraph HITL workflow, SQL CRUD, JWT auth, testing, and frontend MVP.',
    goals: [
      'Never invent qualifications or experience — enforce strict verification',
      'Never submit job applications without explicit user approval (HITL gate)',
      'Ship full-stack AI Job Application Assistant MVP with auth, SQL, and tests',
    ],
  },
  {
    id: 'phase-7',
    name: 'Phase 7',
    title: 'Deployment and Job Readiness',
    startDay: 77,
    endDay: 90,
    description:
      'Git/GitHub hygiene, READMEs, Docker, cloud deployment, logging & API security, LLM cost/latency eval, Python/SQL/REST/RAG/LangGraph interview prep, resume/LinkedIn, mock interviews, and assessment.',
    goals: [
      'Containerize with Docker and deploy flagship project live to cloud',
      'Master Python, SQL, REST, RAG, and LangGraph technical interviews',
      'Complete resume overhaul, mock interviews, and daily quality applications',
    ],
  },
];

export const DEFAULT_PROJECTS: RoadmapProject[] = [
  {
    id: 'proj-python-repo',
    title: 'Python Practice Repository',
    phaseLabel: 'Phase 1 (Days 1–15)',
    description:
      'Structured repository of daily Python fundamentals scripts, OOP exercises, JSON file utilities, CLI Resume Keyword Analyzer, and pytest unit tests.',
    techStack: ['Python 3.11+', 'pathlib', 'JSON', 'OOP', 'pytest', 'venv'],
    tasks: [
      { id: 'pr1-t1', title: 'Initialize clean repo structure, .gitignore, and virtual environment', completed: false },
      { id: 'pr1-t2', title: 'Complete Days 1–8 basics, collections, functions, and comprehensions scripts', completed: false },
      { id: 'pr1-t3', title: 'Implement OOP classes, custom exceptions, and JSON persistence', completed: false },
      { id: 'pr1-t4', title: 'Build CLI Resume Keyword Analyzer with passing pytest suite', completed: false },
      { id: 'pr1-t5', title: 'Write clean README and push to GitHub', completed: false },
    ],
    githubUrl: '',
    deployUrl: '',
    notes: '',
  },
  {
    id: 'proj-chatbot-api',
    title: 'AI Chatbot API',
    phaseLabel: 'Phase 3 (Days 26–35)',
    description:
      'Production-style FastAPI backend wrapping LLM completions with Pydantic validation, SQLite conversation history, latency/token logging, and TestClient tests.',
    techStack: ['Python', 'FastAPI', 'Pydantic', 'SQLite', 'OpenAI/LLM SDK', 'pytest'],
    tasks: [
      { id: 'pr2-t1', title: 'Set up FastAPI app with /health, Pydantic schemas, and .env config', completed: false },
      { id: 'pr2-t2', title: 'Implement SQLite persistence for sessions and message turns', completed: false },
      { id: 'pr2-t3', title: 'Build POST /chat with multi-turn context window trimming & timeouts', completed: false },
      { id: 'pr2-t4', title: 'Add latency/token logging and 5+ mocked pytest TestClient tests', completed: false },
      { id: 'pr2-t5', title: 'Publish README with architecture & curl examples on GitHub', completed: false },
    ],
    githubUrl: '',
    deployUrl: '',
    notes: '',
  },
  {
    id: 'proj-rag-pdf',
    title: 'RAG PDF Assistant',
    phaseLabel: 'Phase 4 (Days 36–50)',
    description:
      'Document Q&A system ingesting multi-page PDFs into Chroma/FAISS with metadata citations, grounded prompt templates, LangChain LCEL, and a 10-question evaluation suite.',
    techStack: ['Python', 'FastAPI', 'LangChain', 'Chroma / FAISS', 'Embeddings', 'pypdf'],
    tasks: [
      { id: 'pr3-t1', title: 'Implement PDF loader preserving source filename & page metadata', completed: false },
      { id: 'pr3-t2', title: 'Tune recursive chunking & persist vector index to Chroma/FAISS', completed: false },
      { id: 'pr3-t3', title: 'Build grounded LCEL RAG chain returning exact [Source, Page] citations', completed: false },
      { id: 'pr3-t4', title: 'Expose /upload and /ask endpoints + interactive Q&A UI with snippet previews', completed: false },
      { id: 'pr3-t5', title: 'Run 10-question evaluation suite verifying safe refusal on out-of-doc queries', completed: false },
    ],
    githubUrl: '',
    deployUrl: '',
    notes: '',
  },
  {
    id: 'proj-agentic-ai',
    title: 'Agentic AI Assistant',
    phaseLabel: 'Phase 5 (Days 51–63)',
    description:
      'Stateful LangGraph agent using typed external API & DB tools, conditional ToolNode routing, SqliteSaver checkpointing, and mandatory Human-in-the-Loop approval.',
    techStack: ['Python', 'LangGraph', 'LangChain', 'FastAPI', 'SqliteSaver', 'pytest'],
    tasks: [
      { id: 'pr4-t1', title: 'Define typed AgentState and 3+ reliable external/local tools', completed: false },
      { id: 'pr4-t2', title: 'Build StateGraph with ToolNode conditional routing and recursion guard', completed: false },
      { id: 'pr4-t3', title: 'Add SqliteSaver checkpointing & thread_id multi-turn persistence', completed: false },
      { id: 'pr4-t4', title: 'Implement HITL interrupt gate + FastAPI /run and /approve endpoints', completed: false },
      { id: 'pr4-t5', title: 'Add trajectory tests, graph diagram, and GitHub documentation', completed: false },
    ],
    githubUrl: '',
    deployUrl: '',
    notes: '',
  },
  {
    id: 'proj-job-assistant',
    title: 'AI Job Application Assistant',
    phaseLabel: 'Phase 6 (Days 64–76 · Main Flagship Project)',
    description:
      'Full-stack AI job matching and application preparation platform: parses resume PDFs & job descriptions, computes embedding match + skill gaps, provides RAG-grounded resume recommendations, and runs a LangGraph HITL approval workflow.',
    techStack: [
      'Python',
      'FastAPI',
      'LangGraph',
      'RAG / Chroma',
      'SQLAlchemy / SQL',
      'JWT Auth',
      'Docker',
      'React',
    ],
    tasks: [
      { id: 'pr5-t1', title: 'Architecture, SQL schema, and honesty/approval safety contract', completed: false },
      { id: 'pr5-t2', title: 'Resume PDF & Job Description Pydantic parsers grounded in source text', completed: false },
      { id: 'pr5-t3', title: 'Embedding + skill-overlap job matcher & RAG bullet recommender', completed: false },
      { id: 'pr5-t4', title: 'Structured draft generator + zero-fabrication verification node', completed: false },
      { id: 'pr5-t5', title: 'LangGraph workflow with mandatory Human-in-the-Loop approval gate', completed: false },
      { id: 'pr5-t6', title: 'SQL CRUD endpoints, JWT auth isolation, and 12+ pytest integration tests', completed: false },
      { id: 'pr5-t7', title: 'Frontend integration (Auth, Upload, Matcher, Draft Review & Approval)', completed: false },
      { id: 'pr5-t8', title: 'Dockerize and deploy live to cloud with logging & rate limiting', completed: false },
    ],
    githubUrl: '',
    deployUrl: '',
    notes: '',
    safetyRules: [
      'Never invent qualifications, skills, metrics, or experience not present in the user’s real resume.',
      'Never submit job applications automatically without explicit user approval via HITL gate.',
    ],
  },
];

const makeTopics = (prefix: string, titles: string[], defaultPhaseId?: string) =>
  titles.map((title, index) => ({
    id: `${prefix}-${index + 1}`,
    title,
    status: 'Not Started' as const,
    notes: '',
    phaseId: defaultPhaseId,
    isCustom: false,
  }));

export const DEFAULT_SUBJECTS: SubjectTrack[] = [
  {
    id: 'python',
    name: 'Python Fundamentals',
    color: '#38bdf8',
    description: 'Phase 1 (Days 1–15): Core Python syntax, collections, OOP, files, JSON, venvs, and pytest.',
    topics: makeTopics(
      'py',
      [
        'Python setup, variables, data types, operators',
        'Conditions and loops',
        'Strings and collections',
        'Functions, lambda, comprehensions',
        'OOP concepts',
        'Exception handling and file handling',
        'JSON, modules, virtual environments',
        'Revision and coding practice',
      ],
      'phase-1'
    ),
  },
  {
    id: 'ai-ml',
    name: 'AI / ML Fundamentals',
    color: '#a855f7',
    description: 'Phase 2 (Days 16–25): Statistics, NumPy, Pandas, EDA, Scikit-Learn, evaluation, and Wine mini-project.',
    topics: makeTopics(
      'aiml',
      [
        'AI vs ML vs Deep Learning vs Generative AI',
        'Statistics and probability basics',
        'NumPy and Pandas',
        'Data cleaning and visualization',
        'Supervised and unsupervised learning',
        'Model training and evaluation',
        'Wine classification mini-project',
      ],
      'phase-2'
    ),
  },
  {
    id: 'backend-apis',
    name: 'Backend, APIs & LLMs',
    color: '#0ea5e9',
    description: 'Phase 3 (Days 26–35): HTTP/REST, Requests, FastAPI, Pydantic, SQL CRUD, env secrets, and LLM Chatbot API.',
    topics: makeTopics(
      'backend',
      [
        'Client-server architecture',
        'HTTP, JSON, REST APIs',
        'Python Requests',
        'FastAPI and Pydantic',
        'SQL and CRUD operations',
        'Environment variables and API keys',
        'LLMs, tokens, context windows and temperature',
        'Build an LLM chatbot API',
      ],
      'phase-3'
    ),
  },
  {
    id: 'genai-rag',
    name: 'Generative AI & RAG',
    color: '#10b981',
    description: 'Phase 4 (Days 36–50): Prompting, structured outputs, embeddings, chunking, FAISS/Chroma, LangChain, and PDF Q&A.',
    topics: makeTopics(
      'rag',
      [
        'Prompt engineering',
        'Structured outputs and hallucinations',
        'Transformers and tokenization',
        'Embeddings and similarity search',
        'Document ingestion and chunking',
        'Vector databases: FAISS / Chroma',
        'Retrieval and top-k search',
        'RAG architecture',
        'LangChain fundamentals',
        'Build a PDF question-answering assistant',
      ],
      'phase-4'
    ),
  },
  {
    id: 'agentic-langgraph',
    name: 'Agentic AI & LangGraph',
    color: '#f59e0b',
    description: 'Phase 5 (Days 51–63): Tool calling, external APIs, agent state, LangGraph nodes/routing, checkpoints, HITL, multi-agent.',
    topics: makeTopics(
      'agent',
      [
        'AI agents and tool calling',
        'External API integrations',
        'Agent state and memory',
        'LangGraph nodes and edges',
        'Conditional routing and tool nodes',
        'Checkpointing',
        'Human-in-the-loop approval',
        'Multi-agent architecture',
        'Agent evaluation and debugging',
        'Build a mini AI agent',
      ],
      'phase-5'
    ),
  },
  {
    id: 'deployment-readiness',
    name: 'Deployment & Readiness',
    color: '#f43f5e',
    description: 'Phase 7 (Days 77–90): Git/GitHub, Docker, cloud deployment, security, LLM eval/cost, and technical/HR prep.',
    topics: makeTopics(
      'deploy',
      [
        'Git and GitHub',
        'README and documentation',
        'Docker fundamentals',
        'Cloud deployment',
        'Logging and API security',
        'LLM evaluation, cost and latency',
        'Python, OOP, SQL and REST interview preparation',
        'LLM, RAG, LangChain and LangGraph interview preparation',
        'Project explanation practice',
        'Resume and LinkedIn improvement',
        'Aptitude and HR mock interviews',
        'Final career-readiness assessment',
      ],
      'phase-7'
    ),
  },
  {
    id: 'ai-automation',
    name: 'AI Automation (n8n)',
    color: '#ec4899',
    description: 'Daily 90-min parallel habit: n8n workflows, webhooks, API & LLM integrations, and agent automation.',
    topics: makeTopics('ai', [
      'n8n basics',
      'Triggers and nodes',
      'Workflow creation',
      'Webhooks',
      'HTTP requests',
      'API integrations',
      'JSON',
      'LLM integration',
      'Prompt engineering',
      'AI agents and tool calling',
      'Memory',
      'Basic RAG',
      'Error handling and deployment',
    ]),
  },
  {
    id: 'dsa',
    name: 'DSA (Python)',
    color: '#6366f1',
    description: 'Daily 1-problem habit in Python: arrays, strings, hashing, two pointers, sliding window, recursion, trees.',
    topics: makeTopics('dsa', [
      'Time and space complexity',
      'Arrays',
      'Strings',
      'Searching and sorting',
      'HashMap and HashSet',
      'Two pointers',
      'Sliding window',
      'Linked lists',
      'Stacks and queues',
      'Recursion',
      'Basic trees',
    ]),
  },
  {
    id: 'sql-dbms',
    name: 'SQL + DBMS',
    color: '#14b8a6',
    description: 'Daily 3 SQL queries from Day 16 + backend database fundamentals.',
    topics: makeTopics('sql', [
      'CRUD',
      'Filtering and sorting',
      'Aggregate functions',
      'GROUP BY and HAVING',
      'Joins',
      'Subqueries',
      'Keys and constraints',
      'Normalization',
      'Indexes',
      'Transactions and ACID',
    ]),
  },
  {
    id: 'java',
    name: 'Java Revision (Secondary)',
    color: '#71717a',
    description: 'Twice-weekly maintenance track to keep existing Java knowledge sharp without displacing Python AI.',
    topics: makeTopics('java', [
      'Variables and data types',
      'Operators and conditions',
      'Loops',
      'Arrays and strings',
      'Methods',
      'OOP concepts',
      'Constructors',
      'Inheritance and polymorphism',
      'Abstraction and interfaces',
      'Exception handling',
      'Collections',
      'Generics',
      'File handling',
      'Java 8 features',
    ]),
  },
];

export const MOTIVATIONAL_MESSAGES = [
  'Ship verifiable AI code every day—small blocks compound into production skill.',
  'Focus on today’s coding task and parallel habits; let the 90-day system carry the rest.',
  'Every FastAPI route, RAG pipeline, and LangGraph node is proof of work for hiring teams.',
  'Consistency beats intensity. Finish the required daily tasks before marking the day complete.',
  'Protect your morning deep work block—Python, AI, and building real systems.',
  'Clarity comes from running code and testing edge cases, not passive tutorials.',
  'Apply steadily, build honestly, and document every project like a production engineer.',
];

export function createInitialState(): AppState {
  return {
    version: 3,
    settings: {
      startDate: '2026-12-24',
      targetDays: 90,
      theme: 'dark',
      streakThresholdPercent: 50,
      dailyPriorities: [
        'Complete today’s Core AI Roadmap topic & practical coding task',
        'Finish 90 min AI Automation (n8n) + 1 Python DSA problem',
        'Log 30 min English practice + quality job applications',
      ],
      userName: 'Developer',
    },
    scheduleTemplates: DEFAULT_SCHEDULE_TEMPLATES.map((item) => ({ ...item })),
    englishTemplate: DEFAULT_ENGLISH_TEMPLATE.map((item) => ({ ...item })),
    phases: DEFAULT_PHASES.map((phase) => ({
      ...phase,
      goals: [...phase.goals],
    })),
    roadmapDays: AI_ROADMAP_90_DAYS.map((d) => ({
      ...d,
      subtopics: [...d.subtopics],
      learningObjectives: [...d.learningObjectives],
      resourceLinks: d.resourceLinks.map((r) => ({ ...r })),
    })),
    dayProgress: {},
    dayCurriculumLogs: {},
    habitLogs: {},
    projects: DEFAULT_PROJECTS.map((p) => ({
      ...p,
      techStack: [...p.techStack],
      tasks: p.tasks.map((t) => ({ ...t })),
      safetyRules: p.safetyRules ? [...p.safetyRules] : undefined,
    })),
    dailyLogs: {},
    subjects: DEFAULT_SUBJECTS.map((subject) => ({
      ...subject,
      topics: subject.topics.map((topic) => ({ ...topic })),
    })),
    dsaProblems: [],
    englishLogs: {},
    fitnessLogs: {},
    jobApplications: [],
  };
}
