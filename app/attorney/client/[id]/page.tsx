"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChatInterface } from "@/components/chat/chat-interface";
import {
  DocumentUpload,
  DocumentList,
} from "@/components/documents/document-manager";
import { DocumentViewer } from "@/components/documents/document-viewer";
import {
  ArrowLeft,
  FileText,
  MessageSquare,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface Document {
  id: number;
  file_name: string;
  status: "processing" | "ready" | "error";
  created_at: string;
  uploaded_by_name: string;
}

export default function ClientWorkspacePage() {
  const params = useParams();
  const clientId = params.id as string;
  const [clientName, setClientName] = useState("Client");
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoadingDocs, setIsLoadingDocs] = useState(true);
  const [activeTab, setActiveTab] = useState("documents");
  const [viewingDoc, setViewingDoc] = useState<Document | null>(null);

  const fetchDocuments = useCallback(async () => {
    try {
      const res = await fetch(`/api/documents/${clientId}`);
      const data = await res.json();
      setDocuments(data);
    } catch (error) {
      console.error("Error fetching documents:", error);
    } finally {
      setIsLoadingDocs(false);
    }
  }, [clientId]);

  const handleDeleteDocument = async (docId: number) => {
    try {
      const res = await fetch(`/api/documents/file/${docId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        if (viewingDoc?.id === docId) {
          setViewingDoc(null);
        }
        await fetchDocuments();
      } else {
        console.error("Failed to delete document");
      }
    } catch (error) {
      console.error("Error deleting document:", error);
    }
  };

  useEffect(() => {
    fetchDocuments();

    const fetchClientName = async () => {
      try {
        const res = await fetch("/api/attorney/clients");
        const clients = await res.json();
        const client = clients.find(
          (c: { id: number }) => String(c.id) === clientId
        );
        if (client) setClientName(client.name);
      } catch {
        // ignore
      }
    };
    fetchClientName();

    const pollInterval = setInterval(fetchDocuments, 5000);
    return () => clearInterval(pollInterval);
  }, [clientId, fetchDocuments]);

  return (
    <div className="p-8 animate-fadein">
      {/* Header */}
      <div className="mb-6 flex items-center gap-4">
        <Link href="/attorney">
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl" style={{ color: '#64748b' }}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <div className="flex items-center gap-3 mb-0.5">
            <div className="h-[2px] w-6 rounded-full" style={{ background: 'linear-gradient(90deg, #64748b, #475569)' }} />
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: '#64748b' }}>Client Workspace</p>
          </div>
          <h1 className="text-2xl font-bold" style={{ fontFamily: '"Playfair Display", Georgia, serif', color: '#1A1A1A' }}>{clientName}</h1>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-6"
      >
        <TabsList className="grid w-full max-w-md grid-cols-2 rounded-xl p-1" style={{ background: 'rgba(27, 40, 56, 0.04)', border: '1px solid #e2e8f0' }}>
          <TabsTrigger
            value="documents"
            className="gap-2 rounded-lg text-sm font-medium data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
            style={{ fontFamily: 'var(--font-body)' }}
          >
            <FileText className="h-4 w-4" />
            Documents
          </TabsTrigger>
          <TabsTrigger
            value="chat"
            className="gap-2 rounded-lg text-sm font-medium data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
            style={{ fontFamily: 'var(--font-body)' }}
          >
            <MessageSquare className="h-4 w-4" />
            Chat
          </TabsTrigger>
        </TabsList>

        <TabsContent value="documents" className="space-y-6">
          <DocumentUpload
            clientId={clientId}
            onUploadComplete={fetchDocuments}
          />
          <div>
            <h3 className="mb-3 text-sm font-semibold" style={{ fontFamily: '"Playfair Display", Georgia, serif', color: '#1A1A1A' }}>
              Uploaded Documents
            </h3>
            <DocumentList
              documents={documents}
              isLoading={isLoadingDocs}
              onDocumentClick={(doc) => setViewingDoc(doc)}
              onDeleteDocument={handleDeleteDocument}
            />
          </div>
        </TabsContent>

        <TabsContent value="chat">
          <ChatInterface clientId={clientId} clientName={clientName} />
        </TabsContent>
      </Tabs>

      {/* Document Viewer Overlay */}
      {viewingDoc && (
        <DocumentViewer
          documentId={viewingDoc.id}
          fileName={viewingDoc.file_name}
          onClose={() => setViewingDoc(null)}
        />
      )}
    </div>
  );
}
