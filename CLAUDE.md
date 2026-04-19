# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

`langchain-lookup` is a RAG (Retrieval-Augmented Generation) lookup tool built on the user's `llm-wiki` knowledge base. It exposes a React UI for querying and visualizing the dataset, with Spark powering data visualization and Spring AI + LangChain4j handling the RAG pipeline.

## Tech Stack

- **Backend**: Java 17, Spring Boot, Spring AI, LangChain4j
- **Data**: Apache Spark (dataset visualization)
- **Frontend**: React
- **Knowledge source**: `llm-wiki` project (local dependency or sibling repo)

## Architecture

The system has three main layers:

1. **RAG pipeline** — LangChain4j handles document ingestion, chunking, embedding, and retrieval from the `llm-wiki` dataset. Spring AI orchestrates LLM calls with the retrieved context.
2. **Data visualization** — Spark jobs process and aggregate the `llm-wiki` dataset; results are served to the frontend for visual exploration.
3. **React UI** — Single frontend for both RAG queries and Spark-backed dataset visualization.

### Backend (`backend/`)

Spring Boot app with three internal layers:

- **`ingestion`** — `WikiIngestionService` walks `llm-wiki/wiki/{category}/{slug}.md` on startup, parses YAML frontmatter (title/tags/source) via `MarkdownParser`, upserts into H2, then builds an `InMemoryEmbeddingStore` using `AllMiniLmL6V2QuantizedEmbeddingModel`. Called again after any CRUD mutation.
- **`article`** — JPA entity (`slug` = PK), `ArticleService` coordinates H2 persistence + filesystem write-back + vector store rebuild. `ArticleController` exposes REST at `/api/articles`.
- **`rag`** — `RagService` embeds the query, searches the in-memory store, and returns ranked `SearchResult` excerpts with slug/score metadata.

**Key design decisions:**
- The in-memory store is rebuilt atomically (via `AtomicReference`) on every write — acceptable for ~40 articles; swap to `ChromaEmbeddingStore` for larger datasets.
- Every CRUD write also writes/deletes the physical `.md` file in the `llm-wiki` directory so the wiki stays the source of truth.
- `WIKI_PATH` env var (default: `../../../llm-wiki/wiki`) points to the sibling `llm-wiki` repo.

### REST API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/articles` | List all; filter by `?category=` or `?tag=` |
| GET | `/api/articles/{slug}` | Get single article |
| POST | `/api/articles` | Create article (writes `.md` file) |
| PUT | `/api/articles/{slug}` | Update article (overwrites `.md` file) |
| DELETE | `/api/articles/{slug}` | Delete article (removes `.md` file) |
| GET | `/api/articles/search?q=&limit=` | Semantic RAG search |
| GET | `/api/articles/categories` | Distinct categories |
| GET | `/api/articles/tags` | Distinct tags |

## Testing

All code must include unit tests with a minimum of 80% coverage. Enforce coverage thresholds in the build (e.g., via JaCoCo for the backend, Jest `--coverage --coverageThreshold` for the frontend) so the build fails below 80%.

## Git Workflow

After every revision, commit the changes with a descriptive message so the git working tree stays clean and history reflects each incremental change.

## Development Commands

```bash
# Backend
cd backend
./mvnw spring-boot:run                          # start the API server (port 8080)
./mvnw test                                     # run all tests + JaCoCo coverage check
./mvnw test -Dtest=MarkdownParserTest           # run a single test class
./mvnw verify                                   # full build including 80% coverage gate

# Required env vars
export ANTHROPIC_API_KEY=sk-...
export WIKI_PATH=/path/to/llm-wiki/wiki         # defaults to ../../../llm-wiki/wiki

# Frontend (scaffolding pending)
npm install
npm run dev
npm test -- --coverage --coverageThreshold='{"global":{"lines":80}}'
```
