"use client";

import React, { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  Upload,
  FileText,
  File,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  CloudUpload,
  Trash2,
} from "lucide-react";

interface Document {
  id: number;
  file_name: string;
  status: "processing" | "ready" | "error";
  created_at: string;
  uploaded_by_name: string;
}

interface DocumentUploadProps {
  clientId: string;
  onUploadComplete: () => void;
}

export function DocumentUpload({
  clientId,
  onUploadComplete,
}: DocumentUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && (file.type === "application/pdf" || file.name.endsWith(".txt"))) {
      setSelectedFile(file);
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    setUploadProgress(0);

    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => Math.min(prev + 10, 90));
    }, 200);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("clientId", clientId);

      const response = await fetch("/api/documents/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Upload failed");

      setUploadProgress(100);
      setTimeout(() => {
        setSelectedFile(null);
        setUploadProgress(0);
        onUploadComplete();
      }, 500);
    } catch (error) {
      console.error("Upload error:", error);
    } finally {
      clearInterval(progressInterval);
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className="relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 transition-all duration-200"
        style={{
          borderColor: isDragging ? '#64748b' : '#e2e8f0',
          background: isDragging ? 'rgba(100, 116, 139, 0.04)' : 'rgba(254, 252, 249, 0.5)',
        }}
      >
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl" style={{ background: 'rgba(100, 116, 139, 0.08)', border: '1px solid rgba(100, 116, 139, 0.12)' }}>
          <CloudUpload className="h-6 w-6" style={{ color: '#64748b' }} />
        </div>
        <p className="mb-1 text-sm font-semibold" style={{ color: '#1A1A1A' }}>
          Drag & drop your document here
        </p>
        <p className="mb-5 text-xs" style={{ color: '#64748b' }}>
          Supports PDF and TXT files
        </p>
        <label>
          <input
            type="file"
            accept=".pdf,.txt"
            onChange={handleFileChange}
            className="hidden"
          />
          <Button variant="outline" size="sm" asChild>
            <span className="cursor-pointer rounded-lg text-xs font-medium" style={{ borderColor: '#e2e8f0', color: '#4A5568' }}>
              <Upload className="mr-2 h-3.5 w-3.5" />
              Browse Files
            </span>
          </Button>
        </label>
      </div>

      {selectedFile && (
        <div className="rounded-2xl p-4" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: 'rgba(100, 116, 139, 0.06)' }}>
              {selectedFile.name.endsWith(".pdf") ? (
                <FileText className="h-5 w-5" style={{ color: '#475569' }} />
              ) : (
                <File className="h-5 w-5" style={{ color: '#64748b' }} />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-medium" style={{ color: '#1A1A1A' }}>
                {selectedFile.name}
              </p>
              <p className="text-xs" style={{ color: '#64748b' }}>
                {(selectedFile.size / 1024).toFixed(1)} KB
              </p>
            </div>
            {!uploading && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-lg"
                onClick={() => setSelectedFile(null)}
              >
                <X className="h-4 w-4" style={{ color: '#64748b' }} />
              </Button>
            )}
          </div>

          {/* Progress bar */}
          {uploading && (
            <div className="mt-3">
              <div className="h-2 w-full overflow-hidden rounded-full" style={{ background: '#e2e8f0' }}>
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%`, background: 'linear-gradient(90deg, #64748b, #475569)' }}
                />
              </div>
              <p className="mt-1.5 text-xs" style={{ color: '#64748b' }}>
                {uploadProgress < 100
                  ? `Uploading... ${uploadProgress}%`
                  : "Upload complete!"}
              </p>
            </div>
          )}

          {!uploading && (
            <Button
              className="mt-3 w-full h-10 rounded-xl text-white font-medium transition-all duration-200 hover:translate-y-[-1px]"
              style={{ background: 'linear-gradient(135deg, #64748b, #475569)', boxShadow: '0 2px 12px rgba(100, 116, 139, 0.25)' }}
              onClick={handleUpload}
            >
              <Upload className="mr-2 h-4 w-4" />
              Upload & Process
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

interface DocumentListProps {
  documents: Document[];
  isLoading: boolean;
  onDocumentClick?: (doc: Document) => void;
  onDeleteDocument?: (docId: number) => void;
}

export function DocumentList({ documents, isLoading, onDocumentClick, onDeleteDocument }: DocumentListProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin" style={{ color: '#64748b' }} />
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl py-12" style={{ border: '2px dashed #e2e8f0' }}>
        <FileText className="mb-3 h-10 w-10" style={{ color: '#e2e8f0' }} />
        <p className="text-sm font-medium" style={{ color: '#64748b' }}>
          No documents uploaded yet
        </p>
        <p className="text-xs" style={{ color: '#94a3b8' }}>
          Upload a document to get started
        </p>
      </div>
    );
  }

  const statusConfig = {
    processing: {
      bg: "rgba(100, 116, 139, 0.06)",
      color: "#475569",
      border: "rgba(100, 116, 139, 0.12)",
      icon: Loader2,
      label: "Processing",
      iconClass: "animate-spin",
    },
    ready: {
      bg: "rgba(16, 185, 129, 0.06)",
      color: "#059669",
      border: "rgba(16, 185, 129, 0.12)",
      icon: CheckCircle2,
      label: "Ready",
      iconClass: "",
    },
    error: {
      bg: "rgba(71, 85, 105, 0.06)",
      color: "#475569",
      border: "rgba(71, 85, 105, 0.12)",
      icon: AlertCircle,
      label: "Error",
      iconClass: "",
    },
  };

  return (
    <div className="space-y-2">
      {documents.map((doc) => {
        const config = statusConfig[doc.status];
        const Icon = config.icon;
        const isClickable = doc.status !== "processing" && onDocumentClick;
        return (
          <div
            key={doc.id}
            className={`group flex items-center gap-3 rounded-xl p-4 transition-all duration-150 stagger-item ${isClickable ? 'cursor-pointer' : ''}`}
            style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}
            onClick={() => isClickable && onDocumentClick(doc)}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = isClickable ? 'rgba(100, 116, 139, 0.03)' : 'rgba(248, 250, 252, 0.8)';
              if (isClickable) e.currentTarget.style.borderColor = 'rgba(100, 116, 139, 0.25)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#f8fafc';
              e.currentTarget.style.borderColor = '#e2e8f0';
            }}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: 'rgba(248, 250, 252, 0.8)' }}>
              {doc.file_name.endsWith(".pdf") ? (
                <FileText className="h-5 w-5" style={{ color: '#475569' }} />
              ) : (
                <File className="h-5 w-5" style={{ color: '#64748b' }} />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-medium" style={{ color: '#1A1A1A' }}>
                {doc.file_name}
              </p>
              <p className="text-xs" style={{ color: '#64748b' }}>
                Uploaded by {doc.uploaded_by_name} ·{" "}
                {new Date(doc.created_at).toLocaleDateString()}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold"
                style={{ background: config.bg, color: config.color, border: `1px solid ${config.border}` }}
              >
                <Icon className={`h-3 w-3 ${config.iconClass}`} />
                {config.label}
              </span>
              {isClickable && (
                <span
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                  style={{ background: 'rgba(100, 116, 139, 0.08)', color: '#475569', border: '1px solid rgba(100, 116, 139, 0.15)' }}
                >
                  View
                </span>
              )}
              {onDeleteDocument && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 rounded-lg opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                  style={{ color: '#475569' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteDocument(doc.id);
                  }}
                  title="Delete Document"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
