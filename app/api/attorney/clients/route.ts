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
    const attorneyId = searchParams.get("attorneyId") || session.user.id;

    const result = await query(
      `SELECT p.id, p.name, p.email,
              (SELECT COUNT(*) FROM documents WHERE client_id = p.id) as document_count,
              (SELECT COUNT(*) FROM chat_sessions WHERE client_id = p.id AND attorney_id = $1) as session_count
       FROM profiles p
       JOIN client_attorney_assignments ca ON p.id = ca.client_id
       WHERE ca.attorney_id = $1
       ORDER BY p.name ASC`,
      [parseInt(attorneyId)]
    );

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error("Fetch clients error:", error);
    return NextResponse.json(
      { error: "Failed to fetch clients" },
      { status: 500 }
    );
  }
}
