import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { query } from "@/lib/db";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { sessionId } = await params;
    
    // Verify attorney owns the session
    const checkResult = await query(
      `SELECT id FROM chat_sessions WHERE id = $1 AND attorney_id = $2`,
      [parseInt(sessionId), parseInt(session.user.id)]
    );

    if (checkResult.rows.length === 0) {
      return NextResponse.json(
        { error: "Session not found or unauthorized" },
        { status: 404 }
      );
    }

    // Delete session (cascade deletes messages)
    await query(
      `DELETE FROM chat_sessions WHERE id = $1 AND attorney_id = $2`,
      [parseInt(sessionId), parseInt(session.user.id)]
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete session error:", error);
    return NextResponse.json(
      { error: "Failed to delete session" },
      { status: 500 }
    );
  }
}
