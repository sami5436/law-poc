import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { query } from "@/lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ clientId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { clientId } = await params;

    const result = await query(
      `SELECT d.id, d.file_name, d.status, d.created_at, p.name as uploaded_by_name
       FROM documents d
       JOIN profiles p ON d.uploaded_by = p.id
       WHERE d.client_id = $1
       ORDER BY d.created_at DESC`,
      [parseInt(clientId)]
    );

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error("Fetch documents error:", error);
    return NextResponse.json(
      { error: "Failed to fetch documents" },
      { status: 500 }
    );
  }
}
