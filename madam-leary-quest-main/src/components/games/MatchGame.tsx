import { useRef, useState, useEffect } from "react";

const PAIRS: { left: string; right: string; leftEmoji: string; rightEmoji: string }[] = [
  { left: "Cellphone", right: "Charger", leftEmoji: "📱", rightEmoji: "🔌" },
  { left: "Moon", right: "Stars", leftEmoji: "🌙", rightEmoji: "✨" },
  { left: "Coffee", right: "Morning", leftEmoji: "☕", rightEmoji: "🌅" },
  { left: "Pillow", right: "Sleep", leftEmoji: "🛏️", rightEmoji: "😴" },
  { left: "You", right: "Me", leftEmoji: "🌷", rightEmoji: "💙" },
];

// Shuffle right side
function useShuffled<T>(arr: T[]) {
  const [shuffled] = useState(() => [...arr].sort(() => Math.random() - 0.5));
  return shuffled;
}

export function MatchGame({ onWin, onBack }: { onWin: () => void; onBack: () => void }) {
  const rights = useShuffled(PAIRS.map((p, i) => ({ ...p, originalIdx: i })));
  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [matches, setMatches] = useState<Record<number, number>>({}); // leftIdx -> rightIdx in shuffled
  const [wrong, setWrong] = useState<{ l: number; r: number } | null>(null);
  const [sparks, setSparks] = useState<{ id: number; x: number; y: number }[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const leftRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const rightRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [, force] = useState(0);

  useEffect(() => {
    const r = () => force((n) => n + 1);
    window.addEventListener("resize", r);
    const t = setTimeout(r, 100);
    return () => { window.removeEventListener("resize", r); clearTimeout(t); };
  }, []);

  const completed = Object.keys(matches).length === PAIRS.length;

  const pickRight = (rIdx: number) => {
    if (selectedLeft === null) return;
    if (Object.values(matches).includes(rIdx)) return;
    const rightOriginal = rights[rIdx].originalIdx;
    if (rightOriginal === selectedLeft) {
      // correct
      setMatches((m) => ({ ...m, [selectedLeft]: rIdx }));
      // spark
      const el = rightRefs.current[rIdx];
      const cont = containerRef.current;
      if (el && cont) {
        const r = el.getBoundingClientRect();
        const c = cont.getBoundingClientRect();
        const id = Date.now();
        setSparks((s) => [...s, { id, x: r.left - c.left + r.width / 2, y: r.top - c.top + r.height / 2 }]);
        setTimeout(() => setSparks((s) => s.filter((sp) => sp.id !== id)), 900);
      }
      setSelectedLeft(null);
    } else {
      setWrong({ l: selectedLeft, r: rIdx });
      setTimeout(() => setWrong(null), 500);
      setSelectedLeft(null);
    }
  };

  const getCenter = (el: HTMLElement | null) => {
    if (!el || !containerRef.current) return null;
    const r = el.getBoundingClientRect();
    const c = containerRef.current.getBoundingClientRect();
    return { x: r.right - c.left - 8, y: r.top - c.top + r.height / 2, lx: r.left - c.left + 8 };
  };

  return (
    <div className="w-full max-w-2xl mx-auto relative z-10">
      <div className="flex justify-between items-center mb-3 px-2">
        <button onClick={onBack} className="btn-soft text-sm" style={{ padding: "8px 18px" }}>← Back</button>
        <span className="glass px-3 py-1.5 rounded-full text-sm font-semibold">{Object.keys(matches).length}/{PAIRS.length}</span>
      </div>

      {completed ? (
        <div className="glass rounded-3xl p-8 text-center animate-fade-up">
          <div className="text-6xl mb-4 animate-bobble">💞</div>
          <h3 className="text-2xl font-bold mb-6" style={{ color: "var(--love)" }}>Some things are simply meant to match.</h3>
          <button onClick={onWin} className="btn-romantic">Continue</button>
        </div>
      ) : (
        <div ref={containerRef} className="glass rounded-3xl p-5 sm:p-8 relative">
          <p className="text-center text-sm text-muted-foreground mb-6">Tap a word on the left, then its match on the right.</p>

          {/* SVG connections */}
          <svg className="absolute inset-0 pointer-events-none" style={{ width: "100%", height: "100%" }}>
            {Object.entries(matches).map(([leftIdx, rIdx]) => {
              const lEl = leftRefs.current[Number(leftIdx)];
              const rEl = rightRefs.current[rIdx];
              const lc = getCenter(lEl); const rc = getCenter(rEl);
              if (!lc || !rc) return null;
              return (
                <line key={leftIdx} x1={lc.x} y1={lc.y} x2={rc.lx} y2={rc.y}
                  stroke="url(#grad)" strokeWidth="3" strokeLinecap="round" strokeDasharray="6 4">
                </line>
              );
            })}
            <defs>
              <linearGradient id="grad" x1="0" x2="1">
                <stop offset="0" stopColor="oklch(0.65 0.22 25)" />
                <stop offset="1" stopColor="oklch(0.68 0.18 250)" />
              </linearGradient>
            </defs>
          </svg>

          <div className="grid grid-cols-2 gap-4 sm:gap-10 relative">
            <div className="flex flex-col gap-3">
              {PAIRS.map((p, i) => {
                const matched = matches[i] !== undefined;
                const selected = selectedLeft === i;
                const isWrong = wrong?.l === i;
                return (
                  <button
                    key={i}
                    ref={(el) => { leftRefs.current[i] = el; }}
                    disabled={matched}
                    onClick={() => setSelectedLeft(i)}
                    className="px-4 py-3 rounded-2xl font-semibold border-2 transition-all flex items-center gap-2"
                    style={{
                      background: matched ? "oklch(0.92 0.06 350)" : "white",
                      borderColor: selected ? "var(--love)" : isWrong ? "oklch(0.6 0.2 30)" : "var(--border)",
                      opacity: matched ? 0.7 : 1,
                      transform: selected ? "scale(1.04)" : undefined,
                      boxShadow: selected ? "0 6px 20px -6px oklch(0.65 0.22 25 / 0.5)" : undefined,
                    }}
                  >
                    <span className="text-xl">{p.leftEmoji}</span> {p.left}
                  </button>
                );
              })}
            </div>
            <div className="flex flex-col gap-3">
              {rights.map((p, i) => {
                const matched = Object.values(matches).includes(i);
                const isWrong = wrong?.r === i;
                return (
                  <button
                    key={i}
                    ref={(el) => { rightRefs.current[i] = el; }}
                    disabled={matched}
                    onClick={() => pickRight(i)}
                    className="px-4 py-3 rounded-2xl font-semibold border-2 transition-all flex items-center gap-2 justify-end"
                    style={{
                      background: matched ? "oklch(0.88 0.08 240)" : "white",
                      borderColor: isWrong ? "oklch(0.6 0.2 30)" : "var(--border)",
                      opacity: matched ? 0.7 : 1,
                    }}
                  >
                    {p.right} <span className="text-xl">{p.rightEmoji}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {sparks.map((s) => (
            <span key={s.id} style={{
              position: "absolute", left: s.x, top: s.y, transform: "translate(-50%, -50%)",
              fontSize: 40, pointerEvents: "none", animation: "popIn 0.6s ease-out",
              filter: "drop-shadow(0 0 12px gold)",
            }}>✨</span>
          ))}
        </div>
      )}
    </div>
  );
}
