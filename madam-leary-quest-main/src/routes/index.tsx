import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { FloatingParticles } from "@/components/FloatingParticles";
import { BackgroundMusic } from "@/components/BackgroundMusic";
import { Confetti } from "@/components/Confetti";
import { CatchHeartGame } from "@/components/games/CatchHeartGame";
import { QuizGame } from "@/components/games/QuizGame";
import { MatchGame } from "@/components/games/MatchGame";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "For Madam Leary 🌷" },
      { name: "description", content: "A little game made sincerely for you." },
      { property: "og:title", content: "For Madam Leary 🌷" },
      { property: "og:description", content: "A little game made sincerely for you." },
    ],
  }),
  component: Index,
});

type Screen = "start" | "hub" | "catch" | "quiz" | "match" | "reward" | "finale" | "gallery";
type GameKey = "catch" | "quiz" | "match";

function Index() {
  const [screen, setScreen] = useState<Screen>("start");
  const [done, setDone] = useState<Record<GameKey, boolean>>({ catch: false, quiz: false, match: false });
  const [confetti, setConfetti] = useState(0);
  const [rewardStep, setRewardStep] = useState(0); // 0: intro, 1: pause, 2: gift, 3: opened, 4: final

  const allDone = done.catch && done.quiz && done.match;

  const completeGame = (k: GameKey) => {
    setDone((d) => ({ ...d, [k]: true }));
    setConfetti((c) => c + 1);
    setScreen("hub");
  };

  // Auto-open reward when all done & on hub
  useEffect(() => {
    if (allDone && screen === "hub") {
      const t = setTimeout(() => setScreen("reward"), 1200);
      return () => clearTimeout(t);
    }
  }, [allDone, screen]);

  // Reward progression
  useEffect(() => {
    if (screen !== "reward") return;
    setRewardStep(0);
    const t1 = setTimeout(() => setRewardStep(1), 2500);
    const t2 = setTimeout(() => setRewardStep(2), 5000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [screen]);

  return (
    <main className="romantic-bg relative min-h-screen overflow-x-hidden">
      <FloatingParticles density={26} />
      <BackgroundMusic />
      <Confetti trigger={confetti} />

      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-10">
        {screen === "start" && <StartScreen onStart={() => setScreen("hub")} />}
        {screen === "hub" && <GameHub done={done} onPick={(k) => setScreen(k)} />}
        {screen === "catch" && <CatchHeartGame onWin={() => completeGame("catch")} onBack={() => setScreen("hub")} />}
        {screen === "quiz" && <QuizGame onWin={() => completeGame("quiz")} onBack={() => setScreen("hub")} />}
        {screen === "match" && <MatchGame onWin={() => completeGame("match")} onBack={() => setScreen("hub")} />}
        {screen === "reward" && <RewardScreen step={rewardStep} onOpenGift={() => { setRewardStep(3); setConfetti((c) => c + 1); }} onContinue={() => setScreen("finale")} />}
        {screen === "finale" && <FinaleScreen onGallery={() => setScreen("gallery")} />}
        {screen === "gallery" && <Gallery onBack={() => setScreen("finale")} />}
      </div>
    </main>
  );
}

/* ---------- Start ---------- */
function StartScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="text-center max-w-md animate-fade-up">
      <div className="text-7xl mb-6 animate-bobble">🌷</div>
      <h1 className="text-4xl sm:text-5xl font-bold mb-4 leading-tight" style={{
        background: "linear-gradient(135deg, oklch(0.65 0.22 25), oklch(0.68 0.18 250))",
        WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
      }}>
        Hi Madam Leary 🌷
      </h1>
      <p className="text-lg text-foreground/80 mb-2">Someone prepared a little game for you…</p>
      <p className="script text-3xl mb-8" style={{ color: "var(--love)" }}>Are you ready?</p>
      <button onClick={onStart} className="btn-romantic animate-pulse-soft">Start the Journey ✨</button>
    </div>
  );
}

/* ---------- Hub ---------- */
function GameHub({ done, onPick }: { done: Record<GameKey, boolean>; onPick: (k: Screen) => void }) {
  const cards: { key: GameKey; screen: Screen; icon: string; title: string; desc: string; tint: string }[] = [
    { key: "catch", screen: "catch", icon: "❤️", title: "Catching the Heart", desc: "Catch the hearts and avoid the bombs.", tint: "oklch(0.65 0.22 25)" },
    { key: "quiz", screen: "quiz", icon: "🧠", title: "Q&A Challenge", desc: "How well do you know us?", tint: "oklch(0.68 0.18 250)" },
    { key: "match", screen: "match", icon: "🔗", title: "Perfect Match", desc: "Some things are meant to connect.", tint: "oklch(0.75 0.14 340)" },
  ];

  return (
    <div className="w-full max-w-4xl animate-fade-up">
      <div className="text-center mb-10">
        <h2 className="text-3xl sm:text-4xl font-bold mb-2">Choose your challenge</h2>
        <p className="text-muted-foreground">Complete all three to unlock something special 💌</p>
      </div>
      <div className="grid sm:grid-cols-3 gap-5">
        {cards.map((c) => {
          const isDone = done[c.key];
          return (
            <button
              key={c.key}
              onClick={() => onPick(c.screen)}
              className={`game-card glass rounded-3xl p-6 text-left relative overflow-hidden ${isDone ? "is-done" : ""}`}
              style={{ borderTop: `3px solid ${c.tint}` }}
            >
              {isDone && (
                <span className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center text-white font-bold animate-pop"
                  style={{ background: "linear-gradient(135deg, oklch(0.7 0.2 150), oklch(0.65 0.18 180))", boxShadow: "0 0 20px oklch(0.75 0.2 150 / 0.7)" }}>
                  ✓
                </span>
              )}
              <div className="text-5xl mb-4 animate-bobble" style={{ animationDelay: `${Math.random()}s` }}>{c.icon}</div>
              <h3 className="text-lg font-bold mb-1">{c.title}</h3>
              <p className="text-sm text-muted-foreground">{c.desc}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Reward ---------- */
function RewardScreen({ step, onOpenGift, onContinue }: { step: number; onOpenGift: () => void; onContinue: () => void }) {
  return (
    <div className="text-center max-w-lg">
      {step === 0 && (
        <p className="text-2xl sm:text-3xl font-bold animate-fade-up">You completed all the challenges…</p>
      )}
      {step === 1 && (
        <div className="animate-fade-up">
          <p className="text-2xl sm:text-3xl font-bold mb-3">But the real reward…</p>
          <p className="text-xl text-muted-foreground">is something I've been wanting to tell you.</p>
        </div>
      )}
      {step === 2 && (
        <div className="animate-fade-up">
          <p className="mb-8 text-muted-foreground">Tap the gift 🎁</p>
          <button onClick={onOpenGift} className="text-9xl animate-bobble hover:scale-110 transition-transform" style={{ filter: "drop-shadow(0 10px 30px rgba(255,100,140,0.5))" }}>
            🎁
          </button>
        </div>
      )}
      {step === 3 && (
        <div className="animate-fade-up">
          <div className="relative inline-block mb-6">
            <div className="text-9xl animate-pop" style={{ filter: "drop-shadow(0 0 40px rgba(255,150,200,0.7))" }}>💐</div>
            {Array.from({ length: 14 }).map((_, i) => (
              <span key={i} style={{
                position: "absolute", left: `${50 + Math.cos((i / 14) * Math.PI * 2) * 80}%`,
                top: `${50 + Math.sin((i / 14) * Math.PI * 2) * 80}%`,
                fontSize: 20, color: i % 2 ? "oklch(0.65 0.22 25)" : "oklch(0.68 0.18 250)",
                animation: `sparkle 1.6s ease-in-out ${i * 0.1}s infinite`,
              }}>✨</span>
            ))}
          </div>
          <h2 className="text-3xl font-bold mb-4" style={{ color: "var(--love)" }}>A bouquet of lilies, just for you 🌷</h2>
          <p className="text-foreground/80 mb-8 leading-relaxed px-4">
            This may just be a simple website…<br />
            but every part of this was made <span className="script text-2xl" style={{ color: "var(--love)" }}>sincerely for you.</span>
          </p>
          <button onClick={onContinue} className="btn-romantic">One more thing… 💙</button>
        </div>
      )}
    </div>
  );
}

/* ---------- Finale ---------- */
function FinaleScreen({ onGallery }: { onGallery: () => void }) {
  const [noOffset, setNoOffset] = useState({ x: 0, y: 0, r: 0 });
  const [yesPressed, setYesPressed] = useState(false);

  const dodge = () => {
    const x = (Math.random() - 0.5) * 380;
    const y = (Math.random() - 0.5) * 260;
    const r = (Math.random() - 0.5) * 20;
    setNoOffset({ x, y, r });
  };

  const handleYes = () => {
    setYesPressed(true);
    setTimeout(onGallery, 1100);
  };

  return (
    <div className="text-center max-w-md animate-fade-up relative">
      <div className="text-7xl mb-6 animate-bobble">💙🌷</div>
      <h1 className="text-3xl sm:text-5xl font-bold mb-8 leading-snug" style={{
        background: "linear-gradient(135deg, oklch(0.65 0.22 25), oklch(0.68 0.18 250))",
        WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
      }}>
        Can I continue pursuing you?
      </h1>
      <p className="script text-2xl mb-8" style={{ color: "var(--love)" }}>— with all my heart</p>

      <div className="flex items-center justify-center gap-6 relative" style={{ minHeight: 80 }}>
        <button
          onClick={handleYes}
          className="btn-romantic"
          style={{ transform: yesPressed ? "scale(1.15)" : undefined, transition: "transform 0.4s" }}
        >
          Yes 💙
        </button>
        <button
          onMouseEnter={dodge}
          onFocus={dodge}
          onTouchStart={dodge}
          onClick={dodge}
          className="btn-soft"
          style={{
            transform: `translate(${noOffset.x}px, ${noOffset.y}px) rotate(${noOffset.r}deg)`,
            transition: "transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)",
          }}
        >
          No
        </button>
      </div>

      {yesPressed && (
        <div className="fixed inset-0 pointer-events-none z-40">
          {Array.from({ length: 30 }).map((_, i) => (
            <span key={i} style={{
              position: "absolute",
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              fontSize: 24 + Math.random() * 18,
              animation: `sparkle 1.4s ease-out ${Math.random() * 0.4}s forwards`,
            }}>{["💙", "❤️", "🌷", "✨"][i % 4]}</span>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- Bonus Gallery ---------- */
function Gallery({ onBack: _onBack }: { onBack: () => void }) {
  const notes = [
    { icon: "💌", text: "Every update from you makes my day brighter." },
    { icon: "🌙", text: "Talking to you at night feels like magic." },
    { icon: "☕", text: "You're my favorite reason to wake up smiling." },
    { icon: "🌷", text: "Lilies will always remind me of you." },
    { icon: "💙", text: "Blue for calm. Red for love. Both for you." },
    { icon: "✨", text: "Thank you for letting me try." },
  ];
  return (
    <div className="w-full max-w-3xl animate-fade-up">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-2" style={{ color: "var(--love)" }}>Genuine Notes for You 💌</h2>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {notes.map((n, i) => (
          <div key={i} className="glass rounded-3xl p-5 animate-pop" style={{ animationDelay: `${i * 0.08}s` }}>
            <div className="text-4xl mb-2 animate-bobble" style={{ animationDelay: `${i * 0.2}s` }}>{n.icon}</div>
            <p className="text-sm leading-relaxed">{n.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
