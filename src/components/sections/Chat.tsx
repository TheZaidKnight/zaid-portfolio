"use client";
import { useState, useRef, useEffect, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User, Sparkles, RefreshCw } from "lucide-react";
import SectionHeading from "@/components/ui/SectionHeading";
import { profile } from "@/data/profile";
import { reveal } from "@/lib/motion";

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
        className="break-words text-champagne underline underline-offset-2"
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
          className="h-2 w-2 rounded-full bg-burnt/60"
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
    <section id="chat" className="relative overflow-hidden py-20 lg:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-1/4 mx-auto h-[46rem] max-w-5xl bg-[radial-gradient(closest-side,rgba(200,121,44,0.16),transparent)]"
      />
      <div className="relative mx-auto max-w-4xl px-5 sm:px-8">
        <SectionHeading
          label="AI assistant"
          title="Ask the assistant"
          subtitle="Ask anything about my skills, projects, or availability. Answers are generated from the data on this site."
          center
        />

        <motion.div
          {...reveal()}
          className="gold-edge overflow-hidden rounded-lg border border-mocha bg-espresso-raised"
        >
          {/* Chat Header */}
          <div className="flex items-center justify-between border-b border-mocha bg-mocha/40 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-full border border-burnt/60 bg-burnt/15">
                <Bot size={18} className="text-champagne" />
                <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-espresso-raised bg-emerald-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-ivory">Portfolio AI</p>
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <p className="text-xs text-sand">RAG over this portfolio · Gemini</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-burnt/50 bg-burnt/10 px-2.5 py-1 text-xs text-champagne max-sm:hidden">
                <Sparkles size={12} aria-hidden className="text-burnt-bright" />
                AI ready
              </span>
              <button
                suppressHydrationWarning
                onClick={handleReset}
                title="Reset conversation"
                aria-label="Reset conversation"
                className="group/reset flex h-9 w-9 items-center justify-center rounded-lg border border-mocha text-sand transition duration-200 hover:border-burnt-bright hover:text-champagne focus-visible:outline-2 focus-visible:outline-champagne active:scale-90"
              >
                <RefreshCw size={14} className="transition-transform duration-500 group-hover/reset:rotate-180" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={listRef}
            role="log"
            aria-busy={isTyping}
            className="flex h-[420px] flex-col gap-4 overflow-y-auto p-6 scrollbar-thin [scrollbar-color:var(--color-mocha)_transparent]"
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
                        ? "border-burnt/30 bg-burnt/10 text-champagne"
                        : "border-champagne/40 bg-mocha text-champagne"
                    }`}
                  >
                    {msg.role === "assistant" ? <Bot size={14} /> : <User size={14} />}
                  </div>

                  {/* Bubble */}
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === "assistant"
                        ? "rounded-bl-sm bg-espresso text-ivory border border-mocha"
                        : "rounded-br-sm border border-burnt/40 bg-mocha text-ivory"
                    }`}
                  >
                    <div className="whitespace-pre-line">
                      <RichText text={msg.content} />
                    </div>
                    <p
                      suppressHydrationWarning
                      className={`mt-1.5 text-xs ${
                        msg.role === "assistant" ? "text-sand" : "text-sand text-right"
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
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-burnt/30 bg-burnt/10 text-champagne">
                    <Bot size={14} />
                  </div>
                  <div className="rounded-2xl rounded-bl-sm bg-espresso border border-mocha">
                    <TypingIndicator />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Suggested Questions */}
          {messages.length <= 1 && (
            <div className="border-t border-mocha px-6 py-3">
              <p className="mb-2 text-xs text-sand">
                Suggested
              </p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    suppressHydrationWarning
                    key={q}
                    onClick={() => sendMessage(q)}
                    className="rounded-full border border-mocha bg-espresso px-3 py-1.5 text-[13px] text-sand transition duration-200 hover:-translate-y-0.5 hover:border-burnt-bright hover:bg-burnt/15 hover:text-champagne hover:shadow-[0_6px_18px_-8px_rgba(219,143,66,0.8)] focus-visible:outline-2 focus-visible:outline-champagne active:scale-95 motion-reduce:translate-none motion-reduce:scale-none motion-reduce:rotate-none"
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
            className="border-t border-mocha bg-mocha/20 p-4"
          >
            <div className="flex items-center gap-3 rounded-xl border border-mocha bg-espresso px-4 py-3 transition-[border-color,box-shadow] duration-300 hover:border-burnt/70 focus-within:border-burnt-bright focus-within:shadow-[0_0_22px_-4px_rgba(219,143,66,0.6)]">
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
                className="flex-1 bg-transparent text-sm text-ivory placeholder:text-sand outline-none disabled:opacity-50"
              />
              <button
                suppressHydrationWarning
                type="submit"
                aria-label="Send"
                disabled={!input.trim() || isTyping}
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition duration-200 focus-visible:outline-2 focus-visible:outline-champagne ${
                  input.trim() && !isTyping
                    ? "bg-burnt text-espresso shadow-[0_0_16px_-2px_rgba(219,143,66,0.7)] hover:scale-110 hover:bg-burnt-bright active:scale-90"
                    : "border border-mocha text-sand cursor-not-allowed"
                }`}
              >
                <Send size={14} />
              </button>
            </div>
            <p className="mt-2 text-center text-xs text-sand">
              AI answers can contain mistakes. Please check important details with Zaid.
            </p>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
