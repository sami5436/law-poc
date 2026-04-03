import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { query } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const clientId = searchParams.get("clientId");

    if (!clientId) {
      return NextResponse.json(
        { error: "clientId is required" },
        { status: 400 }
      );
    }

    const result = await query(
      `SELECT cs.id, cs.created_at,
              (SELECT COUNT(*) FROM chat_messages WHERE session_id = cs.id) as message_count,
              (SELECT content FROM chat_messages 
               WHERE session_id = cs.id AND role = 'user' 
               ORDER BY created_at ASC LIMIT 1) as first_message
       FROM chat_sessions cs
       WHERE cs.attorney_id = $1 AND cs.client_id = $2
       ORDER BY cs.created_at DESC`,
      [parseInt(session.user.id), parseInt(clientId)]
    );

    // Format sessions with a readable title
    const sessions = result.rows.map((row: {
      id: number;
      created_at: string;
      message_count: string;
      first_message: string | null;
    }) => ({
      id: row.id,
      created_at: row.created_at,
      message_count: parseInt(row.message_count),
      title: row.first_message
        ? row.first_message.length > 60
          ? row.first_message.substring(0, 60) + "..."
          : row.first_message
        : "New conversation",
    }));

    return NextResponse.json(sessions);
  } catch (error) {
    console.error("Fetch sessions error:", error);
    return NextResponse.json(
      { error: "Failed to fetch sessions" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { clientId } = await request.json();

    const result = await query(
      `INSERT INTO chat_sessions (attorney_id, client_id)
       VALUES ($1, $2) RETURNING id, created_at`,
      [parseInt(session.user.id), parseInt(clientId)]
    );

    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error("Create session error:", error);
    return NextResponse.json(
      { error: "Failed to create session" },
      { status: 500 }
    );
  }
}
