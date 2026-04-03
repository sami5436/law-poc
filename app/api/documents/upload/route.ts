import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { query } from "@/lib/db";
import { processDocument } from "@/lib/rag";
import path from "path";
import fs from "fs";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;
    const clientId = formData.get("clientId") as string;

    if (!file || !clientId) {
      return NextResponse.json(
        { error: "File and clientId are required" },
        { status: 400 }
      );
    }

    // Create upload directory
    const uploadDir = path.join(
      process.env.UPLOAD_DIR || "./uploads",
      clientId
    );
    fs.mkdirSync(uploadDir, { recursive: true });

    // Save file
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const filePath = path.join(uploadDir, file.name);
    fs.writeFileSync(filePath, buffer);

    // Insert document record
    const result = await query(
      `INSERT INTO documents (client_id, uploaded_by, file_name, file_path, status)
       VALUES ($1, $2, $3, $4, 'processing')
       RETURNING id`,
      [parseInt(clientId), parseInt(session.user.id), file.name, filePath]
    );

    const docId = result.rows[0].id;

    // Process document asynchronously (don't await)
    processDocument(docId, parseInt(clientId), filePath, file.name).catch(
      (err) => console.error("Background processing error:", err)
    );

    return NextResponse.json({
      id: docId,
      fileName: file.name,
      status: "processing",
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Upload failed" },
      { status: 500 }
    );
  }
}
