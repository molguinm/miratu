"use client";

import { useEffect, useRef, useState } from "react";

interface Msg {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS = [
  "¿Qué hago este fin de semana?",
  "Un panorama con niños en Providencia",
  "Cafeterías con historia en el centro",
  "Quiero naturaleza sin salir de la ciudad",
  "Una escapada de un día fuera de Santiago",
];

// Render mínimo de markdown: negritas y links.
function renderMarkdown(text: string) {
  const html = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-sky-700 underline">$1</a>'
    )
    .replace(/\n/g, "<br/>");
  return { __html: html };
}

export default function Chat({
  userLocation,
}: {
  userLocation: { lat: number; lng: number } | null;
}) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    const nextMessages: Msg[] = [...messages, { role: "user", content }];
    setMessages([...nextMessages, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages, userLocation }),
      });

      if (!res.ok || !res.body) {
        const errText = await res.text().catch(() => "");
        throw new Error(errText || `Error ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        const current = acc;
        setMessages([
          ...nextMessages,
          { role: "assistant", content: current },
        ]);
      }
    } catch (err) {
      setMessages([
        ...nextMessages,
        {
          role: "assistant",
          content: `No pude responder: ${err instanceof Error ? err.message : "error desconocido"}`,
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {messages.length === 0 && (
          <div className="space-y-3">
            <p className="text-sm text-stone-600">
              Hola 👋 Soy <strong>Miratú</strong>. Cuéntame qué te tinca hacer y
              te recomiendo panoramas para vivir Santiago.
            </p>
            <div className="sans flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-full border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs text-orange-900 hover:bg-orange-100"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div
            key={i}
            className={m.role === "user" ? "flex justify-end" : "flex"}
          >
            <div
              className={
                m.role === "user"
                  ? "sans max-w-[85%] rounded-2xl rounded-br-sm bg-orange-700 px-4 py-2 text-sm text-white"
                  : "max-w-[95%] rounded-2xl rounded-bl-sm bg-white px-4 py-3 text-sm leading-relaxed shadow-sm border border-stone-200"
              }
            >
              {m.role === "assistant" ? (
                m.content ? (
                  <div dangerouslySetInnerHTML={renderMarkdown(m.content)} />
                ) : (
                  <span className="text-stone-400">Pensando…</span>
                )
              ) : (
                m.content
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form
        className="sans flex gap-2 border-t border-stone-200 bg-white p-3"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ej: algo entretenido y barato cerca de Ñuñoa…"
          className="flex-1 rounded-xl border border-stone-300 px-4 py-2 text-sm outline-none focus:border-orange-500"
          disabled={busy}
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="rounded-xl bg-orange-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
        >
          Enviar
        </button>
      </form>
    </div>
  );
}
