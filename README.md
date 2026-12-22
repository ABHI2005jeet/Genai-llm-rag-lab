<div align="center">

# Genai-llm-rag-lab

**A hands-on Node.js sandbox exploring LLMs, streaming, embeddings, and RAG from scratch.**

[![Node.js](https://img.shields.io/badge/Node.js-v24%20ESM-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![LangChain.js](https://img.shields.io/badge/LangChain.js-1.x-1C3C3C?logo=langchain&logoColor=white)](https://docs.langchain.com/oss/javascript/integrations/chat/groq)
[![Groq](https://img.shields.io/badge/LLM-Groq%20(gpt--oss--120b)-F55036)](https://console.groq.com/keys)
[![Pinecone](https://img.shields.io/badge/Vector%20DB-Pinecone-000000)](https://app.pinecone.io/)
[![Notes](https://img.shields.io/badge/Study%20Notes-Hinglish-blue)](./basics.md)

[Why This Exists](#-why-i-built-this) · [Architecture](#%EF%B8%8F-how-rag-works-here) · [Tech Stack](#-tech-stack--what-why--how) · [Basics Notes](./basics.md) · [Run Locally](#-run-it-locally) · [Roadmap](#-roadmap--what-can-be-built-next)

</div>

---

## Why I Built This

I'm a **Full-Stack Developer (MERN Stack & Next.js)** stepping into **Generative AI** by actually building small, readable pipelines instead of only watching tutorials.

This repo captures my first end-to-end experiments with **calling an LLM**, **streaming responses**, **storing PDF embeddings in a vector database**, and **answering questions using RAG (Retrieval-Augmented Generation)** — plus simple Hinglish study notes in [`basics.md`](./basics.md) for anyone else starting out.

---

## What This Repo Is Right Now

> **Honest snapshot:** This is a **learning lab & CLI sandbox** — **not** a production app or deployed web UI yet.

- **`llm/`** — A minimal playground testing Groq chat calls, structured JSON output, and terminal streaming.
- **`rag/`** — A working 2-phase RAG proof-of-concept that indexes a 2-page PDF (`company-policy.pdf`) into Pinecone and answers questions strictly from that context (or replies `"idk"` when the answer isn't there).
- **`basics.md`** — Beginner-friendly **Hinglish notes** covering tokens, transformers, context windows, embeddings, Pinecone, and RAG.

*No Express API or Next.js frontend yet — keeping the focus purely on understanding the AI pipeline first.*

---

## New to Gen-AI? Start Here

If terms like *tokens*, *transformers*, *embeddings*, or *RAG* feel fuzzy, open **[`basics.md`](./basics.md)** first. It explains everything in plain, easy-to-remember **Hinglish** using dev analogies (like *LangChain is to raw AI APIs what Express is to Node's `http` module*):

- How LLMs predict the next token (and why they aren't a "brain")
- What **Transformers & self-attention** do in both LLMs and RAG
- What **context windows**, **vector embeddings**, and **cosine similarity** actually mean
- A clean 2-phase breakdown of **Indexing** vs **Querying** + a quick revision cheat sheet

---

## How RAG Works Here

```mermaid
flowchart LR
    subgraph P1["Phase 1: Indexing (Run Once)"]
        A["data/company-policy.pdf"] --> B["Load Text"]
        B --> C["Split into Chunks (size 500)"]
        C --> D["Pinecone Embeddings (multilingual-e5-large)"]
        D --> E[("Pinecone: company-policy / novabyte-policy")]
    end

    subgraph P2["Phase 2: Querying (Per Question)"]
        F["User Question"] --> G["Embed Question"]
        G --> H["Similarity Search (Top 3)"]
        E -.-> H
        H --> I["Augmented Prompt (Context + Guardrail)"]
        I --> J["Groq LLM (gpt-oss-120b, temp=0)"]
        J --> K["Grounded Answer / 'idk'"]
    end
```

1. **Indexing (`ingest.js`):** Breaks the PDF into overlapping chunks, converts each chunk into a 1024-number vector, and saves them in Pinecone under the `novabyte-policy` namespace.
2. **Querying (`ask.js`):** Embeds the question, pulls the **top 3 closest chunks**, injects them into a strict prompt (*"Answer only from this context, else say 'idk'"*), and asks Groq to generate the final answer.

---

## Project Structure

```text
Genai-llm-rag-lab/
├── basics.md                     # Easy Hinglish study notes (start here!)
├── llm/                          # Experiment 1: Direct LLM calls & streaming
│   ├── index.js                  # Groq invoke, JSON mode & streaming CLI loop
│   └── package.json
└── rag/                          # Experiment 2: PDF → Pinecone → Grounded Q&A
    ├── data/
    │   └── company-policy.pdf    # Sample 2-page PDF document
    ├── src/
    │   ├── llm.js                # Shared ChatGroq setup (temp: 0)
    │   ├── pinecone.js           # Embeddings model, index & getVectorStore()
    │   ├── createindex.js        # One-time script to create the Pinecone index
    │   ├── ingest.js             # Load PDF → chunk → embed → store in Pinecone
    │   └── ask.js                # Retrieve top-3 chunks → prompt Groq → answer
    ├── server.js                 # Minimal standalone test calling llm.js
    └── package.json
```

---

## Tech Stack — What, Why & How

| Tool / Concept | What it does (1–2 lines) | Why I chose it |
|---|---|---|
| **Node.js (v24, ESM)** | JavaScript runtime powering both experiments using native ES modules (`"type": "module"`). | Matches my existing MERN/Next.js stack so I can focus on AI concepts instead of learning a new language first. |
| **[LangChain.js](https://docs.langchain.com/oss/javascript/integrations/chat/groq)** | Framework with ready-made connectors for LLMs, splitters, and vector stores (`@langchain/core`, `@langchain/groq`, `@langchain/pinecone`, `@langchain/textsplitters`). | Avoids boilerplate plumbing — like using Express instead of raw Node `http`. |
| **[Groq](https://console.groq.com/keys)** (`openai/gpt-oss-120b`) | Fast cloud LLM inference API accessed via `@langchain/groq` with `temperature: 0` for factual RAG answers. | Zero local GPU setup, quick prototyping from the Groq Playground, and super low latency. |
| **[Pinecone](https://app.pinecone.io/)** (`@pinecone-database/pinecone@5`) | Managed serverless vector database (`company-policy`, AWS `us-east-1`, `cosine` metric, `1024` dims) with namespaces (`novabyte-policy`). | Easy cloud setup for storing embeddings and running fast semantic similarity searches with metadata isolation. |
| **`multilingual-e5-large`** | Embedding model (`PineconeEmbeddings`) that turns text chunks and questions into 1024-number meaning vectors. | Built directly into Pinecone's ecosystem — no separate embedding provider key required. |
| **`RecursiveCharacterTextSplitter`** | Splits extracted PDF text into smaller overlapping chunks (`chunkSize: 500`). | Keeps sentences and policy rules intact across chunk boundaries before embedding. |
| **`pdf-parse` / `PDFLoader`** | Extracts text from `data/company-policy.pdf` for chunking and ingestion. | Currently using `PDFLoader`; `@langchain/community` is deprecated, so migrating directly to `pdf-parse` + `@langchain/core/documents` is next on the list. |
| **`dotenv` & `nodemon`** | Loads API keys from `.env` and auto-restarts scripts during development. | Standard Node.js DX for keeping secrets out of code and iterating fast. |

---

## Run It Locally

### Prerequisites
- **Node.js** (v18+ recommended; built on v24)
- A **Groq API key** → [console.groq.com/keys](https://console.groq.com/keys)
- A **Pinecone API key** → [app.pinecone.io](https://app.pinecone.io/)

### 1. Clone the repo
```bash
git clone https://github.com/ABHI2005jeet/Genai-llm-rag-lab.git
cd Genai-llm-rag-lab
```

### 2. Run the RAG Pipeline (`rag/`)
```bash
cd rag
npm install
```

Create `rag/.env`:
```env
GROQ_API_KEY=your_groq_api_key
PINECONE_API_KEY=your_pinecone_api_key
PINECONE_INDEX=company-policy
```

Run the pipeline in order (from inside `rag/`):
```bash
node src/createindex.js   # 1. Run once: creates the serverless Pinecone index
node src/ingest.js        # 2. Run once: chunks & uploads data/company-policy.pdf
node src/ask.js           # 3. Ask a question & get a context-grounded answer
```

### 3. Try the LLM Playground (`llm/`)
```bash
cd ../llm
npm install
```

Create `llm/.env`:
```env
GROQ_API_KEY=your_groq_api_key
```

```bash
npm start
```

> **Quick Heads-Up (Current WIP Quirks):** Because this is an unpolished first-pass learning repo, a few small rough edges still exist in the committed code:
> - `llm/index.js` references `stdin` / `stdout` without importing them (replace with `process.stdin` / `process.stdout`) and runs two commented-out demo `invoke()` calls on startup.
> - `rag/src/ingest.js` has a `chunkOvrelap` typo (so LangChain defaults to `200` overlap instead of `100`) and still imports `PDFLoader` from `@langchain/community`.
> - `rag/src/pinecone.js` and `createindex.js` currently hardcode `"company-policy"` instead of reading `process.env.PINECONE_INDEX`.
> - `rag/src/ask.js` uses a hardcoded test question (currently testing the `"idk"` guardrail with an off-topic question).
> - `rag/server.js` only runs a simple standalone LLM test, not the full RAG flow yet.

---

## Sample Grounded Results

Testing `src/ask.js` against the 2-page `company-policy.pdf` (7 chunks stored in Pinecone):

| Type | Question | Output |
|---|---|---|
| **In-context policy question** | Leave carry-forward rule | *"Up to 12 unused paid leave days can be carried forward to the next year."* |
| **Out-of-context guardrail test** | `"how many GF do i have"` | `"idk"` *(refuses to hallucinate outside the PDF!)* |

---

## Key Bugs Hit & Lessons Learned

Building this from scratch taught me way more than copying boilerplate:

| Issue | What Happened | Lesson Learned |
|---|---|---|
| **Export/import mismatch** | `server.js` broke calling `llm.js` because named vs default exports didn't match. | Keep module export contracts consistent (`rag/src/llm.js` uses default export `getLlmResponse`). |
| **Import path typo** | `document_laoders` → `document_loaders` in `ingest.js`. | Read module-not-found stack traces carefully. |
| **Missing ESM extension** | `./llm` failed under `"type": "module"` until updated to `./llm.js`. | Node.js ESM requires explicit file extensions on relative imports. |
| **Async / missing `return`** | `TypeError` calling `similaritySearch` because `getVectorStore()` didn't return the store and wasn't awaited. | Always `return` promises from async helpers and `await` them at the call site. |
| **Deprecation awareness** | `@langchain/community` flagged as deprecated while wiring PDF loading. | Prefer direct, lightweight loaders (`pdf-parse` + `@langchain/core/documents`) over giant community bundles. |

---

## Roadmap — What Can Be Built Next

Ideas for turning this learning sandbox into a full-stack Gen-AI project:

### Phase 1: Clean Up the Core Scripts
- [x] Add `.gitignore` (never commit `.env` or `node_modules`) and `.env.example` templates
- [ ] Fix `llm/index.js` (`process.stdin` / `process.stdout`, clean `exit` command, remove unused startup calls)
- [ ] Fix `chunkOverlap` typo & switch `rag/src/ingest.js` from `@langchain/community` to `pdf-parse` + `@langchain/core/documents`
- [ ] Read `process.env.PINECONE_INDEX` consistently and add guards against duplicate vectors / existing indexes
- [ ] Add interactive CLI prompts & `npm` scripts (`create-index`, `ingest`, `ask`) in `rag/package.json`

### Phase 2: Better RAG Quality
- [ ] Print **similarity scores** (`similaritySearchWithScore`) and **source citations / page numbers**
- [ ] Add **conversation memory** (chat history) so follow-up questions work naturally
- [ ] Experiment with **chunk sizes**, **hybrid search**, and **reranking**
- [ ] Support **multiple documents** (PDF, Markdown, TXT) with per-user or per-doc metadata filtering
- [ ] Add basic **evaluation tests** to measure answer accuracy and hallucination rate

### Phase 3: Full-Stack Integration (MERN / Next.js)
- [ ] Wrap the RAG pipeline in an **Express API** or **Next.js Route Handlers** with streaming responses
- [ ] Build a clean **document upload + chat UI** (upload any PDF → ask questions with highlighted citations)
- [ ] Add auth, rate limiting, and per-user Pinecone namespaces

---

## Resources Used

- [Groq API Keys & Console](https://console.groq.com/keys)
- [LangChain.js — ChatGroq Integration Docs](https://docs.langchain.com/oss/javascript/integrations/chat/groq)
- [Pinecone Console & Vector DB](https://app.pinecone.io/)

---

<div align="center">

Built by **[ABHI2005jeet](https://github.com/ABHI2005jeet)** · Documenting the jump from **MERN & Next.js** into **Generative AI**

*If you're a beginner exploring RAG too, star the repo or check out [`basics.md`](./basics.md).*

</div>
