"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  X,
  FileText,
  File,
  Loader2,
  Download,
  ExternalLink,
  Maximize2,
  Minimize2,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface DocumentViewerProps {
  documentId: number;
  fileName: string;
  onClose: () => void;
}

export function DocumentViewer({
  documentId,
  fileName,
  onClose,
}: DocumentViewerProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const isPdf = fileName.toLowerCase().endsWith(".pdf");
  const isTxt = fileName.toLowerCase().endsWith(".txt");
  const fileUrl = `/api/documents/view/${documentId}`;

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isFullscreen) {
          setIsFullscreen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, isFullscreen]);

  // Test that the file endpoint works
  useEffect(() => {
    const checkFile = async () => {
      try {
        const res = await fetch(fileUrl, { method: "HEAD" });
        if (!res.ok) throw new Error("File not found");
        setIsLoading(false);
      } catch {
        setError("Could not load document file");
        setIsLoading(false);
      }
    };
    checkFile();
  }, [fileUrl]);

  const handleDownload = () => {
    const a = document.createElement("a");
    a.href = fileUrl;
    a.download = fileName;
    a.click();
  };

  const handleOpenNewTab = () => {
    window.open(fileUrl, "_blank");
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const panelWidth = isFullscreen ? "100vw" : "min(800px, 90vw)";

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 transition-opacity duration-300"
        style={{
          background: "rgba(27, 40, 56, 0.4)",
          backdropFilter: "blur(6px)",
        }}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        ref={panelRef}
        className="fixed right-0 top-0 z-50 flex h-screen flex-col animate-slide-in-right"
        style={{
          width: panelWidth,
          background: "#f8fafc",
          borderLeft: isFullscreen ? "none" : "1px solid #e2e8f0",
          boxShadow:
            "-8px 0 40px rgba(26, 26, 26, 0.1), -2px 0 8px rgba(26, 26, 26, 0.04)",
          transition: "width 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center gap-3 px-5 py-3 shrink-0"
          style={{
            borderBottom: "1px solid #e2e8f0",
            background:
              "linear-gradient(180deg, #f8fafc 0%, rgba(248, 250, 252, 0.98) 100%)",
          }}
        >
          {/* File icon */}
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
            style={{
              background: isPdf
                ? "rgba(71, 85, 105, 0.08)"
                : "rgba(100, 116, 139, 0.08)",
              border: `1px solid ${
                isPdf
                  ? "rgba(71, 85, 105, 0.12)"
                  : "rgba(100, 116, 139, 0.12)"
              }`,
            }}
          >
            {isPdf ? (
              <FileText className="h-4 w-4" style={{ color: "#475569" }} />
            ) : (
              <File className="h-4 w-4" style={{ color: "#64748b" }} />
            )}
          </div>

          {/* Title */}
          <div className="flex-1 min-w-0">
            <h2
              className="truncate text-sm font-semibold"
              style={{ color: "#1A1A1A" }}
              title={fileName}
            >
              {fileName}
            </h2>
            <p className="text-[11px]" style={{ color: "#64748b" }}>
              {isPdf ? "PDF Document" : "Text File"}
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-0.5">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-lg hover:bg-[#e2e8f0]"
              onClick={toggleFullscreen}
              title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? (
                <Minimize2
                  className="h-4 w-4"
                  style={{ color: "#64748b" }}
                />
              ) : (
                <Maximize2
                  className="h-4 w-4"
                  style={{ color: "#64748b" }}
                />
              )}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-lg hover:bg-[#e2e8f0]"
              onClick={handleOpenNewTab}
              title="Open in new tab"
            >
              <ExternalLink
                className="h-4 w-4"
                style={{ color: "#64748b" }}
              />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-lg hover:bg-[#e2e8f0]"
              onClick={handleDownload}
              title="Download"
            >
              <Download className="h-4 w-4" style={{ color: "#64748b" }} />
            </Button>

            <div
              className="mx-1 h-5 w-px"
              style={{ background: "#e2e8f0" }}
            />

            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-lg hover:bg-[#e2e8f0]"
              onClick={onClose}
              title="Close (Esc)"
            >
              <X className="h-4 w-4" style={{ color: "#64748b" }} />
            </Button>
          </div>
        </div>

        {/* Document embed area */}
        <div
          className="flex-1 relative overflow-hidden"
          style={{ background: isPdf ? "#525659" : "#f8fafc" }}
        >
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-full gap-4">
              <div
                className="flex h-16 w-16 items-center justify-center rounded-2xl"
                style={{
                  background: "rgba(100, 116, 139, 0.08)",
                  border: "1px solid rgba(100, 116, 139, 0.12)",
                }}
              >
                <Loader2
                  className="h-7 w-7 animate-spin"
                  style={{ color: "#64748b" }}
                />
              </div>
              <p className="text-sm font-medium" style={{ color: "#4A5568" }}>
                Loading document...
              </p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center h-full gap-4">
              <div
                className="flex h-16 w-16 items-center justify-center rounded-2xl"
                style={{
                  background: "rgba(71, 85, 105, 0.06)",
                  border: "1px solid rgba(71, 85, 105, 0.1)",
                }}
              >
                <AlertCircle
                  className="h-7 w-7"
                  style={{ color: "#475569" }}
                />
              </div>
              <div className="text-center">
                <p
                  className="text-sm font-medium"
                  style={{ color: "#475569" }}
                >
                  Could not load document
                </p>
                <p
                  className="text-xs mt-1"
                  style={{ color: "#64748b" }}
                >
                  {error}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="rounded-lg text-xs"
                style={{ borderColor: "#e2e8f0", color: "#4A5568" }}
                onClick={handleOpenNewTab}
              >
                <ExternalLink className="h-3 w-3 mr-1.5" />
                Try opening in new tab
              </Button>
            </div>
          ) : isPdf ? (
            /* Native PDF embed */
            <iframe
              src={`${fileUrl}#toolbar=1&navpanes=1&scrollbar=1`}
              className="w-full h-full border-0"
              title={fileName}
              style={{ background: "#525659" }}
            />
          ) : (
            /* Text file embed */
            <iframe
              src={fileUrl}
              className="w-full h-full border-0"
              title={fileName}
              style={{
                background: "#f8fafc",
              }}
            />
          )}
        </div>
      </div>
    </>
  );
}
