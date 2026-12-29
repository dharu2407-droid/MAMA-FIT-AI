import { create } from "zustand";
import { persist } from "zustand/middleware";

export type MealType = "breakfast" | "lunch" | "dinner" | "snack";

export interface FoodItem {
  id: string;
  name: string;
  serving: string;
  cal: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  iron: number;
  calcium: number;
  folate?: number;
  vitC?: number;
  vitD?: number;
  pregnancySafe: boolean;
}

export interface LoggedFood extends FoodItem {
  loggedAt: number;
  meal: MealType;
}

export type Theme = "light" | "dark";

export interface Reminder {
  id: string;
  time: string; // "HH:MM"
  enabled: boolean;
  label?: string;
}

interface DayState {
  date: string;
  steps: number;
  waterMl: number;
  exerciseMin: number;
  sleepHours: number;
  meals: LoggedFood[];
  mood?: 1 | 2 | 3 | 4 | 5;
}

interface Profile {
  name: string;
  email: string;
  phone: string;
  dueDate: string;
  bloodGroup: string;
  weightKg: number;
  heightCm: number;
  photo: string;
  onboarded: boolean;
  pregnancyWeek: number;
  waterGoalMl: number;
  stepGoal: number;
  calorieGoal: number;
  proteinGoal: number;
  ironGoal: number;
  calciumGoal: number;
  fiberGoal: number;
  folateGoal: number;
  exerciseGoalMin: number;
  sleepGoalHours: number;
  theme: Theme;
}

interface AppState {
  profile: Profile;
  today: DayState;
  history: DayState[];
  walking: boolean;
  walkStartedAt?: number;
  reminders: Reminder[];
  streak: number;
  lastStreakDate: string; // last date the streak was credited
  setProfile: (p: Partial<Profile>) => void;
  toggleTheme: () => void;
  ensureToday: () => void;
  addWater: (ml: number) => void;
  resetWater: () => void;
  addSteps: (n: number) => void;
  startWalk: () => void;
  stopWalk: () => void;
  logMeal: (food: FoodItem, meal: MealType) => void;
  removeMeal: (id: string, loggedAt: number) => void;
  addExercise: (min: number) => void;
  setSleep: (h: number) => void;
  setMood: (mood: 1 | 2 | 3 | 4 | 5) => void;
  addReminder: (time: string, label?: string) => void;
  updateReminder: (id: string, patch: Partial<Reminder>) => void;
  removeReminder: (id: string) => void;
  logout: () => void;
}

const todayStr = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const blankDay = (): DayState => ({
  date: todayStr(),
  steps: 0,
  waterMl: 0,
  exerciseMin: 0,
  sleepHours: 0,
  meals: [],
});

const dayMeetsGoal = (d: DayState, p: Profile): boolean => {
  const water = d.waterMl >= p.waterGoalMl * 0.9;
  const steps = d.steps >= p.stepGoal * 0.6;
  return water && steps;
};

const daysBetween = (a: string, b: string) => {
  const da = new Date(a + "T00:00:00").getTime();
  const db = new Date(b + "T00:00:00").getTime();
  return Math.round((db - da) / 86400000);
};

export const useApp = create<AppState>()(
  persist(
    (set, get) => ({
      profile: {
        name: "Sarah",
        email: "",
        phone: "",
        dueDate: "",
        bloodGroup: "",
        weightKg: 0,
        heightCm: 0,
        photo: "",
        onboarded: false,
        pregnancyWeek: 24,
        waterGoalMl: 2500,
        stepGoal: 8000,
        calorieGoal: 2200,
        proteinGoal: 75,
        ironGoal: 27,
        calciumGoal: 1000,
        fiberGoal: 28,
        folateGoal: 600,
        exerciseGoalMin: 30,
        sleepGoalHours: 8,
        theme: "light",
      },
      today: blankDay(),
      history: [],
      walking: false,
      reminders: [
        { id: "r1", time: "08:00", enabled: true, label: "Morning hydration" },
        { id: "r2", time: "12:00", enabled: true, label: "Lunch water" },
        { id: "r3", time: "16:00", enabled: true, label: "Afternoon sip" },
        { id: "r4", time: "20:00", enabled: true, label: "Evening glass" },
      ],
      streak: 0,
      lastStreakDate: "",
      setProfile: (p) => set((s) => ({ profile: { ...s.profile, ...p } })),
      toggleTheme: () =>
        set((s) => ({ profile: { ...s.profile, theme: s.profile.theme === "dark" ? "light" : "dark" } })),
      ensureToday: () => {
        const s = get();
        const t = s.today;
        const now = todayStr();
        if (t.date === now) {
          // Check if today's goals met → live update streak (only credit once per day)
          if (s.lastStreakDate !== now && dayMeetsGoal(t, s.profile)) {
            const gap = s.lastStreakDate ? daysBetween(s.lastStreakDate, now) : 1;
            const newStreak = gap === 1 ? s.streak + 1 : 1;
            set({ streak: newStreak, lastStreakDate: now });
          }
          return;
        }
        // Day rolled over: archive yesterday, possibly reset streak if a day was missed
        const gap = s.lastStreakDate ? daysBetween(s.lastStreakDate, now) : 999;
        const newStreak = gap > 1 ? 0 : s.streak;
        set({
          history: [t, ...s.history].slice(0, 90),
          today: blankDay(),
          walking: false,
          walkStartedAt: undefined,
          streak: newStreak,
        });
      },
      addWater: (ml) => {
        set((s) => ({ today: { ...s.today, waterMl: Math.max(0, s.today.waterMl + ml) } }));
        get().ensureToday();
      },
      resetWater: () => set((s) => ({ today: { ...s.today, waterMl: 0 } })),
      addSteps: (n) => {
        set((s) => ({ today: { ...s.today, steps: Math.max(0, s.today.steps + n) } }));
        get().ensureToday();
      },
      startWalk: () => set({ walking: true, walkStartedAt: Date.now() }),
      stopWalk: () => set({ walking: false, walkStartedAt: undefined }),
      logMeal: (food, meal) =>
        set((s) => ({ today: { ...s.today, meals: [...s.today.meals, { ...food, loggedAt: Date.now(), meal }] } })),
      removeMeal: (id, loggedAt) =>
        set((s) => ({
          today: { ...s.today, meals: s.today.meals.filter((m) => !(m.id === id && m.loggedAt === loggedAt)) },
        })),
      addExercise: (min) => set((s) => ({ today: { ...s.today, exerciseMin: s.today.exerciseMin + min } })),
      setSleep: (h) => set((s) => ({ today: { ...s.today, sleepHours: Math.max(0, Math.min(14, h)) } })),
      setMood: (mood) => set((s) => ({ today: { ...s.today, mood } })),
      addReminder: (time, label) =>
        set((s) => ({
          reminders: [...s.reminders, { id: `r${Date.now()}`, time, enabled: true, label }].sort((a, b) =>
            a.time.localeCompare(b.time)
          ),
        })),
      updateReminder: (id, patch) =>
        set((s) => ({
          reminders: s.reminders
            .map((r) => (r.id === id ? { ...r, ...patch } : r))
            .sort((a, b) => a.time.localeCompare(b.time)),
        })),
      removeReminder: (id) => set((s) => ({ reminders: s.reminders.filter((r) => r.id !== id) })),
      logout: () => {
        try {
          if (typeof window !== "undefined") {
            localStorage.removeItem("mamafit-store-v3");
            // Clear any other mamafit-related keys (older versions, chat history, etc.)
            Object.keys(localStorage)
              .filter((k) => k.startsWith("mamafit") || k.startsWith("mama-"))
              .forEach((k) => localStorage.removeItem(k));
            try {
              sessionStorage.clear();
            } catch {}
          }
        } catch {}
        set({
          profile: {
            name: "",
            email: "",
            phone: "",
            dueDate: "",
            bloodGroup: "",
            weightKg: 0,
            heightCm: 0,
            photo: "",
            onboarded: false,
            pregnancyWeek: 1,
            waterGoalMl: 2500,
            stepGoal: 8000,
            calorieGoal: 2200,
            proteinGoal: 75,
            ironGoal: 27,
            calciumGoal: 1000,
            fiberGoal: 28,
            folateGoal: 600,
            exerciseGoalMin: 30,
            sleepGoalHours: 8,
            theme: "light",
          },
          today: blankDay(),
          history: [],
          walking: false,
          walkStartedAt: undefined,
          reminders: [
            { id: "r1", time: "08:00", enabled: true, label: "Morning hydration" },
            { id: "r2", time: "12:00", enabled: true, label: "Lunch water" },
            { id: "r3", time: "16:00", enabled: true, label: "Afternoon sip" },
            { id: "r4", time: "20:00", enabled: true, label: "Evening glass" },
          ],
          streak: 0,
          lastStreakDate: "",
        });
      },
    }),
    { name: "mamafit-store-v3" }
  )
);

export function useNutrientTotals() {
  const meals = useApp((s) => s.today.meals);
  return meals.reduce(
    (a, m) => ({
      cal: a.cal + m.cal,
      protein: a.protein + m.protein,
      carbs: a.carbs + m.carbs,
      fat: a.fat + m.fat,
      fiber: a.fiber + m.fiber,
      iron: a.iron + m.iron,
      calcium: a.calcium + m.calcium,
      folate: a.folate + (m.folate || 0),
      vitC: a.vitC + (m.vitC || 0),
      vitD: a.vitD + (m.vitD || 0),
    }),
    { cal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, iron: 0, calcium: 0, folate: 0, vitC: 0, vitD: 0 }
  );
}

export function useHealthScore() {
  const p = useApp((s) => s.profile);
  const t = useApp((s) => s.today);
  const totals = useNutrientTotals();
  const water = Math.min(1, t.waterMl / p.waterGoalMl);
  const steps = Math.min(1, t.steps / p.stepGoal);
  const ex = Math.min(1, t.exerciseMin / p.exerciseGoalMin);
  const cal = Math.min(1, totals.cal / p.calorieGoal);
  const protein = Math.min(1, totals.protein / p.proteinGoal);
  const iron = Math.min(1, totals.iron / p.ironGoal);
  const sleep = Math.min(1, t.sleepHours / p.sleepGoalHours);
  return Math.round(((water + steps + ex + cal + protein + iron + sleep) / 7) * 100);
}

export function useNutrientGoalsCompleted() {
  const p = useApp((s) => s.profile);
  const t = useApp((s) => s.today);
  const totals = useNutrientTotals();
  const checks = [
    totals.protein >= p.proteinGoal,
    totals.fiber >= p.fiberGoal,
    totals.iron >= p.ironGoal,
    totals.calcium >= p.calciumGoal,
    totals.folate >= p.folateGoal,
    t.waterMl >= p.waterGoalMl,
    totals.cal >= p.calorieGoal * 0.8,
  ];
  return { done: checks.filter(Boolean).length, total: 7 };
}
