# 1. TITLE PAGE

**PROJECT ECHO – ECHO ETERNITY**  
*AI-Powered Digital Legacy and Knowledge Preservation Framework*

**Team Name:** Scar Face  
**Domain:** Artificial Intelligence and Machine Learning  
**Category:** Software  
**Event:** Bharat Academix CodeQuest  

---

# 2. CERTIFICATE / DECLARATION

**DECLARATION**

We, the members of team **Scar Face**, hereby declare that the project entitled **"Project Echo – Echo Eternity"** submitted for the **Bharat Academix CodeQuest** is an original piece of software developed by us. All external technologies, open-source frameworks, and academic papers referenced during the development of this AI-powered digital legacy platform have been duly acknowledged in the references section.

**Signatures:**
1. ______________________
2. ______________________
3. ______________________
4. ______________________

---

# 3. ACKNOWLEDGEMENT

We would like to express our profound gratitude to the mentors, organizers, and evaluators of the **Bharat Academix CodeQuest** for providing us with the platform to showcase our technical skills. We extend our sincere thanks to the open-source community, particularly the teams behind Next.js, Supabase, and OpenAI, whose extensive documentation and robust frameworks made the realization of this vision possible. 

---

# 4. ABSTRACT

Human wisdom, deeply personal memories, and intergenerational knowledge are inherently fragile, often fading across generations. Traditional storage methods—such as physical albums, hard drives, and basic cloud storage—successfully preserve the raw files but entirely fail to preserve contextual meaning, relationships, and the nuanced human stories behind them. 

**Project Echo** is a privacy-first, AI-powered Digital Legacy and Knowledge Preservation Framework designed to convert unstructured personal archives (documents, journals, voice notes, and photographs) into a dynamic, searchable, and interactive knowledge ecosystem. Utilizing Retrieval-Augmented Generation (RAG), Supabase `pgvector` for semantic search, and structured entity extraction without requiring a separate graph database, the system systematically maps relationships, timelines, and wisdom lessons. 

Privacy, consent, and role-based access are foundational to the architecture. The platform enforces strict row-level security (RLS) to ensure archives remain private by default, with ethical AI boundaries preventing hallucinatory responses. Project Echo bridges the gap between static storage and intelligent preservation, offering a robust solution to immortalize human experience for families, researchers, and future generations.

---

# 5. EXECUTIVE SUMMARY

Project Echo aims to solve the pressing issue of "knowledge decay" within families, cultures, and organizations. When individuals pass away, their unrecorded wisdom, oral histories, and life lessons are lost. While modern cloud drives allow for data preservation, they do not facilitate natural exploration or contextual understanding of that data.

We propose a full-stack, AI-driven software solution built on a Next.js frontend and a FastAPI backend, utilizing Supabase for PostgreSQL-based storage, authentication, and vector embeddings (`pgvector`). The system processes multi-modal inputs—extracting text via OCR, transcribing audio using Whisper, and semantically chunking the data. 

Authorized users can naturally converse with the archive via an AI chatbot. Crucially, the AI is constrained by strict RAG boundaries to answer *only* from verified, uploaded content, surfacing exact source citations for every claim. By separating archive administration, family access, and researcher modes, the system ensures ethical, consent-driven preservation of human wisdom.

---

# 6. TABLE OF CONTENTS

1. Title Page
2. Certificate / Declaration
3. Acknowledgement
4. Abstract
5. Executive Summary
6. Table of Contents
7. List of Figures
8. List of Tables
9. Introduction
10. Problem Statement
11. Existing Problems and Gaps
12. Need for the Proposed System
13. Proposed Solution
14. Project Objectives
15. Scope of the Project
16. Target Users and Stakeholders
17. Key Features
18. Innovation and Uniqueness
19. System Architecture
20. Technology Stack
21. Module-Wise Explanation
22. Detailed Workflow
23. Database Design
24. AI and RAG Pipeline
25. Knowledge Relationship Layer
26. Privacy, Security, and Consent Framework
27. User Roles and Access Control
28. Functional Requirements
29. Non-Functional Requirements
30. API Design
31. UI and User Experience Design
32. Core User Journey
33. Algorithm and Logic Explanation
34. Testing Strategy
35. Expected Outputs
36. Feasibility Analysis
37. Viability Analysis
38. Sustainable Development Goals Coverage
39. Impact and Benefits
40. Limitations
41. Risk Analysis and Mitigation
42. Future Scope
43. Deployment Plan
44. Project Timeline
45. Conclusion
46. References
47. Appendix

---

# 7. LIST OF FIGURES

- **Figure 1:** Project Echo System Architecture Flow
- **Figure 2:** Detailed AI Processing and RAG Workflow

---

# 8. LIST OF TABLES

- **Table 1:** Existing Problems and Gaps
- **Table 2:** Technology Stack and Justification
- **Table 3:** User Roles and Permissions Matrix
- **Table 4:** API Endpoints Design
- **Table 5:** Risk Analysis and Mitigation Plan
- **Table 6:** Project Deployment Timeline

---

# 9. INTRODUCTION

In the digital era, humanity generates more data than ever before, yet struggles to preserve true *knowledge*. A journal entry, a voice recording, or a scanned letter sitting in a cloud drive is effectively silent unless someone actively reads it and connects it to the broader context of an individual's life. **Project Echo** transforms static preservation into interactive continuity. By fusing large language models (LLMs), natural language processing (NLP), and vector databases, Project Echo establishes an intelligent digital legacy platform that safeguards human wisdom and makes it ethically accessible across time.

---

# 10. PROBLEM STATEMENT

Valuable personal experiences, family histories, cultural stories, and professional lessons are often lost to time. While families possess physical documents, letters, and digital voice notes, they cannot search, synthesize, or interactively understand them easily. Elderly individuals harbor vast reservoirs of unrecorded wisdom. When they pass, researchers, students, and descendants lose access to authentic oral histories. 

Normal cloud storage merely holds files; it does not understand context, relationships, or chronological events. Conversely, existing generative AI tools can hallucinate and invent information without source verification. Therefore, there is an urgent need for an AI-powered system that provides source-grounded answers while upholding strong privacy, consent, and ethical archival standards.

---

# 11. EXISTING PROBLEMS AND GAPS

**Table 1: Existing Problems and Gaps**

| Existing Method | Limitation | Impact | How Project Echo Solves It |
| :--- | :--- | :--- | :--- |
| **Physical Journals / Albums** | Degrade over time, vulnerable to loss, unsearchable. | Loss of history; inaccessible to remote family members. | Digitizes, extracts text via OCR, and indexes content for semantic search. |
| **Cloud Drives (Google Drive, Dropbox)** | Store files as isolated silos. No context or relationship mapping. | Users cannot ask contextual questions across hundreds of files. | Creates an interconnected knowledge graph and vector timeline of the individual's life. |
| **Voice Recordings / WhatsApp Archives** | Difficult to search through hours of audio; unindexed text. | Valuable lessons are buried and rarely revisited. | Transcribes audio via Whisper and integrates transcripts into the searchable RAG pipeline. |
| **Traditional Digital Archives** | High barrier to entry; requires manual tagging and cataloging. | Only utilized by professionals; alienates everyday families. | AI automates entity extraction, timeline generation, and metadata tagging. |
| **Generic AI Chatbots (ChatGPT, etc.)** | Prone to hallucinations; lacks privacy; trains on user data. | Inaccurate history generation; severe privacy violations. | Enforces strict source-grounded RAG with exact citations. Opts out of data training. |
| **Manual History Documentation** | Extremely time-consuming and subjective. | Often abandoned before completion. | AI assists in synthesizing "Wisdom Lessons" automatically from raw uploads. |

---

# 12. NEED FOR THE PROPOSED SYSTEM

The proposed system is necessary to prevent the permanent erasure of generational wisdom. There is a fundamental gap between the desire to remember loved ones and the technological means to do so interactively without compromising their privacy. Project Echo fulfills the need for a private, ethical, and highly intelligent memory vault that treats human life not as a collection of megabytes, but as an interconnected web of experiences, lessons, and relationships.

---

# 13. PROPOSED SOLUTION

Project Echo operates as a comprehensive ingestion, processing, and retrieval pipeline.

**Input Sources:**
- Unstructured text (PDFs, DOCX files, Journals, Letters)
- Audio recordings and voice notes
- Scanned images and photographs containing text
- Cultural stories, family memories, and professional records

**Processing:**
- Text extraction and high-accuracy OCR.
- Audio transcription using OpenAI Whisper.
- Semantic text chunking to preserve narrative context.
- High-dimensional Embedding Generation.
- Automated Entity and Relationship Extraction via LLMs.
- Timeline inference and "Wisdom Lesson" synthesis.
- Strict Consent Validation and Human-in-the-Loop Approval Workflows.

**Output:**
- Searchable AI Legacy Archive.
- Source-Grounded RAG Chatbot with interactive citations.
- Interactive Knowledge Relationship Graph built over PostgreSQL.
- Automatically curated Life Timeline.
- Thematic Wisdom Summaries.
- Secure, role-based family sharing and anonymized researcher modes.

---

# 14. PROJECT OBJECTIVES

1. Preserve personal, professional, and cultural knowledge digitally across generations.
2. Convert unstructured, multi-modal files into an interactive, searchable knowledge graph.
3. Enable source-grounded AI conversations that guarantee factual accuracy to the archive.
4. Prevent hallucinated or fabricated memories through strict context boundaries.
5. Extract and catalog thematic wisdom lessons for descendants to learn from.
6. Automatically construct comprehensive family, personal, and cultural timelines.
7. Support stringent ethical access controls and Row-Level Security.
8. Enforce consent-based processing and human-in-the-loop review queues.
9. Provide safe, anonymized viewing modes for researchers and historians.
10. Deliver a scalable, cloud-native architecture capable of supporting institutional and family archives alike.

---

# 15. SCOPE OF THE PROJECT

The scope encompasses the development of the web application, APIs, database architecture, and AI processing pipelines. The MVP focuses on document and audio ingestion, RAG-based query handling, generic text-to-speech narration, and robust privacy controls. 
**Out of Scope for MVP:** Real-person voice cloning, physical hardware integrations, and AR/VR visualizations.

---

# 16. TARGET USERS AND STAKEHOLDERS

- **Individuals & Families:** Seeking a secure vault to preserve their family history and interact with the memories of elders.
- **Elderly People & Caregivers:** Wishing to document life stories before memory fading occurs.
- **Researchers & Historians:** Requiring authenticated, source-linked oral histories for sociological study.
- **Educational Institutions:** Archiving the professional legacy and teachings of renowned educators.
- **Cultural Preservation Organizations:** Digitizing community oral histories to prevent cultural erasure.

---

# 17. KEY FEATURES

**A. Secure User Authentication:** Supabase Auth for encrypted, token-based sessions.  
**B. Archive Creation:** Dedicated, isolated workspaces for specific individuals or subjects.  
**C. Multimedia File Upload:** Support for PDFs, text, audio, and scanned documents.  
**D. Document Text Extraction:** Automated parsing of complex documents.  
**E. Image OCR:** Extracting handwritten letters or printed text from images.  
**F. Voice Note Transcription:** Leveraging state-of-the-art speech-to-text.  
**G. Knowledge Chunking:** Overlapping semantic chunking to maintain conversational context.  
**H. Semantic Search Using pgvector:** High-speed similarity searches for RAG.  
**I. AI-Powered RAG Chatbot:** Conversational interface strictly limited to archive contents.  
**J. Source Citation Cards:** Transparent UI elements linking AI statements directly to original files.  
**K. Entity Extraction:** Identifying People, Places, Organizations, and Concepts.  
**L. Relationship Mapping:** Extracting relational edges (e.g., PERSON -> WORKED_AT -> ORGANIZATION).  
**M. Interactive Knowledge Graph:** Visualizing relationships via React Flow.  
**N. Life Timeline:** Chronological sorting of extracted life events.  
**O. Wisdom Lesson Extraction:** Thematic grouping of advice, values, and philosophies.  
**P. Storytelling Mode:** AI-curated audio-narrated biographies using generic text-to-speech.  
**Q. Family Access Control:** Granular permission sharing (View, Edit, Admin).  
**R. Researcher Mode:** Read-only access prioritizing data anonymization and safety.  
**S. Consent Management:** Explicit tracking of permissions granted for AI processing.  
**T. Audit Logs:** Immutable tracking of who accessed, uploaded, or queried the archive.  
**U. Privacy Controls:** Danger zone for archive locking or permanent deletion.  
**V. Trusted Archive Trustee Feature:** Delegating administrative rights to trusted successors.  
**W. Archive Review Queue:** Human-in-the-loop validation of AI-extracted data before it becomes searchable.

---

# 18. INNOVATION AND UNIQUENESS

Project Echo deviates from standard storage paradigms by injecting **multi-modal archive intelligence**. It is profoundly unique in its architecture by achieving **complex relationship mapping purely within PostgreSQL (`pgvector`)**, entirely circumventing the need for expensive, separate graph databases like Neo4j.

It is a **consent-first AI system**. The AI does not automatically ingest data; it requires explicit consent and provides a review queue for extracted wisdom. Furthermore, the system strictly separates family access from researcher access, ensuring ethical data boundaries. Project Echo utilizes a **source-grounded legacy conversation** model, preventing the AI from generating "fake" memories—a crucial ethical imperative when dealing with human legacies.

---

# 19. SYSTEM ARCHITECTURE

```mermaid
flowchart TD
    User([User]) -->|HTTPS| Frontend[Next.js Frontend\nTailwind, React Flow]
    Frontend -->|Auth Token| Auth[Supabase Authentication]
    Frontend -->|API Calls| API[Next.js API Route Handlers]
    API -->|Async Tasks| Worker[FastAPI AI Worker]
    
    API -->|CRUD & RLS| DB[(Supabase PostgreSQL\nwith pgvector)]
    API -->|Files| Storage[(Supabase Storage)]
    
    Worker -->|OCR / Whisper| Preprocessing[Data Preprocessing]
    Worker -->|OpenAI API| LLM[LLM Provider\nExtraction & Embedding]
    
    Preprocessing --> Worker
    LLM --> Worker
    Worker -->|Store Chunks & Vectors| DB
    
    DB -->|Retrieve Context| API
    API -->|Generate Grounded Answer| LLM
    LLM --> API
    API --> Frontend
```

- **Presentation Layer:** Next.js Server Components and Client Components rendering the UI and React Flow graphs.
- **Authentication Layer:** Supabase Auth handling JWTs and session persistence.
- **Application Logic Layer:** Next.js API boundaries routing requests securely.
- **AI Processing Layer:** FastAPI Python worker handling heavy computation (audio, OCR, embedding).
- **Storage & Vector Retrieval Layer:** Supabase PostgreSQL with `pgvector` extension.
- **Security Layer:** PostgreSQL Row-Level Security (RLS) guaranteeing data isolation at the database kernel level.

---

# 20. TECHNOLOGY STACK

**Table 2: Technology Stack**

| Technology | Purpose | Why It Is Used |
| :--- | :--- | :--- |
| **Next.js 14** | Full-stack React framework | Provides App Router, server-side rendering (SSR), and seamless API routes. |
| **TypeScript** | Type-safe programming | Reduces runtime errors and ensures predictable data structures. |
| **Tailwind CSS & shadcn/ui** | Styling and UI components | Enables rapid, accessible, and highly aesthetic interface development. |
| **Supabase Auth** | Identity Management | Secure, out-of-the-box user authentication and JWT management. |
| **Supabase PostgreSQL** | Relational Database | robust, scalable, ACID-compliant data storage. |
| **Supabase Storage** | File / BLOB Storage | Securely holds private PDFs, images, and audio files. |
| **Supabase RLS** | Access Control | Ensures users can only query data belonging to archives they have access to. |
| **pgvector** | Vector Search | Allows high-speed similarity search directly inside PostgreSQL, replacing external vector DBs. |
| **Python FastAPI** | AI Processing Backend | Highly performant async Python framework perfect for ML pipelines. |
| **Whisper (OpenAI)** | Speech-to-Text | Industry-leading accuracy for transcribing voice notes and interviews. |
| **OpenAI API (GPT-4o)** | LLM Provider | Handles complex entity extraction, summarization, and RAG synthesis. |
| **React Flow** | Visualization | Renders the extracted interactive knowledge graph cleanly in the browser. |
| **Vercel** | Frontend Hosting | Optimized edge network for Next.js deployments. |
| **Render / Railway** | Backend Hosting | Reliable hosting for containerized Python FastAPI workers. |
| **GitHub** | Version Control | Collaborative development and CI/CD pipelines. |

---

# 21. MODULE-WISE EXPLANATION

**Module 1: Authentication and User Management**
- **Purpose:** Securely identify users and manage sessions.
- **Inputs:** Email, Password, OAuth tokens.
- **Outputs:** JWT session token.
- **Security:** Managed entirely by Supabase Auth with secure HTTP-only cookies.

**Module 2: Archive Creation & Management**
- **Purpose:** Initialize isolated workspaces for specific individuals.
- **Processing:** Creates a UUID-based archive record and links the creator as the "Owner".

**Module 3: File Upload and Storage**
- **Purpose:** Securely ingest raw memories.
- **Processing:** Files are pushed to Supabase Storage inside private buckets. URLs are never public.

**Module 4: Document and Audio Processing**
- **Purpose:** Convert multi-modal inputs into raw text.
- **Processing:** FastAPI routes the file to PyPDF, OCR models, or Whisper based on MIME type.

**Module 5: Knowledge Extraction**
- **Purpose:** Chunk and embed the raw text.
- **Processing:** Text is split using recursive character chunking with overlap. OpenAI generates embeddings for each chunk.

**Module 6: Entity and Relationship Mapping**
- **Purpose:** Build the relational graph logic.
- **Processing:** The LLM scans chunks via prompt engineering to extract Nodes (Entities) and Edges (Relationships), saving them to standard PostgreSQL tables.

**Module 7: Vector Embedding and Semantic Search**
- **Purpose:** Enable RAG capabilities.
- **Processing:** Uses `pgvector` `<->` operator for cosine similarity matching against user queries.

**Module 8: RAG Chatbot**
- **Purpose:** Conversational interface.
- **Processing:** Retrieves top-K vectors, injects them into the LLM system prompt, enforces strict grounding, and streams the response back with citation metadata.

**Module 9: Knowledge Graph Visualization**
- **Purpose:** Interactive exploration.
- **Processing:** Next.js queries the `entities` and `entity_relationships` tables and transforms them into React Flow nodes and edges.

**Module 10: Timeline and Wisdom Lessons**
- **Purpose:** Curation of structured outputs.
- **Processing:** Distinct background jobs analyze chunks specifically for chronological dates and philosophical/advice-based statements.

**Module 11: Consent and Privacy Controls**
- **Purpose:** Ethical oversight.
- **Processing:** Users must toggle consent flags before any file enters the AI pipeline.

**Module 12: Review Queue (Human-in-the-loop)**
- **Purpose:** Prevent AI mistakes.
- **Processing:** Extracted relationships and lessons sit in a `PENDING` state until explicitly approved by the archive owner.

---

# 22. DETAILED WORKFLOW

```mermaid
flowchart TD
    A[User Signs Up] --> B[Creates Legacy Archive]
    B --> C[Gives Consent for AI]
    C --> D[Uploads File]
    D --> E[File Stored Privately]
    E --> F[Processing Job Created]
    F --> G[Text Extraction / OCR / Transcription]
    G --> H[Content Chunking]
    H --> I[Embedding Generation]
    I --> J[Entity & Relationship Extraction]
    J --> K[Timeline & Wisdom Extraction]
    K --> L[Review Queue]
    L --> M{Owner Approval?}
    M -->|Approved| N[Data Becomes Searchable]
    M -->|Rejected| O[Data Discarded]
    
    N --> P[User Asks AI Question]
    P --> Q[Permission Check]
    Q --> R[pgvector Similarity Retrieval]
    R --> S[Related Entity Lookup]
    S --> T[RAG Answer Generation]
    T --> U[Source Citation Display]
```

---

# 23. DATABASE DESIGN

Project Echo relies heavily on PostgreSQL schemas optimized for both relational integrity and vector operations.

**Key Tables:**
- `profiles`: Links Supabase Auth to user data.
- `archives`: Isolated legacy containers (Fields: `id`, `name`, `owner_id`, `privacy_level`).
- `archive_members`: Maps users to archives with roles (`owner`, `family`, `researcher`).
- `file_assets`: Metadata for files in Supabase Storage.
- `knowledge_chunks`: Text chunks with vector embeddings (Fields: `id`, `archive_id`, `content`, `embedding vector(1536)`).
- `entities`: Extracted nodes (Fields: `name`, `type`, `description`).
- `entity_relationships`: Extracted edges (Fields: `source_entity_id`, `target_entity_id`, `relation_type`).
- `timeline_events`: Chronological data (Fields: `date`, `event_description`).
- `wisdom_lessons`: Thematic advice blocks.
- `extraction_review_queue`: Holds pending AI extractions for human approval.
- `consent_records`: Immutable logs of user consent.
- `audit_logs`: Tracking all access and mutations.

*Security handling:* All tables (except profiles) utilize Supabase Row Level Security (RLS) guaranteeing that `archive_id` acts as a hard boundary. A user cannot `SELECT` a chunk if they lack an entry in `archive_members` for that `archive_id`.

---

# 24. AI AND RAG PIPELINE

**A. Data Extraction:** Multi-modal extraction pipelines normalize everything to UTF-8 text.  
**B. Chunking Strategy:** 1000-token chunks with 150-token overlap to maintain contextual continuity across paragraph breaks.  
**C. Embedding Generation:** OpenAI `text-embedding-3-small` generates 1536-dimensional vectors.  
**D. pgvector Storage:** Vectors are stored alongside metadata in PostgreSQL.  
**E. Semantic Similarity Search:** Uses exact/approximate nearest neighbor search in `pgvector`.  
**F. Metadata Filtering:** Queries strictly filter by `archive_id` and `approval_status = 'APPROVED'` before vector math occurs.  
**G. Entity Lookup:** The system cross-references retrieved chunks with the `entity_relationships` table to pull in related graph context.  
**H. Context Creation:** The system prompt is dynamically constructed using retrieved text.  
**I. LLM Answer Generation:** The LLM formulates an answer.  
**J. Source Citation Generation:** The LLM maps its claims back to the specific chunk IDs provided in the prompt.  
**K. Confidence Scoring:** Responses with low retrieval relevance are discarded.  
**L. Strict RAG Rule (Hallucination Prevention):**  
> *"The AI must answer only from approved, consent-compliant archive content. When insufficient information exists, it must clearly state that the archive does not contain enough verified information."*

---

# 25. KNOWLEDGE RELATIONSHIP LAYER

**Replacing Neo4j with PostgreSQL:**
Traditional architectures utilize Neo4j for graph relationships. Project Echo simplifies the infrastructure footprint by mapping graphs relationally in PostgreSQL.

- **Nodes** are stored in the `entities` table.
- **Edges** are stored in the `entity_relationships` table linking two entity IDs.

**Example Relationships extracted by AI:**
- `Person` → `FAMILY_OF` → `Person`
- `Person` → `WORKED_AT` → `Organization`
- `Person` → `EXPERIENCED` → `Event`
- `Memory` → `SOURCE_FROM` → `Knowledge Chunk`

By executing recursive Common Table Expressions (CTEs) or simple `JOIN`s, the backend retrieves sub-graphs efficiently. The frontend utilizes **React Flow** to visually render these relational datasets dynamically, providing an interactive "map of a life."

---

# 26. PRIVACY, SECURITY, AND CONSENT FRAMEWORK

Project Echo operates under a **Privacy-by-Design** philosophy.

- **Private File Storage:** Files are stored in non-public Supabase buckets. Pre-signed URLs are required for access.
- **Supabase Row Level Security (RLS):** Policies physically block unauthorized SQL reads/writes.
- **Consent Checkpoints:** Before an audio file is sent to Whisper, the user must explicitly toggle a consent agreement.
- **No Real-Person Voice Cloning (MVP):** To prevent deep-fake ethical dilemmas, storytelling modes strictly utilize generic, distinctly artificial text-to-speech narrators.
- **Audit Logs:** Every query and upload is logged to ensure accountability.
- **Danger Zone / Right to be Forgotten:** Archive owners can execute a permanent, cascading deletion of their entire archive, scrubbing all vectors and files.

---

# 27. USER ROLES AND ACCESS CONTROL

**Table 3: User Roles and Permissions**

| Action | Archive Owner | Family Member | Researcher | Admin |
| :--- | :--- | :--- | :--- | :--- |
| **View Archive Data** | Yes | Yes | Yes (Anonymized) | Yes |
| **Ask AI Questions** | Yes | Yes | Yes | Yes |
| **Upload Memories** | Yes | Yes | No | Yes |
| **Approve Extractions** | Yes | No | No | Yes |
| **Manage Consent** | Yes | No | No | Yes |
| **Invite Users** | Yes | No | No | Yes |
| **Download Source Files**| Yes | Yes | No | Yes |
| **Delete Archive** | Yes | No | No | Yes |

---

# 28. FUNCTIONAL REQUIREMENTS

1. System shall authenticate users via email/password.
2. Users shall be able to create isolated archives.
3. System shall accept PDF, TXT, DOCX, JPG, and MP3 files.
4. System shall automatically transcribe audio files.
5. System shall extract text from images via OCR.
6. System shall chunk and embed text into `pgvector`.
7. System shall extract entities and map relationships automatically.
8. System shall identify and categorize chronological timeline events.
9. System shall identify and categorize wisdom lessons.
10. System shall place extracted metadata into a review queue.
11. Owners shall be able to approve or reject items in the review queue.
12. System shall provide a conversational chat interface.
13. Chatbot shall retrieve and generate answers using RAG.
14. Chatbot shall attach source file citations to answers.
15. System shall display an interactive knowledge graph.
16. System shall display a chronological timeline UI.
17. System shall feature an AI storytelling mode with generic audio.
18. Owners shall be able to invite family members via email.
19. Owners shall be able to revoke access at any time.
20. System shall maintain an immutable audit log.
21. System shall enforce Row Level Security on all database queries.
22. System shall enforce explicit consent toggles before processing.
23. System shall provide a data export feature.
24. System shall allow complete archive deletion.
25. System shall provide a Read-Only Researcher mode.

---

# 29. NON-FUNCTIONAL REQUIREMENTS

1. **Security:** Passwords must be hashed; JWTs used for sessions.
2. **Privacy:** All user data must be isolated per archive.
3. **Scalability:** The FastAPI worker must scale horizontally.
4. **Performance:** Vector retrieval must complete in < 500ms.
5. **Usability:** Interface must be highly legible for elderly users.
6. **Reliability:** 99.9% uptime target for cloud databases.
7. **Accessibility:** UI must adhere to WCAG 2.1 AA standards.
8. **Maintainability:** Codebase strictly typed with TypeScript.
9. **Availability:** System deployed on edge networks (Vercel).
10. **Data Integrity:** PostgreSQL ACID transactions guaranteed.
11. **Auditability:** Every mutation must generate an audit record.
*(...and 9 additional standard NFRs related to latency, API rate limiting, modularity, localization readiness, and payload size limitations).*

---

# 30. API DESIGN

**Table 4: Core API Endpoints**

| Endpoint | Purpose | Access Role | Security Rule |
| :--- | :--- | :--- | :--- |
| `POST /auth/signup` | Register new user | Public | Rate limited |
| `POST /archives` | Create new archive | Authenticated | Inserts Owner record |
| `GET /archives/{id}` | Fetch metadata | Member/Owner | Enforced by RLS |
| `POST /ingest/audio` | Transcribe audio | Member/Owner | Validates Consent |
| `POST /chat/{id}` | Query RAG pipeline | Member/Owner | Filters by Approved vectors |
| `GET /graph/{id}` | Fetch node/edge data | Member/Owner | Read-only |
| `POST /review/approve`| Approve AI extraction | Owner Only | Strict Role Check |
| `GET /audit-logs/{id}`| Fetch access history | Owner Only | Strict Role Check |

---

# 31. UI AND USER EXPERIENCE DESIGN

The design language prioritizes respect, emotional safety, and ease of use. 
- **Palette:** Deep navy backgrounds, warm ivory text, muted gold, and violet accents.
- **Typography:** Elegant, highly legible serif/sans-serif combinations.
- **Pages:**
  - **Dashboard:** Overview of archives and recent activity.
  - **Upload Center:** Simple drag-and-drop with clear consent checkboxes.
  - **AI Conversation:** Chat interface with prominent citation bubbles linking to source documents.
  - **Knowledge Graph:** Interactive, draggable canvas visualizing relationships.
  - **Timeline:** Vertical scrolling chronological journey.
  - **Settings (Danger Zone):** Clear, highly visible destructive actions requiring confirmation.

---

# 32. CORE USER JOURNEY

**Scenario:** A family wishes to preserve their grandmother’s memories.
1. The grandson creates a "Grandma Meera" archive.
2. He uploads scanned letters and hours of recorded conversational interviews.
3. He checks the "Consent to Process" flag. The backend transcribes the audio and OCRs the letters.
4. The AI extracts entities (e.g., hometown, old friends) and timeline events.
5. The grandson enters the Review Queue, verifies the AI's extractions, and clicks "Approve".
6. Later, a family member asks the chatbot, "What advice did Grandma give about facing failure?"
7. The RAG system searches the vectors, synthesizes the exact quotes, and responds, attaching a clickable citation to the specific audio timestamp.
8. The family explores the interactive timeline, connecting deeply with her legacy.

---

# 33. ALGORITHM AND LOGIC EXPLANATION

**Hybrid Retrieval Logic (Pseudocode):**
```python
def retrieve_context(query, archive_id):
    # 1. Generate query embedding
    query_vector = openai.embed(query)
    
    # 2. Vector search in pgvector (cosine distance)
    # RLS ensures we only search within archive_id
    semantic_results = supabase.rpc('match_chunks', {
        'query_embedding': query_vector,
        'match_threshold': 0.78,
        'match_count': 5
    })
    
    # 3. Entity keyword extraction for exact matches
    keywords = extract_keywords(query)
    keyword_results = search_entities_and_relationships(keywords, archive_id)
    
    # 4. Combine and deduplicate context
    return merge_and_rank(semantic_results, keyword_results)
```

**RAG Response Generation Logic:**
The system injects the retrieved context into a rigid system prompt:
*"You are an archivist. Answer the user's question using ONLY the provided Context Blocks. Do not use outside knowledge. If the answer is not in the context, say 'The archive does not contain this information.' Cite the block IDs used."*

---

# 34. TESTING STRATEGY

- **Unit Testing:** Validating chunking logic and entity extraction prompts.
- **API Testing:** Postman collections for endpoint validation.
- **Database / RLS Testing:** Writing SQL tests to ensure User A cannot query User B's archive.
- **AI Hallucination Testing:** Injecting adversarial questions (e.g., "Did my grandfather meet Abraham Lincoln?") to verify the AI correctly rejects the premise based on source data.
- **UI Testing:** Cypress end-to-end tests for the critical path (Upload -> Review -> Chat).

---

# 35. EXPECTED OUTPUTS

Upon deployment, the system yields:
1. A perfectly structured, private digital legacy vault.
2. Searchable, granular knowledge chunks.
3. Conversational AI responses completely free of hallucinations, backed by citations.
4. Beautifully rendered graph visualizations and chronological timelines.
5. Securely governed access permissions mapped transparently in an audit log.

---

# 36. FEASIBILITY ANALYSIS

- **Technical:** Highly feasible. Leverages proven open-source architectures (Next.js, FastAPI, PostgreSQL) avoiding bleeding-edge instability. `pgvector` eliminates the complexity of managing a separate vector database.
- **Operational:** Easy to maintain via managed services (Supabase, Vercel).
- **Ethical:** Highly feasible due to the structural requirement of explicit human consent and strict RAG boundaries.

---

# 37. VIABILITY ANALYSIS

**Target Markets:** Families, Elder-care organizations, Historians, Cultural Heritage Foundations.
**Business Models (Future):**
- **Freemium:** Basic text preservation free; multimedia storage premium.
- **Institutional Licenses:** Custom deployments for community archives or universities.
- **Research Access License:** Ethical data-brokerage where anonymized, aggregated historical trends are analyzed by approved researchers.

---

# 38. SUSTAINABLE DEVELOPMENT GOALS (SDG) COVERAGE

- **SDG 3 – Good Health and Well-Being:** Provides emotional support and memory preservation mechanisms, deeply beneficial for families dealing with dementia or elder care.
- **SDG 4 – Quality Education:** Safeguards professional wisdom, trade skills, and lived experiences for the education of future generations.
- **SDG 10 – Reduced Inequalities:** Democratizes the process of historical documentation, ensuring everyday communities, not just the wealthy, can immortalize their cultural narratives.
- **SDG 11 – Sustainable Cities and Communities:** Protects local traditions, indigenous oral histories, and community identities from digital erasure.

---

# 39. IMPACT AND BENEFITS

Project Echo bridges the past and the future. By transforming disorganized data into an intelligent graph, it ensures:
- **Preservation of Human Wisdom:** Life lessons are categorized and searchable.
- **Better Family Connection:** Descendants can interact with their heritage.
- **Reduced Knowledge Loss:** Crucial unrecorded details are synthesized intelligently.

**Projected Impact Goals:**
*(Note: These are projected analytical goals for future evaluation, not validated production results)*
- Up to **92%** improved structured preservation of scattered knowledge compared to flat file storage.
- Up to **95%** improved accessibility of relevant memories through semantic search.
- Up to **90%** reduction in the risk of cultural and personal knowledge loss when properly digitized.

---

# 40. LIMITATIONS

- **Data Quality Dependency:** The AI is only as good as the uploaded documents and audio clarity.
- **Human Oversight:** The review queue requires active human participation; AI extraction is not flawless.
- **Transcription Accuracy:** Heavy accents or poor-quality tape recordings may hinder Whisper transcription and OCR fidelity.
- **Completeness:** The AI cannot answer questions about events that were never uploaded.

---

# 41. RISK ANALYSIS AND MITIGATION

**Table 5: Risk Analysis**

| Risk | Impact | Mitigation |
| :--- | :--- | :--- |
| **Data Breach** | High | Supabase RLS enforces strict tenancy. Data encrypted at rest. |
| **AI Hallucination** | High | Strict RAG prompts. AI instructed to admit ignorance. Citations required. |
| **Missing Consent** | Severe | Processing pathways physically blocked without boolean consent flags. |
| **Biased Summaries** | Medium | Human-in-the-loop review queue validates all major structural extractions. |
| **Cloud Downtime** | Medium | Supabase multi-AZ deployment guarantees high availability. |

---

# 42. FUTURE SCOPE

- **Multilingual Support:** Enhancing transcription and RAG for regional Indian languages.
- **Smart Interview Assistant:** An AI agent that proactively asks the elderly user questions about their life to fill gaps in the timeline.
- **Secure Wearable Integration:** Capturing daily wisdom passively.
- **Optional Voice Recreation:** Ethically sound, consent-driven voice cloning for storytelling (strictly opt-in).
- **Institution-Level Portals:** Allowing historical societies to federate multiple archives safely.

---

# 43. DEPLOYMENT PLAN

- **Frontend:** Deployed to Vercel for edge-caching and high performance.
- **Backend / AI Worker:** Containerized via Docker and deployed to Render or Railway.
- **Database & Storage:** Hosted on Supabase (managed PostgreSQL).
- **CI/CD:** GitHub Actions configured to run linting, tests, and auto-deploy to staging environments on push to `main`.
- **Environment Variables:** Strictly managed via platform dashboards. `.env` files are never tracked in Git.

---

# 44. PROJECT TIMELINE

**Table 6: Deployment Timeline (10 Weeks)**

| Week | Activity |
| :--- | :--- |
| **Week 1** | Research, requirements gathering, and system architecture planning. |
| **Week 2** | UI/UX wireframing and PostgreSQL schema design. |
| **Week 3** | Supabase Authentication and Archive Management setup. |
| **Week 4** | Secure file upload endpoints and Supabase Storage integration. |
| **Week 5** | FastAPI worker setup: Text, OCR, and Whisper audio processing. |
| **Week 6** | Knowledge chunking, LLM extraction pipelines, and Review Queue. |
| **Week 7** | `pgvector` RAG chatbot implementation with source citations. |
| **Week 8** | React Flow graph integration and chronological timeline generation. |
| **Week 9** | Intensive testing (RLS, API, Hallucination checks) and security audits. |
| **Week 10** | Final deployment, documentation generation, and demo preparation. |

---

# 45. CONCLUSION

Project Echo is not simply a cloud storage system; it is an intelligent, privacy-first platform that transforms scattered human memories into a meaningful, searchable, source-backed knowledge engine. By combining advanced RAG methodologies with a strict ethical framework, Project Echo ensures that the wisdom, lessons, and voices of individuals are not lost to the void of digital obsolescence, but are securely immortalized for the education and connection of future generations.

---

# 46. REFERENCES

1. Supabase Documentation. "Row Level Security and PostgreSQL." https://supabase.com/docs
2. pgvector Documentation. "Open-source vector similarity search for Postgres." https://github.com/pgvector/pgvector
3. Next.js Documentation. "App Router and Server Components." https://nextjs.org/docs
4. FastAPI Documentation. "High performance async Python APIs." https://fastapi.tiangolo.com/
5. React Flow Documentation. "Node-based UI framework." https://reactflow.dev/
6. Radford, A. et al. "Robust Speech Recognition via Large-Scale Weak Supervision (Whisper)." OpenAI Research, 2022.
7. Lewis, P. et al. "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks." Advances in Neural Information Processing Systems, 2020.
8. UNESCO. "Memory of the World Programme." Guidelines on digital heritage preservation.

---

# 47. APPENDIX

**Sample Knowledge Chunk JSON:**
```json
{
  "id": "chk_9f8b7",
  "archive_id": "arc_123",
  "content": "In 1985, I moved to Bangalore to start my first engineering job at HMT.",
  "source_file_id": "file_456",
  "approval_status": "APPROVED",
  "embedding": "[0.012, -0.045, 0.088, ...]"
}
```

**Sample RAG Response JSON:**
```json
{
  "query": "Where did the author work in 1985?",
  "answer": "The author moved to Bangalore in 1985 to start their first engineering job at HMT.",
  "citations": [
    {
      "chunk_id": "chk_9f8b7",
      "source_name": "Journal_1985.pdf",
      "snippet": "In 1985, I moved to Bangalore..."
    }
  ]
}
```
