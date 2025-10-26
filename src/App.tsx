import { useEffect, useRef, useState } from "react";
import "./App.css";

type Msg = {
  id: string;
  role: "user" | "assistant";
  text: string;
  ts: number;
};

export default function App() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hi Mukesh! I’m your AI assistant. Ask me anything ✨",
      ts: Date.now(),
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage() {
    const content = input.trim();
    if (!content || loading) return;

    const userMsg: Msg = { id: crypto.randomUUID(), role: "user", text: content, ts: Date.now() };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("http://localhost:3005/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: content }),
      });

      const text = await res.text();
      const botMsg: Msg = {
        id: crypto.randomUUID(),
        role: "assistant",
        text: text || "…(no reply)",
        ts: Date.now(),
      };
      setMessages((m) => [...m, botMsg]);
    } catch (e: any) {
      setError(e?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  function newChat() {
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        text: "New chat started. Ask me anything ✨",
        ts: Date.now(),
      },
    ]);
    setInput("");
  }

  function copyChat() {
    const text = messages
      .map((m) => `${m.role === "user" ? "You" : "Bot"}: ${m.text}`)
      .join("\n");
    navigator.clipboard.writeText(text);
  }

  return (
    <div className="wrap">
      <header className="topbar">
        <div className="brand">🤖 Mukesh’s Chatbot</div>
        <div className="actions">
          <div className={`status-dot ${loading ? "active" : ""}`} title={loading ? "Thinking…" : "Idle"} />
          <button className="ghost" onClick={newChat}>New chat</button>
          <button className="ghost" onClick={copyChat}>Copy chat</button>
        </div>
      </header>

      {error && <div className="toast">⚠️ {error}</div>}

      <div className="chat" ref={listRef}>
        {messages.map((m) => (
          <Bubble key={m.id} role={m.role} text={m.text} ts={m.ts} />
        ))}
        {loading && (
          <div className="row row-assistant">
            <div className="avatar">🤖</div>
            <div className="bubble">
              <span className="dots">
                <span></span><span></span><span></span>
              </span>
            </div>
          </div>
        )}
      </div>

      <footer className="composer">
        <input
          placeholder="Type your message… (Enter to send)"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          disabled={loading}
        />
        <button onClick={sendMessage} disabled={loading || !input.trim()}>
          {loading ? "Sending…" : "Send"}
        </button>
      </footer>
    </div>
  );
}

function Bubble({ role, text, ts }: { role: "user" | "assistant"; text: string; ts: number }) {
  const date = new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const isUser = role === "user";
  return (
    <div className={`row ${isUser ? "row-user" : "row-assistant"}`}>
      <div className="avatar">{isUser ? "🧑" : "🤖"}</div>
      <div className={`bubble ${isUser ? "bubble-user" : "bubble-assistant"}`}>
        <div className="text">{text}</div>
        <div className="meta">{date}</div>
      </div>
    </div>
  );
}
