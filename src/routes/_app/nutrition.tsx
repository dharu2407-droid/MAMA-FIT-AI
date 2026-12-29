import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState } from "react";
import { Search, Plus, Trash2, Leaf, AlertTriangle } from "lucide-react";
import { useApp, useNutrientTotals, type MealType } from "@/lib/store";
import { FOODS, AVOID_FOODS } from "@/lib/foods";
import ProgressRing from "@/components/ProgressRing";

export const Route = createFileRoute("/_app/nutrition")({
  head: () => ({
    meta: [
      { title: "Nutrition — MamaFit AI" },
      { name: "description", content: "Log meals, track calories, protein, iron, calcium, and folate. Get pregnancy-safe food guidance and regional recommendations." },
      { property: "og:title", content: "Nutrition — MamaFit AI" },
      { property: "og:description", content: "Log meals, track calories, protein, iron, calcium, and folate. Get pregnancy-safe food guidance and regional recommendations." },
      { property: "og:url", content: "https://radiant-mama-ai.lovable.app/nutrition" },
    ],
  }),
  component: Nutrition,
});

const MEALS: { key: MealType; label: string; emoji: string }[] = [
  { key: "breakfast", label: "Breakfast", emoji: "🌅" },
  { key: "lunch", label: "Lunch", emoji: "☀️" },
  { key: "dinner", label: "Dinner", emoji: "🌙" },
  { key: "snack", label: "Snack", emoji: "🍓" },
];

function Nutrition() {
  const profile = useApp((s) => s.profile);
  const today = useApp((s) => s.today);
  const logMeal = useApp((s) => s.logMeal);
  const removeMeal = useApp((s) => s.removeMeal);
  const totals = useNutrientTotals();

  const [q, setQ] = useState("");
  const [meal, setMeal] = useState<MealType>("breakfast");
  const filtered = FOODS.filter((f) => f.name.toLowerCase().includes(q.toLowerCase()));

  const calPct = Math.min(1, totals.cal / profile.calorieGoal);

  const macros = [
    { label: "Protein", val: totals.protein, goal: profile.proteinGoal, color: "gradient-rose" },
    { label: "Fiber", val: totals.fiber, goal: profile.fiberGoal, color: "gradient-mint" },
    { label: "Iron", val: totals.iron, goal: profile.ironGoal, color: "gradient-peach" },
    { label: "Calcium", val: totals.calcium, goal: profile.calciumGoal, color: "gradient-sky" },
    { label: "Folate", val: totals.folate, goal: profile.folateGoal, color: "gradient-lav" },
  ];

  return (
    <div className="space-y-5">
      <header>
        <p className="text-sm text-muted-foreground">Nutrition</p>
        <h1 className="font-display text-3xl font-semibold">Nourish you both</h1>
      </header>

      {/* Calories ring + macros */}
      <div className="glass rounded-3xl p-5">
        <div className="flex items-center gap-5">
          <ProgressRing value={calPct} size={130} stroke={12}>
            <div className="text-center">
              <div className="font-display text-2xl font-semibold">{Math.round(totals.cal)}</div>
              <div className="text-[10px] text-muted-foreground">/ {profile.calorieGoal} kcal</div>
            </div>
          </ProgressRing>
          <div className="flex-1 space-y-3">
            {macros.map((m) => {
              const pct = Math.min(1, m.val / m.goal);
              return (
                <div key={m.label}>
                  <div className="flex justify-between text-xs">
                    <span className="font-medium">{m.label}</span>
                    <span className="text-muted-foreground">
                      {Math.round(m.val)}/{m.goal}
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                    <motion.div
                      className={`h-full ${m.color}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct * 100}%` }}
                      transition={{ duration: 0.7 }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Meal selector */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {MEALS.map((m) => (
          <button
            key={m.key}
            onClick={() => setMeal(m.key)}
            className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition ${
              meal === m.key ? "gradient-rose text-primary-foreground shadow-glow" : "glass text-foreground"
            }`}
          >
            <span>{m.emoji}</span> {m.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="glass flex items-center gap-2 rounded-2xl px-4 py-3">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search foods..."
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>

      {/* Food list */}
      <div className="space-y-2">
        {filtered.slice(0, 12).map((f) => (
          <motion.div
            key={f.id}
            whileHover={{ y: -1 }}
            className="glass flex items-center justify-between rounded-2xl p-3"
          >
            <div>
              <div className="font-medium leading-tight">{f.name}</div>
              <div className="text-xs text-muted-foreground">
                {f.serving} · {f.cal} kcal · P {f.protein}g
              </div>
            </div>
            <button
              onClick={() => logMeal(f, meal)}
              className="grid h-9 w-9 place-items-center rounded-full gradient-rose shadow-glow transition active:scale-90"
              aria-label="Add"
            >
              <Plus className="h-4 w-4 text-primary-foreground" />
            </button>
          </motion.div>
        ))}
        {filtered.length === 0 && (
          <p className="py-6 text-center text-sm text-muted-foreground">No foods found.</p>
        )}
      </div>

      {/* Logged meals */}
      {today.meals.length > 0 && (
        <div className="glass rounded-3xl p-4">
          <h3 className="mb-3 font-display text-lg font-semibold">Today's meals</h3>
          <div className="space-y-2">
            {today.meals.map((m) => (
              <div key={`${m.id}-${m.loggedAt}`} className="flex items-center justify-between rounded-2xl bg-muted/50 p-3">
                <div>
                  <div className="text-sm font-medium">{m.name}</div>
                  <div className="text-[11px] text-muted-foreground capitalize">{m.meal} · {m.cal} kcal</div>
                </div>
                <button onClick={() => removeMeal(m.id, m.loggedAt)} className="text-muted-foreground hover:text-destructive">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Avoid foods */}
      <div className="rounded-3xl border border-destructive/20 bg-destructive/5 p-5">
        <div className="mb-2 flex items-center gap-2 text-destructive">
          <AlertTriangle className="h-4 w-4" />
          <h3 className="font-display text-base font-semibold">Avoid during pregnancy</h3>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {AVOID_FOODS.map((f) => (
            <span key={f} className="rounded-full bg-background/60 px-3 py-1 text-[11px]">{f}</span>
          ))}
        </div>
      </div>

      <div className="rounded-3xl gradient-mint p-5">
        <Leaf className="mb-2 h-5 w-5" />
        <p className="font-display text-base">
          Leafy greens, lentils & eggs are your best friends — iron, folate & protein in every bite.
        </p>
      </div>
    </div>
  );
}
