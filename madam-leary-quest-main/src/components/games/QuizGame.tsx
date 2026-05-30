import { useState } from "react";

type Q = { q: string; choices: string[]; correct: number };

const QUESTIONS: Q[] = [
  { q: "When did our first conversation happen?", choices: ["November 24, 2025", "November 16, 2025", "November 19, 2026"], correct: 1 },
  { q: "What flower reminds me of you the most?", choices: ["Rose", "Lily", "Tulip"], correct: 1 },
  { q: "What's my favorite thing about you?", choices: ["Your smile", "Your personality", "Everything about you"], correct: 2 },
  { q: "What do I always ask from you?", choices: ["Load", "Money", "Task"], correct: 0 },
  { q: "What do you think I feel whenever I talk to you?", choices: ["Nervous", "Happy", "Both"], correct: 2 },
];

export function QuizGame({ onWin, onBack }: { onWin: () => void; onBack: () => void }) {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const [restarting, setRestarting] = useState(false);

  const q = QUESTIONS[idx];

  const choose = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    const isCorrect = i === q.correct;
    setTimeout(() => {
      if (!isCorrect) {
        // restart from question 1
        setRestarting(true);
        setTimeout(() => {
          setIdx(0);
          setPicked(null);
          setRestarting(false);
        }, 900);
        return;
      }
      if (idx + 1 >= QUESTIONS.length) setDone(true);
      else {
        setIdx(idx + 1);
        setPicked(null);
      }
    }, 1300);
  };

  if (done) {
    return (
      <div className="w-full max-w-md mx-auto glass rounded-3xl p-8 text-center relative z-10 animate-fade-up">
        <div className="text-6xl mb-4 animate-bobble">💙</div>
        <h3 className="text-2xl font-bold mb-2" style={{ color: "var(--love)" }}>You really know me pretty well 😭💙</h3>
        <button onClick={onWin} className="btn-romantic mt-4">Continue</button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-lg mx-auto relative z-10">
      <div className="flex justify-between items-center mb-3 px-2">
        <button onClick={onBack} className="btn-soft text-sm" style={{ padding: "8px 18px" }}>← Back</button>
        <span className="glass px-3 py-1.5 rounded-full text-sm font-semibold">{idx + 1} / {QUESTIONS.length}</span>
      </div>

      <div key={idx} className="glass rounded-3xl p-6 sm:p-8 animate-fade-up">
        <h3 className="text-xl sm:text-2xl font-bold mb-6 text-center leading-snug">{q.q}</h3>
        <div className="flex flex-col gap-3">
          {q.choices.map((c, i) => {
            const isPicked = picked === i;
            const isCorrect = picked !== null && i === q.correct;
            const isWrong = isPicked && i !== q.correct;
            return (
              <button
                key={i}
                onClick={() => choose(i)}
                disabled={picked !== null}
                className="text-left px-5 py-4 rounded-2xl font-medium transition-all border-2"
                style={{
                  background: isCorrect ? "oklch(0.85 0.15 150)" : isWrong ? "oklch(0.85 0.12 30)" : "white",
                  borderColor: isCorrect ? "oklch(0.6 0.18 150)" : isWrong ? "oklch(0.6 0.2 30)" : "var(--border)",
                  color: isCorrect || isWrong ? "white" : "inherit",
                  transform: isPicked ? "scale(1.02)" : undefined,
                }}
              >
                {c} {isCorrect && "✓"} {isWrong && "✗"}
              </button>
            );
          })}
        </div>
        {restarting && (
          <p className="text-center mt-4 text-sm font-semibold animate-fade-up" style={{ color: "var(--love)" }}>
            Oops! Restarting from question 1… 💫
          </p>
        )}
      </div>
    </div>
  );
}
