import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { query } from "@/lib/db";
import fs from "fs";
import path from "path";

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

    // Get document record and verify attorney has access via client assignment
    const result = await query(
      `SELECT d.id, d.file_name, d.file_path, d.client_id, d.status
       FROM documents d
       JOIN client_attorney_assignments caa ON caa.client_id = d.client_id
       WHERE d.id = $1 AND caa.attorney_id = $2`,
      [parseInt(docId), parseInt(session.user.id)]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: "Document not found or access denied" },
        { status: 404 }
      );
    }

    const doc = result.rows[0];
    const filePath = doc.file_path;

    if (!fs.existsSync(filePath)) {
      return NextResponse.json(
        { error: "File not found on disk" },
        { status: 404 }
      );
    }

    const fileBuffer = fs.readFileSync(filePath);
    const ext = path.extname(doc.file_name).toLowerCase();

    let contentType = "application/octet-stream";
    if (ext === ".pdf") {
      contentType = "application/pdf";
    } else if (ext === ".txt") {
      contentType = "text/plain; charset=utf-8";
    }

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `inline; filename="${doc.file_name}"`,
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (error) {
    console.error("Document view error:", error);
    return NextResponse.json(
      { error: "Failed to retrieve document" },
      { status: 500 }
    );
  }
}

// Also provide document metadata
export async function HEAD(
  request: NextRequest,
  { params }: { params: Promise<{ docId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return new NextResponse(null, { status: 401 });
    }

    const { docId } = await params;

    const result = await query(
      `SELECT d.id, d.file_name, d.file_path, d.status,
              dc.content, dc.metadata
       FROM documents d
       JOIN client_attorney_assignments caa ON caa.client_id = d.client_id
       LEFT JOIN document_chunks dc ON dc.document_id = d.id
       WHERE d.id = $1 AND caa.attorney_id = $2
       LIMIT 1`,
      [parseInt(docId), parseInt(session.user.id)]
    );

    if (result.rows.length === 0) {
      return new NextResponse(null, { status: 404 });
    }

    return new NextResponse(null, {
      status: 200,
      headers: {
        "X-Document-Status": result.rows[0].status,
        "X-Document-Name": result.rows[0].file_name,
      },
    });
  } catch {
    return new NextResponse(null, { status: 500 });
  }
}
