"use client";

import { useEffect, useState } from "react";

const TYPES = [
  { name: "Call", color: "#7fd8ff" },
  { name: "Note", color: "#ffffff" },
  { name: "Concept", color: "#ffd27f" },
  { name: "Project", color: "#7fbfff" },
  { name: "Person", color: "#c98fff" },
  { name: "Client", color: "#7fffb0" },
  { name: "Invoice", color: "#ff7fa8" },
  { name: "Proposal", color: "#ffb27f" },
  { name: "Sop", color: "#ff9f7f" },
  { name: "Brief", color: "#9fdfff" },
  { name: "Campaign", color: "#7fffe0" },
];

type Item = {
  id: string;
  type: string;
  title: string;
  content: string;
  created_at: string;
};

export default function ItemsPanel({ refreshKey }: { refreshKey: number }) {
  const [items, setItems] = useState<Item[]>([]);
  const [filter, setFilter] = useState("All");
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    load();
  }, [filter, refreshKey]);

  async function load() {
    const res = await fetch(`/api/items?type=${encodeURIComponent(filter)}`);
    const data = await res.json();
    if (data.items) {
      setItems(data.items);
      if (filter === "All") {
        const c: Record<string, number> = {};
        for (const t of TYPES) c[t.name] = 0;
        for (const it of data.items) c[it.type] = (c[it.type] || 0) + 1;
        setCounts(c);
      }
    }
  }

  return (
    <div
      style={{
        position: "fixed",
        top: 24,
        right: 24,
        width: 260,
        zIndex: 2,
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      <div
        style={{
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 14,
          padding: 14,
          backdropFilter: "blur(10px)",
        }}
      >
        <div style={{ fontSize: 11, letterSpacing: 2, color: "#8aa", marginBottom: 10 }}>
          FILTER
        </div>
        <button
          onClick={() => setFilter("All")}
          style={{
            ...rowStyle,
            color: filter === "All" ? "#7fd8ff" : "#eee",
          }}
        >
          <span>● All</span>
        </button>
        {TYPES.map((t) => (
          <button
            key={t.name}
            onClick={() => setFilter(t.name)}
            style={{
              ...rowStyle,
              color: filter === t.name ? "#7fd8ff" : "#eee",
            }}
          >
            <span>
              <span style={{ color: t.color }}>● </span>
              {t.name}
            </span>
            <span style={{ opacity: 0.5 }}>{counts[t.name] || 0}</span>
          </button>
        ))}
      </div>

      <div
        style={{
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 14,
          padding: 14,
          maxHeight: "40vh",
          overflowY: "auto",
          backdropFilter: "blur(10px)",
        }}
      >
        {items.length === 0 && (
          <div style={{ fontSize: 12, opacity: 0.5 }}>No items yet.</div>
        )}
        {items.map((it) => (
          <div key={it.id} style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{it.title}</div>
            <div style={{ fontSize: 11, opacity: 0.6, lineHeight: 1.4 }}>
              {it.content}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const rowStyle: React.CSSProperties = {
  width: "100%",
  display: "flex",
  justifyContent: "space-between",
  background: "transparent",
  border: "none",
  color: "#eee",
  fontSize: 13,
  padding: "5px 0",
  cursor: "pointer",
  textAlign: "left",
};
