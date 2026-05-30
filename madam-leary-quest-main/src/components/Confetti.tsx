import { useEffect, useState } from "react";

export function Confetti({ trigger }: { trigger: number }) {
  const [pieces, setPieces] = useState<{ id: number; left: number; delay: number; color: string; rot: number }[]>([]);

  useEffect(() => {
    if (!trigger) return;
    const colors = ["#ff6b8a", "#6ba6ff", "#ffd1dc", "#a8c8ff", "#ff9bb3", "#ffffff"];
    const arr = Array.from({ length: 60 }).map((_, i) => ({
      id: Date.now() + i,
      left: Math.random() * 100,
      delay: Math.random() * 0.4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * 360,
    }));
    setPieces(arr);
    const t = setTimeout(() => setPieces([]), 3500);
    return () => clearTimeout(t);
  }, [trigger]);

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {pieces.map((p) => (
        <span
          key={p.id}
          style={{
            position: "absolute",
            top: "-20px",
            left: `${p.left}%`,
            width: 10,
            height: 14,
            background: p.color,
            borderRadius: 2,
            transform: `rotate(${p.rot}deg)`,
            animation: `floatUp 2.8s linear ${p.delay}s forwards`,
            ["--drift" as any]: `${(Math.random() - 0.5) * 120}px`,
          }}
        />
      ))}
    </div>
  );
}
