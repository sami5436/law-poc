"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Send,
  User,
  FileText,
  Loader2,
  Sparkles,
  Scale,
  Plus,
  Clock,
  MessageSquare,
  ChevronRight,
  Trash2,
} from "lucide-react";

interface Source {
  fileName: string;
  excerpt: string;
  similarity: number;
}

interface Message {
  id?: number;
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
  created_at?: string;
}

interface ChatSession {
  id: number;
  created_at: string;
  message_count: number;
  title: string;
}

interface ChatInterfaceProps {
  clientId: string;
  clientName: string;
}

export function ChatInterface({ clientId, clientName }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [isLoadingSessions, setIsLoadingSessions] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Fetch all sessions for this client
  const fetchSessions = useCallback(async () => {
    try {
      const res = await fetch(`/api/chat/sessions?clientId=${clientId}`);
      if (res.ok) {
        const data = await res.json();
        setSessions(data);
      }
    } catch (error) {
      console.error("Error fetching sessions:", error);
    } finally {
      setIsLoadingSessions(false);
    }
  }, [clientId]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  // Load messages for a specific session
  const loadSession = useCallback(
    async (sid: number) => {
      setSessionId(sid);
      setMessages([]);

      try {
        const res = await fetch(
          `/api/chat/sessions/${sid}/messages`
        );
        if (res.ok) {
          const data = await res.json();
          setMessages(
            data.map(
              (m: {
                id: number;
                role: "user" | "assistant";
                content: string;
                sources: Source[] | null;
                created_at: string;
              }) => ({
                id: m.id,
                role: m.role,
                content: m.content,
                sources: m.sources || undefined,
                created_at: m.created_at,
              })
            )
          );
        }
      } catch (error) {
        console.error("Error loading session:", error);
      }
    },
    []
  );

  // Start a new chat
  const startNewChat = () => {
    setSessionId(null);
    setMessages([]);
    if (textareaRef.current) textareaRef.current.focus();
  };

  const deleteSession = async (e: React.MouseEvent, sid: number) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/chat/sessions/${sid}`, {
        method: "DELETE",
      });
      if (res.ok) {
        if (sessionId === sid) {
          setSessionId(null);
          setMessages([]);
        }
        fetchSessions();
      } else {
        console.error("Failed to delete session");
      }
    } catch (error) {
      console.error("Error deleting session:", error);
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage,
          clientId,
          sessionId,
        }),
      });

      if (!response.ok) throw new Error("Chat request failed");

      const newSessionId = response.headers.get("X-Chat-Session-Id");
      if (newSessionId) {
        const parsedId = parseInt(newSessionId);
        setSessionId(parsedId);
        // Refresh sessions list to show the new session
        fetchSessions();
      }

      let sources: Source[] = [];
      const sourcesHeader = response.headers.get("X-Sources");
      if (sourcesHeader) {
        try {
          sources = JSON.parse(decodeURIComponent(sourcesHeader));
        } catch {
          // ignore
        }
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantContent = "";

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "", sources },
      ]);

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const text = decoder.decode(value, { stream: true });
          const lines = text.split("\n").filter((l) => l.startsWith("data: "));

          for (const line of lines) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.token) {
                assistantContent += data.token;
                setMessages((prev) => {
                  const updated = [...prev];
                  updated[updated.length - 1] = {
                    role: "assistant",
                    content: assistantContent,
                    sources,
                  };
                  return updated;
                });
              }
            } catch {
              // skip
            }
          }
        }
      }

      // Refresh sessions after response completes
      fetchSessions();
    } catch (error) {
      console.error("Chat error:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Sorry, I encountered an error processing your request. Please make sure Ollama is running and try again.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHrs = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHrs < 24) return `${diffHrs}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString();
  };

  return (
    <div
      className="flex h-[calc(100vh-13rem)] rounded-2xl overflow-hidden"
      style={{
        background: "#f8fafc",
        border: "1px solid #e2e8f0",
        boxShadow:
          "0 1px 3px rgba(26,26,26,0.04), 0 4px 16px rgba(26,26,26,0.04)",
      }}
    >
      {/* Session Sidebar */}
      <div
        className="flex w-72 flex-col shrink-0"
        style={{ borderRight: "1px solid #e2e8f0", background: "rgba(248, 250, 252, 0.5)" }}
      >
        {/* Sidebar header */}
        <div
          className="flex items-center justify-between px-4 py-3.5"
          style={{ borderBottom: "1px solid #e2e8f0" }}
        >
          <div className="flex items-center gap-2">
            <MessageSquare
              className="h-4 w-4"
              style={{ color: "#64748b" }}
            />
            <span
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: "#64748b" }}
            >
              Conversations
            </span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 rounded-lg"
            onClick={startNewChat}
            title="New conversation"
          >
            <Plus className="h-3.5 w-3.5" style={{ color: "#64748b" }} />
          </Button>
        </div>

        {/* New Chat button */}
        <div className="px-3 pt-3">
          <button
            onClick={startNewChat}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150"
            style={{
              background:
                sessionId === null
                  ? "linear-gradient(135deg, rgba(100, 116, 139, 0.12), rgba(71, 85, 105, 0.08))"
                  : "transparent",
              color: sessionId === null ? "#1A1A1A" : "#64748b",
              border:
                sessionId === null
                  ? "1px solid rgba(100, 116, 139, 0.2)"
                  : "1px solid transparent",
            }}
          >
            <div
              className="flex h-7 w-7 items-center justify-center rounded-lg"
              style={{
                background: "linear-gradient(135deg, #64748b, #475569)",
              }}
            >
              <Plus className="h-3.5 w-3.5 text-white" />
            </div>
            <span>New Chat</span>
          </button>
        </div>

        {/* Session list */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
          {isLoadingSessions ? (
            <div className="flex items-center justify-center py-8">
              <Loader2
                className="h-5 w-5 animate-spin"
                style={{ color: "#64748b" }}
              />
            </div>
          ) : sessions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <MessageSquare
                className="mb-2 h-6 w-6"
                style={{ color: "#e2e8f0" }}
              />
              <p className="text-xs" style={{ color: "#64748b" }}>
                No conversations yet
              </p>
            </div>
          ) : (
            sessions.map((s) => (
              <button
                key={s.id}
                onClick={() => loadSession(s.id)}
                className="group flex w-full cursor-pointer items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition-all duration-150"
                style={{
                  background:
                    sessionId === s.id
                      ? "rgba(100, 116, 139, 0.08)"
                      : "transparent",
                  border:
                    sessionId === s.id
                      ? "1px solid rgba(100, 116, 139, 0.15)"
                      : "1px solid transparent",
                }}
                onMouseEnter={(e) => {
                  if (sessionId !== s.id)
                    e.currentTarget.style.background =
                      "rgba(248, 250, 252, 0.8)";
                }}
                onMouseLeave={(e) => {
                  if (sessionId !== s.id)
                    e.currentTarget.style.background = "transparent";
                }}
              >
                <MessageSquare
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  style={{
                    color:
                      sessionId === s.id ? "#64748b" : "#94a3b8",
                  }}
                />
                <div className="min-w-0 flex-1">
                  <p
                    className="truncate text-sm font-medium leading-snug"
                    style={{
                      color:
                        sessionId === s.id ? "#1A1A1A" : "#4A5568",
                    }}
                  >
                    {s.title}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <span
                      className="text-[10px]"
                      style={{ color: "#94a3b8" }}
                    >
                      {formatDate(s.created_at)}
                    </span>
                    <span
                      className="text-[10px]"
                      style={{ color: "#94a3b8" }}
                    >
                      · {s.message_count} msgs
                    </span>
                  </div>
                </div>
                {sessionId === s.id && (
                  <ChevronRight
                    className="mt-0.5 h-3 w-3 shrink-0"
                    style={{ color: "#64748b", opacity: 0.5 }}
                  />
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  className="mt-0.5 h-6 w-6 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ color: "#475569" }}
                  onClick={(e) => deleteSession(e, s.id)}
                  title="Delete Chat"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Chat header */}
        <div
          className="flex items-center gap-3 px-5 py-4"
          style={{ borderBottom: "1px solid #e2e8f0" }}
        >
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl"
            style={{
              background: "linear-gradient(135deg, #64748b, #475569)",
            }}
          >
            <Scale className="h-4 w-4 text-white" />
          </div>
          <div>
            <h3
              className="text-sm font-semibold"
              style={{
                fontFamily: '"Playfair Display", Georgia, serif',
                color: "#1A1A1A",
              }}
            >
              Legal AI Assistant
            </h3>
            <p className="text-[11px]" style={{ color: "#64748b" }}>
              Scoped to {clientName}&apos;s documents
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {isLoading && (
              <div
                className="flex items-center gap-2 rounded-lg px-3 py-1.5 animate-pulse"
                style={{
                  background: "rgba(100, 116, 139, 0.08)",
                  border: "1px solid rgba(100, 116, 139, 0.12)",
                }}
              >
                <Sparkles className="h-3 w-3" style={{ color: "#64748b" }} />
                <span
                  className="text-[11px] font-medium"
                  style={{ color: "#64748b" }}
                >
                  Retrieving & Analyzing...
                </span>
              </div>
            )}
            {/* LangGraph badge */}
            <div
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5"
              style={{
                background: "rgba(27, 40, 56, 0.04)",
                border: "1px solid #e2e8f0",
              }}
            >
              <div
                className="h-1.5 w-1.5 rounded-full animate-glow"
                style={{ background: "#10B981" }}
              />
              <span
                className="text-[10px] font-medium"
                style={{ color: "#64748b" }}
              >
                LangGraph RAG
              </span>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-5 space-y-5"
        >
          {messages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div
                className="mb-5 flex h-20 w-20 items-center justify-center rounded-2xl"
                style={{
                  background: "rgba(100, 116, 139, 0.06)",
                  border: "1px solid rgba(100, 116, 139, 0.1)",
                }}
              >
                <Scale className="h-9 w-9" style={{ color: "#64748b" }} />
              </div>
              <h3
                className="mb-1.5 text-xl font-semibold"
                style={{
                  fontFamily: '"Playfair Display", Georgia, serif',
                  color: "#1A1A1A",
                }}
              >
                Legal AI Assistant
              </h3>
              <p
                className="max-w-sm text-sm leading-relaxed"
                style={{ color: "#64748b" }}
              >
                Ask questions about {clientName}&apos;s documents. I&apos;ll
                search through the uploaded files, grade relevance, and provide
                cited answers.
              </p>
              <div
                className="mt-4 flex items-center gap-2 rounded-lg px-3 py-1.5"
                style={{
                  background: "rgba(27, 40, 56, 0.03)",
                  border: "1px solid #e2e8f0",
                }}
              >
                <span className="text-[10px] font-medium" style={{ color: "#64748b" }}>
                  Powered by LangGraph: Retrieve → Grade → Generate
                </span>
              </div>
              <div
                className="mt-6 h-[2px] w-12 rounded-full"
                style={{
                  background: "linear-gradient(90deg, #64748b, #475569)",
                }}
              />
            </div>
          )}

          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex gap-3 animate-fadein ${
                message.role === "user" ? "justify-end" : ""
              }`}
            >
              {message.role === "assistant" && (
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                  style={{
                    background:
                      "linear-gradient(135deg, #64748b, #475569)",
                  }}
                >
                  <Scale className="h-3.5 w-3.5 text-white" />
                </div>
              )}

              <div
                className={`max-w-[75%] space-y-2 ${
                  message.role === "user" ? "order-first" : ""
                }`}
              >
                <div
                  className="rounded-2xl px-4 py-3 text-sm leading-relaxed"
                  style={
                    message.role === "user"
                      ? {
                          background:
                            "linear-gradient(135deg, #0f172a, #1e293b)",
                          color: "#fff",
                        }
                      : {
                          background: "rgba(248, 250, 252, 0.8)",
                          color: "#2C2C2C",
                          border: "1px solid #e2e8f0",
                        }
                  }
                >
                  {message.content ? (
                    <div className="prose-chat">
                      <ReactMarkdown
                        components={{
                          p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                          strong: ({ children }) => <strong className="font-semibold" style={{ color: message.role === 'user' ? '#fff' : '#1A1A1A' }}>{children}</strong>,
                          em: ({ children }) => <em className="italic">{children}</em>,
                          ul: ({ children }) => <ul className="mb-2 ml-4 list-disc space-y-1 last:mb-0">{children}</ul>,
                          ol: ({ children }) => <ol className="mb-2 ml-4 list-decimal space-y-1 last:mb-0">{children}</ol>,
                          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                          h1: ({ children }) => <h1 className="mb-2 text-base font-bold" style={{ fontFamily: '"Playfair Display", Georgia, serif' }}>{children}</h1>,
                          h2: ({ children }) => <h2 className="mb-2 text-sm font-bold" style={{ fontFamily: '"Playfair Display", Georgia, serif' }}>{children}</h2>,
                          h3: ({ children }) => <h3 className="mb-1.5 text-sm font-semibold">{children}</h3>,
                          code: ({ children, className }) => {
                            const isInline = !className;
                            return isInline ? (
                              <code className="rounded px-1.5 py-0.5 text-xs font-mono" style={{ background: message.role === 'user' ? 'rgba(255,255,255,0.15)' : 'rgba(27,40,56,0.06)' }}>{children}</code>
                            ) : (
                              <code className={className}>{children}</code>
                            );
                          },
                          pre: ({ children }) => <pre className="my-2 overflow-x-auto rounded-lg p-3 text-xs font-mono" style={{ background: message.role === 'user' ? 'rgba(0,0,0,0.2)' : 'rgba(27,40,56,0.04)', border: '1px solid rgba(27,40,56,0.08)' }}>{children}</pre>,
                          blockquote: ({ children }) => <blockquote className="my-2 border-l-2 pl-3 italic" style={{ borderColor: '#64748b', color: '#64748b' }}>{children}</blockquote>,
                          a: ({ children, href }) => <a href={href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2" style={{ color: message.role === 'user' ? '#64748b' : '#475569' }}>{children}</a>,
                          hr: () => <hr className="my-3" style={{ borderColor: '#e2e8f0' }} />,
                        }}
                      >
                        {message.content}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      style={{ color: "#64748b" }}
                    />
                  )}
                </div>

                {/* Source citations — already deduplicated by LangGraph */}
                {message.role === "assistant" &&
                  message.sources &&
                  message.sources.length > 0 &&
                  message.content && (
                    <div className="space-y-1.5">
                      <p
                        className="text-[10px] font-semibold uppercase tracking-wider"
                        style={{ color: "#64748b" }}
                      >
                        Sources ({message.sources.length} documents)
                      </p>
                      {message.sources.map((source, si) => (
                        <div
                          key={si}
                          className="flex items-start gap-2 rounded-xl p-3"
                          style={{
                            background: "rgba(248, 250, 252, 0.6)",
                            border: "1px solid #e2e8f0",
                          }}
                        >
                          <FileText
                            className="mt-0.5 h-3.5 w-3.5 shrink-0"
                            style={{ color: "#475569" }}
                          />
                          <div className="min-w-0">
                            <p
                              className="text-xs font-medium"
                              style={{ color: "#1A1A1A" }}
                            >
                              {source.fileName}
                            </p>
                            <p
                              className="mt-0.5 text-xs line-clamp-2"
                              style={{ color: "#64748b" }}
                            >
                              {source.excerpt}
                            </p>
                          </div>
                          <span
                            className="ml-auto shrink-0 rounded-lg px-2 py-0.5 text-[10px] font-semibold"
                            style={{
                              background: "rgba(100, 116, 139, 0.08)",
                              color: "#475569",
                              border:
                                "1px solid rgba(100, 116, 139, 0.12)",
                            }}
                          >
                            {Math.round(source.similarity * 100)}%
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
              </div>

              {message.role === "user" && (
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                  style={{
                    background:
                      "linear-gradient(135deg, #0f172a, #1e293b)",
                  }}
                >
                  <User className="h-3.5 w-3.5 text-white" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="p-4" style={{ borderTop: "1px solid #e2e8f0" }}>
          <form onSubmit={handleSubmit} className="flex gap-3">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question about the documents..."
              className="min-h-[44px] max-h-32 resize-none rounded-xl border-0 bg-white shadow-sm ring-1 ring-inset ring-[#e2e8f0] placeholder:text-[#94a3b8] focus-visible:ring-2 focus-visible:ring-[#64748b]"
              rows={1}
              disabled={isLoading}
            />
            <Button
              type="submit"
              size="icon"
              disabled={!input.trim() || isLoading}
              className="h-11 w-11 shrink-0 rounded-xl text-white transition-all duration-200 hover:translate-y-[-1px]"
              style={{
                background: "linear-gradient(135deg, #64748b, #475569)",
                boxShadow: "0 2px 12px rgba(100, 116, 139, 0.25)",
              }}
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
