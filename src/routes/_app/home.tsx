import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Droplets, Footprints, Apple, Heart, Smile, Sparkles, Moon, Flame } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useApp, useHealthScore, useNutrientGoalsCompleted, useNutrientTotals } from "@/lib/store";
import ProgressRing from "@/components/ProgressRing";
import logo from "@/assets/mamafit-logo.jpeg";

export const Route = createFileRoute("/_app/home")({
  head: () => ({
    meta: [
      { title: "Dashboard — MamaFit AI" },
      { name: "description", content: "Your daily pregnancy wellness dashboard. Track water, steps, nutrition, sleep, and mood at a glance." },
      { property: "og:title", content: "Dashboard — MamaFit AI" },
      { property: "og:description", content: "Your daily pregnancy wellness dashboard. Track water, steps, nutrition, sleep, and mood at a glance." },
      { property: "og:url", content: "https://radiant-mama-ai.lovable.app/home" },
    ],
  }),
  component: Home,
});

const greet = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
};

function Home() {
  const profile = useApp((s) => s.profile);
  const today = useApp((s) => s.today);
  const history = useApp((s) => s.history);
  const streak = useApp((s) => s.streak);
  const setMood = useApp((s) => s.setMood);
  const score = useHealthScore();
  const totals = useNutrientTotals();
  const { done, total } = useNutrientGoalsCompleted();

  const waterPct = Math.min(1, today.waterMl / profile.waterGoalMl);
  const stepsPct = Math.min(1, today.steps / profile.stepGoal);
  const sleepPct = Math.min(1, today.sleepHours / profile.sleepGoalHours);

  // Build last 7 days of step data (today + previous 6)
  const week = [today, ...history.slice(0, 6)].slice(0, 7).reverse();
  const maxSteps = Math.max(profile.stepGoal, ...week.map((d) => d.steps), 1);

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src={logo} alt="MamaFit AI" className="h-11 w-11 rounded-2xl object-cover shadow-soft" />
          <div>
            <p className="text-sm text-muted-foreground">{greet()}</p>
            <h1 className="font-display text-2xl font-semibold tracking-tight">
              {profile.name} <span className="inline-block animate-float">🌸</span>
            </h1>
          </div>
        </div>
        <Link to="/profile" className="flex items-center gap-1.5 rounded-2xl gradient-peach px-3 py-2 shadow-soft">
          <Flame className="h-4 w-4 text-foreground" />
          <span className="font-display text-sm font-semibold">{streak}</span>
        </Link>
      </header>

      {/* Pregnancy week hero */}
      <motion.div whileHover={{ y: -2 }} className="relative overflow-hidden rounded-3xl gradient-hero p-5 shadow-soft">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/30 blur-2xl" />
        <div className="relative flex items-center gap-5">
          <div className="grid h-20 w-20 place-items-center rounded-3xl bg-white/40 backdrop-blur-md">
            <span className="font-display text-3xl font-semibold text-foreground">{profile.pregnancyWeek}</span>
          </div>
          <div className="flex-1">
            <p className="text-xs font-medium uppercase tracking-wider text-foreground/70">Pregnancy week</p>
            <h2 className="font-display text-xl font-semibold leading-tight">Baby is growing strong 🌽</h2>
            <p className="mt-1 text-xs text-foreground/70">Trimester {profile.pregnancyWeek <= 13 ? "1" : profile.pregnancyWeek <= 26 ? "2" : "3"} · {Math.max(0, 40 - profile.pregnancyWeek)} weeks to go</p>
          </div>
        </div>
      </motion.div>

      {/* Health score */}
      <motion.div className="glass rounded-3xl p-5" whileHover={{ y: -2 }}>
        <div className="flex items-center gap-5">
          <ProgressRing value={score / 100} size={110} stroke={11}>
            <div className="text-center">
              <div className="font-display text-3xl font-semibold">{score}</div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Score</div>
            </div>
          </ProgressRing>
          <div className="flex-1">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Daily health</p>
            <h3 className="font-display text-xl font-semibold">
              {score >= 80 ? "You're glowing today" : score >= 50 ? "Keep going gently" : "Let's start small"}
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">Water, nutrition, steps, sleep & movement.</p>
          </div>
        </div>
      </motion.div>

      {/* 3 small trackers */}
      <div className="grid grid-cols-3 gap-3">
        <Link to="/activity" className="glass rounded-3xl p-4 transition active:scale-[0.97]">
          <div className="grid h-10 w-10 place-items-center rounded-2xl gradient-mint">
            <Droplets className="h-5 w-5 text-foreground/80" />
          </div>
          <div className="mt-3 font-display text-2xl font-semibold">{(today.waterMl / 1000).toFixed(2)}<span className="text-sm font-normal text-muted-foreground">L</span></div>
          <div className="text-[11px] text-muted-foreground">{Math.round(waterPct * 100)}% hydrated</div>
        </Link>
        <Link to="/activity" className="glass rounded-3xl p-4 transition active:scale-[0.97]">
          <div className="grid h-10 w-10 place-items-center rounded-2xl gradient-peach">
            <Footprints className="h-5 w-5 text-foreground/80" />
          </div>
          <div className="mt-3 font-display text-2xl font-semibold">{today.steps.toLocaleString()}</div>
          <div className="text-[11px] text-muted-foreground">{Math.round(stepsPct * 100)}% of goal</div>
        </Link>
        <Link to="/nutrition" className="glass rounded-3xl p-4 transition active:scale-[0.97]">
          <div className="grid h-10 w-10 place-items-center rounded-2xl gradient-rose">
            <Apple className="h-5 w-5 text-foreground/80" />
          </div>
          <div className="mt-3 font-display text-2xl font-semibold">{Math.round(totals.cal)}</div>
          <div className="text-[11px] text-muted-foreground">/{profile.calorieGoal} kcal</div>
        </Link>
      </div>

      {/* Weekly steps chart */}
      <Link to="/activity" className="block">
        <motion.div whileHover={{ y: -2 }} className="glass rounded-3xl p-5">
          <div className="mb-3 flex items-end justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">This week</p>
              <h3 className="font-display text-lg font-semibold">Steps</h3>
            </div>
            <p className="text-xs text-muted-foreground">Goal {profile.stepGoal.toLocaleString()}</p>
          </div>
          <div className="flex h-24 items-end justify-between gap-2">
            {week.map((d, i) => {
              const h = Math.max(4, (d.steps / maxSteps) * 100);
              const isToday = i === week.length - 1;
              const day = new Date(d.date + "T00:00:00").toLocaleDateString(undefined, { weekday: "narrow" });
              return (
                <div key={d.date + i} className="flex flex-1 flex-col items-center gap-1">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${h}%` }}
                    transition={{ duration: 0.6, delay: i * 0.05 }}
                    className={`w-full rounded-t-lg ${isToday ? "gradient-rose shadow-glow" : "bg-muted"}`}
                  />
                  <span className={`text-[10px] ${isToday ? "font-semibold text-foreground" : "text-muted-foreground"}`}>{day}</span>
                </div>
              );
            })}
          </div>
        </motion.div>
      </Link>

      {/* Nutrients X/7 */}
      <Link to="/nutrition" className="block">
        <motion.div whileHover={{ y: -2 }} className="glass rounded-3xl p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Nutrients</p>
              <h3 className="font-display text-2xl font-semibold">{done}/{total} <span className="text-sm font-normal text-muted-foreground">completed today</span></h3>
            </div>
            <Heart className="h-5 w-5 text-primary" />
          </div>
          <div className="mt-4 grid grid-cols-7 gap-2">
            {Array.from({ length: total }).map((_, i) => (
              <div key={i} className={`h-2 rounded-full ${i < done ? "gradient-rose" : "bg-muted"}`} />
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Protein · Fiber · Iron · Calcium · Folate · Water · Calories</p>
        </motion.div>
      </Link>

      {/* Sleep + Mood */}
      <div className="grid grid-cols-2 gap-3">
        <Link to="/activity" className="glass rounded-3xl p-4">
          <div className="flex items-center gap-2">
            <Moon className="h-4 w-4 text-primary" />
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Sleep</p>
          </div>
          <div className="mt-2 font-display text-2xl font-semibold">{today.sleepHours.toFixed(1)}<span className="text-sm font-normal text-muted-foreground">h</span></div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
            <motion.div className="h-full gradient-lav" initial={{ width: 0 }} animate={{ width: `${sleepPct * 100}%` }} />
          </div>
        </Link>
        <motion.div whileHover={{ y: -2 }} className="glass rounded-3xl p-4">
          <div className="flex items-center gap-2">
            <Smile className="h-4 w-4 text-primary" />
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Mood</p>
          </div>
          <div className="mt-3 flex justify-between">
            {(["😢", "😕", "🙂", "😊", "🥰"] as const).map((emoji, i) => {
              const v = (i + 1) as 1 | 2 | 3 | 4 | 5;
              const active = today.mood === v;
              return (
                <button
                  key={emoji}
                  onClick={() => setMood(v)}
                  className={`grid h-8 w-8 place-items-center rounded-2xl text-base transition ${active ? "gradient-rose shadow-glow scale-110" : "hover:bg-muted"}`}
                >
                  {emoji}
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Daily tip */}
      <motion.div whileHover={{ y: -2 }} className="rounded-3xl gradient-lav p-5 shadow-soft">
        <p className="text-xs font-medium uppercase tracking-wider text-foreground/70">Today's tip</p>
        <p className="mt-1 font-display text-base leading-snug">
          Sip water through the day rather than gulping — it reduces swelling & supports baby's circulation.
        </p>
      </motion.div>

      {/* Floating AI */}
      <Link
        to="/coach"
        className="fixed bottom-24 right-4 z-40 grid h-14 w-14 place-items-center rounded-full gradient-rose shadow-glow animate-pulse-glow"
      >
        <Sparkles className="h-6 w-6 text-primary-foreground" />
      </Link>
    </div>
  );
}
