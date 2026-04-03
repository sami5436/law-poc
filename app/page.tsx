"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2, Scale } from "lucide-react";

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      const role = (session.user as { role?: string }).role;
      if (role === "admin") {
        router.push("/admin");
      } else if (role === "attorney") {
        router.push("/attorney");
      } else {
        router.push("/login");
      }
    } else if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [session, status, router]);

  return (
    <div className="flex h-screen items-center justify-center" style={{ background: '#f8fafc' }}>
      <div className="flex flex-col items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-xl animate-pulse" style={{ background: 'linear-gradient(135deg, #64748b, #475569)' }}>
          <Scale className="h-7 w-7 text-white" />
        </div>
        <div className="flex items-center gap-3">
          <Loader2 className="h-4 w-4 animate-spin" style={{ color: '#64748b' }} />
          <p className="text-sm" style={{ color: '#64748b' }}>Redirecting...</p>
        </div>
      </div>
    </div>
  );
}
