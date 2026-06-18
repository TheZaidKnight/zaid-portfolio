"use client";
import { useState, useRef, useEffect, FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User, Sparkles, RefreshCw } from "lucide-react";
import SectionHeading from "@/components/ui/SectionHeading";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

function makeWelcomeMessage(): Message[] {
  return [
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi! 👋 I'm Zaid's AI portfolio assistant. I can answer questions about his skills, projects, experience, and more. The RAG backend will be connected soon — for now, feel free to send a message and I'll do my best to help!",
      timestamp: new Date(),
    },
  ];
}

const SUGGESTED_QUESTIONS = [
  "What tech stack does Zaid specialize in?",
  "Tell me about his AI/NLP experience",
  "What's his approach to quality assurance?",
  "Is Zaid available for freelance?",
];

const STUB_RESPONSES: Record<string, string> = {
  default:
    "Great question! The full RAG-powered backend is coming soon. Once connected, I'll be able to answer questions about Zaid's projects, experience, and skills in real-time detail. Stay tuned! 🚀",
  tech: "Zaid specializes in the MERN stack (MongoDB, Express, React, Node.js) paired with TypeScript and Next.js on the frontend. He also has deep experience with AI integration — LangChain, OpenAI APIs, RAG pipelines, and vector databases like Pinecone.",
  ai: "Zaid has worked extensively with LLM-based architectures — building RAG systems, fine-tuning pipelines, and NLP microservices using Python, FastAPI, LangChain, and the OpenAI API. He bridges the gap between ML research and production deployment.",
  qa: "Quality is a first-class concern for Zaid. He uses Cypress for E2E testing, Jest + React Testing Library for units, and Playwright for browser automation. He's also built AI-driven test generation tools to accelerate QA.",
  hire: "Zaid is currently open to opportunities! You can reach him at zaidmasood144@gmail.com or connect on LinkedIn. He's especially interested in roles combining full-stack engineering with AI integration.",
};

function getStubResponse(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("tech") || lower.includes("stack") || lower.includes("mern")) return STUB_RESPONSES.tech;
  if (lower.includes("ai") || lower.includes("nlp") || lower.includes("llm") || lower.includes("langchain")) return STUB_RESPONSES.ai;
  if (lower.includes("qa") || lower.includes("test") || lower.includes("quality")) return STUB_RESPONSES.qa;
  if (lower.includes("hire") || lower.includes("available") || lower.includes("freelance") || lower.includes("contact")) return STUB_RESPONSES.hire;
  return STUB_RESPONSES.default;
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 px-4 py-3">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-2 w-2 rounded-full bg-[var(--cyan)]/60"
          style={{ animation: `typing-dot 1.2s ease-in-out ${i * 0.2}s infinite` }}
        />
      ))}
    </div>
  );
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>(makeWelcomeMessage);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const sendMessage = async (content: string) => {
    if (!content.trim() || isTyping) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: content.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    // Simulate network delay
    await new Promise((r) => setTimeout(r, 1200 + Math.random() * 600));

    const botMsg: Message = {
      id: `bot-${Date.now()}`,
      role: "assistant",
      content: getStubResponse(content),
      timestamp: new Date(),
    };

    setIsTyping(false);
    setMessages((prev) => [...prev, botMsg]);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleReset = () => {
    setMessages(makeWelcomeMessage());
    setIsTyping(false);
    inputRef.current?.focus();
  };

  return (
    <section id="chat" className="relative py-28">
      {/* Background accent */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute left-0 bottom-1/4 h-[500px] w-[500px] opacity-5 rounded-full"
          style={{
            background: "radial-gradient(circle, var(--cyan) 0%, transparent 70%)",
            filter: "blur(60px)",
          }}
        />
      </div>

      <div className="mx-auto max-w-4xl px-6">
        <SectionHeading
          label="AI Assistant"
          title="Chat with My Portfolio"
          subtitle="Ask anything about my skills, projects, or availability. Powered by a RAG pipeline — backend coming soon."
          center
        />

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="glass rounded-2xl overflow-hidden border border-[var(--border)] shadow-[0_0_80px_rgba(0,212,255,0.04)]"
        >
          {/* Chat Header */}
          <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface-2)]/50 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--cyan)]/20 to-[var(--violet)]/20 border border-[var(--cyan)]/30">
                <Bot size={18} className="text-[var(--cyan)]" />
                <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--surface)] bg-emerald-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">Portfolio AI</p>
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <p className="font-mono text-[10px] text-[var(--text-muted)]">RAG Backend — Coming Soon</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--cyan)]/20 bg-[var(--cyan)]/8 px-2.5 py-1 font-mono text-[10px] text-[var(--cyan)]">
                <Sparkles size={10} />
                AI READY
              </span>
              <button
                onClick={handleReset}
                title="Reset conversation"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-active)] transition-all duration-200"
              >
                <RefreshCw size={14} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex h-[420px] flex-col gap-4 overflow-y-auto p-6 scrollbar-thin">
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 16, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className={`flex items-end gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
                >
                  {/* Avatar */}
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs ${
                      msg.role === "assistant"
                        ? "border-[var(--cyan)]/30 bg-[var(--cyan)]/10 text-[var(--cyan)]"
                        : "border-violet-500/30 bg-violet-500/10 text-violet-400"
                    }`}
                  >
                    {msg.role === "assistant" ? <Bot size={14} /> : <User size={14} />}
                  </div>

                  {/* Bubble */}
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === "assistant"
                        ? "rounded-bl-sm bg-[var(--surface-2)] text-[var(--text-primary)] border border-[var(--border)]"
                        : "rounded-br-sm bg-gradient-to-br from-[var(--cyan)]/20 to-[var(--violet)]/20 border border-[var(--cyan)]/25 text-[var(--text-primary)]"
                    }`}
                  >
                    {msg.content}
                    <p
                      suppressHydrationWarning
                      className={`mt-1.5 font-mono text-[10px] ${
                        msg.role === "assistant" ? "text-[var(--text-muted)]" : "text-[var(--cyan)]/50 text-right"
                      }`}
                    >
                      {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Typing indicator */}
            <AnimatePresence>
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  className="flex items-end gap-3"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--cyan)]/30 bg-[var(--cyan)]/10 text-[var(--cyan)]">
                    <Bot size={14} />
                  </div>
                  <div className="rounded-2xl rounded-bl-sm bg-[var(--surface-2)] border border-[var(--border)]">
                    <TypingIndicator />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Questions */}
          {messages.length <= 1 && (
            <div className="border-t border-[var(--border)] px-6 py-3">
              <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Suggested
              </p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => sendMessage(q)}
                    className="rounded-full border border-[var(--border)] bg-white/3 px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:border-[var(--border-active)] hover:text-[var(--cyan)] transition-all duration-200"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-[var(--border)] bg-[var(--surface-2)]/30 p-4"
          >
            <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 focus-within:border-[var(--border-active)] focus-within:shadow-[0_0_20px_var(--cyan-dim)] transition-all duration-300">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about skills, projects, availability…"
                disabled={isTyping}
                className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-all duration-200 ${
                  input.trim() && !isTyping
                    ? "bg-gradient-to-br from-[var(--cyan)] to-[var(--violet)] text-white shadow-[0_0_16px_var(--cyan-glow)] hover:scale-105"
                    : "border border-[var(--border)] text-[var(--text-muted)] cursor-not-allowed"
                }`}
              >
                <Send size={14} />
              </button>
            </div>
            <p className="mt-2 text-center font-mono text-[10px] text-[var(--text-muted)]">
              Full RAG backend integration coming soon · Responses are currently stubbed
            </p>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
