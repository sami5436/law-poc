"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  FileText,
  MessageSquare,
  LogOut,
  Scale,
  UserCog,
  Link2,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface SidebarProps {
  role: string;
  userName: string;
}

export function Sidebar({ role, userName }: SidebarProps) {
  const pathname = usePathname();

  const adminLinks = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/assignments", label: "Assignments", icon: Link2 },
  ];

  const attorneyLinks = [
    { href: "/attorney", label: "My Clients", icon: Users },
  ];

  const links = role === "admin" ? adminLinks : attorneyLinks;

  return (
    <div className="flex h-screen w-72 flex-col" style={{ background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)' }}>
      {/* Logo */}
      <div className="px-7 py-6">
        <div className="flex items-center gap-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: 'linear-gradient(135deg, #64748b, #475569)', boxShadow: '0 2px 12px rgba(100, 116, 139, 0.25)' }}>
            <Scale className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-wide text-white" style={{ fontFamily: '"Playfair Display", Georgia, serif' }}>Legal AI</h1>
            <p className="text-[10px] uppercase tracking-[0.15em]" style={{ color: '#64748b' }}>Platform POC</p>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="mx-6 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(100, 116, 139, 0.15), transparent)' }} />

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-4 py-5">
        <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.2em]" style={{ color: 'rgba(100, 116, 139, 0.5)' }}>
          {role === "admin" ? "Administration" : "Workspace"}
        </p>
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200",
                isActive
                  ? "text-white shadow-md"
                  : "text-white/40 hover:text-white/80 hover:bg-white/[0.04]"
              )}
              style={isActive ? { 
                background: 'linear-gradient(135deg, rgba(100, 116, 139, 0.15), rgba(71, 85, 105, 0.1))',
                boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                borderLeft: '2px solid #64748b',
              } : {}}
            >
              <Icon className={cn("h-[18px] w-[18px]", isActive ? "text-[#64748b]" : "")} />
              <span className="flex-1">{link.label}</span>
              {isActive && <ChevronRight className="h-3.5 w-3.5 text-[#64748b] opacity-60" />}
            </Link>
          );
        })}
      </nav>

      {/* User section */}
      <div className="p-4">
        <div className="rounded-xl p-4" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.04)' }}>
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl text-xs font-bold text-white" style={{ background: 'linear-gradient(135deg, #475569, #64748b)' }}>
              {userName
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </div>
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-medium text-white">{userName}</p>
              <p className="text-[11px] capitalize" style={{ color: '#64748b' }}>{role}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start rounded-lg text-white/40 hover:text-white/80 hover:bg-white/[0.04] text-xs h-9"
            onClick={() => signOut({ callbackUrl: "/login" })}
          >
            <LogOut className="mr-2 h-3.5 w-3.5" />
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
}
