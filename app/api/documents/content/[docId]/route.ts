import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { query } from "@/lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ docId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { docId } = await params;

    // Get document info
    const docResult = await query(
      `SELECT d.id, d.file_name, d.file_path, d.status, d.created_at,
              p.name as uploaded_by_name
       FROM documents d
       JOIN profiles p ON d.uploaded_by = p.id
       JOIN client_attorney_assignments caa ON caa.client_id = d.client_id
       WHERE d.id = $1 AND caa.attorney_id = $2`,
      [parseInt(docId), parseInt(session.user.id)]
    );

    if (docResult.rows.length === 0) {
      return NextResponse.json(
        { error: "Document not found or access denied" },
        { status: 404 }
      );
    }

    const doc = docResult.rows[0];

    // Get all text chunks for this document
    const chunksResult = await query(
      `SELECT content, metadata
       FROM document_chunks
       WHERE document_id = $1
       ORDER BY id ASC`,
      [parseInt(docId)]
    );

    const textContent = chunksResult.rows
      .map((chunk: { content: string }) => chunk.content)
      .join("\n\n");

    return NextResponse.json({
      id: doc.id,
      fileName: doc.file_name,
      status: doc.status,
      createdAt: doc.created_at,
      uploadedBy: doc.uploaded_by_name,
      content: textContent,
      chunkCount: chunksResult.rows.length,
    });
  } catch (error) {
    console.error("Document content error:", error);
    return NextResponse.json(
      { error: "Failed to retrieve document content" },
      { status: 500 }
    );
  }
}
