"use client";
import { useState, useRef, useEffect, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User, Sparkles, RefreshCw } from "lucide-react";
import SectionHeading from "@/components/ui/SectionHeading";
import { profile } from "@/data/profile";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const messageId = (sender: string) => `${sender}-${Date.now()}`;

function makeWelcomeMessage(): Message[] {
  return [
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi! 👋 I'm Zaid's AI portfolio assistant. Ask me about his skills, projects, experience or availability. My answers come straight from this portfolio.",
      timestamp: new Date(),
    },
  ];
}

const SUGGESTED_QUESTIONS = [
  "What tech stack does Zaid specialize in?",
  "Tell me about his AI/NLP experience",
  "What did he build for DocIntel?",
  "What's his approach to quality assurance?",
  "How can I contact him about a role?",
];

/** Matches the server's limit on a single question. */
const MAX_QUESTION = 500;
const CONNECTION_ERROR = `I couldn't reach the server. Please try again, or email ${
  profile.name
} using the links below.`;

/** Asks the chat API and reports the answer as it grows. */
async function streamReply(
  history: Pick<Message, "role" | "content">[],
  signal: AbortSignal,
  onText: (text: string) => void
) {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: history }),
    signal,
  });
  if (!response.ok || !response.body) {
    const { error } = await response.json().catch(() => ({ error: null }));
    onText(error ?? CONNECTION_ERROR);
    return;
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    text += decoder.decode(value, { stream: true });
    onText(text);
  }
}

/** Renders the little formatting answers use: bold text, links and email addresses. */
function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|https?:\/\/[^\s)]*[^\s).,;:!?]|[\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g);
  return parts.map((part, i) => {
    if (i % 2 === 0) return part;
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const isEmail = !part.startsWith("http");
    return (
      <a
        key={i}
        href={isEmail ? `mailto:${part}` : part}
        target={isEmail ? undefined : "_blank"}
        rel="noopener noreferrer"
        className="break-words text-[var(--cyan)] underline underline-offset-2"
      >
        {part}
      </a>
    );
  });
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

// Form-filler extensions stamp attributes such as fdprocessedid on fields before React loads,
// so the server-rendered buttons and inputs here (and in Navbar) set suppressHydrationWarning.
export default function Chat() {
  const [messages, setMessages] = useState<Message[]>(makeWelcomeMessage);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  // Follow the conversation inside its own box, without moving the page.
  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, isTyping]);

  const sendMessage = async (content: string) => {
    if (!content.trim() || isTyping) return;

    const userMsg: Message = {
      id: messageId("user"),
      role: "user",
      content: content.trim(),
      timestamp: new Date(),
    };
    const reply: Message = { id: messageId("bot"), role: "assistant", content: "", timestamp: new Date() };
    const history = [...messages.filter(({ id }) => id !== "welcome"), userMsg].map(
      ({ role, content }) => ({ role, content })
    );

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    const controller = new AbortController();
    request.current = controller;
    const showReply = (text: string) => {
      if (controller.signal.aborted) return;
      setMessages((prev) => [...prev.filter(({ id }) => id !== reply.id), { ...reply, content: text }]);
    };
    try {
      await streamReply(history, controller.signal, showReply);
    } catch {
      showReply(CONNECTION_ERROR);
    } finally {
      if (request.current === controller) setIsTyping(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleReset = () => {
    request.current?.abort();
    request.current = null;
    setMessages(makeWelcomeMessage());
    setIsTyping(false);
    inputRef.current?.focus();
  };

  // Dots show until the first words arrive.
  const waiting = isTyping && messages.at(-1)?.role === "user";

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
          subtitle="Ask anything about my skills, projects, or availability. Answers are generated from the data on this site."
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
                  <p className="font-mono text-[10px] text-[var(--text-muted)]">RAG over this portfolio · Gemini</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--cyan)]/20 bg-[var(--cyan)]/8 px-2.5 py-1 font-mono text-[10px] text-[var(--cyan)]">
                <Sparkles size={10} />
                AI READY
              </span>
              <button
                suppressHydrationWarning
                onClick={handleReset}
                title="Reset conversation"
                aria-label="Reset conversation"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-active)] transition-all duration-200"
              >
                <RefreshCw size={14} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={listRef}
            role="log"
            aria-busy={isTyping}
            className="flex h-[420px] flex-col gap-4 overflow-y-auto p-6 scrollbar-thin [scrollbar-color:var(--text-muted)_transparent]"
          >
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
                    <div className="whitespace-pre-line">
                      <RichText text={msg.content} />
                    </div>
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
              {waiting && (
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
                    suppressHydrationWarning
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
                suppressHydrationWarning
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={MAX_QUESTION}
                aria-label="Your question"
                placeholder="Ask about skills, projects, availability…"
                disabled={isTyping}
                className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none disabled:opacity-50"
              />
              <button
                suppressHydrationWarning
                type="submit"
                aria-label="Send"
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
              AI answers can contain mistakes. Please check important details with Zaid.
            </p>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
