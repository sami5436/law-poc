"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Users,
  FileText,
  MessageSquare,
  ArrowRight,
  Loader2,
  Briefcase,
  ChevronRight,
} from "lucide-react";

interface Client {
  id: number;
  name: string;
  email: string;
  document_count: number;
  session_count: number;
}

export default function AttorneyPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const res = await fetch("/api/attorney/clients");
        const data = await res.json();
        setClients(data);
      } catch (error) {
        console.error("Error fetching clients:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchClients();
  }, []);

  return (
    <div className="p-8 animate-fadein">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="h-[2px] w-8 rounded-full" style={{ background: 'linear-gradient(90deg, #64748b, #475569)' }} />
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: '#64748b' }}>Workspace</p>
        </div>
        <h1 className="text-3xl font-bold cursor-pointer" style={{ fontFamily: '"Playfair Display", Georgia, serif', color: '#1A1A1A' }}>
          My Clients
        </h1>
        <p className="mt-1 text-sm" style={{ color: '#64748b' }}>
          Select a client to access their workspace
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin" style={{ color: '#64748b' }} />
            <p className="text-sm" style={{ color: '#64748b' }}>Loading clients...</p>
          </div>
        </div>
      ) : clients.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl py-20" style={{ background: '#f8fafc', border: '2px dashed #e2e8f0' }}>
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl" style={{ background: 'rgba(100, 116, 139, 0.08)' }}>
            <Briefcase className="h-8 w-8" style={{ color: '#64748b' }} />
          </div>
          <h3 className="mb-1 text-lg font-semibold" style={{ fontFamily: '"Playfair Display", Georgia, serif', color: '#4A5568' }}>
            No clients assigned
          </h3>
          <p className="text-sm" style={{ color: '#64748b' }}>
            Contact an admin to get clients assigned to you
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {clients.map((client, idx) => (
            <Link
              key={client.id}
              href={`/attorney/client/${client.id}`}
            >
              <div
                className="group relative overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:translate-y-[-3px] cursor-pointer stagger-item"
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 1px 3px rgba(26,26,26,0.04), 0 4px 16px rgba(26,26,26,0.04)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(100, 116, 139, 0.12), 0 12px 32px rgba(26,26,26,0.06)';
                  e.currentTarget.style.borderColor = '#64748b';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = '0 1px 3px rgba(26,26,26,0.04), 0 4px 16px rgba(26,26,26,0.04)';
                  e.currentTarget.style.borderColor = '#e2e8f0';
                }}
              >
                {/* Top accent */}
                <div className="absolute top-0 left-0 right-0 h-[2px] opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: 'linear-gradient(90deg, #64748b, #475569)' }} />

                <div className="flex items-start justify-between mb-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl text-sm font-bold text-white" style={{ background: 'linear-gradient(135deg, #475569, #64748b)', boxShadow: '0 2px 12px rgba(100, 116, 139, 0.2)' }}>
                    {client.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <ChevronRight className="h-4 w-4 transition-all duration-200 group-hover:translate-x-0.5" style={{ color: '#64748b', opacity: 0.4 }} />
                </div>

                <h3 className="text-lg font-semibold mb-1" style={{ fontFamily: '"Playfair Display", Georgia, serif', color: '#1A1A1A' }}>
                  {client.name}
                </h3>
                <p className="text-xs mb-5" style={{ color: '#64748b' }}>{client.email}</p>

                <div className="flex gap-3">
                  <div className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium" style={{ background: 'rgba(100, 116, 139, 0.06)', color: '#475569', border: '1px solid rgba(100, 116, 139, 0.1)' }}>
                    <FileText className="h-3 w-3" />
                    {client.document_count} docs
                  </div>
                  <div className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium" style={{ background: 'rgba(71, 85, 105, 0.06)', color: '#475569', border: '1px solid rgba(71, 85, 105, 0.1)' }}>
                    <MessageSquare className="h-3 w-3" />
                    {client.session_count} chats
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
