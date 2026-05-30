import { useEffect, useRef, useState } from "react";

/**
 * Soft lofi-ish ambient music generated with WebAudio (no asset needed).
 * Plays a gentle piano-like arpeggio loop. Toggle on/off via UI.
 */
export function BackgroundMusic() {
  const [on, setOn] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => { stopRef.current?.(); ctxRef.current?.close(); };
  }, []);

  const start = async () => {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    const ctx: AudioContext = ctxRef.current ?? new AC();
    ctxRef.current = ctx;
    if (ctx.state === "suspended") await ctx.resume();

    const master = ctx.createGain();
    master.gain.value = 0.12;
    master.connect(ctx.destination);

    // Soft reverb-ish via delay
    const delay = ctx.createDelay();
    delay.delayTime.value = 0.32;
    const fb = ctx.createGain();
    fb.gain.value = 0.28;
    delay.connect(fb).connect(delay);
    delay.connect(master);

    // C major-ish gentle progression
    const notes = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 349.23, 440.0, 523.25, 440.0, 349.23];
    let i = 0;
    let stopped = false;

    const playNote = (freq: number, time: number) => {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, time);
      g.gain.linearRampToValueAtTime(0.5, time + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, time + 1.6);
      o.connect(g);
      g.connect(master);
      g.connect(delay);
      o.start(time);
      o.stop(time + 1.7);
    };

    const tick = () => {
      if (stopped) return;
      const now = ctx.currentTime;
      playNote(notes[i % notes.length], now);
      if (Math.random() < 0.55) playNote(notes[i % notes.length] / 2, now + 0.04);
      i++;
    };
    tick();
    const id = window.setInterval(tick, 650);
    stopRef.current = () => { stopped = true; clearInterval(id); };
  };

  const toggle = async () => {
    if (on) {
      stopRef.current?.();
      stopRef.current = null;
      setOn(false);
    } else {
      await start();
      setOn(true);
    }
  };

  return (
    <button
      onClick={toggle}
      aria-label={on ? "Mute music" : "Play music"}
      className="fixed top-4 right-4 z-50 glass rounded-full w-12 h-12 flex items-center justify-center text-xl hover:scale-110 transition-transform"
      title={on ? "Mute music" : "Play soft music"}
    >
      {on ? "♪" : "♫"}
    </button>
  );
}
