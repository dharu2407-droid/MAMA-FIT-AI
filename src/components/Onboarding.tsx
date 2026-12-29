import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, ChevronRight, Sparkles } from "lucide-react";
import { useApp } from "@/lib/store";

export default function Onboarding() {
  const profile = useApp((s) => s.profile);
  const setProfile = useApp((s) => s.setProfile);
  const [step, setStep] = useState(0);
  const [name, setName] = useState(profile.name === "Sarah" ? "" : profile.name);
  const [weight, setWeight] = useState(profile.weightKg || 60);
  const [height, setHeight] = useState(profile.heightCm || 165);
  const [week, setWeek] = useState(profile.pregnancyWeek || 12);

  if (profile.onboarded) return null;

  const next = () => setStep((s) => s + 1);
  const finish = () => {
    setProfile({
      name: name.trim() || "Mama",
      weightKg: Math.max(30, Math.min(200, +weight || 0)),
      heightCm: Math.max(120, Math.min(220, +height || 0)),
      pregnancyWeek: Math.max(1, Math.min(40, +week || 1)),
      onboarded: true,
    });
  };

  const steps = [
    {
      title: "What should we call you?",
      sub: "Your beautiful name, mama.",
      field: (
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Aisha"
          className="w-full rounded-2xl bg-muted/60 px-4 py-4 text-center font-display text-2xl outline-none focus:ring-2 focus:ring-primary"
        />
      ),
      canNext: name.trim().length > 0,
    },
    {
      title: "Your weight & height",
      sub: "We'll personalize your goals.",
      field: (
        <div className="grid grid-cols-2 gap-3">
          <NumberCard label="Weight" unit="kg" value={weight} setValue={setWeight} min={30} max={200} />
          <NumberCard label="Height" unit="cm" value={height} setValue={setHeight} min={120} max={220} />
        </div>
      ),
      canNext: weight > 0 && height > 0,
    },
    {
      title: "Pregnancy week",
      sub: "How far along are you?",
      field: (
        <div className="space-y-4">
          <div className="grid place-items-center rounded-3xl gradient-rose py-6 text-primary-foreground shadow-glow">
            <div className="font-display text-6xl font-semibold">{week}</div>
            <div className="text-xs uppercase tracking-wider opacity-90">weeks</div>
          </div>
          <input
            type="range"
            min={1}
            max={40}
            value={week}
            onChange={(e) => setWeek(+e.target.value)}
            className="w-full accent-primary"
          />
          <p className="text-center text-xs text-muted-foreground">Trimester {week <= 13 ? 1 : week <= 26 ? 2 : 3} · {40 - week} weeks to go</p>
        </div>
      ),
      canNext: true,
    },
  ];

  const cur = steps[step];
  const isLast = step === steps.length - 1;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 z-[100] flex flex-col bg-background/80 backdrop-blur-2xl"
      >
        <motion.div
          className="pointer-events-none absolute -top-20 -left-20 h-72 w-72 rounded-full gradient-rose opacity-50 blur-3xl"
          animate={{ y: [0, 20, 0] }} transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          className="pointer-events-none absolute bottom-0 -right-20 h-80 w-80 rounded-full gradient-lav opacity-50 blur-3xl"
          animate={{ y: [0, -20, 0] }} transition={{ duration: 9, repeat: Infinity }}
        />

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-6 pb-8 pt-10">
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-2xl gradient-rose shadow-glow">
              <Heart className="h-4 w-4 text-primary-foreground" fill="currentColor" />
            </div>
            <span className="font-display text-lg font-semibold">MamaFit AI</span>
          </div>

          <div className="mt-6 flex gap-1.5">
            {steps.map((_, i) => (
              <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${i <= step ? "gradient-rose" : "bg-muted"}`} />
            ))}
          </div>

          <div className="flex flex-1 flex-col justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                <div>
                  <Sparkles className="mb-3 h-6 w-6 text-primary" />
                  <h2 className="font-display text-3xl font-semibold leading-tight">{cur.title}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{cur.sub}</p>
                </div>
                <div>{cur.field}</div>
              </motion.div>
            </AnimatePresence>
          </div>

          <button
            disabled={!cur.canNext}
            onClick={isLast ? finish : next}
            className="flex w-full items-center justify-center gap-2 rounded-full gradient-rose py-4 font-semibold text-primary-foreground shadow-glow transition active:scale-[0.98] disabled:opacity-50"
          >
            {isLast ? "Begin journey" : "Continue"}
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

function NumberCard({ label, unit, value, setValue, min, max }: { label: string; unit: string; value: number; setValue: (n: number) => void; min: number; max: number }) {
  return (
    <div className="rounded-3xl glass p-4 text-center">
      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        onChange={(e) => setValue(+e.target.value)}
        className="mt-2 w-full bg-transparent text-center font-display text-3xl font-semibold outline-none"
      />
      <p className="text-xs text-muted-foreground">{unit}</p>
    </div>
  );
}
