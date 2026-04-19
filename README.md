# LangChain Lookup

A full-stack knowledge base for exploring, managing, and semantically searching LangChain/LLM concepts. Built with a **Spring Boot + LangChain4j** backend and a **React + Vite** frontend.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend](#backend)
  - [Frontend](#frontend)
- [Usage Guide](#usage-guide)
- [API Reference](#api-reference)
- [Project Structure](#project-structure)

---

## Features

| Feature | Description |
|---|---|
| **Semantic Search** | AI-powered search using local vector embeddings (AllMiniLmL6V2). No API key required. |
| **Article Browser** | Browse and filter articles by category and tag with a live search bar. |
| **Rich Markdown Viewer** | Articles are rendered with syntax-highlighted code blocks, tables, and GFM. |
| **Full CRUD** | Create, edit, and delete articles. Changes sync to disk as `.md` files in your wiki. |
| **Dashboard** | Stats overview with article counts, a category bar chart, and recent articles. |
| **Swagger UI** | Interactive API docs auto-generated from the OpenAPI spec. |

---

## Tech Stack

### Backend
- **Java 17** + **Spring Boot 3.3**
- **LangChain4j 0.35** — document ingestion, embedding, and semantic retrieval
- **AllMiniLmL6V2Quantized** — local embedding model (no external API needed)
- **H2** — in-memory relational database (auto-seeded from your wiki on startup)
- **springdoc-openapi** — OpenAPI 3 spec + Swagger UI

### Frontend
- **React 18** + **TypeScript** + **Vite 5**
- **TanStack Query v5** — server state management and caching
- **React Router v6** — client-side routing
- **Tailwind CSS v3** + `@tailwindcss/typography` — styling
- **react-markdown** + **rehype-highlight** — markdown rendering with syntax highlighting
- **Recharts** — category bar chart on the dashboard
- **react-hot-toast** — toast notifications
- **lucide-react** — icons

---

## Getting Started

### Prerequisites

- **Java 17+** and **Maven** (or use the included `./mvnw` wrapper)
- **Node.js 18+** and **npm**
- *(Optional)* A sibling `llm-wiki/wiki/` directory containing markdown articles to seed on startup

### Backend

```bash
cd backend

# (Optional) point to your wiki directory
export WIKI_PATH=/path/to/your/wiki

# Start the API server on http://localhost:8080
./mvnw spring-boot:run
```

> On first run, the backend walks `WIKI_PATH` (default: `../../../llm-wiki/wiki`), parses all
> `category/slug.md` files, inserts them into H2, and builds the in-memory vector store.
> If the path doesn't exist the server still starts — you can create articles via the UI.

**Run tests with coverage (80% threshold enforced):**

```bash
./mvnw verify
```

### Frontend

Open a **second terminal**:

```bash
cd frontend

# Install dependencies (first time only)
npm install

# Start the dev server on http://localhost:5173
npm run dev
```

Vite proxies all `/api` requests to `http://localhost:8080`, so no CORS configuration is needed.

**Build for production:**

```bash
npm run build       # outputs to frontend/dist/
npm run preview     # preview the production build locally
```

---

## Usage Guide

Once both servers are running, open **http://localhost:5173** in your browser.

### Dashboard — `http://localhost:5173/`

An overview of your knowledge base: total articles, categories, unique tags, a bar chart of articles per category, and a list of the most recently added articles.

### Articles — `http://localhost:5173/articles`

Browse all articles. Filter by **category** (tab pills at the top) or **tag** (chips below the tabs). Use the search bar to filter by title or category in real time. Click any card to read the full article.

### Semantic Search — `http://localhost:5173/search`

Enter a free-form question or concept (e.g. *"How does attention mechanism work?"*). The backend embeds your query and finds the most semantically similar article chunks. Results are ranked with a relevance percentage bar.

### New Article — `http://localhost:5173/articles/new`

Create an article by filling in:
- **Title** — the slug auto-generates from the title
- **Category** — e.g. `RAG`, `NLP`, `ML`
- **Tags** — comma-separated; displayed as chips
- **Source** — optional citation or URL
- **Content** — full Markdown with a live **Preview** toggle

### Edit / Delete

From any article detail page, use the **Edit** and **Delete** buttons in the top-right corner. Deleting an article also removes the backing `.md` file from the wiki directory.

---

## API Reference

The backend serves a full OpenAPI spec. Interactive docs are available at:

> **Swagger UI** → [http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html)
>
> **OpenAPI JSON** → [http://localhost:8080/v3/api-docs](http://localhost:8080/v3/api-docs)

### Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/articles` | List all articles; filter with `?category=` or `?tag=` |
| `GET` | `/api/articles/{slug}` | Get a single article by slug |
| `POST` | `/api/articles` | Create a new article |
| `PUT` | `/api/articles/{slug}` | Update an existing article |
| `DELETE` | `/api/articles/{slug}` | Delete an article |
| `GET` | `/api/articles/search?q=&limit=` | Semantic RAG search (limit max 20, default 5) |
| `GET` | `/api/articles/categories` | List all distinct categories |
| `GET` | `/api/articles/tags` | List all distinct tags |
| `GET` | `/api/articles/stats` | Aggregate stats (totals + breakdown by category) |

### Article shape

```json
{
  "slug": "intro-to-rag",
  "category": "RAG",
  "title": "Introduction to RAG",
  "tags": ["rag", "embeddings", "retrieval"],
  "source": "https://arxiv.org/abs/2005.11401",
  "content": "## Overview\n\nRetrieval-Augmented Generation...",
  "createdAt": "2026-04-19T10:00:00Z",
  "updatedAt": "2026-04-19T10:00:00Z"
}
```

### Search result shape

```json
{
  "slug": "intro-to-rag",
  "title": "Introduction to RAG",
  "category": "RAG",
  "score": 0.87,
  "excerpt": "RAG combines retrieval with generation by..."
}
```

---

## Project Structure

```
langchain-lookup/
├── README.md
├── CLAUDE.md                   # AI assistant guidance
├── backend/                    # Spring Boot API
│   ├── pom.xml
│   └── src/main/java/com/anthonylo/langchainlookup/
│       ├── article/            # CRUD endpoints, JPA entity, DTOs
│       ├── ingestion/          # Markdown parser + wiki file walker
│       ├── rag/                # Embedding + semantic search
│       └── config/             # LangChain4j beans, Swagger, error handling
└── frontend/                   # React + Vite SPA
    ├── package.json
    ├── vite.config.ts          # Dev proxy: /api → localhost:8080
    ├── tailwind.config.js
    └── src/
        ├── api/client.ts       # Typed fetch wrappers for all endpoints
        ├── types/index.ts      # Shared TypeScript interfaces
        ├── utils/colors.ts     # Deterministic category colour mapping
        ├── components/
        │   ├── Layout.tsx      # App shell with sidebar navigation
        │   ├── ArticleCard.tsx # Card used in the articles grid
        │   └── ArticleForm.tsx # Shared create/edit form with Markdown preview
        └── pages/
            ├── DashboardPage.tsx
            ├── ArticlesPage.tsx
            ├── ArticleDetailPage.tsx
            ├── SearchPage.tsx
            ├── CreateArticlePage.tsx
            └── EditArticlePage.tsx
```
