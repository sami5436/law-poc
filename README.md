# Jones Law - Legal AI Platform

A full-stack, 100% local AI-powered legal document RAG (Retrieval-Augmented Generation) system. No external APIs or paid services — everything runs on your machine.

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Database**: PostgreSQL 16 with pgvector (via Docker)
- **AI/LLM**: Ollama running llama3 locally
- **Embeddings**: nomic-embed-text via Ollama (768-dim vectors)
- **Auth**: NextAuth.js with Credentials provider
- **Vector Search**: pgvector cosine similarity with HNSW index

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Node.js](https://nodejs.org/) v18+
- [Ollama](https://ollama.ai/) installed on your machine

## Getting Started

### 1. Start Infrastructure

```bash
docker compose up -d
```

This starts PostgreSQL with pgvector and Ollama. The database schema and seed data are automatically applied.

### 2. Pull AI Models

If Ollama is running natively (not via Docker):

```bash
ollama pull llama3
ollama pull nomic-embed-text
```

> **Note**: If using the Docker Ollama service, models are pulled automatically on startup (may take a few minutes on first run).

### 3. Install Dependencies

```bash
npm install
```

### 4. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to access the application.

## Demo Credentials

| Role     | Email            | Password    |
|----------|------------------|-------------|
| Admin    | admin@jones.law  | admin123    |
| Attorney | a1@jones.law     | attorney123 |
| Attorney | a2@jones.law     | attorney123 |

## Features

### Admin Portal (`/admin`)
- View all users and assignments
- Create new users (admin, attorney, client)
- Assign clients to attorneys

### Attorney Portal (`/attorney`)
- View assigned clients as cards
- Click into client workspace with:
  - **Documents tab**: Drag-and-drop upload (PDF/TXT), status tracking
  - **Chat tab**: AI-powered Q&A scoped to client's documents

### RAG Pipeline
1. Upload a document (PDF or TXT)
2. Text is extracted and chunked (600 chars, 100 overlap)
3. Each chunk is embedded using nomic-embed-text (768 dimensions)
4. Embeddings stored in PostgreSQL with pgvector
5. Chat queries perform cosine similarity search
6. Top 5 relevant chunks are passed as context to llama3
7. Response is streamed with source citations

## Environment Variables

Already configured in `.env.local`:

```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/joneslaw
NEXTAUTH_SECRET=localsecret123
NEXTAUTH_URL=http://localhost:3000
OLLAMA_BASE_URL=http://localhost:11434
UPLOAD_DIR=./uploads
```

## Project Structure

```
├── app/
│   ├── admin/          # Admin dashboard
│   ├── attorney/       # Attorney portal + client workspace
│   ├── api/            # API routes (auth, chat, documents, admin)
│   ├── login/          # Login page
│   ├── layout.tsx      # Root layout
│   └── page.tsx        # Redirect handler
├── components/
│   ├── chat/           # Chat interface
│   ├── documents/      # Upload + document list
│   ├── layout/         # Sidebar
│   └── ui/             # shadcn/ui components
├── lib/
│   ├── auth.ts         # NextAuth config
│   ├── db.ts           # PostgreSQL pool
│   ├── rag.ts          # Embedding, chunking, retrieval, generation
│   └── utils.ts        # Utility functions
├── docker-compose.yml  # PostgreSQL + Ollama
├── init.sql            # Schema + seed data
└── middleware.ts       # Route protection
```

## Troubleshooting

- **Ollama not responding**: Make sure Ollama is running (`ollama serve`) and the models are pulled
- **Database connection error**: Ensure Docker containers are running (`docker compose ps`)
- **Upload errors**: The `/uploads` directory is created automatically; ensure write permissions
- **bcrypt $2b vs $2a**: The seed data uses `$2b$` prefix which bcryptjs handles correctly
