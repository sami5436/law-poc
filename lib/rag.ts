import { query } from "./db";

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || "http://localhost:11434";

/**
 * Embed text using Ollama nomic-embed-text
 */
export async function embedText(text: string): Promise<number[]> {
  const response = await fetch(`${OLLAMA_BASE_URL}/api/embeddings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "nomic-embed-text",
      prompt: text,
    }),
  });

  if (!response.ok) {
    throw new Error(`Embedding failed: ${response.statusText}`);
  }

  const data = await response.json();
  return data.embedding;
}

/**
 * Chunk text into overlapping segments
 */
export function chunkText(
  text: string,
  chunkSize: number = 600,
  overlap: number = 100
): string[] {
  const chunks: string[] = [];
  let start = 0;

  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    const chunk = text.slice(start, end).trim();
    if (chunk.length > 0) {
      chunks.push(chunk);
    }
    start += chunkSize - overlap;
  }

  return chunks;
}

/**
 * Process a document: extract text, chunk, embed, and store in DB
 */
export async function processDocument(
  docId: number,
  clientId: number,
  filePath: string,
  fileName: string
): Promise<void> {
  try {
    let text: string;

    if (fileName.toLowerCase().endsWith(".pdf")) {
      const fs = await import("fs");
      // @ts-expect-error bypassing index.js to prevent Next.js bundling issues
      const pdfParse = (await import("pdf-parse/lib/pdf-parse.js")).default;
      const buffer = fs.readFileSync(filePath);
      const pdfData = await pdfParse(buffer);
      text = pdfData.text;
    } else {
      const fs = await import("fs");
      text = fs.readFileSync(filePath, "utf-8");
    }

    if (!text || text.trim().length === 0) {
      await query("UPDATE documents SET status = $1 WHERE id = $2", [
        "error",
        docId,
      ]);
      return;
    }

    // Chunk the text
    const chunks = chunkText(text, 600, 100);

    // Embed and store each chunk
    for (let i = 0; i < chunks.length; i++) {
      const embedding = await embedText(chunks[i]);
      const embeddingStr = `[${embedding.join(",")}]`;

      await query(
        `INSERT INTO document_chunks (document_id, client_id, content, embedding, metadata)
         VALUES ($1, $2, $3, $4::vector, $5)`,
        [
          docId,
          clientId,
          chunks[i],
          embeddingStr,
          JSON.stringify({
            fileName,
            chunkIndex: i,
            totalChunks: chunks.length,
          }),
        ]
      );
    }

    // Mark document as ready
    await query("UPDATE documents SET status = $1 WHERE id = $2", [
      "ready",
      docId,
    ]);
  } catch (error) {
    console.error("Document processing error:", error);
    await query("UPDATE documents SET status = $1 WHERE id = $2", [
      "error",
      docId,
    ]);
    throw error;
  }
}
