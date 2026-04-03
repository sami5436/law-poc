import { StateGraph, Annotation, START, END } from "@langchain/langgraph";
import { query } from "./db";
import { embedText } from "./rag";

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || "http://localhost:11434";

// ─── State Definition ────────────────────────────────────────────────────────

interface ChunkData {
  content: string;
  metadata: Record<string, unknown>;
  similarity: number;
}

interface SourceData {
  fileName: string;
  excerpt: string;
  similarity: number;
}

const RAGState = Annotation.Root({
  /** The user's natural-language question */
  userQuery: Annotation<string>,
  /** Client ID to scope the vector search */
  clientId: Annotation<number>,
  /** Raw chunks back from pgvector */
  retrievedChunks: Annotation<ChunkData[]>({
    reducer: (_prev, next) => next,
    default: () => [],
  }),
  /** Chunks that passed the relevance gate */
  relevantChunks: Annotation<ChunkData[]>({
    reducer: (_prev, next) => next,
    default: () => [],
  }),
  /** De-duplicated sources (one per unique document) */
  sources: Annotation<SourceData[]>({
    reducer: (_prev, next) => next,
    default: () => [],
  }),
  /** The final generated answer (full text, non-streaming) */
  response: Annotation<string>({
    reducer: (_prev, next) => next,
    default: () => "",
  }),
});

// ─── Node: Retrieve ──────────────────────────────────────────────────────────

async function retrieveNode(
  state: typeof RAGState.State
): Promise<Partial<typeof RAGState.State>> {
  const embedding = await embedText(state.userQuery);
  const embeddingStr = `[${embedding.join(",")}]`;

  const result = await query(
    `SELECT content, metadata, 1 - (embedding <=> $1::vector) as similarity
     FROM document_chunks
     WHERE client_id = $2
     ORDER BY embedding <=> $1::vector
     LIMIT 8`,
    [embeddingStr, state.clientId]
  );

  return { retrievedChunks: result.rows };
}

// ─── Node: Grade Relevance ───────────────────────────────────────────────────

async function gradeNode(
  state: typeof RAGState.State
): Promise<Partial<typeof RAGState.State>> {
  const relevant: ChunkData[] = [];

  // Grade each chunk in parallel for speed
  const gradePromises = state.retrievedChunks.map(async (chunk) => {
    const prompt = `You are a legal document relevance grader. Given a user question and a document chunk, respond with ONLY "yes" or "no" — nothing else.

Is this document chunk relevant to the question?

Question: ${state.userQuery}

Document chunk:
${chunk.content.substring(0, 500)}

Answer (yes/no):`;

    try {
      const res = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "llama3",
          prompt,
          stream: false,
          options: { temperature: 0, num_predict: 5 },
        }),
      });

      if (!res.ok) return { chunk, relevant: true }; // default to include on error

      const data = await res.json();
      const answer = (data.response || "").trim().toLowerCase();
      return { chunk, relevant: answer.startsWith("yes") };
    } catch {
      return { chunk, relevant: true }; // include on error
    }
  });

  const results = await Promise.all(gradePromises);
  for (const r of results) {
    if (r.relevant) relevant.push(r.chunk);
  }

  // If grading filtered everything, fall back to top 3 by similarity
  const finalRelevant =
    relevant.length > 0
      ? relevant
      : state.retrievedChunks
          .sort((a, b) => b.similarity - a.similarity)
          .slice(0, 3);

  // Deduplicate sources by fileName — keep highest similarity per file
  const sourceMap = new Map<string, SourceData>();
  for (const chunk of finalRelevant) {
    const fileName =
      (chunk.metadata as { fileName?: string })?.fileName || "Unknown";
    const existing = sourceMap.get(fileName);
    if (!existing || chunk.similarity > existing.similarity) {
      sourceMap.set(fileName, {
        fileName,
        excerpt: chunk.content.substring(0, 200),
        similarity: chunk.similarity,
      });
    }
  }

  return {
    relevantChunks: finalRelevant,
    sources: Array.from(sourceMap.values()).sort(
      (a, b) => b.similarity - a.similarity
    ),
  };
}

// ─── Node: Generate ──────────────────────────────────────────────────────────

async function generateNode(
  state: typeof RAGState.State
): Promise<Partial<typeof RAGState.State>> {
  const contextText = state.relevantChunks
    .map(
      (c, i) =>
        `[Source ${i + 1}: ${
          (c.metadata as { fileName?: string })?.fileName || "Unknown"
        }]\n${c.content}`
    )
    .join("\n\n");

  const systemPrompt = `You are a legal assistant. Answer questions using ONLY the provided document context. Cite the source document for each claim you make. If the context doesn't contain relevant information, say so clearly.

Document Context:
${contextText}`;

  const res = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "llama3",
      prompt: state.userQuery,
      system: systemPrompt,
      stream: false,
    }),
  });

  if (!res.ok) {
    throw new Error(`Ollama generate failed: ${res.statusText}`);
  }

  const data = await res.json();
  return { response: data.response || "" };
}

// ─── Build & compile the graph ───────────────────────────────────────────────

const ragGraph = new StateGraph(RAGState)
  .addNode("retrieve", retrieveNode)
  .addNode("grade", gradeNode)
  .addNode("generate", generateNode)
  .addEdge(START, "retrieve")
  .addEdge("retrieve", "grade")
  .addEdge("grade", "generate")
  .addEdge("generate", END)
  .compile();

// ─── Public API ──────────────────────────────────────────────────────────────

export interface RAGResult {
  response: string;
  sources: SourceData[];
}

/**
 * Run the full RAG pipeline via LangGraph.
 * Returns the generated answer and deduplicated sources.
 */
export async function runRAGGraph(
  userQuery: string,
  clientId: number
): Promise<RAGResult> {
  const finalState = await ragGraph.invoke({
    userQuery,
    clientId,
    retrievedChunks: [],
    relevantChunks: [],
    sources: [],
    response: "",
  });

  return {
    response: finalState.response,
    sources: finalState.sources,
  };
}

/**
 * Stream the RAG pipeline — runs retrieve+grade synchronously, then streams
 * the generation step token-by-token.
 */
export async function streamRAGGraph(
  userQuery: string,
  clientId: number
): Promise<{ stream: ReadableStream<Uint8Array>; sources: SourceData[] }> {
  // Run retrieve + grade synchronously first
  const embedding = await embedText(userQuery);
  const embeddingStr = `[${embedding.join(",")}]`;

  const result = await query(
    `SELECT content, metadata, 1 - (embedding <=> $1::vector) as similarity
     FROM document_chunks
     WHERE client_id = $2
     ORDER BY embedding <=> $1::vector
     LIMIT 8`,
    [embeddingStr, clientId]
  );

  const retrievedChunks: ChunkData[] = result.rows;

  // Grade in parallel
  const gradePromises = retrievedChunks.map(async (chunk) => {
    const prompt = `You are a legal document relevance grader. Given a user question and a document chunk, respond with ONLY "yes" or "no" — nothing else.

Is this document chunk relevant to the question?

Question: ${userQuery}

Document chunk:
${chunk.content.substring(0, 500)}

Answer (yes/no):`;

    try {
      const res = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "llama3",
          prompt,
          stream: false,
          options: { temperature: 0, num_predict: 5 },
        }),
      });

      if (!res.ok) return { chunk, relevant: true };
      const data = await res.json();
      const answer = (data.response || "").trim().toLowerCase();
      return { chunk, relevant: answer.startsWith("yes") };
    } catch {
      return { chunk, relevant: true };
    }
  });

  const gradeResults = await Promise.all(gradePromises);
  let relevantChunks = gradeResults
    .filter((r) => r.relevant)
    .map((r) => r.chunk);

  if (relevantChunks.length === 0) {
    relevantChunks = retrievedChunks
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 3);
  }

  // Deduplicate sources
  const sourceMap = new Map<string, SourceData>();
  for (const chunk of relevantChunks) {
    const fileName =
      (chunk.metadata as { fileName?: string })?.fileName || "Unknown";
    const existing = sourceMap.get(fileName);
    if (!existing || chunk.similarity > existing.similarity) {
      sourceMap.set(fileName, {
        fileName,
        excerpt: chunk.content.substring(0, 200),
        similarity: chunk.similarity,
      });
    }
  }

  const sources = Array.from(sourceMap.values()).sort(
    (a, b) => b.similarity - a.similarity
  );

  // Now stream the generation
  const contextText = relevantChunks
    .map(
      (c, i) =>
        `[Source ${i + 1}: ${
          (c.metadata as { fileName?: string })?.fileName || "Unknown"
        }]\n${c.content}`
    )
    .join("\n\n");

  const systemPrompt = `You are a legal assistant. Answer questions using ONLY the provided document context. Cite the source document for each claim you make. If the context doesn't contain relevant information, say so clearly.

Document Context:
${contextText}`;

  const ollamaRes = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "llama3",
      prompt: userQuery,
      system: systemPrompt,
      stream: true,
    }),
  });

  if (!ollamaRes.ok || !ollamaRes.body) {
    throw new Error(`Ollama generate failed: ${ollamaRes.statusText}`);
  }

  const reader = ollamaRes.body.getReader();
  const decoder = new TextDecoder();

  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { done, value } = await reader.read();

      if (done) {
        controller.close();
        return;
      }

      const text = decoder.decode(value, { stream: true });
      const lines = text.split("\n").filter((line) => line.trim());

      for (const line of lines) {
        try {
          const json = JSON.parse(line);
          if (json.response) {
            controller.enqueue(
              new TextEncoder().encode(
                `data: ${JSON.stringify({ token: json.response })}\n\n`
              )
            );
          }
          if (json.done) {
            controller.enqueue(
              new TextEncoder().encode(
                `data: ${JSON.stringify({ done: true })}\n\n`
              )
            );
          }
        } catch {
          // Skip malformed JSON
        }
      }
    },
    cancel() {
      reader.cancel();
    },
  });

  return { stream, sources };
}
