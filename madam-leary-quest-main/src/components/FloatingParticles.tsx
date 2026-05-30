import { useEffect, useMemo, useState } from "react";

type Particle = { id: number; left: number; delay: number; duration: number; size: number; drift: number; type: "heart" | "star" | "sparkle" };

const EMOJI = { heart: "♥", star: "✦", sparkle: "✿" };

export function FloatingParticles({ density = 22 }: { density?: number }) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    const arr: Particle[] = Array.from({ length: density }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 12,
      duration: 12 + Math.random() * 14,
      size: 12 + Math.random() * 22,
      drift: (Math.random() - 0.5) * 200,
      type: (["heart", "star", "sparkle"] as const)[i % 3],
    }));
    setParticles(arr);
  }, [density]);

  const colors = useMemo(() => ["oklch(0.68 0.24 20)", "oklch(0.72 0.16 240)", "oklch(0.9 0.08 10)", "white"], []);

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      {particles.map((p, i) => (
        <span
          key={p.id}
          aria-hidden
          style={{
            position: "absolute",
            left: `${p.left}%`,
            bottom: "-40px",
            fontSize: `${p.size}px`,
            color: colors[i % colors.length],
            animation: `floatUp ${p.duration}s linear ${p.delay}s infinite`,
            ["--drift" as any]: `${p.drift}px`,
            filter: "drop-shadow(0 2px 6px rgba(255,150,180,0.3))",
            opacity: 0.85,
          }}
        >
          {EMOJI[p.type]}
        </span>
      ))}
    </div>
  );
}
