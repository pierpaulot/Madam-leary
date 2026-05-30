import { useEffect, useRef, useState, useCallback } from "react";

type Item = { id: number; x: number; y: number; vy: number; type: "heart-red" | "heart-blue" | "bomb" };

const GAME_DURATION = 20;
const GOAL = 30;

export function CatchHeartGame({ onWin, onBack }: { onWin: () => void; onBack: () => void }) {
  const arenaRef = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [basketX, setBasketX] = useState(50); // percent
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(GAME_DURATION);
  const [status, setStatus] = useState<"idle" | "playing" | "win" | "lose">("idle");
  const [popup, setPopup] = useState<{ id: number; text: string; color: string; x: number; y: number } | null>(null);
  const nextId = useRef(1);

  const start = () => {
    setItems([]); setScore(0); setTime(GAME_DURATION); setStatus("playing");
  };

  // Timer
  useEffect(() => {
    if (status !== "playing") return;
    const id = setInterval(() => setTime((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [status]);

  useEffect(() => {
    if (status !== "playing") return;
    if (time <= 0) setStatus(score >= GOAL ? "win" : "lose");
  }, [time, status, score]);

  // Spawn loop
  useEffect(() => {
    if (status !== "playing") return;
    const spawn = setInterval(() => {
      setItems((prev) => {
        const types: Item["type"][] = ["heart-red", "heart-blue", "heart-red", "heart-blue", "bomb"];
        const t = types[Math.floor(Math.random() * types.length)];
        return [...prev, { id: nextId.current++, x: 5 + Math.random() * 90, y: -5, vy: 0.45 + Math.random() * 0.5, type: t }];
      });
    }, 520);
    return () => clearInterval(spawn);
  }, [status]);

  // Movement loop
  useEffect(() => {
    if (status !== "playing") return;
    let raf = 0;
    const tick = () => {
      setItems((prev) => {
        const arena = arenaRef.current;
        const h = arena?.clientHeight ?? 500;
        const w = arena?.clientWidth ?? 400;
        const basketPx = (basketX / 100) * w;
        const basketTop = h - 80;
        const next: Item[] = [];
        for (const it of prev) {
          const ny = it.y + it.vy;
          const pxX = (it.x / 100) * w;
          if (ny > h - 90 && ny < h - 30 && Math.abs(pxX - basketPx) < 50) {
            if (it.type === "bomb") {
              setScore((s) => Math.max(0, s - 2));
              showPopup("Ouch 😭", "oklch(0.45 0.15 30)", it.x, 80);
            } else {
              setScore((s) => s + 1);
              showPopup("+1 affection 💙❤️", it.type === "heart-red" ? "oklch(0.65 0.22 25)" : "oklch(0.68 0.18 250)", it.x, 80);
            }
            continue;
          }
          if (ny > h + 20) continue;
          next.push({ ...it, y: ny * 1 + (it.vy = it.vy + 0.005) - it.vy });
        }
        // simpler: just increment y
        return prev
          .filter((it) => {
            const pxX = (it.x / 100) * w;
            if (it.y > h - 90 && it.y < h - 30 && Math.abs(pxX - basketPx) < 50) {
              if (it.type === "bomb") {
                setScore((s) => Math.max(0, s - 2));
                showPopup("Ouch 😭", "oklch(0.45 0.15 30)", it.x, 80);
              } else {
                setScore((s) => s + 1);
                showPopup("+1 affection 💙❤️", it.type === "heart-red" ? "oklch(0.65 0.22 25)" : "oklch(0.68 0.18 250)", it.x, 80);
              }
              return false;
            }
            return it.y < h + 20;
          })
          .map((it) => ({ ...it, y: it.y + it.vy * 4 }));
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [status, basketX]);

  const showPopup = (text: string, color: string, x: number, y: number) => {
    const id = Date.now() + Math.random();
    setPopup({ id, text, color, x, y });
    setTimeout(() => setPopup((p) => (p?.id === id ? null : p)), 800);
  };

  const onMove = useCallback((clientX: number) => {
    const arena = arenaRef.current;
    if (!arena) return;
    const rect = arena.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setBasketX(Math.max(5, Math.min(95, pct)));
  }, []);

  return (
    <div className="w-full max-w-md mx-auto relative z-10">
      <div className="flex justify-between items-center mb-3 px-2">
        <button onClick={onBack} className="btn-soft text-sm" style={{ padding: "8px 18px" }}>← Back</button>
        <div className="flex gap-3 text-sm font-semibold">
          <span className="glass px-3 py-1.5 rounded-full">⏱ {time}s</span>
          <span className="glass px-3 py-1.5 rounded-full">💖 {score}/{GOAL}</span>
        </div>
      </div>

      <div
        ref={arenaRef}
        onMouseMove={(e) => onMove(e.clientX)}
        onTouchMove={(e) => onMove(e.touches[0].clientX)}
        className="relative w-full glass overflow-hidden rounded-3xl"
        style={{ height: "70vh", maxHeight: 560, touchAction: "none", cursor: "none" }}
      >
        {status === "idle" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 z-20">
            <h2 className="text-3xl font-bold mb-3" style={{ color: "var(--love)" }}>Catching the Heart</h2>
            <p className="text-muted-foreground mb-2">Catch the hearts. Avoid the bombs.</p>
            <p className="text-sm mb-6">Catch <b>{GOAL}</b> hearts in <b>{GAME_DURATION}s</b></p>
            <button onClick={start} className="btn-romantic">Start</button>
          </div>
        )}

        {items.map((it) => (
          <span
            key={it.id}
            style={{
              position: "absolute",
              left: `${it.x}%`,
              top: `${it.y}px`,
              transform: "translate(-50%, -50%)",
              fontSize: it.type === "bomb" ? 32 : 30,
              filter: it.type === "heart-red" ? "drop-shadow(0 0 8px rgba(255,80,120,0.5))" : it.type === "heart-blue" ? "drop-shadow(0 0 8px rgba(100,150,255,0.6))" : "drop-shadow(0 0 6px rgba(0,0,0,0.4))",
              transition: "filter 0.2s",
            }}
          >
            {it.type === "bomb" ? "💣" : it.type === "heart-red" ? "❤️" : "💙"}
          </span>
        ))}

        {/* Basket */}
        {status === "playing" && (
          <div
            style={{
              position: "absolute",
              left: `${basketX}%`,
              bottom: 16,
              transform: "translateX(-50%)",
              fontSize: 56,
              filter: "drop-shadow(0 4px 10px rgba(255,100,140,0.5))",
              pointerEvents: "none",
            }}
          >
            🧺
          </div>
        )}

        {popup && (
          <div
            className="animate-pop"
            style={{
              position: "absolute",
              left: `${popup.x}%`,
              top: popup.y,
              transform: "translateX(-50%)",
              color: popup.color,
              fontWeight: 700,
              pointerEvents: "none",
              textShadow: "0 1px 4px rgba(255,255,255,0.8)",
            }}
          >
            {popup.text}
          </div>
        )}

        {status === "win" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-white/70 backdrop-blur-md z-30 animate-fade-up">
            <div className="text-6xl mb-3 animate-bobble">💙❤️</div>
            <h3 className="text-2xl font-bold mb-2" style={{ color: "var(--love)" }}>Congrats Madam Leary 💙❤️</h3>
            <p className="mb-6 text-muted-foreground max-w-xs">You successfully caught my heart.</p>
            <button onClick={onWin} className="btn-romantic">Continue</button>
          </div>
        )}

        {status === "lose" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-white/70 backdrop-blur-md z-30 animate-fade-up">
            <div className="text-6xl mb-3">😭</div>
            <h3 className="text-2xl font-bold mb-6">You lose 😭</h3>
            <div className="flex gap-3">
              <button onClick={start} className="btn-romantic">Play Again</button>
              <button onClick={onBack} className="btn-soft">Back</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
