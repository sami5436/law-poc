"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Scale, Loader2, AlertCircle, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password");
      } else {
        router.push("/");
        router.refresh();
      }
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Left Panel — Brand Showcase */}
      <div className="relative hidden w-[55%] flex-col justify-between overflow-hidden lg:flex" style={{ background: 'linear-gradient(165deg, #0f172a 0%, #1e293b 40%, #0f172a 100%)' }}>
        {/* Decorative elements */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23C5A572' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
        
        {/* Gold accent line */}
        <div className="absolute left-0 top-0 h-full w-[3px]" style={{ background: 'linear-gradient(180deg, transparent, #64748b 30%, #475569 70%, transparent)' }} />
        
        {/* Top — Logo area */}
        <div className="relative z-10 px-12 pt-12">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl" style={{ background: 'linear-gradient(135deg, #64748b, #475569)', boxShadow: '0 4px 20px rgba(100, 116, 139, 0.3)' }}>
              <Scale className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-wide" style={{ fontFamily: '"Playfair Display", Georgia, serif' }}>Legal AI Platform</h1>
              <p className="text-xs tracking-[0.2em] uppercase" style={{ color: '#64748b' }}>Proof of Concept</p>
            </div>
          </div>
        </div>

        {/* Center — Tagline */}
        <div className="relative z-10 px-12">
          <div className="mb-6">
            <div className="mb-4 h-[2px] w-16" style={{ background: 'linear-gradient(90deg, #64748b, #475569)' }} />
            <h2 className="mb-4 text-4xl font-semibold leading-tight tracking-tight text-white" style={{ fontFamily: '"Playfair Display", Georgia, serif' }}>
              Secure. Fast.
              <span className="block italic" style={{ color: '#64748b' }}>Reliable.</span>
            </h2>
            <p className="max-w-md text-base leading-relaxed" style={{ color: 'rgba(255,255,255,0.55)' }}>
              A demonstration of AI-powered document analysis and legal research.
            </p>
          </div>
        </div>

        {/* Bottom-right decorative circle */}
        <div className="absolute -bottom-20 -right-20 h-64 w-64 rounded-full" style={{ background: 'radial-gradient(circle, rgba(100, 116, 139, 0.06), transparent 70%)' }} />
      </div>

      {/* Right Panel — Login Form */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12" style={{ background: '#f8fafc' }}>
        {/* Mobile logo */}
        <div className="mb-8 flex flex-col items-center lg:hidden">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl" style={{ background: 'linear-gradient(135deg, #64748b, #475569)' }}>
            <Scale className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold" style={{ fontFamily: '"Playfair Display", Georgia, serif', color: '#1A1A1A' }}>Legal AI Platform</h1>
          <p className="mt-1 text-xs tracking-[0.15em] uppercase" style={{ color: '#64748b' }}>Proof of Concept</p>
        </div>

        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h2 className="text-2xl font-semibold" style={{ fontFamily: '"Playfair Display", Georgia, serif', color: '#1A1A1A' }}>
              Welcome back
            </h2>
            <p className="mt-2 text-sm" style={{ color: '#64748b' }}>
              Sign in to access your workspace
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="flex items-center gap-2 rounded-lg px-4 py-3 text-sm" style={{ background: 'rgba(71, 85, 105, 0.08)', border: '1px solid rgba(71, 85, 105, 0.15)', color: '#475569' }}>
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#4A5568' }}>
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="you@jones.law"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-11 rounded-lg border-0 bg-white text-sm shadow-sm ring-1 ring-inset placeholder:text-[#94a3b8] focus-visible:ring-2"
                style={{ color: '#1A1A1A' }}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#4A5568' }}>
                Password
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-11 rounded-lg border-0 bg-white text-sm shadow-sm ring-1 ring-inset placeholder:text-[#94a3b8] focus-visible:ring-2"
                style={{ color: '#1A1A1A' }}
              />
            </div>

            <Button
              type="submit"
              className="w-full h-11 rounded-lg text-white font-medium shadow-lg transition-all duration-200 hover:shadow-xl hover:translate-y-[-1px]"
              style={{ background: 'linear-gradient(135deg, #64748b, #475569)', boxShadow: '0 4px 16px rgba(100, 116, 139, 0.3)' }}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-8 rounded-lg p-4" style={{ background: 'rgba(27, 40, 56, 0.03)', border: '1px solid rgba(27, 40, 56, 0.06)' }}>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider" style={{ color: '#64748b' }}>
              Demo Credentials
            </p>
            <div className="space-y-2 text-xs" style={{ color: '#64748b' }}>
              <div className="flex items-center justify-between rounded-md px-3 py-2 bg-white/60">
                <span className="font-medium" style={{ color: '#4A5568' }}>Admin</span>
                <span className="font-mono text-[11px]">admin@jones.law / admin123</span>
              </div>
              <div className="flex items-center justify-between rounded-md px-3 py-2 bg-white/60">
                <span className="font-medium" style={{ color: '#4A5568' }}>Attorney</span>
                <span className="font-mono text-[11px]">a1@jones.law / attorney123</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
