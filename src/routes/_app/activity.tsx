import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Droplets, Plus, Minus, Footprints, Play, Square, Flame, Moon, Smartphone } from "lucide-react";
import { useApp } from "@/lib/store";
import ProgressRing from "@/components/ProgressRing";
import WaterReminders from "@/components/WaterReminders";

export const Route = createFileRoute("/_app/activity")({
  head: () => ({
    meta: [
      { title: "Activity — MamaFit AI" },
      { name: "description", content: "Track your pregnancy activity: hydration, steps, walking sessions, and sleep. Stay gently active every day." },
      { property: "og:title", content: "Activity — MamaFit AI" },
      { property: "og:description", content: "Track your pregnancy activity: hydration, steps, walking sessions, and sleep. Stay gently active every day." },
      { property: "og:url", content: "https://radiant-mama-ai.lovable.app/activity" },
    ],
  }),
  component: Activity,
});

type MotionState = "unknown" | "granted" | "denied" | "unsupported" | "manual";

function Activity() {
  const profile = useApp((s) => s.profile);
  const today = useApp((s) => s.today);
  const addWater = useApp((s) => s.addWater);
  const resetWater = useApp((s) => s.resetWater);
  const walking = useApp((s) => s.walking);
  const startWalk = useApp((s) => s.startWalk);
  const stopWalk = useApp((s) => s.stopWalk);
  const addSteps = useApp((s) => s.addSteps);
  const setSleep = useApp((s) => s.setSleep);

  const waterPct = Math.min(1, today.waterMl / profile.waterGoalMl);
  const stepsPct = Math.min(1, today.steps / profile.stepGoal);

  const [motionState, setMotionState] = useState<MotionState>("unknown");
  const lastPeak = useRef(0);
  const recentMags = useRef<number[]>([]);

  // Detect platform support
  useEffect(() => {
    if (typeof window === "undefined" || !("DeviceMotionEvent" in window)) {
      setMotionState("unsupported");
    }
  }, []);

  const requestMotion = async () => {
    const D = (window as unknown as { DeviceMotionEvent?: { requestPermission?: () => Promise<string> } })
      .DeviceMotionEvent;
    if (D && typeof D.requestPermission === "function") {
      try {
        const res = await D.requestPermission();
        setMotionState(res === "granted" ? "granted" : "denied");
      } catch {
        setMotionState("denied");
      }
    } else {
      setMotionState("granted"); // Android & desktop don't need permission
    }
  };

  // Real accelerometer-based step detection (peak detection on magnitude)
  useEffect(() => {
    if (!walking || motionState !== "granted") return;

    const handler = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity;
      if (!a) return;
      const mag = Math.sqrt((a.x || 0) ** 2 + (a.y || 0) ** 2 + (a.z || 0) ** 2);
      const arr = recentMags.current;
      arr.push(mag);
      if (arr.length > 20) arr.shift();
      const avg = arr.reduce((s, v) => s + v, 0) / arr.length;
      const now = Date.now();
      // Peak threshold relative to gravity baseline (~9.8) + adaptive avg.
      if (mag > avg + 2.2 && mag > 11.5 && now - lastPeak.current > 320) {
        lastPeak.current = now;
        addSteps(1);
      }
    };
    window.addEventListener("devicemotion", handler);
    return () => window.removeEventListener("devicemotion", handler);
  }, [walking, motionState, addSteps]);

  const onStart = async () => {
    if (motionState === "unknown") await requestMotion();
    startWalk();
  };

  // Stride length from height (cm), fallback 0.75m
  const stride = profile.heightCm > 0 ? (profile.heightCm * 0.415) / 100 : 0.75;
  const distanceKm = ((today.steps * stride) / 1000).toFixed(2);
  // Calories ~ steps × 0.04 × (weight/68) for weight scaling
  const cal = today.steps * 0.04 * (profile.weightKg > 0 ? profile.weightKg / 68 : 1);
  const calories = Math.round(cal);

  return (
    <div className="space-y-5">
      <header>
        <p className="text-sm text-muted-foreground">Activity</p>
        <h1 className="font-display text-3xl font-semibold">Move, hydrate, rest</h1>
      </header>

      {/* Water */}
      <div className="glass rounded-3xl p-5">
        <div className="mb-3 flex items-center gap-2">
          <Droplets className="h-4 w-4 text-primary" />
          <h2 className="font-display text-lg font-semibold">Hydration</h2>
        </div>
        <div className="flex items-center gap-5">
          <div className="relative h-44 w-24 overflow-hidden rounded-[2rem] border-4 border-foreground/10 bg-white/40 shadow-soft">
            <motion.div
              className="absolute bottom-0 left-0 right-0 gradient-sky"
              initial={false}
              animate={{ height: `${waterPct * 100}%` }}
              transition={{ type: "spring", stiffness: 80, damping: 16 }}
            >
              <motion.div
                className="absolute -top-2 left-0 right-0 h-3 rounded-[50%] bg-white/40"
                animate={{ x: [-2, 2, -2] }}
                transition={{ duration: 2.4, repeat: Infinity }}
              />
            </motion.div>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <div className="font-display text-2xl font-semibold drop-shadow">
                {(today.waterMl / 1000).toFixed(2)}L
              </div>
              <div className="text-[10px] text-foreground/70">{Math.round(waterPct * 100)}%</div>
            </div>
          </div>

          <div className="flex-1 space-y-2">
            <div className="text-xs text-muted-foreground">
              {Math.max(0, profile.waterGoalMl - today.waterMl)} ml to go · goal {(profile.waterGoalMl / 1000).toFixed(1)}L
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[150, 250, 500].map((ml) => (
                <button
                  key={ml}
                  onClick={() => addWater(ml)}
                  className="rounded-2xl gradient-sky py-2.5 text-xs font-semibold shadow-soft transition active:scale-95"
                >
                  +{ml}ml
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button onClick={() => addWater(-100)} className="flex flex-1 items-center justify-center gap-1 rounded-2xl glass py-2 text-xs font-medium">
                <Minus className="h-3 w-3" /> 100
              </button>
              <button onClick={() => addWater(100)} className="flex flex-1 items-center justify-center gap-1 rounded-2xl glass py-2 text-xs font-medium">
                <Plus className="h-3 w-3" /> 100
              </button>
              <button onClick={resetWater} className="rounded-2xl border border-border px-3 py-2 text-xs font-medium text-muted-foreground">
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      <WaterReminders />

      {/* Steps */}
      <div className="glass rounded-3xl p-5">
        <div className="mb-3 flex items-center gap-2">
          <Footprints className="h-4 w-4 text-primary" />
          <h2 className="font-display text-lg font-semibold">Steps</h2>
        </div>
        <div className="flex items-center gap-5">
          <ProgressRing value={stepsPct} size={150} stroke={13} gradientId="stepGrad" from="oklch(0.85 0.13 50)" to="oklch(0.7 0.18 25)">
            <div className="text-center">
              <div className="font-display text-3xl font-semibold">{today.steps.toLocaleString()}</div>
              <div className="text-[10px] text-muted-foreground">/ {profile.stepGoal.toLocaleString()}</div>
            </div>
          </ProgressRing>
          <div className="flex-1 space-y-3">
            <div className="rounded-2xl bg-muted/60 p-3">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Distance</div>
              <div className="font-display text-lg font-semibold">{distanceKm} km</div>
            </div>
            <div className="rounded-2xl bg-muted/60 p-3">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <Flame className="h-3 w-3" /> Calories
              </div>
              <div className="font-display text-lg font-semibold">{calories} kcal</div>
            </div>
          </div>
        </div>

        {motionState === "unsupported" && (
          <div className="mt-4 rounded-2xl bg-muted/60 p-3 text-[11px] text-muted-foreground">
            Real motion sensors aren't available on this browser. Use the +100 button to log steps manually, or open MamaFit AI on your phone for live tracking.
          </div>
        )}
        {motionState === "denied" && (
          <div className="mt-4 rounded-2xl bg-destructive/10 p-3 text-[11px] text-destructive">
            Motion permission denied. Enable it in your browser settings to track steps automatically.
          </div>
        )}

        <button
          onClick={() => (walking ? stopWalk() : onStart())}
          className={`mt-4 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-semibold shadow-soft transition active:scale-[0.98] ${
            walking ? "bg-destructive text-destructive-foreground" : "gradient-rose text-primary-foreground"
          }`}
        >
          {walking ? <><Square className="h-4 w-4" /> Stop walking</> : <><Play className="h-4 w-4" /> Start walking</>}
        </button>
        {walking && motionState === "granted" && (
          <p className="mt-2 flex items-center justify-center gap-1 text-center text-xs text-muted-foreground">
            <Smartphone className="h-3 w-3" /> <span className="animate-pulse">Reading motion sensors...</span>
          </p>
        )}

        <div className="mt-3 flex gap-2">
          <button onClick={() => addSteps(100)} className="flex-1 rounded-xl glass py-2 text-xs font-medium">+100 steps</button>
          <button onClick={() => addSteps(500)} className="flex-1 rounded-xl glass py-2 text-xs font-medium">+500 steps</button>
          <button onClick={() => addSteps(1000)} className="flex-1 rounded-xl glass py-2 text-xs font-medium">+1000</button>
        </div>
      </div>

      {/* Sleep */}
      <div className="glass rounded-3xl p-5">
        <div className="mb-3 flex items-center gap-2">
          <Moon className="h-4 w-4 text-primary" />
          <h2 className="font-display text-lg font-semibold">Sleep</h2>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="font-display text-4xl font-semibold">{today.sleepHours.toFixed(1)}</span>
          <span className="text-sm text-muted-foreground">hours / {profile.sleepGoalHours}h</span>
        </div>
        <input
          type="range"
          min={0}
          max={14}
          step={0.5}
          value={today.sleepHours}
          onChange={(e) => setSleep(parseFloat(e.target.value))}
          className="mt-3 w-full accent-[var(--primary)]"
        />
        <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
          <span>0h</span><span>7h</span><span>14h</span>
        </div>
      </div>
    </div>
  );
}
