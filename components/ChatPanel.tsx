"use client";

import { useRef, useState } from "react";

type Msg = { role: "user" | "assistant"; content: string };

export default function ChatPanel({
  onSpeakingChange,
  onItemSaved,
}: {
  onSpeakingChange: (speaking: boolean) => void;
  onItemSaved: () => void;
}) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  async function send(text: string) {
    if (!text.trim()) return;
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      const reply = data.reply || data.error || "Something went wrong.";
      setMessages((m) => [...m, { role: "assistant", content: reply }]);

      if (data.savedItem) onItemSaved();
      if (voiceOn && data.reply) await speak(data.reply);
    } catch (e) {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "I couldn't reach the server." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function speak(text: string) {
    try {
      onSpeakingChange(true);
      const res = await fetch("/api/voice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) return;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      if (audioRef.current) {
        audioRef.current.src = url;
        await audioRef.current.play();
        audioRef.current.onended = () => onSpeakingChange(false);
      }
    } catch {
      onSpeakingChange(false);
    }
  }

  function startMic() {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition isn't supported in this browser. Try Chrome.");
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = "en-US";
    rec.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript;
      send(transcript);
    };
    rec.start();
  }

  return (
    <div
      style={{
        position: "fixed",
        bottom: 24,
        left: "50%",
        transform: "translateX(-50%)",
        width: "min(640px, 92vw)",
        zIndex: 2,
      }}
    >
      <audio ref={audioRef} />

      <div
        style={{
          maxHeight: "40vh",
          overflowY: "auto",
          marginBottom: 10,
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        {messages.map((m, i) => (
          <div
            key={i}
            style={{
              alignSelf: m.role === "user" ? "flex-end" : "flex-start",
              background:
                m.role === "user"
                  ? "rgba(127,216,255,0.15)"
                  : "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.08)",
              padding: "10px 14px",
              borderRadius: 14,
              maxWidth: "80%",
              fontSize: 14,
              lineHeight: 1.4,
              backdropFilter: "blur(8px)",
            }}
          >
            {m.content}
          </div>
        ))}
        {loading && (
          <div style={{ fontSize: 13, color: "#7fd8ff", alignSelf: "flex-start" }}>
            J.A.R.V.I.S is thinking…
          </div>
        )}
      </div>

      <div
        style={{
          display: "flex",
          gap: 8,
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 999,
          padding: "8px 8px 8px 18px",
          backdropFilter: "blur(10px)",
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send(input)}
          placeholder="Ask J.A.R.V.I.S…"
          style={{
            flex: 1,
            background: "transparent",
            border: "none",
            outline: "none",
            color: "#fff",
            fontSize: 14,
          }}
        />
        <button onClick={startMic} title="Voice input" style={btnStyle}>
          🎙
        </button>
        <button
          onClick={() => setVoiceOn((v) => !v)}
          title={voiceOn ? "Voice replies on" : "Voice replies off"}
          style={{ ...btnStyle, opacity: voiceOn ? 1 : 0.4 }}
        >
          🔊
        </button>
        <button onClick={() => send(input)} style={{ ...btnStyle, background: "#7fd8ff" }}>
          ➤
        </button>
      </div>
    </div>
  );
}

const btnStyle: React.CSSProperties = {
  width: 36,
  height: 36,
  borderRadius: "50%",
  border: "none",
  background: "rgba(255,255,255,0.08)",
  color: "#fff",
  cursor: "pointer",
  fontSize: 14,
};
