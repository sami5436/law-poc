"use client";

import { useSession } from "next-auth/react";
import { Sidebar } from "@/components/layout/sidebar";
import { Loader2 } from "lucide-react";

export default function AttorneyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="flex h-screen items-center justify-center" style={{ background: '#f8fafc' }}>
        <Loader2 className="h-8 w-8 animate-spin" style={{ color: '#64748b' }} />
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        role="attorney"
        userName={session?.user?.name || "Attorney"}
      />
      <main className="flex-1 overflow-auto" style={{ background: '#f8fafc' }}>
        {children}
      </main>
    </div>
  );
}
