import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { Play, Pause, RotateCcw, Check, Flower2, Youtube } from "lucide-react";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/_app/exercise")({
  head: () => ({
    meta: [
      { title: "Exercise — MamaFit AI" },
      { name: "description", content: "Discover pregnancy-safe workouts: prenatal yoga, breathing exercises, pelvic floor training, and gentle stretching routines." },
      { property: "og:title", content: "Exercise — MamaFit AI" },
      { property: "og:description", content: "Discover pregnancy-safe workouts: prenatal yoga, breathing exercises, pelvic floor training, and gentle stretching routines." },
      { property: "og:url", content: "https://radiant-mama-ai.lovable.app/exercise" },
    ],
  }),
  component: Exercise,
});

interface Workout {
  id: string;
  name: string;
  duration: number;
  level: "Gentle" | "Moderate";
  trimester: string;
  emoji: string;
  gradient: string;
  description: string;
  youtube: string;
}

const yt = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

const WORKOUTS: Workout[] = [
  { id: "yoga", name: "Prenatal Yoga", duration: 15, level: "Gentle", trimester: "All trimesters", emoji: "🧘‍♀️", gradient: "gradient-lav", description: "Slow stretches & hip openers.", youtube: yt("prenatal yoga 15 minutes all trimesters") },
  { id: "breath", name: "Breath Work", duration: 5, level: "Gentle", trimester: "All trimesters", emoji: "🌬️", gradient: "gradient-sky", description: "Calm the nervous system.", youtube: yt("pregnancy breathing exercises 5 minutes") },
  { id: "stretch", name: "Full Body Stretch", duration: 10, level: "Gentle", trimester: "All trimesters", emoji: "🌿", gradient: "gradient-mint", description: "Loosen tight pregnancy muscles.", youtube: yt("pregnancy full body stretch 10 minutes") },
  { id: "walk", name: "Light Walk", duration: 20, level: "Moderate", trimester: "1st & 2nd", emoji: "🚶‍♀️", gradient: "gradient-peach", description: "Boost circulation gently.", youtube: yt("indoor walking workout pregnancy 20 minutes") },
  { id: "kegel", name: "Pelvic Floor", duration: 8, level: "Gentle", trimester: "All trimesters", emoji: "💗", gradient: "gradient-rose", description: "Strengthen for delivery.", youtube: yt("pelvic floor kegel exercises pregnancy") },
  { id: "meditation", name: "Guided Meditation", duration: 10, level: "Gentle", trimester: "All trimesters", emoji: "✨", gradient: "gradient-lav", description: "Connect with baby.", youtube: yt("pregnancy guided meditation 10 minutes") },
];

function Exercise() {
  const addExercise = useApp((s) => s.addExercise);
  const [active, setActive] = useState<Workout | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  const start = (w: Workout) => {
    setActive(w);
    setSeconds(0);
    setRunning(true);
  };
  const finish = () => {
    if (active) addExercise(Math.round(seconds / 60));
    setActive(null);
    setRunning(false);
    setSeconds(0);
  };

  return (
    <div className="space-y-5">
      <header>
        <p className="text-sm text-muted-foreground">Move</p>
        <h1 className="font-display text-3xl font-semibold">Pregnancy-safe workouts</h1>
      </header>

      <div className="grid grid-cols-2 gap-3">
        {WORKOUTS.map((w) => (
          <motion.button
            key={w.id}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => start(w)}
            className={`relative overflow-hidden rounded-3xl p-4 text-left shadow-soft ${w.gradient}`}
          >
            <div className="text-3xl">{w.emoji}</div>
            <div className="mt-2 font-display text-base font-semibold leading-tight">{w.name}</div>
            <div className="mt-0.5 text-[11px] text-foreground/70">{w.duration} min · {w.level}</div>
            <div className="mt-1 text-[10px] text-foreground/60">{w.trimester}</div>
          </motion.button>
        ))}
      </div>

      <div className="rounded-3xl gradient-lav p-5">
        <Flower2 className="mb-2 h-5 w-5" />
        <p className="font-display text-base">
          Listen to your body. Pause whenever something doesn't feel right.
        </p>
      </div>

      {/* YouTube guides */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Youtube className="h-5 w-5 text-destructive" />
          <h2 className="font-display text-lg font-semibold">Watch & follow along</h2>
        </div>
        <div className="space-y-2">
          {WORKOUTS.map((w) => (
            <a
              key={w.id}
              href={w.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="glass flex items-center gap-3 rounded-2xl p-3 transition active:scale-[0.98]"
            >
              <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-2xl ${w.gradient}`}>
                {w.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium leading-tight truncate">{w.name}</div>
                <div className="text-[11px] text-muted-foreground truncate">YouTube search · {w.duration} min guided</div>
              </div>
              <Youtube className="h-5 w-5 shrink-0 text-destructive" />
            </a>
          ))}
        </div>
      </div>

      {/* Workout modal */}
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/30 p-4 sm:items-center"
          >
            <motion.div
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              transition={{ type: "spring", damping: 24 }}
              className="w-full max-w-md glass-strong rounded-[2rem] p-6"
            >
              <div className={`mb-4 grid h-32 place-items-center rounded-3xl ${active.gradient}`}>
                <motion.div
                  className="text-7xl"
                  animate={{ scale: running ? [1, 1.15, 1] : 1 }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                >
                  {active.emoji}
                </motion.div>
              </div>
              <h2 className="font-display text-2xl font-semibold">{active.name}</h2>
              <p className="text-sm text-muted-foreground">{active.description}</p>

              <div className="my-5 text-center font-display text-5xl font-semibold tabular-nums">
                {String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")}
              </div>
              <div className="mb-1 h-1.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full gradient-rose transition-all" style={{ width: `${Math.min(100, (seconds / (active.duration * 60)) * 100)}%` }} />
              </div>
              <p className="mb-4 text-center text-[11px] text-muted-foreground">Goal: {active.duration} min</p>

              <div className="grid grid-cols-3 gap-2">
                <button onClick={() => setRunning((r) => !r)} className="flex items-center justify-center gap-1.5 rounded-2xl gradient-rose py-3 text-sm font-semibold text-primary-foreground shadow-glow active:scale-95">
                  {running ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> Resume</>}
                </button>
                <button onClick={() => setSeconds(0)} className="flex items-center justify-center gap-1.5 rounded-2xl glass py-3 text-sm font-medium active:scale-95">
                  <RotateCcw className="h-4 w-4" /> Reset
                </button>
                <button onClick={finish} className="flex items-center justify-center gap-1.5 rounded-2xl bg-foreground py-3 text-sm font-semibold text-background active:scale-95">
                  <Check className="h-4 w-4" /> Finish
                </button>
              </div>
              <button onClick={() => { setActive(null); setRunning(false); setSeconds(0); }} className="mt-3 w-full text-center text-xs text-muted-foreground">
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
