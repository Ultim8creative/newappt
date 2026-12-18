import { useEffect, useRef, useState } from "react";
import { Bot, MessageCircle, Send, X, Sparkles, LoaderCircle } from "lucide-react";
import "./AskAI.css";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4242";
const suggestions = [
  "What printing services do you offer?",
  "How much are 100 letterheads?",
  "Can you print customised T-shirts?",
  "How do I place an order?"
];

export default function AskAI() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hello! Welcome to Print9ja 👋 I can help with products, printing services, prices and placing an order. What would you like to know?" }
  ]);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy, open]);

  async function sendMessage(value = input) {
    const question = String(value || "").trim();
    if (!question || busy) return;
    const nextMessages = [...messages, { role: "user", content: question }];
    setMessages(nextMessages);
    setInput("");
    setBusy(true);
    try {
      const response = await fetch(`${API_BASE}/api/assistant/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.slice(-12).map(({ role, content }) => ({ role, content }))
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "The assistant is unavailable right now.");
      setMessages(current => [...current, { role: "assistant", content: data.reply }]);
    } catch (error) {
      setMessages(current => [...current, {
        role: "assistant",
        content: `${error.message} You can also contact Print9ja on WhatsApp: +234 813 855 2507.`
      }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="p9x-ai-root">
      {open && (
        <section className="p9x-ai-panel" aria-label="Print9ja AI chat">
          <header className="p9x-ai-header">
            <div className="p9x-ai-avatar"><Bot size={22} /></div>
            <div className="p9x-ai-heading">
              <strong>Print9ja Assistant</strong>
              <span><i /> Here to help</span>
            </div>
            <button className="p9x-ai-close" onClick={() => setOpen(false)} aria-label="Close chat"><X size={20} /></button>
          </header>
          <div className="p9x-ai-messages" aria-live="polite">
            <div className="p9x-ai-note"><Sparkles size={13} /> Ask about products, prices or orders</div>
            {messages.map((message, index) => (
              <div className={`p9x-ai-message ${message.role === "user" ? "user" : "assistant"}`} key={`${index}-${message.role}`}>
                {message.content}
              </div>
            ))}
            {busy && <div className="p9x-ai-message assistant p9x-ai-typing"><LoaderCircle size={15} /> Thinking...</div>}
            {messages.length === 1 && (
              <div className="p9x-ai-suggestions">
                {suggestions.map(item => <button key={item} onClick={() => sendMessage(item)}>{item}</button>)}
              </div>
            )}
            <div ref={endRef} />
          </div>
          <form className="p9x-ai-input-row" onSubmit={event => { event.preventDefault(); sendMessage(); }}>
            <input value={input} onChange={event => setInput(event.target.value)} placeholder="Ask Print9ja anything..." aria-label="Your message" disabled={busy} />
            <button type="submit" disabled={!input.trim() || busy} aria-label="Send message"><Send size={18} /></button>
          </form>
          <div className="p9x-ai-footer">AI responses may need confirmation. For a quote, contact our team.</div>
        </section>
      )}
      <button className={`p9x-ai-launcher ${open ? "is-open" : ""}`} onClick={() => setOpen(value => !value)} aria-expanded={open}>
        {open ? <X size={21} /> : <MessageCircle size={21} />}
        <span>{open ? "Close" : "Ask AI"}</span>
        {!open && <i className="p9x-ai-launcher-dot" />}
      </button>
    </div>
  );
}
