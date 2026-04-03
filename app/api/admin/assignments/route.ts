import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { query } from "@/lib/db";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user as { role: string }).role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const result = await query(
      `SELECT ca.id, ca.client_id, ca.attorney_id,
              c.name as client_name, c.email as client_email,
              a.name as attorney_name, a.email as attorney_email
       FROM client_attorney_assignments ca
       JOIN profiles c ON ca.client_id = c.id
       JOIN profiles a ON ca.attorney_id = a.id
       ORDER BY ca.created_at DESC`
    );

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error("Fetch assignments error:", error);
    return NextResponse.json(
      { error: "Failed to fetch assignments" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user as { role: string }).role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { clientId, attorneyId } = await request.json();

    if (!clientId || !attorneyId) {
      return NextResponse.json(
        { error: "clientId and attorneyId are required" },
        { status: 400 }
      );
    }

    // Check for existing assignment
    const existing = await query(
      `SELECT id FROM client_attorney_assignments
       WHERE client_id = $1 AND attorney_id = $2`,
      [clientId, attorneyId]
    );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: "Assignment already exists" },
        { status: 400 }
      );
    }

    const result = await query(
      `INSERT INTO client_attorney_assignments (client_id, attorney_id)
       VALUES ($1, $2) RETURNING id`,
      [clientId, attorneyId]
    );

    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error) {
    console.error("Create assignment error:", error);
    return NextResponse.json(
      { error: "Failed to create assignment" },
      { status: 500 }
    );
  }
}
