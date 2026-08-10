"use client";

import { useState } from "react";
import ParticleField from "@/components/ParticleField";
import VoiceOrb from "@/components/VoiceOrb";
import ChatPanel from "@/components/ChatPanel";
import ItemsPanel from "@/components/ItemsPanel";

export default function Home() {
  const [speaking, setSpeaking] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <main style={{ position: "relative", width: "100vw", height: "100vh" }}>
      <ParticleField />

      <div
        style={{
          position: "fixed",
          top: 24,
          right: 300,
          zIndex: 2,
        }}
      >
        <VoiceOrb speaking={speaking} />
      </div>

      <ItemsPanel refreshKey={refreshKey} />
      <ChatPanel
        onSpeakingChange={setSpeaking}
        onItemSaved={() => setRefreshKey((k) => k + 1)}
      />
    </main>
  );
}
