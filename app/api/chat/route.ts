import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { query } from "@/lib/db";
import { streamRAGGraph } from "@/lib/rag-graph";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { message, clientId, sessionId } = await request.json();

    if (!message || !clientId) {
      return NextResponse.json(
        { error: "Message and clientId are required" },
        { status: 400 }
      );
    }

    // Get or create chat session
    let chatSessionId = sessionId;
    if (!chatSessionId) {
      const result = await query(
        `INSERT INTO chat_sessions (attorney_id, client_id)
         VALUES ($1, $2) RETURNING id`,
        [parseInt(session.user.id), parseInt(clientId)]
      );
      chatSessionId = result.rows[0].id;
    }

    // Save user message
    await query(
      `INSERT INTO chat_messages (session_id, role, content)
       VALUES ($1, 'user', $2)`,
      [chatSessionId, message]
    );

    // Run LangGraph RAG pipeline (retrieve → grade → stream generation)
    const { stream, sources } = await streamRAGGraph(
      message,
      parseInt(clientId)
    );

    // Collect full response for DB storage via stream tee
    const [streamForClient, streamForStorage] = stream.tee();

    const reader = streamForStorage.getReader();
    const decoder = new TextDecoder();
    let fullResponse = "";

    (async () => {
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const text = decoder.decode(value, { stream: true });
          const lines = text.split("\n").filter((l) => l.startsWith("data: "));
          for (const line of lines) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.token) fullResponse += data.token;
            } catch {
              // skip
            }
          }
        }

        // Save assistant message with deduplicated sources
        await query(
          `INSERT INTO chat_messages (session_id, role, content, sources)
           VALUES ($1, 'assistant', $2, $3)`,
          [chatSessionId, fullResponse, JSON.stringify(sources)]
        );
      } catch (err) {
        console.error("Error saving assistant message:", err);
      }
    })();

    // Return streaming response with session info + deduplicated sources
    return new Response(streamForClient, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "X-Chat-Session-Id": String(chatSessionId),
        "X-Sources": encodeURIComponent(JSON.stringify(sources)),
      },
    });
  } catch (error) {
    console.error("Chat error:", error);
    return NextResponse.json({ error: "Chat failed" }, { status: 500 });
  }
}
