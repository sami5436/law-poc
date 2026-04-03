import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { query } from "@/lib/db";
import fs from "fs";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ docId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { docId } = await params;
    
    // Verify attorney has access to the client this document belongs to
    const checkResult = await query(
      `SELECT d.id, d.file_path 
       FROM documents d
       JOIN client_attorney_assignments caa ON caa.client_id = d.client_id
       WHERE d.id = $1 AND caa.attorney_id = $2`,
      [parseInt(docId), parseInt(session.user.id)]
    );

    if (checkResult.rows.length === 0) {
      return NextResponse.json(
        { error: "Document not found or unauthorized" },
        { status: 404 }
      );
    }

    const doc = checkResult.rows[0];

    // Delete the file from filesystem
    try {
      if (fs.existsSync(doc.file_path)) {
        fs.unlinkSync(doc.file_path);
      }
    } catch (fsError) {
      console.error("Error deleting file from disk:", fsError);
      // We continue with DB deletion even if file removal fails
    }

    // Delete document from DB (cascades to document_chunks)
    await query(
      `DELETE FROM documents WHERE id = $1`,
      [parseInt(docId)]
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete document error:", error);
    return NextResponse.json(
      { error: "Failed to delete document" },
      { status: 500 }
    );
  }
}
