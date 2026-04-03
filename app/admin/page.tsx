"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Users,
  UserPlus,
  Link2,
  Shield,
  Briefcase,
  User,
  Loader2,
  CheckCircle2,
  Scale,
  TrendingUp,
} from "lucide-react";

interface UserProfile {
  id: number;
  name: string;
  email: string;
  role: string;
  created_at: string;
}

interface Assignment {
  id: number;
  client_id: number;
  attorney_id: number;
  client_name: string;
  client_email: string;
  attorney_name: string;
  attorney_email: string;
}

export default function AdminPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [isLoadingAssignments, setIsLoadingAssignments] = useState(true);

  // Create user form state
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "",
  });
  const [isCreatingUser, setIsCreatingUser] = useState(false);
  const [userSuccess, setUserSuccess] = useState(false);

  // Assignment form state
  const [assignClientId, setAssignClientId] = useState("");
  const [assignAttorneyId, setAssignAttorneyId] = useState("");
  const [isAssigning, setIsAssigning] = useState(false);
  const [assignSuccess, setAssignSuccess] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      setUsers(data);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setIsLoadingUsers(false);
    }
  }, []);

  const fetchAssignments = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/assignments");
      const data = await res.json();
      setAssignments(data);
    } catch (error) {
      console.error("Error fetching assignments:", error);
    } finally {
      setIsLoadingAssignments(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
    fetchAssignments();
  }, [fetchUsers, fetchAssignments]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreatingUser(true);
    setUserSuccess(false);

    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser),
      });

      if (res.ok) {
        setNewUser({ name: "", email: "", password: "", role: "" });
        setUserSuccess(true);
        fetchUsers();
        setTimeout(() => setUserSuccess(false), 3000);
      }
    } catch (error) {
      console.error("Error creating user:", error);
    } finally {
      setIsCreatingUser(false);
    }
  };

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAssigning(true);
    setAssignSuccess(false);

    try {
      const res = await fetch("/api/admin/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId: parseInt(assignClientId),
          attorneyId: parseInt(assignAttorneyId),
        }),
      });

      if (res.ok) {
        setAssignClientId("");
        setAssignAttorneyId("");
        setAssignSuccess(true);
        fetchAssignments();
        setTimeout(() => setAssignSuccess(false), 3000);
      }
    } catch (error) {
      console.error("Error creating assignment:", error);
    } finally {
      setIsAssigning(false);
    }
  };

  const roleIcons: Record<string, React.ReactNode> = {
    admin: <Shield className="h-3.5 w-3.5" />,
    attorney: <Briefcase className="h-3.5 w-3.5" />,
    client: <User className="h-3.5 w-3.5" />,
  };

  const roleColors: Record<string, { bg: string; text: string; border: string }> = {
    admin: { bg: "rgba(100, 116, 139, 0.1)", text: "#475569", border: "rgba(100, 116, 139, 0.2)" },
    attorney: { bg: "rgba(71, 85, 105, 0.08)", text: "#475569", border: "rgba(71, 85, 105, 0.15)" },
    client: { bg: "rgba(74, 85, 104, 0.06)", text: "#4A5568", border: "rgba(74, 85, 104, 0.12)" },
  };

  return (
    <div className="p-8 animate-fadein">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="h-[2px] w-8 rounded-full" style={{ background: 'linear-gradient(90deg, #64748b, #475569)' }} />
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: '#64748b' }}>Administration</p>
        </div>
        <h1 className="text-3xl font-bold" style={{ fontFamily: '"Playfair Display", Georgia, serif', color: '#1A1A1A' }}>
          Dashboard
        </h1>
        <p className="mt-1 text-sm" style={{ color: '#64748b' }}>
          Manage users and client-attorney assignments
        </p>
      </div>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
        {[
          { icon: Users, label: "Total Users", value: users.length, gradient: "linear-gradient(135deg, #64748b, #94a3b8)" },
          { icon: Link2, label: "Assignments", value: assignments.length, gradient: "linear-gradient(135deg, #475569, #94a3b8)" },
          { icon: Briefcase, label: "Attorneys", value: users.filter(u => u.role === "attorney").length, gradient: "linear-gradient(135deg, #0f172a, #1e293b)" },
        ].map((stat, i) => (
          <div
            key={i}
            className="group relative overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:translate-y-[-2px] stagger-item"
            style={{ background: '#f8fafc', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(26,26,26,0.04), 0 4px 16px rgba(26,26,26,0.04)' }}
          >
            <div className="absolute top-0 right-0 h-20 w-20 rounded-bl-[40px] opacity-[0.04]" style={{ background: stat.gradient }} />
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl shadow-sm" style={{ background: stat.gradient }}>
                <stat.icon className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-3xl font-bold" style={{ fontFamily: '"Playfair Display", Georgia, serif', color: '#1A1A1A' }}>
                  {stat.value}
                </p>
                <p className="text-xs font-medium uppercase tracking-wider" style={{ color: '#64748b' }}>{stat.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Users Table */}
        <div className="xl:col-span-2 rounded-2xl overflow-hidden" style={{ background: '#f8fafc', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(26,26,26,0.04)' }}>
          <div className="flex items-center gap-3 px-6 py-5" style={{ borderBottom: '1px solid #e2e8f0' }}>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: 'rgba(100, 116, 139, 0.1)' }}>
              <Users className="h-4 w-4" style={{ color: '#64748b' }} />
            </div>
            <div>
              <h3 className="text-base font-semibold" style={{ fontFamily: '"Playfair Display", Georgia, serif', color: '#1A1A1A' }}>All Users</h3>
              <p className="text-xs" style={{ color: '#64748b' }}>Manage user accounts across the platform</p>
            </div>
          </div>
          <div className="p-6">
            {isLoadingUsers ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin" style={{ color: '#64748b' }} />
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl" style={{ border: '1px solid #e2e8f0' }}>
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ background: 'rgba(248, 250, 252, 0.8)', borderBottom: '1px solid #e2e8f0' }}>
                      <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#64748b' }}>
                        Name
                      </th>
                      <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#64748b' }}>
                        Email
                      </th>
                      <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#64748b' }}>
                        Role
                      </th>
                      <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#64748b' }}>
                        Created
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user, idx) => (
                      <tr
                        key={user.id}
                        className="transition-colors duration-150 stagger-item"
                        style={{ borderBottom: idx < users.length - 1 ? '1px solid #e2e8f0' : 'none' }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(248, 250, 252, 0.5)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg text-[10px] font-bold text-white" style={{ background: 'linear-gradient(135deg, #475569, #64748b)' }}>
                              {user.name.split(" ").map(n => n[0]).join("")}
                            </div>
                            <span className="font-medium" style={{ color: '#1A1A1A' }}>{user.name}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4" style={{ color: '#64748b' }}>
                          {user.email}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold capitalize"
                            style={{
                              background: roleColors[user.role]?.bg || roleColors.client.bg,
                              color: roleColors[user.role]?.text || roleColors.client.text,
                              border: `1px solid ${roleColors[user.role]?.border || roleColors.client.border}`,
                            }}
                          >
                            {roleIcons[user.role]}
                            {user.role}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-xs" style={{ color: '#64748b' }}>
                          {new Date(user.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Create User Form */}
        <div className="rounded-2xl overflow-hidden" style={{ background: '#f8fafc', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(26,26,26,0.04)' }}>
          <div className="flex items-center gap-3 px-6 py-5" style={{ borderBottom: '1px solid #e2e8f0' }}>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: 'rgba(71, 85, 105, 0.08)' }}>
              <UserPlus className="h-4 w-4" style={{ color: '#475569' }} />
            </div>
            <div>
              <h3 className="text-base font-semibold" style={{ fontFamily: '"Playfair Display", Georgia, serif', color: '#1A1A1A' }}>Create User</h3>
              <p className="text-xs" style={{ color: '#64748b' }}>Add a new user to the platform</p>
            </div>
          </div>
          <div className="p-6">
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#4A5568' }}>Full Name</Label>
                <Input
                  id="name"
                  placeholder="John Doe"
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  required
                  className="h-10 rounded-lg border-0 bg-white shadow-sm ring-1 ring-inset ring-[#e2e8f0]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="newEmail" className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#4A5568' }}>Email</Label>
                <Input
                  id="newEmail"
                  type="email"
                  placeholder="john@jones.law"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  required
                  className="h-10 rounded-lg border-0 bg-white shadow-sm ring-1 ring-inset ring-[#e2e8f0]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="newPassword" className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#4A5568' }}>Password</Label>
                <Input
                  id="newPassword"
                  type="password"
                  placeholder="••••••••"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  required
                  className="h-10 rounded-lg border-0 bg-white shadow-sm ring-1 ring-inset ring-[#e2e8f0]"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#4A5568' }}>Role</Label>
                <Select
                  value={newUser.role}
                  onValueChange={(val) => setNewUser({ ...newUser, role: val })}
                >
                  <SelectTrigger className="h-10 rounded-lg border-0 bg-white shadow-sm ring-1 ring-inset ring-[#e2e8f0]">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="attorney">Attorney</SelectItem>
                    <SelectItem value="client">Client</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {userSuccess && (
                <div className="flex items-center gap-2 rounded-lg p-3 text-sm" style={{ background: 'rgba(16, 185, 129, 0.06)', border: '1px solid rgba(16, 185, 129, 0.12)', color: '#059669' }}>
                  <CheckCircle2 className="h-4 w-4" />
                  User created successfully!
                </div>
              )}

              <Button
                type="submit"
                className="w-full h-10 rounded-lg text-white font-medium transition-all duration-200 hover:translate-y-[-1px]"
                style={{ background: 'linear-gradient(135deg, #64748b, #475569)', boxShadow: '0 2px 12px rgba(100, 116, 139, 0.25)' }}
                disabled={isCreatingUser}
              >
                {isCreatingUser ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <UserPlus className="mr-2 h-4 w-4" />
                )}
                Create User
              </Button>
            </form>
          </div>
        </div>

        {/* Assignment Form + List */}
        <div className="rounded-2xl overflow-hidden" style={{ background: '#f8fafc', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(26,26,26,0.04)' }}>
          <div className="flex items-center gap-3 px-6 py-5" style={{ borderBottom: '1px solid #e2e8f0' }}>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: 'rgba(27, 40, 56, 0.06)' }}>
              <Link2 className="h-4 w-4" style={{ color: '#0f172a' }} />
            </div>
            <div>
              <h3 className="text-base font-semibold" style={{ fontFamily: '"Playfair Display", Georgia, serif', color: '#1A1A1A' }}>Assignments</h3>
              <p className="text-xs" style={{ color: '#64748b' }}>Assign clients to attorneys</p>
            </div>
          </div>
          <div className="p-6 space-y-6">
            <form onSubmit={handleAssign} className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#4A5568' }}>Client</Label>
                <Select value={assignClientId} onValueChange={setAssignClientId}>
                  <SelectTrigger className="h-10 rounded-lg border-0 bg-white shadow-sm ring-1 ring-inset ring-[#e2e8f0]">
                    <SelectValue placeholder="Select client" />
                  </SelectTrigger>
                  <SelectContent>
                    {users
                      .filter((u) => u.role === "client")
                      .map((u) => (
                        <SelectItem key={u.id} value={String(u.id)}>
                          {u.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#4A5568' }}>Attorney</Label>
                <Select value={assignAttorneyId} onValueChange={setAssignAttorneyId}>
                  <SelectTrigger className="h-10 rounded-lg border-0 bg-white shadow-sm ring-1 ring-inset ring-[#e2e8f0]">
                    <SelectValue placeholder="Select attorney" />
                  </SelectTrigger>
                  <SelectContent>
                    {users
                      .filter((u) => u.role === "attorney")
                      .map((u) => (
                        <SelectItem key={u.id} value={String(u.id)}>
                          {u.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              {assignSuccess && (
                <div className="flex items-center gap-2 rounded-lg p-3 text-sm" style={{ background: 'rgba(16, 185, 129, 0.06)', border: '1px solid rgba(16, 185, 129, 0.12)', color: '#059669' }}>
                  <CheckCircle2 className="h-4 w-4" />
                  Assignment created!
                </div>
              )}

              <Button
                type="submit"
                className="w-full h-10 rounded-lg text-white font-medium transition-all duration-200 hover:translate-y-[-1px]"
                style={{ background: 'linear-gradient(135deg, #0f172a, #1e293b)', boxShadow: '0 2px 12px rgba(27, 40, 56, 0.2)' }}
                disabled={isAssigning}
              >
                {isAssigning ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Link2 className="mr-2 h-4 w-4" />
                )}
                Create Assignment
              </Button>
            </form>

            {/* Assignment list */}
            {isLoadingAssignments ? (
              <div className="flex justify-center py-4">
                <Loader2 className="h-5 w-5 animate-spin" style={{ color: '#64748b' }} />
              </div>
            ) : (
              <div className="space-y-2">
                {assignments.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between rounded-xl p-3.5 transition-colors duration-150"
                    style={{ background: 'rgba(248, 250, 252, 0.6)', border: '1px solid #e2e8f0' }}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg" style={{ background: 'rgba(74, 85, 104, 0.06)' }}>
                        <User className="h-3.5 w-3.5" style={{ color: '#4A5568' }} />
                      </div>
                      <span className="text-sm font-medium" style={{ color: '#1A1A1A' }}>
                        {a.client_name}
                      </span>
                    </div>
                    <div className="flex h-5 w-5 items-center justify-center rounded-full" style={{ background: 'linear-gradient(135deg, #64748b, #475569)' }}>
                      <span className="text-[9px] text-white font-bold">→</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg" style={{ background: 'rgba(71, 85, 105, 0.06)' }}>
                        <Briefcase className="h-3.5 w-3.5" style={{ color: '#475569' }} />
                      </div>
                      <span className="text-sm font-medium" style={{ color: '#1A1A1A' }}>
                        {a.attorney_name}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
