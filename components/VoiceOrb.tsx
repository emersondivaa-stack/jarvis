"use client";

export default function VoiceOrb({ speaking }: { speaking: boolean }) {
  return (
    <div
      style={{
        width: 140,
        height: 140,
        borderRadius: "50%",
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            inset: i * 14,
            borderRadius: "50%",
            border: "1px solid rgba(127,216,255,0.35)",
            animation: speaking
              ? `pulse 1.4s ease-in-out infinite`
              : "spin 18s linear infinite",
            animationDelay: `${i * 0.15}s`,
          }}
        />
      ))}
      <div
        style={{
          fontSize: 9,
          letterSpacing: 2,
          color: "#7fd8ff",
          fontWeight: 600,
          textAlign: "center",
          zIndex: 1,
        }}
      >
        J.A.R.V.I.S
      </div>
      <style jsx>{`
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        @keyframes pulse {
          0%,
          100% {
            transform: scale(1);
            opacity: 0.5;
          }
          50% {
            transform: scale(1.08);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
