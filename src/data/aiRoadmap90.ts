import type { RoadmapDay } from '../types/tracker';

const PY_DOCS = { label: 'Python Docs', url: 'https://docs.python.org/3/tutorial/' };
const REAL_PY = { label: 'Real Python', url: 'https://realpython.com/' };
const NUMPY_DOCS = { label: 'NumPy Quickstart', url: 'https://numpy.org/doc/stable/user/quickstart.html' };
const PANDAS_DOCS = { label: 'Pandas User Guide', url: 'https://pandas.pydata.org/docs/user_guide/10min.html' };
const SKLEARN_DOCS = { label: 'Scikit-Learn User Guide', url: 'https://scikit-learn.org/stable/user_guide.html' };
const FASTAPI_DOCS = { label: 'FastAPI Docs', url: 'https://fastapi.tiangolo.com/tutorial/' };
const PYDANTIC_DOCS = { label: 'Pydantic Docs', url: 'https://docs.pydantic.dev/latest/' };
const OPENAI_DOCS = { label: 'OpenAI API Docs', url: 'https://platform.openai.com/docs/overview' };
const LANGCHAIN_DOCS = { label: 'LangChain Python Docs', url: 'https://python.langchain.com/docs/introduction/' };
const LANGGRAPH_DOCS = { label: 'LangGraph Docs', url: 'https://langchain-ai.github.io/langgraph/' };
const CHROMA_DOCS = { label: 'Chroma Docs', url: 'https://docs.trychroma.com/' };
const DOCKER_DOCS = { label: 'Docker Get Started', url: 'https://docs.docker.com/get-started/' };

export const AI_ROADMAP_90_DAYS: RoadmapDay[] = [
  // ================= PHASE 1: PYTHON FUNDAMENTALS (Days 1–15) =================
  {
    dayNumber: 1,
    phaseId: 'phase-1',
    mainTopic: 'Python Setup, Variables, Data Types & Operators',
    subtopics: [
      'Install Python 3.11+ & VS Code, verify python --version and pip',
      'Primitive types: int, float, str, bool, and NoneType',
      'Type conversion with int(), float(), str(), bool()',
      'Arithmetic, comparison, and logical operators with precedence',
    ],
    learningObjectives: [
      'Distinguish mutable vs immutable primitive behaviors and dynamic typing',
      'Predict expression outputs accurately before executing code',
    ],
    practicalTask:
      'Create day01_basics.py: write 5 expressions mixing int, float, str, and bool, predict each output in comments first, then run and verify with print(type(x), x). Build a mini salary & tax calculator CLI.',
    expectedOutput:
      'Working day01_basics.py script in Python Practice Repository with verified output comments and clean CLI summary.',
    estimatedMinutes: 120,
    resourceLinks: [PY_DOCS, REAL_PY],
    milestone: 'Kickoff: Initialize Python Practice Repository',
  },
  {
    dayNumber: 2,
    phaseId: 'phase-1',
    mainTopic: 'Conditions, Branching & Truthiness',
    subtopics: [
      'if, elif, else control flow and nested vs flat guard clauses',
      'Truthiness rules for empty strings, 0, None, and collections',
      'Ternary expressions and match-case statements (Python 3.10+)',
    ],
    learningObjectives: [
      'Write clean early-return guard logic without deep nesting',
      'Evaluate compound boolean conditions using short-circuiting',
    ],
    practicalTask:
      'Write day02_conditions.py implementing an AI job eligibility & role-fit scorer that evaluates years of experience, Python skill, and SQL readiness using guard clauses and match-case.',
    expectedOutput:
      'day02_conditions.py passing 6 hand-written edge-case assertions (empty input, boundary scores, missing fields).',
    estimatedMinutes: 120,
    resourceLinks: [PY_DOCS],
  },
  {
    dayNumber: 3,
    phaseId: 'phase-1',
    mainTopic: 'Loops, Iteration Patterns & Control Statements',
    subtopics: [
      'for loops with range(), enumerate(), and zip()',
      'while loops, break, continue, and loop-else semantics',
      'Preventing infinite loops and off-by-one indexing bugs',
    ],
    learningObjectives: [
      'Iterate over indices and values cleanly with enumerate() and zip()',
      'Choose between for and while loops based on termination guarantees',
    ],
    practicalTask:
      'Build day03_loops.py: implement a token-budget simulator that iterates over a list of prompts using enumerate() and zip(), stopping safely with break when cumulative tokens exceed a limit.',
    expectedOutput:
      'day03_loops.py printing step-by-step token counts and stopping accurately at budget cap.',
    estimatedMinutes: 120,
    resourceLinks: [PY_DOCS],
  },
  {
    dayNumber: 4,
    phaseId: 'phase-1',
    mainTopic: 'Strings, Slicing & Text Processing',
    subtopics: [
      'String indexing, negative slicing, and step slicing',
      'f-strings, alignment formatting, and raw strings',
      'strip(), split(), join(), replace(), lower(), and find()',
    ],
    learningObjectives: [
      'Clean and normalize messy user text and job descriptions',
      'Format structured CLI logs cleanly using f-strings',
    ],
    practicalTask:
      'Build day04_strings.py: take a raw multi-line job description string, normalize whitespace, extract bullet lines, count keyword occurrences ("python", "rag", "api"), and format a summary report.',
    expectedOutput:
      'day04_strings.py producing a cleaned keyword-frequency report from raw sample text.',
    estimatedMinutes: 120,
    resourceLinks: [PY_DOCS, REAL_PY],
  },
  {
    dayNumber: 5,
    phaseId: 'phase-1',
    mainTopic: 'Lists & Tuples in Depth',
    subtopics: [
      'List methods: append, extend, insert, pop, sort vs sorted()',
      'Shallow copy vs reference aliasing (a = b vs a = b.copy())',
      'Tuples, immutability, tuple unpacking, and returning multiple values',
    ],
    learningObjectives: [
      'Avoid accidental list mutation bugs caused by shared references',
      'Use tuples for fixed records and safe dictionary keys',
    ],
    practicalTask:
      'Create day05_lists_tuples.py: implement a sliding-window chunk previewer over a list of sentences, plus a leaderboard sorter using sorted() with key=lambda without mutating the original list.',
    expectedOutput:
      'day05_lists_tuples.py demonstrating zero mutation of input lists and clean tuple unpacking.',
    estimatedMinutes: 120,
    resourceLinks: [PY_DOCS],
  },
  {
    dayNumber: 6,
    phaseId: 'phase-1',
    mainTopic: 'Dictionaries & Sets for Fast Lookups',
    subtopics: [
      'Dict creation, get(), setdefault(), items(), keys(), values()',
      'Merging dicts with | and ** unpacking',
      'Set operations: union, intersection, difference for skill matching',
    ],
    learningObjectives: [
      'Perform O(1) average-time lookups and frequency counting with dicts',
      'Compute missing vs matched skills cleanly using Python sets',
    ],
    practicalTask:
      'Write day06_dicts_sets.py: given candidate_skills and job_required_skills sets plus a nested dict of 5 job postings, compute match percentage and missing skills per job.',
    expectedOutput:
      'day06_dicts_sets.py outputting ranked job matches and exact missing skill gaps.',
    estimatedMinutes: 120,
    resourceLinks: [PY_DOCS],
  },
  {
    dayNumber: 7,
    phaseId: 'phase-1',
    mainTopic: 'Functions, Parameters, Scope & Type Hints',
    subtopics: [
      'Positional, keyword, default, *args, and **kwargs parameters',
      'Avoid mutable default arguments (def fn(items=None))',
      'LEGB scope rules and Python type annotations (-> list[str])',
    ],
    learningObjectives: [
      'Design reusable, pure functions with explicit type hints',
      'Explain and avoid the mutable default argument trap',
    ],
    practicalTask:
      'Write day07_functions.py: refactor Days 4–6 text cleaner and skill matcher into modular typed functions with docstrings and verify *args/**kwargs config builders.',
    expectedOutput:
      'Cleanly refactored day07_functions.py with type hints and 5 self-checking assert tests.',
    estimatedMinutes: 120,
    resourceLinks: [PY_DOCS, REAL_PY],
  },
  {
    dayNumber: 8,
    phaseId: 'phase-1',
    mainTopic: 'Lambda, Map/Filter & Comprehensions',
    subtopics: [
      'List, dict, and set comprehensions with conditional filtering',
      'Nested comprehensions vs readability limits',
      'Lambda functions with sorted(), min(), max(), any(), and all()',
    ],
    learningObjectives: [
      'Replace verbose accumulator loops with readable comprehensions',
      'Use any() and all() for expressive validation checks',
    ],
    practicalTask:
      'Create day08_comprehensions.py: parse a list of raw job dicts, filter remote Python/AI roles using list/dict comprehensions, and sort by salary/match score with lambda.',
    expectedOutput:
      'day08_comprehensions.py transforming 10 raw records in concise, readable expressions.',
    estimatedMinutes: 120,
    resourceLinks: [PY_DOCS],
  },
  {
    dayNumber: 9,
    phaseId: 'phase-1',
    mainTopic: 'OOP Part 1: Classes, Instances & Methods',
    subtopics: [
      'class, __init__, self, instance attributes vs class attributes',
      'Instance methods vs @classmethod vs @staticmethod',
      '__repr__ and __str__ for clean debugging output',
    ],
    learningObjectives: [
      'Model domain entities (JobPosting, CandidateProfile) cleanly as classes',
      'Implement helpful __repr__ methods for inspecting objects',
    ],
    practicalTask:
      'Build day09_oop_basics.py: define CandidateProfile and JobPosting classes with validation, __repr__, and a method calculate_match(profile) returning matched/missing skills.',
    expectedOutput:
      'day09_oop_basics.py running an interactive demo comparing 2 candidates against 3 jobs.',
    estimatedMinutes: 135,
    resourceLinks: [PY_DOCS, REAL_PY],
  },
  {
    dayNumber: 10,
    phaseId: 'phase-1',
    mainTopic: 'OOP Part 2: Inheritance, Composition & Dataclasses',
    subtopics: [
      'Inheritance, super(), method overriding, and polymorphism',
      'Composition over inheritance for flexible AI components',
      '@dataclass and abc.ABC abstract base classes',
    ],
    learningObjectives: [
      'Use @dataclass to eliminate boilerplate data models',
      'Design interchangeable provider interfaces with ABC',
    ],
    practicalTask:
      'Create day10_oop_advanced.py: create an abstract BaseRetriever(ABC) with KeywordRetriever and MockVectorRetriever subclasses, plus @dataclass DocumentChunk.',
    expectedOutput:
      'day10_oop_advanced.py demonstrating polymorphic retrieval over DocumentChunk dataclasses.',
    estimatedMinutes: 135,
    resourceLinks: [PY_DOCS],
  },
  {
    dayNumber: 11,
    phaseId: 'phase-1',
    mainTopic: 'Exception Handling & Custom Errors',
    subtopics: [
      'try, except, else, finally execution flow',
      'Catching specific exceptions vs bare except anti-pattern',
      'Creating custom exception classes and raising contextual errors',
    ],
    learningObjectives: [
      'Handle missing files, bad JSON, and API failures gracefully',
      'Preserve tracebacks and raise domain-specific exceptions',
    ],
    practicalTask:
      'Build day11_exceptions.py: implement a safe_divide and safe_parse_config helper with custom ConfigValidationError, testing try/except/else/finally across 5 failure scenarios.',
    expectedOutput:
      'day11_exceptions.py handling malformed inputs cleanly without crashing.',
    estimatedMinutes: 120,
    resourceLinks: [PY_DOCS],
  },
  {
    dayNumber: 12,
    phaseId: 'phase-1',
    mainTopic: 'File Handling & pathlib Workflows',
    subtopics: [
      'Context managers (with open(...)) and UTF-8 encoding',
      'Reading/writing text and CSV files line-by-line',
      'Modern filesystem paths with pathlib.Path',
    ],
    learningObjectives: [
      'Write cross-platform file traversal scripts using pathlib.Path',
      'Process large text files safely inside with context managers',
    ],
    practicalTask:
      'Write day12_files.py: scan a folder of .txt notes using Path.glob("*.txt"), compute word/line counts, and write a consolidated summary_report.txt.',
    expectedOutput:
      'day12_files.py generating summary_report.txt automatically from sample notes.',
    estimatedMinutes: 120,
    resourceLinks: [PY_DOCS],
  },
  {
    dayNumber: 13,
    phaseId: 'phase-1',
    mainTopic: 'JSON, Modules, Packages & Virtual Environments',
    subtopics: [
      'json.load, json.loads, json.dump, json.dumps with indent=2',
      'Structuring multi-file modules, __name__ == "__main__"',
      'python -m venv .venv, activation, pip install, requirements.txt',
    ],
    learningObjectives: [
      'Isolate project dependencies cleanly inside virtual environments',
      'Serialize and validate structured JSON records on disk',
    ],
    practicalTask:
      'Set up a clean .venv in your Python Practice Repository, split your Job/Candidate utilities into a reusable package, and write day13_json_store.py to persist applications to jobs.json.',
    expectedOutput:
      'Clean venv + modular package + requirements.txt + working JSON persistence script.',
    estimatedMinutes: 135,
    resourceLinks: [PY_DOCS, REAL_PY],
  },
  {
    dayNumber: 14,
    phaseId: 'phase-1',
    mainTopic: 'Python Testing with pytest & Debugging',
    subtopics: [
      'Writing unit tests with pytest and assert introspection',
      'Testing edge cases and expected exceptions with pytest.raises',
      'Debugging with VS Code breakpoints and logging module',
    ],
    learningObjectives: [
      'Verify Python modules automatically with pytest',
      'Replace ad-hoc print debugging with structured logging and breakpoints',
    ],
    practicalTask:
      'Write test_day14_matcher.py with at least 8 pytest tests covering your skill matcher, text cleaner, and JSON store, including pytest.raises for invalid inputs.',
    expectedOutput:
      'pytest passing 8/8 tests cleanly in terminal.',
    estimatedMinutes: 120,
    resourceLinks: [REAL_PY],
  },
  {
    dayNumber: 15,
    phaseId: 'phase-1',
    mainTopic: 'Phase 1 Consolidation: Python CLI Mini-App & Revision',
    subtopics: [
      'Review core Python: collections, comprehensions, OOP, files, JSON, errors',
      'Build an end-to-end CLI utility combining all Phase 1 concepts',
      'Clean Git commit history and README for Python Practice Repository',
    ],
    learningObjectives: [
      'Combine OOP, file I/O, JSON, and tests in one cohesive Python CLI project',
      'Explain Python memory/mutability and OOP design choices clearly',
    ],
    practicalTask:
      'Build a CLI Resume Keyword Analyzer (cli_analyzer.py) that reads a text resume + job description file, computes overlap score, saves history to JSON, and includes pytest coverage.',
    expectedOutput:
      'Complete Python Practice Repository pushed to GitHub with README and passing pytest suite.',
    estimatedMinutes: 150,
    resourceLinks: [PY_DOCS, REAL_PY],
    milestone: 'Phase 1 Complete: Python Practice Repository Ready',
  },

  // ================= PHASE 2: AI/ML FUNDAMENTALS (Days 16–25) =================
  {
    dayNumber: 16,
    phaseId: 'phase-2',
    mainTopic: 'AI vs ML vs Deep Learning vs Generative AI',
    subtopics: [
      'Taxonomy: Rule-based AI, Classical ML, Neural Networks, LLMs/GenAI',
      'Features, labels, training vs inference, and real-world use cases',
      'When to use Classical ML vs Prompting/RAG vs Fine-tuning',
    ],
    learningObjectives: [
      'Explain AI/ML/DL/GenAI distinctions clearly in interview answers',
      'Identify whether a business problem calls for tabular ML or an LLM',
    ],
    practicalTask:
      'Create notes/ai_taxonomy.md mapping 8 real-world products (spam filter, fraud detection, PDF Q&A, churn prediction, support agent) to ML vs DL vs GenAI with reasoning.',
    expectedOutput:
      'Clear taxonomy reference table and 1-page architecture decision notes.',
    estimatedMinutes: 110,
    resourceLinks: [SKLEARN_DOCS],
    milestone: 'Phase 2 Kickoff + Daily SQL (3 queries/day) Begins',
  },
  {
    dayNumber: 17,
    phaseId: 'phase-2',
    mainTopic: 'Statistics & Probability Basics for ML & AI',
    subtopics: [
      'Mean, median, mode, variance, standard deviation, and percentiles',
      'Probability basics, conditional probability, and distributions',
      'Dot product and cosine similarity intuition for embeddings',
    ],
    learningObjectives: [
      'Compute descriptive statistics and interpret variance/outliers',
      'Explain cosine similarity vs Euclidean distance conceptually',
    ],
    practicalTask:
      'Write day17_stats.py (pure Python + math): compute mean, median, std dev, z-scores, and cosine similarity between two 4D vectors from scratch, verifying against test vectors.',
    expectedOutput:
      'day17_stats.py outputting accurate stats and cosine similarity scores between sample vectors.',
    estimatedMinutes: 120,
    resourceLinks: [NUMPY_DOCS],
  },
  {
    dayNumber: 18,
    phaseId: 'phase-2',
    mainTopic: 'NumPy Arrays, Vectorization & Matrix Math',
    subtopics: [
      'ndarray creation, shapes, dtypes, and reshaping',
      'Vectorized operations, broadcasting, and boolean masking',
      'Dot products, norms, and batched cosine similarity in NumPy',
    ],
    learningObjectives: [
      'Replace slow Python loops with vectorized NumPy array math',
      'Compute pairwise embedding similarity matrices using NumPy',
    ],
    practicalTask:
      'Build day18_numpy_similarity.py: represent 5 document embeddings as a (5, 8) NumPy matrix and 1 query vector, normalize L2 norms, and rank top-3 closest docs via dot product.',
    expectedOutput:
      'day18_numpy_similarity.py printing ranked document indices and similarity scores.',
    estimatedMinutes: 120,
    resourceLinks: [NUMPY_DOCS],
  },
  {
    dayNumber: 19,
    phaseId: 'phase-2',
    mainTopic: 'Pandas DataFrames, Filtering & Aggregations',
    subtopics: [
      'Series and DataFrame creation, reading CSV/JSON datasets',
      'loc/iloc indexing, boolean filtering, sort_values',
      'groupby(), agg(), value_counts(), and merge()',
    ],
    learningObjectives: [
      'Inspect, slice, and aggregate tabular datasets fluently in Pandas',
      'Generate quick exploratory summaries for ML pipelines',
    ],
    practicalTask:
      'Write day19_pandas_eda.py: load a sample job-postings or wine CSV dataset, inspect .info()/.describe(), filter rows, group by category/quality, and export a summary CSV.',
    expectedOutput:
      'day19_pandas_eda.py producing grouped metrics and a clean summary CSV.',
    estimatedMinutes: 120,
    resourceLinks: [PANDAS_DOCS],
  },
  {
    dayNumber: 20,
    phaseId: 'phase-2',
    mainTopic: 'Data Cleaning & Exploratory Visualization',
    subtopics: [
      'Handling missing values (dropna, fillna), duplicates, and dtypes',
      'Outlier inspection and feature scaling intuition',
      'Histograms, scatter plots, and correlation heatmaps with matplotlib',
    ],
    learningObjectives: [
      'Clean dirty tabular datasets before model training',
      'Visualize feature distributions and class balance',
    ],
    practicalTask:
      'Create day20_cleaning_viz.py: inject synthetic missing values & duplicates into a DataFrame, clean them reproducibly, and save 2 matplotlib charts (distribution + correlation plot).',
    expectedOutput:
      'Clean DataFrame pipeline + saved PNG exploratory plots.',
    estimatedMinutes: 120,
    resourceLinks: [PANDAS_DOCS],
  },
  {
    dayNumber: 21,
    phaseId: 'phase-2',
    mainTopic: 'Supervised vs Unsupervised Learning',
    subtopics: [
      'Regression vs Classification vs Clustering vs Dimensionality Reduction',
      'Train/validation/test splits and preventing data leakage',
      'Bias-variance tradeoff, overfitting vs underfitting',
    ],
    learningObjectives: [
      'Split datasets properly before fitting scalers or encoders',
      'Diagnose overfitting vs underfitting from train vs test scores',
    ],
    practicalTask:
      'Write day21_splits_kmeans.py: load Scikit-Learn toy dataset, perform stratified train_test_split, fit a quick KMeans clustering demo + Linear/Logistic baseline, and log train vs test metrics.',
    expectedOutput:
      'day21_splits_kmeans.py demonstrating zero-leakage splitting and train/test gap comparison.',
    estimatedMinutes: 120,
    resourceLinks: [SKLEARN_DOCS],
  },
  {
    dayNumber: 22,
    phaseId: 'phase-2',
    mainTopic: 'Model Training with Scikit-Learn Pipelines',
    subtopics: [
      'Scikit-Learn Estimator API: fit(), predict(), score()',
      'StandardScaler + Pipeline to prevent leakage',
      'Comparing LogisticRegression, RandomForestClassifier, and GradientBoosting',
    ],
    learningObjectives: [
      'Wrap preprocessing and estimators inside sklearn.pipeline.Pipeline',
      'Compare multiple baseline models systematically',
    ],
    practicalTask:
      'Build day22_pipelines.py: create a Pipeline(StandardScaler, Classifier) and benchmark 3 classifiers on the Scikit-Learn Wine dataset using cross_val_score.',
    expectedOutput:
      'day22_pipelines.py outputting cross-validation accuracy for all 3 models.',
    estimatedMinutes: 135,
    resourceLinks: [SKLEARN_DOCS],
  },
  {
    dayNumber: 23,
    phaseId: 'phase-2',
    mainTopic: 'Model Evaluation Metrics & Error Analysis',
    subtopics: [
      'Accuracy trap on imbalanced classes',
      'Precision, Recall, F1-score, ROC-AUC, and Confusion Matrix',
      'MAE, RMSE, and R² for regression tasks',
    ],
    learningObjectives: [
      'Choose the right evaluation metric for precision-critical vs recall-critical tasks',
      'Read a confusion matrix and classification_report accurately',
    ],
    practicalTask:
      'Write day23_evaluation.py: generate confusion_matrix and classification_report on the Wine test split, inspect misclassified samples, and log precision/recall per class.',
    expectedOutput:
      'day23_evaluation.py printing full per-class F1 report and confusion matrix.',
    estimatedMinutes: 120,
    resourceLinks: [SKLEARN_DOCS],
  },
  {
    dayNumber: 24,
    phaseId: 'phase-2',
    mainTopic: 'Wine Classification Mini-Project (Build & Tune)',
    subtopics: [
      'End-to-end ML workflow: EDA, split, Pipeline, GridSearchCV tuning',
      'Feature importance analysis',
      'Saving and loading trained models with joblib',
    ],
    learningObjectives: [
      'Tune hyperparameters cleanly with GridSearchCV on training folds only',
      'Persist a reproducible model artifact for inference',
    ],
    practicalTask:
      'Build wine_classifier/train.py: run EDA, compare models, tune the best Pipeline via GridSearchCV, evaluate on held-out test set, and export wine_model.joblib.',
    expectedOutput:
      'Saved wine_model.joblib + evaluation metrics JSON + reproducible train.py script.',
    estimatedMinutes: 150,
    resourceLinks: [SKLEARN_DOCS],
  },
  {
    dayNumber: 25,
    phaseId: 'phase-2',
    mainTopic: 'Wine Mini-Project Inference CLI & Phase 2 Review',
    subtopics: [
      'Loading joblib model for single-sample prediction',
      'Input schema validation before inference',
      'Documenting ML experiment results in README',
    ],
    learningObjectives: [
      'Serve predictions from a saved ML pipeline cleanly',
      'Articulate dataset split, pipeline, and evaluation metrics in interviews',
    ],
    practicalTask:
      'Add wine_classifier/predict.py CLI + README summarizing dataset, cross-validation scores, confusion matrix, and model selection rationale.',
    expectedOutput:
      'Working Wine Classification mini-project with train/predict scripts and clean README.',
    estimatedMinutes: 135,
    resourceLinks: [SKLEARN_DOCS],
    milestone: 'Phase 2 Complete: Wine Classification Mini-Project Shipped',
  },

  // ================= PHASE 3: BACKEND, APIS & LLM FUNDAMENTALS (Days 26–35) =================
  {
    dayNumber: 26,
    phaseId: 'phase-3',
    mainTopic: 'Client-Server Architecture, HTTP, JSON & REST APIs',
    subtopics: [
      'Request-response lifecycle, DNS, ports, headers, status codes (2xx/4xx/5xx)',
      'REST conventions: GET, POST, PUT, PATCH, DELETE and idempotency',
      'JSON payloads and API testing with curl / Postman / Bruno',
    ],
    learningObjectives: [
      'Design clean REST endpoints with proper HTTP methods and status codes',
      'Inspect request/response headers and JSON bodies using curl',
    ],
    practicalTask:
      'Design an API specification (api_spec.md) for an AI Chatbot & Job Assistant backend (endpoints, methods, status codes, JSON schemas) and test 3 public JSON APIs using curl.',
    expectedOutput:
      'api_spec.md + documented curl outputs for GET/POST requests.',
    estimatedMinutes: 120,
    resourceLinks: [FASTAPI_DOCS],
  },
  {
    dayNumber: 27,
    phaseId: 'phase-3',
    mainTopic: 'Python Requests & HTTP Client Error Handling',
    subtopics: [
      'requests.get/post with params, headers, json body, and timeouts',
      'Handling HTTP errors with raise_for_status() and retries/backoff',
      'Parsing nested JSON responses defensively',
    ],
    learningObjectives: [
      'Never call external APIs without explicit timeouts and error handling',
      'Build resilient API client wrappers in Python',
    ],
    practicalTask:
      'Write day27_http_client.py using requests: fetch public GitHub repos or HackerNews API items with timeout=10, retry on transient failure, and save structured results to JSON.',
    expectedOutput:
      'day27_http_client.py gracefully handling timeouts, 404s, and JSON parsing.',
    estimatedMinutes: 120,
    resourceLinks: [REAL_PY],
  },
  {
    dayNumber: 28,
    phaseId: 'phase-3',
    mainTopic: 'FastAPI Fundamentals & Interactive OpenAPI Docs',
    subtopics: [
      'FastAPI app initialization, uvicorn --reload',
      'Path parameters, query parameters, and healthcheck routes',
      'Automatic Swagger UI (/docs) and ReDoc testing',
    ],
    learningObjectives: [
      'Spin up a FastAPI service and test routes via /docs and curl',
      'Structure routers cleanly for scalable Python backends',
    ],
    practicalTask:
      'Create a FastAPI starter app with GET /health, GET /items/{id}, and GET /search?q=... routes; run with uvicorn and test every endpoint in Swagger /docs.',
    expectedOutput:
      'Running FastAPI server returning typed JSON responses on /health and /search.',
    estimatedMinutes: 135,
    resourceLinks: [FASTAPI_DOCS],
  },
  {
    dayNumber: 29,
    phaseId: 'phase-3',
    mainTopic: 'Pydantic Validation, Schemas & HTTP Exceptions',
    subtopics: [
      'Pydantic BaseModel request and response schemas',
      'Field constraints (min_length, ge, le), validators, and nested models',
      'Returning clean 400/404/422 errors with HTTPException',
    ],
    learningObjectives: [
      'Enforce strict request/response contracts with Pydantic v2',
      'Prevent invalid payloads from reaching business logic or LLMs',
    ],
    practicalTask:
      'Add POST /chat and POST /jobs endpoints using Pydantic BaseModel schemas (temperature bounded 0.0–2.0, non-empty prompt) and verify 422 validation errors in Swagger.',
    expectedOutput:
      'Validated FastAPI endpoints rejecting malformed inputs with clear 422/400 responses.',
    estimatedMinutes: 135,
    resourceLinks: [PYDANTIC_DOCS, FASTAPI_DOCS],
  },
  {
    dayNumber: 30,
    phaseId: 'phase-3',
    mainTopic: 'SQL & CRUD Operations in Python Backend',
    subtopics: [
      'SQLite / PostgreSQL connection lifecycle in Python',
      'Parameterized SQL queries (preventing SQL injection)',
      'Implementing Create, Read, Update, Delete (CRUD) endpoints in FastAPI',
    ],
    learningObjectives: [
      'Write parameterized SQL queries safely without string interpolation',
      'Persist backend resources across server restarts',
    ],
    practicalTask:
      'Wire SQLite into FastAPI (sqlite3 or SQLAlchemy): create a messages/notes table and implement full CRUD endpoints (POST, GET, PATCH, DELETE) tested end-to-end.',
    expectedOutput:
      'FastAPI CRUD service persisting records cleanly to local SQLite DB.',
    estimatedMinutes: 150,
    resourceLinks: [FASTAPI_DOCS],
  },
  {
    dayNumber: 31,
    phaseId: 'phase-3',
    mainTopic: 'Environment Variables, Secrets & Config Management',
    subtopics: [
      '.env files, python-dotenv, and pydantic-settings',
      'Never committing API keys (.gitignore + .env.example)',
      'Separating dev/prod settings cleanly',
    ],
    learningObjectives: [
      'Load API keys safely from environment variables at startup',
      'Prevent secret leaks in Git repositories',
    ],
    practicalTask:
      'Add .env, .env.example, and config.py (using pydantic-settings or os.environ validation) to your FastAPI backend so missing LLM_API_KEY fails fast with a clear message.',
    expectedOutput:
      'Clean Settings loader + .env.example + verified .gitignore protection.',
    estimatedMinutes: 110,
    resourceLinks: [PYDANTIC_DOCS],
  },
  {
    dayNumber: 32,
    phaseId: 'phase-3',
    mainTopic: 'LLM Fundamentals: Tokens, Context Windows & Temperature',
    subtopics: [
      'How LLMs predict next tokens; system vs user vs assistant roles',
      'Context window limits, input/output token pricing, and max_tokens',
      'Temperature, top_p, and determinism vs creativity tradeoffs',
    ],
    learningObjectives: [
      'Estimate token usage and control cost/latency with max_tokens',
      'Choose low temperature (0–0.2) for extraction/code vs higher for ideation',
    ],
    practicalTask:
      'Write day32_llm_params.py: call an LLM API (OpenAI/Gemini/Groq) with the same prompt at temperature=0.0 vs 0.9, log token counts (prompt/completion), and compare output variance.',
    expectedOutput:
      'Script + comparison log showing token usage and deterministic vs creative outputs.',
    estimatedMinutes: 135,
    resourceLinks: [OPENAI_DOCS],
  },
  {
    dayNumber: 33,
    phaseId: 'phase-3',
    mainTopic: 'LLM Chatbot API: Core Service & Conversation History',
    subtopics: [
      'Designing a clean LLMClient service wrapper with timeouts and error handling',
      'Managing multi-turn conversation history in memory/SQLite',
      'Enforcing system prompts and message window trimming',
    ],
    learningObjectives: [
      'Separate FastAPI routes from LLM provider service logic',
      'Maintain multi-turn chat context without exceeding context limits',
    ],
    practicalTask:
      'Build the core chat service in your AI Chatbot API project: POST /chat accepting session_id + user_message, loading last N turns from SQLite, calling the LLM, and saving the reply.',
    expectedOutput:
      'Working multi-turn POST /chat endpoint persisting conversation history in SQLite.',
    estimatedMinutes: 150,
    resourceLinks: [FASTAPI_DOCS, OPENAI_DOCS],
  },
  {
    dayNumber: 34,
    phaseId: 'phase-3',
    mainTopic: 'LLM Chatbot API: Streaming, Logging & Tests',
    subtopics: [
      'Server-Sent Events (SSE) / StreamingResponse for token streaming',
      'Logging request latency, token usage, and HTTP error mapping (502/429)',
      'Writing FastAPI TestClient unit tests with mocked LLM responses',
    ],
    learningObjectives: [
      'Test LLM endpoints deterministically without burning real API credits',
      'Track latency and handle upstream rate limits cleanly',
    ],
    practicalTask:
      'Add GET /sessions/{id}, request latency logging, and 5 pytest + FastAPI TestClient tests (mocking the LLM client) to your AI Chatbot API repo.',
    expectedOutput:
      'AI Chatbot API passing 5/5 pytest tests with latency & token logs.',
    estimatedMinutes: 150,
    resourceLinks: [FASTAPI_DOCS],
  },
  {
    dayNumber: 35,
    phaseId: 'phase-3',
    mainTopic: 'AI Chatbot API Polish & Phase 3 Milestone',
    subtopics: [
      'README with architecture diagram, setup steps, and curl examples',
      'End-to-end manual verification of multi-turn chat + persistence',
      'Phase 3 review: REST, FastAPI, Pydantic, SQL, LLM basics',
    ],
    learningObjectives: [
      'Document and demo an AI backend API cleanly to interviewers',
    ],
    practicalTask:
      'Finalize AI Chatbot API README, .env.example, requirements.txt, and push clean commits to GitHub; verify fresh setup in a clean venv.',
    expectedOutput:
      'Complete, documented AI Chatbot API repository on GitHub.',
    estimatedMinutes: 135,
    resourceLinks: [FASTAPI_DOCS, OPENAI_DOCS],
    milestone: 'Phase 3 Complete: AI Chatbot API Project Shipped',
  },

  // ================= PHASE 4: GENERATIVE AI AND RAG (Days 36–50) =================
  {
    dayNumber: 36,
    phaseId: 'phase-4',
    mainTopic: 'Prompt Engineering Patterns & System Instructions',
    subtopics: [
      'Zero-shot, few-shot, role prompting, and explicit constraints',
      'Delimiters, step-by-step reasoning instructions, and refusal rules',
      'Separating untrusted user/document text from system instructions',
    ],
    learningObjectives: [
      'Write reliable, testable prompts that resist off-topic drift',
      'Use few-shot examples to lock down tone and format',
    ],
    practicalTask:
      'Build prompts_lab.py: test 3 prompt versions (zero-shot, constrained, few-shot) on 5 messy job descriptions and score output consistency.',
    expectedOutput:
      'Reusable prompt templates + scored comparison table.',
    estimatedMinutes: 120,
    resourceLinks: [OPENAI_DOCS],
  },
  {
    dayNumber: 37,
    phaseId: 'phase-4',
    mainTopic: 'Structured Outputs & Mitigating Hallucinations',
    subtopics: [
      'JSON mode and Pydantic-enforced structured LLM outputs',
      'Grounding answers strictly in provided context ("say I don’t know")',
      'Retry/repair strategies when JSON parsing fails',
    ],
    learningObjectives: [
      'Extract strongly-typed Pydantic objects from unstructured text',
      'Reduce hallucinations via grounding instructions and citation checks',
    ],
    practicalTask:
      'Write day37_structured_output.py: extract a Pydantic JobSpec (role, skills, min_exp, location) from 4 unstructured job posts with automated schema validation.',
    expectedOutput:
      '100% schema-valid Pydantic objects extracted from raw text inputs.',
    estimatedMinutes: 135,
    resourceLinks: [PYDANTIC_DOCS, OPENAI_DOCS],
  },
  {
    dayNumber: 38,
    phaseId: 'phase-4',
    mainTopic: 'Transformers Architecture & Tokenization',
    subtopics: [
      'Self-attention intuition, encoder vs decoder vs encoder-decoder models',
      'Subword tokenization (BPE / tiktoken) and why token != word',
      'Context limits and chunk sizing in tokens',
    ],
    learningObjectives: [
      'Explain how transformers process tokens and why context windows have limits',
      'Count exact tokens using tiktoken before sending prompts',
    ],
    practicalTask:
      'Write day38_tokenizer.py using tiktoken: inspect token splits across English prose, Python code, and JSON; build a token-budget truncator function.',
    expectedOutput:
      'day38_tokenizer.py showing exact token counts and safe context truncation.',
    estimatedMinutes: 120,
    resourceLinks: [OPENAI_DOCS],
  },
  {
    dayNumber: 39,
    phaseId: 'phase-4',
    mainTopic: 'Embeddings & Semantic Similarity Search',
    subtopics: [
      'Dense vector representations of meaning vs keyword search (BM25)',
      'Calling embedding models and storing float vectors',
      'Cosine similarity ranking and semantic threshold tuning',
    ],
    learningObjectives: [
      'Build semantic search over text chunks using embeddings',
      'Understand when semantic search fails (exact IDs/codes) vs excels (paraphrases)',
    ],
    practicalTask:
      'Write day39_semantic_search.py: embed 12 short technical paragraphs, embed 3 paraphrased queries, and rank top-3 matches by cosine similarity.',
    expectedOutput:
      'Working semantic search script matching paraphrased queries without shared keywords.',
    estimatedMinutes: 135,
    resourceLinks: [OPENAI_DOCS],
  },
  {
    dayNumber: 40,
    phaseId: 'phase-4',
    mainTopic: 'Document Ingestion & PDF Extraction',
    subtopics: [
      'Extracting text from PDFs (pypdf / PyMuPDF) with page metadata',
      'Handling headers, footers, whitespace, and multi-column quirks',
      'Tracking source filename and page number in chunk metadata',
    ],
    learningObjectives: [
      'Ingest multi-page PDFs cleanly while preserving page citations',
      'Detect empty/scanned PDFs gracefully',
    ],
    practicalTask:
      'Build pdf_loader.py: load a multi-page technical PDF, extract per-page text with metadata {source, page}, clean whitespace, and save preview JSON.',
    expectedOutput:
      'pdf_loader.py returning structured per-page Document objects with source & page metadata.',
    estimatedMinutes: 135,
    resourceLinks: [LANGCHAIN_DOCS],
  },
  {
    dayNumber: 41,
    phaseId: 'phase-4',
    mainTopic: 'Chunking Strategies & Overlap Tuning',
    subtopics: [
      'Fixed-size vs RecursiveCharacterTextSplitter vs semantic boundaries',
      'Chunk size (400–1000 tokens) and overlap (10–20%) tradeoffs',
      'Preserving headings and context across chunk splits',
    ],
    learningObjectives: [
      'Select chunk sizes and overlaps tailored to Q&A precision',
      'Verify no sentences/facts are cut awkwardly without overlap recovery',
    ],
    practicalTask:
      'Compare 3 chunk configs (250/0, 500/100, 1000/150) on a sample PDF in day41_chunking.py and inspect chunk counts, average length, and boundary splits.',
    expectedOutput:
      'Chunking benchmark script outputting stats and sample boundary inspection.',
    estimatedMinutes: 120,
    resourceLinks: [LANGCHAIN_DOCS],
  },
  {
    dayNumber: 42,
    phaseId: 'phase-4',
    mainTopic: 'Vector Databases: FAISS & Chroma',
    subtopics: [
      'In-memory FAISS index vs persistent Chroma collection',
      'Indexing embeddings with metadata filters',
      'Saving, reloading, and updating vector stores on disk',
    ],
    learningObjectives: [
      'Persist vector embeddings to disk so documents aren’t re-embedded every run',
      'Filter vector searches by metadata (source file, page range)',
    ],
    practicalTask:
      'Build vector_store.py using Chroma (or FAISS): index PDF chunks with metadata, persist to ./chroma_db, reload in a fresh script, and run metadata-filtered search.',
    expectedOutput:
      'Persistent vector index reloaded cleanly in a separate process for sub-second search.',
    estimatedMinutes: 135,
    resourceLinks: [CHROMA_DOCS],
  },
  {
    dayNumber: 43,
    phaseId: 'phase-4',
    mainTopic: 'Retrieval Strategies, Top-K & Relevance Filtering',
    subtopics: [
      'Top-k retrieval, MMR (Maximal Marginal Relevance) for diversity',
      'Score thresholding and handling "no relevant context found"',
      'Hybrid search intuition (BM25 + vector)',
    ],
    learningObjectives: [
      'Tune k and similarity thresholds to avoid stuffing irrelevant chunks into prompts',
      'Diversify retrieved context with MMR',
    ],
    practicalTask:
      'Test k=2, k=4, k=6 and MMR on 6 test questions over your indexed PDF; log precision@k manually to find the cleanest retrieval setting.',
    expectedOutput:
      'Retrieval evaluation table identifying optimal k and similarity threshold.',
    estimatedMinutes: 120,
    resourceLinks: [LANGCHAIN_DOCS, CHROMA_DOCS],
  },
  {
    dayNumber: 44,
    phaseId: 'phase-4',
    mainTopic: 'RAG Architecture End-to-End',
    subtopics: [
      'Ingestion pipeline vs Online Query pipeline',
      'Prompt assembly with retrieved chunks + inline [Source, Page] citations',
      'Handling unanswerable questions safely without hallucination',
    ],
    learningObjectives: [
      'Diagram and implement the full RAG ingestion + query data flow',
      'Force grounded citations for every claim in the answer',
    ],
    practicalTask:
      'Wire retriever + grounded prompt template into a pure Python rag_pipeline.py function answer_question(query) -> {answer, citations, retrieved_chunks}.',
    expectedOutput:
      'rag_pipeline.py answering PDF questions with exact page citations and refusing out-of-scope questions.',
    estimatedMinutes: 150,
    resourceLinks: [LANGCHAIN_DOCS],
  },
  {
    dayNumber: 45,
    phaseId: 'phase-4',
    mainTopic: 'LangChain Fundamentals: LCEL, Runnables & Chains',
    subtopics: [
      'ChatPromptTemplate, ChatModels, OutputParsers',
      'LCEL pipe syntax (prompt | model | parser) and RunnablePassthrough',
      'When to use LangChain vs direct SDK calls',
    ],
    learningObjectives: [
      'Build composable LCEL chains cleanly',
      'Understand LangChain abstractions and debug intermediate outputs',
    ],
    practicalTask:
      'Rebuild your RAG query chain using LangChain LCEL (retriever | format_docs | prompt | llm | StrOutputParser) and compare readability and debuggability.',
    expectedOutput:
      'Working LCEL RAG chain returning grounded answers with cited sources.',
    estimatedMinutes: 135,
    resourceLinks: [LANGCHAIN_DOCS],
  },
  {
    dayNumber: 46,
    phaseId: 'phase-4',
    mainTopic: 'RAG PDF Assistant: FastAPI Backend & Upload Flow',
    subtopics: [
      'POST /upload-pdf multipart file upload + validation',
      'Background/synchronous chunking & vector indexing',
      'POST /ask endpoint returning answer + citations JSON',
    ],
    learningObjectives: [
      'Expose a RAG pipeline behind clean FastAPI endpoints',
      'Prevent duplicate indexing and validate file size/type',
    ],
    practicalTask:
      'Start the RAG PDF Assistant project: implement FastAPI /upload and /ask endpoints backed by Chroma/FAISS and Pydantic response models.',
    expectedOutput:
      'FastAPI RAG server accepting PDF uploads and answering questions via Swagger /docs.',
    estimatedMinutes: 150,
    resourceLinks: [FASTAPI_DOCS, CHROMA_DOCS],
  },
  {
    dayNumber: 47,
    phaseId: 'phase-4',
    mainTopic: 'RAG PDF Assistant: Multi-Document Citations & Chat UI',
    subtopics: [
      'Filtering retrieval by document_id / filename',
      'Returning exact snippet previews + page numbers in response',
      'Building a clean Streamlit or React/HTML frontend for upload + Q&A',
    ],
    learningObjectives: [
      'Let users inspect source chunks right beside the LLM answer',
      'Support querying across one or multiple uploaded PDFs',
    ],
    practicalTask:
      'Add document filtering + source snippet cards to your RAG PDF Assistant UI so every answer displays clickable/expandable source excerpts.',
    expectedOutput:
      'Interactive RAG PDF Assistant UI showing answers + cited source snippets.',
    estimatedMinutes: 150,
    resourceLinks: [LANGCHAIN_DOCS],
  },
  {
    dayNumber: 48,
    phaseId: 'phase-4',
    mainTopic: 'RAG Evaluation: Faithfulness, Relevance & Edge Cases',
    subtopics: [
      'Building a 10-question golden evaluation set (answerable + unanswerable)',
      'Checking retrieval hit rate and answer faithfulness',
      'Handling empty PDFs, long queries, and conflicting facts',
    ],
    learningObjectives: [
      'Measure RAG quality objectively rather than relying on vibes',
      'Catch retrieval misses vs generation hallucinations separately',
    ],
    practicalTask:
      'Create eval_rag.py with 10 test questions (7 in-doc, 3 out-of-doc) and verify retrieval recall + safe refusals on the 3 out-of-doc queries.',
    expectedOutput:
      'Automated evaluation report logging retrieval hit rate and refusal accuracy.',
    estimatedMinutes: 135,
    resourceLinks: [LANGCHAIN_DOCS],
  },
  {
    dayNumber: 49,
    phaseId: 'phase-4',
    mainTopic: 'RAG PDF Assistant: Tests, Logging & Code Refactoring',
    subtopics: [
      'Unit testing chunker, loader, and API endpoints',
      'Structured logging for retrieval scores and latency',
      'Cleaning configuration and error messages',
    ],
    learningObjectives: [
      'Ensure production-grade modularity and test coverage in RAG code',
    ],
    practicalTask:
      'Add pytest suite (mocking embeddings/LLM) + latency logging to RAG PDF Assistant and refactor into clean ingest/, retrieval/, api/ modules.',
    expectedOutput:
      'Clean modular codebase with all pytest tests passing.',
    estimatedMinutes: 135,
    resourceLinks: [FASTAPI_DOCS],
  },
  {
    dayNumber: 50,
    phaseId: 'phase-4',
    mainTopic: 'RAG PDF Assistant Milestone & Phase 4 Review',
    subtopics: [
      'Architecture diagram, chunking/vector DB rationale in README',
      'Recording a 2-minute project walkthrough',
      'Phase 4 interview review: embeddings, chunking, vector DBs, RAG pitfalls',
    ],
    learningObjectives: [
      'Explain RAG architecture and failure modes confidently in technical interviews',
    ],
    practicalTask:
      'Finalize RAG PDF Assistant README with screenshots, architecture diagram, setup commands, and push to GitHub.',
    expectedOutput:
      'Complete, portfolio-ready RAG PDF Assistant repository.',
    estimatedMinutes: 135,
    resourceLinks: [LANGCHAIN_DOCS, CHROMA_DOCS],
    milestone: 'Phase 4 Complete: RAG PDF Assistant Project Shipped',
  },

  // ================= PHASE 5: AGENTIC AI AND LANGGRAPH (Days 51–63) =================
  {
    dayNumber: 51,
    phaseId: 'phase-5',
    mainTopic: 'AI Agents & Function / Tool Calling Fundamentals',
    subtopics: [
      'Workflows vs autonomous agents: ReAct loop (Reason -> Act -> Observe)',
      'Defining typed Python tools with clear docstrings and Pydantic args',
      'How LLMs decide which tool to call and parse arguments',
    ],
    learningObjectives: [
      'Know when a deterministic workflow beats an open-ended agent',
      'Write crisp tool schemas so the LLM selects parameters accurately',
    ],
    practicalTask:
      'Write day51_tool_calling.py: define 3 typed tools (calculator, skill_gap_checker, date_diff) and run a single-turn + multi-step tool-calling loop.',
    expectedOutput:
      'day51_tool_calling.py executing Python tools dynamically from LLM tool_calls.',
    estimatedMinutes: 135,
    resourceLinks: [OPENAI_DOCS, LANGCHAIN_DOCS],
  },
  {
    dayNumber: 52,
    phaseId: 'phase-5',
    mainTopic: 'External API Integrations as Safe Agent Tools',
    subtopics: [
      'Wrapping REST APIs (web search, GitHub API, weather/jobs API) as tools',
      'Input validation, rate limiting, and error strings returned to the LLM',
      'Preventing infinite retry loops on failing external tools',
    ],
    learningObjectives: [
      'Return structured, informative error messages so the agent recovers gracefully',
      'Enforce max_iterations / recursion limits on every agent run',
    ],
    practicalTask:
      'Build day52_api_tools.py: wrap GitHub User/Repo lookup API + local SQLite lookup as tools with timeouts and error recovery, capped at 5 steps.',
    expectedOutput:
      'Agent answering multi-step questions by calling live GitHub API + local DB tools.',
    estimatedMinutes: 135,
    resourceLinks: [LANGCHAIN_DOCS],
  },
  {
    dayNumber: 53,
    phaseId: 'phase-5',
    mainTopic: 'Agent State & Short-Term / Long-Term Memory',
    subtopics: [
      'TypedDict / Pydantic state schemas in agent systems',
      'Short-term thread memory vs long-term user profile memory',
      'Message reducers (add_messages) and state summarization',
    ],
    learningObjectives: [
      'Design explicit, inspectable state objects for multi-step agents',
      'Manage conversation memory across turns without blowing context limits',
    ],
    practicalTask:
      'Create day53_agent_state.py: design a TypedDict AgentState tracking messages, user_goal, tool_results, and step_count, updating it across 3 simulated turns.',
    expectedOutput:
      'Clean state transition script logging exact state diffs per turn.',
    estimatedMinutes: 120,
    resourceLinks: [LANGGRAPH_DOCS],
  },
  {
    dayNumber: 54,
    phaseId: 'phase-5',
    mainTopic: 'LangGraph Fundamentals: StateGraph, Nodes & Edges',
    subtopics: [
      'StateGraph, START, END, add_node, and add_edge',
      'Pure node functions returning partial state updates',
      'Compiling and visualizing graph topology',
    ],
    learningObjectives: [
      'Build deterministic multi-step AI pipelines in LangGraph',
      'Keep node functions small, typed, and independently testable',
    ],
    practicalTask:
      'Write day54_langgraph_basics.py: build a 3-node LangGraph workflow (analyze_query -> draft_answer -> review_clarity) and invoke it with sample inputs.',
    expectedOutput:
      'Compiled StateGraph executing all 3 nodes and returning final reviewed state.',
    estimatedMinutes: 135,
    resourceLinks: [LANGGRAPH_DOCS],
  },
  {
    dayNumber: 55,
    phaseId: 'phase-5',
    mainTopic: 'Conditional Routing & ToolNode Loops in LangGraph',
    subtopics: [
      'add_conditional_edges and router functions',
      'LangGraph ToolNode + tools_condition loop',
      'Implementing fallback routes and max-step guards',
    ],
    learningObjectives: [
      'Route dynamically between tool execution, clarification, and final response',
      'Build a full ReAct agent graph in LangGraph',
    ],
    practicalTask:
      'Build day55_langgraph_react.py: wire an LLM node + ToolNode with conditional edges that loop until no tool_calls remain or step_count >= 5.',
    expectedOutput:
      'Working LangGraph ReAct agent completing multi-tool queries cleanly.',
    estimatedMinutes: 150,
    resourceLinks: [LANGGRAPH_DOCS],
  },
  {
    dayNumber: 56,
    phaseId: 'phase-5',
    mainTopic: 'Checkpointing & Persistent Thread Execution',
    subtopics: [
      'MemorySaver vs SqliteSaver checkpointers',
      'thread_id configuration for isolated user sessions',
      'Resuming, replaying, and inspecting past graph snapshots',
    ],
    learningObjectives: [
      'Persist agent state across process restarts using thread_id',
      'Inspect intermediate checkpoints for debugging',
    ],
    practicalTask:
      'Update your LangGraph agent with SqliteSaver (or MemorySaver) and thread_id; run Turn 1, restart Python process, and verify Turn 2 remembers Turn 1.',
    expectedOutput:
      'Persistent multi-turn LangGraph execution surviving script restart.',
    estimatedMinutes: 135,
    resourceLinks: [LANGGRAPH_DOCS],
  },
  {
    dayNumber: 57,
    phaseId: 'phase-5',
    mainTopic: 'Human-in-the-Loop (HITL) Approval Gates',
    subtopics: [
      'interrupt() / interrupt_before for high-stakes actions',
      'Reviewing, editing, or rejecting proposed tool calls before execution',
      'Resuming paused graphs with Command(resume=...)',
    ],
    learningObjectives: [
      'Enforce mandatory human approval before emails, DB writes, or applications',
      'Build safe pause-and-resume agent workflows',
    ],
    practicalTask:
      'Build day57_hitl_gate.py: add an interrupt before a sensitive submit_action tool; pause execution, prompt CLI user for approve/reject, and resume accordingly.',
    expectedOutput:
      'HITL graph refusing to run sensitive tool without explicit user approval.',
    estimatedMinutes: 150,
    resourceLinks: [LANGGRAPH_DOCS],
  },
  {
    dayNumber: 58,
    phaseId: 'phase-5',
    mainTopic: 'Multi-Agent Architecture & Supervisor Patterns',
    subtopics: [
      'Supervisor-worker vs handoff multi-agent designs',
      'Role specialization (Researcher, Critic, Writer) with scoped tools',
      'Avoiding redundant hops and runaway token spend',
    ],
    learningObjectives: [
      'Design multi-agent systems only where clear specialization adds value',
      'Coordinate specialized nodes cleanly via shared LangGraph state',
    ],
    practicalTask:
      'Create day58_multi_agent.py: implement a Supervisor routing between a ResearchAgent (search/lookup tool) and WriterAgent (structured summary) with max 4 handoffs.',
    expectedOutput:
      'Multi-agent LangGraph script producing a researched, formatted brief.',
    estimatedMinutes: 150,
    resourceLinks: [LANGGRAPH_DOCS],
  },
  {
    dayNumber: 59,
    phaseId: 'phase-5',
    mainTopic: 'Agent Evaluation, Tracing & Debugging',
    subtopics: [
      'Evaluating tool-selection accuracy, trajectory length, and final answer quality',
      'Tracing node inputs/outputs and tool errors (LangSmith / structured logs)',
      'Diagnosing infinite loops, wrong tool args, and hallucinated parameters',
    ],
    learningObjectives: [
      'Measure whether an agent chose the right tools in the right order',
      'Debug broken agent trajectories methodically from node state logs',
    ],
    practicalTask:
      'Write eval_agent.py with 6 scenario tests verifying expected tool calls, valid arguments, and step-count bounds.',
    expectedOutput:
      'Automated trajectory test suite reporting tool-call accuracy.',
    estimatedMinutes: 135,
    resourceLinks: [LANGGRAPH_DOCS],
  },
  {
    dayNumber: 60,
    phaseId: 'phase-5',
    mainTopic: 'Mini AI Agent Project: Architecture & Tools',
    subtopics: [
      'Scoping a focused Agentic AI Assistant (e.g., Study & Research Coach or Task Planner)',
      'Implementing 3–4 real tools (notes DB, web/doc search, study planner)',
      'Wiring LangGraph StateGraph + SqliteSaver',
    ],
    learningObjectives: [
      'Architect a clean, modular Agentic AI project ready for production patterns',
    ],
    practicalTask:
      'Scaffold your Agentic AI Assistant project: implement state schema, 3 real tools, and core LangGraph workflow with checkpointing.',
    expectedOutput:
      'Working core agent graph handling multi-tool research & note-taking tasks.',
    estimatedMinutes: 150,
    resourceLinks: [LANGGRAPH_DOCS],
  },
  {
    dayNumber: 61,
    phaseId: 'phase-5',
    mainTopic: 'Mini AI Agent Project: HITL Gate & FastAPI Endpoint',
    subtopics: [
      'Adding HITL approval for write/external actions',
      'Exposing /agent/run and /agent/approve endpoints in FastAPI',
      'Streaming or returning step-by-step tool trace to user',
    ],
    learningObjectives: [
      'Bridge LangGraph pause/resume checkpoints cleanly over HTTP APIs',
    ],
    practicalTask:
      'Expose your Agentic AI Assistant via FastAPI (/run + /approve) and test pausing on a write action and resuming via API.',
    expectedOutput:
      'FastAPI-wrapped LangGraph agent with working pause/approve HTTP flow.',
    estimatedMinutes: 150,
    resourceLinks: [FASTAPI_DOCS, LANGGRAPH_DOCS],
  },
  {
    dayNumber: 62,
    phaseId: 'phase-5',
    mainTopic: 'Mini AI Agent Project: UI, Tests & Error Guards',
    subtopics: [
      'Simple UI showing agent thought/tool steps + Approve/Reject buttons',
      'Mocked pytest coverage for graph routing and HITL gate',
      'Timeout & recursion-limit safeguards',
    ],
    learningObjectives: [
      'Make agent execution transparent and controllable for end users',
    ],
    practicalTask:
      'Add UI + 6 pytest tests covering tool routing, HITL pause/reject/approve, and recursion limit handling.',
    expectedOutput:
      'Tested Agentic AI Assistant with interactive approval UI.',
    estimatedMinutes: 150,
    resourceLinks: [LANGGRAPH_DOCS],
  },
  {
    dayNumber: 63,
    phaseId: 'phase-5',
    mainTopic: 'Mini AI Agent Project Polish & Phase 5 Review',
    subtopics: [
      'Graph visualization image + clear README',
      'Phase 5 interview prep: ReAct, LangGraph state/checkpoints, HITL, multi-agent tradeoffs',
    ],
    learningObjectives: [
      'Articulate why LangGraph + HITL solves real reliability issues in agentic systems',
    ],
    practicalTask:
      'Finalize Agentic AI Assistant README, export graph diagram, push to GitHub, and rehearse a 2-minute explanation.',
    expectedOutput:
      'Portfolio-ready Agentic AI Assistant repository on GitHub.',
    estimatedMinutes: 135,
    resourceLinks: [LANGGRAPH_DOCS],
    milestone: 'Phase 5 Complete: Agentic AI Assistant Project Shipped',
  },

  // ================= PHASE 6: MAIN PROJECT – AI JOB APPLICATION ASSISTANT (Days 64–76) =================
  {
    dayNumber: 64,
    phaseId: 'phase-6',
    mainTopic: 'Main Project Architecture & Guardrails Design',
    subtopics: [
      'System architecture: FastAPI + SQL DB + Embeddings/RAG + LangGraph + Frontend',
      'Non-negotiable safety rules: NEVER invent qualifications/experience; NEVER submit applications without explicit user approval',
      'Designing DB schema (users, resumes, jobs, matches, drafts, approval_logs)',
    ],
    learningObjectives: [
      'Define strict honesty & HITL safety invariants at the architecture level',
      'Plan a clean monorepo/modular layout for the flagship portfolio project',
    ],
    practicalTask:
      'Initialize the AI Job Application Assistant repo: write ARCHITECTURE.md, database schema diagram, and safety guardrails specification.',
    expectedOutput:
      'Flagship repo initialized with clear folder structure, schema, and safety contract.',
    estimatedMinutes: 135,
    resourceLinks: [FASTAPI_DOCS, LANGGRAPH_DOCS],
    milestone: 'Phase 6 Kickoff: Main Flagship Project Started',
  },
  {
    dayNumber: 65,
    phaseId: 'phase-6',
    mainTopic: 'Resume PDF Parsing & Structured Profile Extraction',
    subtopics: [
      'Extracting raw text cleanly from resume PDFs',
      'Extracting structured Pydantic ResumeProfile (skills, projects, education, years)',
      'Zero-fabrication validation: verifying extracted claims trace back to resume text',
    ],
    learningObjectives: [
      'Parse diverse resume PDFs into verified, structured JSON without inventing facts',
    ],
    practicalTask:
      'Implement resume_parser.py: parse a resume PDF, extract Pydantic ResumeProfile via structured LLM output, and assert every skill/project appears in source text.',
    expectedOutput:
      'Verified resume parser returning accurate JSON grounded strictly in the PDF.',
    estimatedMinutes: 150,
    resourceLinks: [PYDANTIC_DOCS],
  },
  {
    dayNumber: 66,
    phaseId: 'phase-6',
    mainTopic: 'Job Description Parsing & Skill Extraction',
    subtopics: [
      'Ingesting raw job description text or pasted postings',
      'Extracting structured JobProfile (title, must-have skills, nice-to-have skills, role level)',
      'Normalizing skill synonyms (e.g., Postgres/PostgreSQL, JS/JavaScript)',
    ],
    learningObjectives: [
      'Convert messy job descriptions into clean structured comparison schemas',
    ],
    practicalTask:
      'Implement jd_parser.py with Pydantic JobProfile schema and test across 5 real AI/Python developer job descriptions.',
    expectedOutput:
      'jd_parser.py accurately extracting required vs preferred skills across 5 test JDs.',
    estimatedMinutes: 135,
    resourceLinks: [PYDANTIC_DOCS],
  },
  {
    dayNumber: 67,
    phaseId: 'phase-6',
    mainTopic: 'Embedding-Based Job Matching & Gap Scoring',
    subtopics: [
      'Computing semantic similarity between resume sections and JD requirements',
      'Combining deterministic skill-set overlap + embedding similarity score',
      'Generating transparent match breakdown (matched, partial, missing skills)',
    ],
    learningObjectives: [
      'Build an explainable hybrid match score (not an opaque black-box number)',
    ],
    practicalTask:
      'Implement job_matcher.py combining set overlap + embedding cosine similarity to produce a 0–100 score + exact matched/missing skills list.',
    expectedOutput:
      'Deterministic + semantic matcher outputting ranked scores and clear gap analysis.',
    estimatedMinutes: 150,
    resourceLinks: [OPENAI_DOCS, CHROMA_DOCS],
  },
  {
    dayNumber: 68,
    phaseId: 'phase-6',
    mainTopic: 'RAG-Based Tailored Recommendations (Honest Grounding)',
    subtopics: [
      'Indexing user’s real projects, achievements, and coursework in vector store',
      'Retrieving the most relevant real projects for each JD requirement',
      'Generating honest resume bullet suggestions & learning gap recommendations',
    ],
    learningObjectives: [
      'Recommend how to highlight existing real experience without fabricating skills',
    ],
    practicalTask:
      'Build rag_recommender.py: index candidate project/experience chunks and retrieve relevant proof points to suggest honest JD-aligned bullet improvements.',
    expectedOutput:
      'Grounded recommendation engine citing real resume sections for every suggestion.',
    estimatedMinutes: 150,
    resourceLinks: [LANGCHAIN_DOCS, CHROMA_DOCS],
  },
  {
    dayNumber: 69,
    phaseId: 'phase-6',
    mainTopic: 'Structured LLM Application Drafts & Truthfulness Check',
    subtopics: [
      'Generating tailored cover note / outreach message + resume summary',
      'Running an automated verification pass checking no invented skills/companies appear',
      'Returning structured DraftResponse with verification_passed flag',
    ],
    learningObjectives: [
      'Guarantee drafted application materials never fabricate experience',
    ],
    practicalTask:
      'Implement draft_generator.py + truthfulness verifier node that flags or strips any claim unsupported by the parsed ResumeProfile.',
    expectedOutput:
      'Verified structured draft generator passing honesty tests.',
    estimatedMinutes: 150,
    resourceLinks: [PYDANTIC_DOCS],
  },
  {
    dayNumber: 70,
    phaseId: 'phase-6',
    mainTopic: 'LangGraph Workflow with Mandatory Approval Gate',
    subtopics: [
      'Orchestrating Parse -> Match -> Recommend -> Draft -> Verify -> Human Approval Gate',
      'Using LangGraph interrupt() before marking ready/approved',
      'Recording explicit approval timestamp and user edits in state',
    ],
    learningObjectives: [
      'Enforce human-in-the-loop approval before any application action is finalized',
    ],
    practicalTask:
      'Build application_graph.py in LangGraph connecting all steps with an explicit interrupt_before approval gate; verify unapproved runs never reach submitted status.',
    expectedOutput:
      'End-to-end LangGraph workflow pausing cleanly for explicit user approval.',
    estimatedMinutes: 150,
    resourceLinks: [LANGGRAPH_DOCS],
  },
  {
    dayNumber: 71,
    phaseId: 'phase-6',
    mainTopic: 'SQL Database Models & Full CRUD APIs',
    subtopics: [
      'SQLAlchemy / SQLite/PostgreSQL schema for users, resumes, jobs, drafts, approvals',
      'Foreign keys, timestamps, and status enums',
      'FastAPI CRUD endpoints for jobs, resumes, and application drafts',
    ],
    learningObjectives: [
      'Persist all resumes, job analyses, drafts, and approval audit logs cleanly in SQL',
    ],
    practicalTask:
      'Implement db.py, models.py, and FastAPI CRUD routes for resumes, saved jobs, match analyses, and drafts.',
    expectedOutput:
      'Full SQL-backed FastAPI CRUD layer tested via Swagger /docs.',
    estimatedMinutes: 150,
    resourceLinks: [FASTAPI_DOCS],
  },
  {
    dayNumber: 72,
    phaseId: 'phase-6',
    mainTopic: 'Authentication & User Isolation (JWT)',
    subtopics: [
      'Password hashing with passlib/bcrypt (never plaintext)',
      'JWT access token issuance and FastAPI Depends(get_current_user)',
      'Scoping resumes, jobs, and drafts strictly to authenticated user_id',
    ],
    learningObjectives: [
      'Protect user resumes and application histories with proper JWT authentication',
    ],
    practicalTask:
      'Add /auth/register, /auth/login, and JWT dependency protection to all user routes; verify user A cannot access user B’s resumes or drafts.',
    expectedOutput:
      'Authenticated FastAPI backend enforcing user isolation across all endpoints.',
    estimatedMinutes: 150,
    resourceLinks: [FASTAPI_DOCS],
  },
  {
    dayNumber: 73,
    phaseId: 'phase-6',
    mainTopic: 'API Integration Testing & Safety Assertions',
    subtopics: [
      'pytest + TestClient integration tests for auth, CRUD, matching, and approval flow',
      'Automated tests verifying zero hallucinated skills and blocked unapproved submission',
      'Edge-case testing (corrupt PDF, empty JD, expired JWT)',
    ],
    learningObjectives: [
      'Prove correctness and safety invariants automatically via pytest',
    ],
    practicalTask:
      'Write a comprehensive test suite (12+ pytest tests) covering auth isolation, PDF parsing, hybrid matching, truthfulness check, and HITL approval gate.',
    expectedOutput:
      '12+ passing pytest tests including explicit safety invariant tests.',
    estimatedMinutes: 150,
    resourceLinks: [FASTAPI_DOCS],
  },
  {
    dayNumber: 74,
    phaseId: 'phase-6',
    mainTopic: 'Frontend Integration: Auth, Resume Upload & Job Matcher UI',
    subtopics: [
      'Connecting frontend login/register + JWT token handling',
      'Resume PDF upload view + parsed skills preview',
      'Job description paste view + live match score & missing-skills breakdown',
    ],
    learningObjectives: [
      'Deliver a responsive, intuitive UI for uploading resumes and analyzing JDs',
    ],
    practicalTask:
      'Build the core frontend screens wired to your FastAPI backend: Login, Resume Upload/Preview, and Job Match Analyzer.',
    expectedOutput:
      'Working UI displaying real backend match scores and missing skill tags.',
    estimatedMinutes: 150,
    resourceLinks: [FASTAPI_DOCS],
  },
  {
    dayNumber: 75,
    phaseId: 'phase-6',
    mainTopic: 'Frontend Integration: Draft Review & Approval Workflow',
    subtopics: [
      'Displaying RAG-grounded bullet suggestions and tailored outreach drafts',
      'Interactive Edit + Explicit "Approve Draft" button (no auto-submission)',
      'Saved applications tracker table with status updates',
    ],
    learningObjectives: [
      'Make the HITL approval gate clear, editable, and reassuring for the user',
    ],
    practicalTask:
      'Complete the Draft Review & Explicit Approval UI screen + Application History list connected to the LangGraph resume/approve API.',
    expectedOutput:
      'Full end-to-end UI flow from PDF upload -> JD match -> draft -> explicit user approval.',
    estimatedMinutes: 150,
    resourceLinks: [LANGGRAPH_DOCS],
  },
  {
    dayNumber: 76,
    phaseId: 'phase-6',
    mainTopic: 'Complete End-to-End MVP Verification & Polish',
    subtopics: [
      'Full user journey walkthrough on clean database',
      'UI polish, loading/error states, and mobile responsiveness check',
      'Tagging v1.0.0-mvp release in Git',
    ],
    learningObjectives: [
      'Verify the entire flagship MVP works reliably end-to-end without manual hacks',
    ],
    practicalTask:
      'Run full end-to-end MVP test from fresh signup -> PDF upload -> 2 job analyses -> RAG recommendations -> edited approval -> saved tracker record; fix any rough edges.',
    expectedOutput:
      'Verified working MVP of AI Job Application Assistant tagged v1.0.0.',
    estimatedMinutes: 150,
    resourceLinks: [FASTAPI_DOCS, LANGGRAPH_DOCS],
    milestone: 'Phase 6 Complete: AI Job Application Assistant MVP Done',
  },

  // ================= PHASE 7: DEPLOYMENT AND JOB READINESS (Days 77–90) =================
  {
    dayNumber: 77,
    phaseId: 'phase-7',
    mainTopic: 'Git, GitHub Workflows & Clean Commit Hygiene',
    subtopics: [
      'Branching, pull requests, resolving merge conflicts, .gitignore audits',
      'Squashing noisy WIP commits and writing meaningful commit messages',
      'Pinning GitHub profile repositories and adding topics/descriptions',
    ],
    learningObjectives: [
      'Present a clean, professional GitHub profile to engineering recruiters',
    ],
    practicalTask:
      'Audit all 5 portfolio repositories on GitHub: clean up stray files, verify no secrets in history, add repo descriptions & tags, and pin your top 4–5 repos.',
    expectedOutput:
      'Polished, recruiter-ready GitHub profile with pinned AI projects.',
    estimatedMinutes: 120,
    resourceLinks: [REAL_PY],
    milestone: 'Phase 7 Kickoff: Deployment & Job Readiness',
  },
  {
    dayNumber: 78,
    phaseId: 'phase-7',
    mainTopic: 'READMEs, Architecture Diagrams & Project Documentation',
    subtopics: [
      'Writing high-signal READMEs: Problem, Architecture, Tech Stack, Tradeoffs, Setup, Screenshots',
      'Adding Mermaid architecture diagrams and sample API curl requests',
      'Documenting safety design choices (HITL, zero fabrication)',
    ],
    learningObjectives: [
      'Enable hiring managers to understand your project value in 30 seconds',
    ],
    practicalTask:
      'Upgrade the README of AI Job Application Assistant and RAG PDF Assistant with Mermaid diagrams, screenshots, and copy-paste local setup steps.',
    expectedOutput:
      'High-impact READMEs with architecture diagrams and clear demo steps.',
    estimatedMinutes: 120,
    resourceLinks: [FASTAPI_DOCS],
  },
  {
    dayNumber: 79,
    phaseId: 'phase-7',
    mainTopic: 'Docker Fundamentals & Containerizing Python AI Apps',
    subtopics: [
      'Dockerfile best practices (slim Python base, layer caching, non-root user)',
      '.dockerignore, environment variables at runtime, and healthchecks',
      'docker compose for backend + database',
    ],
    learningObjectives: [
      'Package FastAPI + AI apps cleanly into reproducible Docker containers',
    ],
    practicalTask:
      'Write a Dockerfile and .dockerignore for AI Job Application Assistant, build the image locally, run it with --env-file .env, and verify /docs works inside the container.',
    expectedOutput:
      'Working Docker image running the FastAPI AI backend cleanly in isolation.',
    estimatedMinutes: 135,
    resourceLinks: [DOCKER_DOCS],
  },
  {
    dayNumber: 80,
    phaseId: 'phase-7',
    mainTopic: 'Cloud Deployment (Backend + Frontend Live)',
    subtopics: [
      'Deploying FastAPI container to Render / Railway / Fly.io',
      'Deploying frontend to Vercel and configuring CORS + env vars',
      'Smoke testing live production URLs and database persistence',
    ],
    learningObjectives: [
      'Ship a live, clickable portfolio demo accessible to any recruiter',
    ],
    practicalTask:
      'Deploy AI Job Application Assistant backend and frontend to cloud hosting, configure production environment variables & CORS, and test live end-to-end.',
    expectedOutput:
      'Live HTTPS URLs for both frontend and backend API verified working.',
    estimatedMinutes: 150,
    resourceLinks: [DOCKER_DOCS, FASTAPI_DOCS],
    milestone: 'Live Production Deployment of Flagship Project',
  },
  {
    dayNumber: 81,
    phaseId: 'phase-7',
    mainTopic: 'Logging, Rate Limiting & API Security Hardening',
    subtopics: [
      'Structured JSON logging with request_id (no PII/secrets in logs)',
      'Rate limiting expensive LLM endpoints & upload size caps',
      'CORS allowlist, JWT expiry, and input sanitization',
    ],
    learningObjectives: [
      'Protect live AI endpoints from abuse, runaway LLM bills, and common security flaws',
    ],
    practicalTask:
      'Add structured request logging, per-IP/user rate limiting, and max file-size checks to your deployed backend; verify oversized uploads return 413/400 cleanly.',
    expectedOutput:
      'Hardened production API logging latency & blocking abusive requests.',
    estimatedMinutes: 135,
    resourceLinks: [FASTAPI_DOCS],
  },
  {
    dayNumber: 82,
    phaseId: 'phase-7',
    mainTopic: 'LLM Evaluation, Cost Tracking & Latency Optimization',
    subtopics: [
      'Measuring p50/p95 latency and token cost per request',
      'Model routing (fast/cheap model for parsing vs stronger model for reasoning)',
      'Caching repeated embeddings and prompt optimization to cut tokens',
    ],
    learningObjectives: [
      'Discuss LLM unit economics, caching, and latency tradeoffs like a production engineer',
    ],
    practicalTask:
      'Add token & estimated-cost tracking to your LLM wrapper and benchmark 5 requests before and after trimming prompt/chunk bloat.',
    expectedOutput:
      'Cost & latency metrics log + documented optimization wins in README.',
    estimatedMinutes: 120,
    resourceLinks: [OPENAI_DOCS],
  },
  {
    dayNumber: 83,
    phaseId: 'phase-7',
    mainTopic: 'Python, OOP, SQL & REST Interview Preparation',
    subtopics: [
      'Python internals: GIL, generators, decorators, mutability, dicts/sets complexity',
      'OOP design patterns, SOLID basics, and exception design',
      'SQL joins, window functions, indexing, and REST idempotency/status codes',
    ],
    learningObjectives: [
      'Answer core Python + Backend + SQL interview questions crisply with examples',
    ],
    practicalTask:
      'Write concise answers and code snippets for 20 high-frequency Python, OOP, SQL, and REST API questions; time yourself explaining 5 aloud.',
    expectedOutput:
      '20-question Python/Backend/SQL Q&A prep sheet + 5 spoken practice explanations.',
    estimatedMinutes: 135,
    resourceLinks: [REAL_PY, FASTAPI_DOCS],
  },
  {
    dayNumber: 84,
    phaseId: 'phase-7',
    mainTopic: 'LLM, RAG, LangChain & LangGraph Interview Prep',
    subtopics: [
      'How RAG works end-to-end, chunking/embedding tradeoffs, hallucination mitigation',
      'Evaluating RAG (faithfulness, context recall) and hybrid search',
      'LangGraph vs simple chains: state, checkpointing, conditional routing, HITL',
    ],
    learningObjectives: [
      'Defend architectural choices in your RAG and LangGraph projects under follow-up probing',
    ],
    practicalTask:
      'Write clear 60-second explanations for 15 GenAI/RAG/Agent interview questions (e.g., "Why LangGraph?", "How do you prevent hallucinations?", "How do you evaluate RAG?").',
    expectedOutput:
      '15-question GenAI/RAG/LangGraph prep guide grounded in your actual projects.',
    estimatedMinutes: 135,
    resourceLinks: [LANGCHAIN_DOCS, LANGGRAPH_DOCS],
  },
  {
    dayNumber: 85,
    phaseId: 'phase-7',
    mainTopic: 'Project Explanation Practice & Live Demo Polish',
    subtopics: [
      'Structuring a 3-minute STAR / Architecture walkthrough for each project',
      'Explaining challenges faced, tradeoffs made, and metrics improved',
      'Handling live demo reliability (backup video / pre-seeded sample data)',
    ],
    learningObjectives: [
      'Deliver confident, concise walkthroughs of your flagship and RAG projects',
    ],
    practicalTask:
      'Record yourself explaining AI Job Application Assistant (3 min) and RAG PDF Assistant (2 min), review the recording, and tighten unclear sections.',
    expectedOutput:
      'Polished 2–3 minute project pitches and verified live demo walkthrough.',
    estimatedMinutes: 120,
    resourceLinks: [LANGGRAPH_DOCS],
  },
  {
    dayNumber: 86,
    phaseId: 'phase-7',
    mainTopic: 'Resume & LinkedIn Overhaul for AI Developer Roles',
    subtopics: [
      'Tailoring resume headline, summary, skills, and quantified project bullets',
      'Highlighting Python, FastAPI, RAG, LangGraph, SQL, n8n, Docker, and live demos',
      'Optimizing LinkedIn headline, About, Featured projects, and GitHub links',
    ],
    learningObjectives: [
      'Align resume and LinkedIn 100% with AI Application / GenAI / Python AI roles',
    ],
    practicalTask:
      'Update your 1-page ATS-friendly resume with links to GitHub & live deployments, update LinkedIn Featured section, and run an ATS match check using your own app!',
    expectedOutput:
      'Final 1-page AI Developer resume PDF + updated LinkedIn profile.',
    estimatedMinutes: 135,
    resourceLinks: [OPENAI_DOCS],
  },
  {
    dayNumber: 87,
    phaseId: 'phase-7',
    mainTopic: 'Aptitude Speed Drill & Technical Mock Test',
    subtopics: [
      'Timed quantitative, logical, and data interpretation practice',
      '2 Python/DSA coding problems under a 45-minute timer',
      'Reviewing speed vs accuracy bottlenecks',
    ],
    learningObjectives: [
      'Clear initial online assessment (OA) screening rounds smoothly',
    ],
    practicalTask:
      'Complete one 30-minute timed aptitude set (20 questions) + two timed Python DSA problems (Arrays/HashMap + Sliding Window) without hints.',
    expectedOutput:
      'Logged mock OA score + 2 timed DSA solutions with complexity notes.',
    estimatedMinutes: 135,
    resourceLinks: [PY_DOCS],
  },
  {
    dayNumber: 88,
    phaseId: 'phase-7',
    mainTopic: 'HR & Behavioral Mock Interview Practice',
    subtopics: [
      'Tell me about yourself (tailored to AI Application Development)',
      'STAR stories: difficult bug solved, learning fast, handling disagreement/feedback',
      'Smart questions to ask interviewers about AI stack and product roadmap',
    ],
    learningObjectives: [
      'Communicate clearly, calmly, and authentically in HR and hiring manager rounds',
    ],
    practicalTask:
      'Write and rehearse aloud 6 STAR behavioral stories + your 90-second "Tell me about yourself" pitch; record and critique pacing and clarity.',
    expectedOutput:
      'Recorded self-review + 6 polished STAR stories ready for interviews.',
    estimatedMinutes: 120,
    resourceLinks: [REAL_PY],
  },
  {
    dayNumber: 89,
    phaseId: 'phase-7',
    mainTopic: 'Full Technical + GenAI Mock Interview & Gap Fix',
    subtopics: [
      'Simulated 45-minute interview: Python + SQL + 1 DSA + RAG/LangGraph deep dive',
      'Identifying any shaky concepts and doing targeted 30-minute repair',
      'High-conviction job application sprint and recruiter outreach',
    ],
    learningObjectives: [
      'Stress-test interview readiness end-to-end and close remaining weak spots',
    ],
    practicalTask:
      'Run a timed 45-minute self/peer mock interview covering 1 Python coding problem, 2 SQL queries, and 5 RAG/LangGraph questions; document and fix any weak answer.',
    expectedOutput:
      'Mock interview scorecard + targeted revision notes + 5 quality applications sent.',
    estimatedMinutes: 150,
    resourceLinks: [FASTAPI_DOCS, LANGGRAPH_DOCS],
  },
  {
    dayNumber: 90,
    phaseId: 'phase-7',
    mainTopic: 'Final Career-Readiness Assessment & Next 30-Day Plan',
    subtopics: [
      'Auditing all 5 portfolio projects, live URLs, resume, and GitHub',
      'Reviewing 90-day analytics: study hours, DSA solved, habits, applications',
      'Setting daily post-90 job hunt & interview cadence until offer signed',
    ],
    learningObjectives: [
      'Transition smoothly from structured 90-day builder mode into relentless offer execution',
    ],
    practicalTask:
      'Complete final career-readiness checklist across all 5 projects, verify live demos, export a full JSON backup of your 90-day tracker, and schedule next week’s interviews/applications.',
    expectedOutput:
      '100% career-readiness audit complete + archived 90-day journey backup.',
    estimatedMinutes: 120,
    resourceLinks: [FASTAPI_DOCS, LANGGRAPH_DOCS],
    milestone: 'Day 90 Complete: Job-Ready AI Application Developer',
  },
];
