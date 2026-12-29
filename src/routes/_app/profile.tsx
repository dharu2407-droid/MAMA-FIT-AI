import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useRef, useState } from "react";
import { Award, Camera, Moon, Sun, Flame, LogOut, Settings } from "lucide-react";
import { useApp } from "@/lib/store";
import logo from "@/assets/mamafit-logo.jpeg";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/_app/profile")({
  head: () => ({
    meta: [
      { title: "Profile — MamaFit AI" },
      { name: "description", content: "Manage your pregnancy profile, set wellness goals, and track your daily streak in MamaFit AI." },
      { property: "og:title", content: "Profile — MamaFit AI" },
      { property: "og:description", content: "Manage your pregnancy profile, set wellness goals, and track your daily streak in MamaFit AI." },
      { property: "og:url", content: "https://radiant-mama-ai.lovable.app/profile" },
    ],
  }),
  component: Profile,
});

function Profile() {
  const profile = useApp((s) => s.profile);
  const setProfile = useApp((s) => s.setProfile);
  const toggleTheme = useApp((s) => s.toggleTheme);
  const streak = useApp((s) => s.streak);
  const logout = useApp((s) => s.logout);
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [showLogout, setShowLogout] = useState(false);

  const onPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3_000_000) {
      alert("Please choose a photo smaller than 3MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setProfile({ photo: String(reader.result) });
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-semibold">Profile</h1>
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="grid h-10 w-10 place-items-center rounded-2xl glass transition active:scale-90"
        >
          {profile.theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </header>

      <motion.div whileHover={{ y: -2 }} className="glass rounded-3xl p-5">
        <div className="flex items-center gap-4">
          <button
            onClick={() => fileRef.current?.click()}
            className="relative grid h-20 w-20 place-items-center overflow-hidden rounded-3xl gradient-rose shadow-glow"
          >
            {profile.photo ? (
              <img src={profile.photo} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="font-display text-3xl font-semibold text-primary-foreground">{profile.name[0]}</span>
            )}
            <span className="absolute bottom-0 right-0 grid h-6 w-6 place-items-center rounded-full bg-foreground text-background">
              <Camera className="h-3 w-3" />
            </span>
          </button>
          <input ref={fileRef} type="file" accept="image/*" onChange={onPhoto} className="hidden" />
          <div className="flex-1">
            <input
              value={profile.name}
              onChange={(e) => setProfile({ name: e.target.value })}
              className="w-full bg-transparent font-display text-xl font-semibold outline-none"
            />
            <p className="text-sm text-muted-foreground">Week {profile.pregnancyWeek} · Trimester {profile.pregnancyWeek <= 13 ? 1 : profile.pregnancyWeek <= 26 ? 2 : 3}</p>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          <Section title="Login details">
            <TextField label="Email" type="email" placeholder="you@example.com" value={profile.email} onChange={(v) => setProfile({ email: v })} />
            <TextField label="Phone" type="tel" placeholder="+1 555 000 0000" value={profile.phone} onChange={(v) => setProfile({ phone: v })} />
          </Section>

          <Section title="Pregnancy">
            <TextField label="Due date" type="date" value={profile.dueDate} onChange={(v) => setProfile({ dueDate: v })} />
            <TextField label="Blood group" placeholder="O+" value={profile.bloodGroup} onChange={(v) => setProfile({ bloodGroup: v })} />
            <Field label="Pregnancy week" value={profile.pregnancyWeek} onChange={(v) => setProfile({ pregnancyWeek: Math.max(1, Math.min(40, +v || 1)) })} />
          </Section>

          <Section title="Body">
            <Field label="Weight (kg)" value={profile.weightKg} onChange={(v) => setProfile({ weightKg: Math.max(0, +v || 0) })} />
            <Field label="Height (cm)" value={profile.heightCm} onChange={(v) => setProfile({ heightCm: Math.max(0, +v || 0) })} />
          </Section>

          <Section title="Daily goals">
            <Field label="Water (ml)" value={profile.waterGoalMl} onChange={(v) => setProfile({ waterGoalMl: Math.max(500, +v || 0) })} />
            <Field label="Steps" value={profile.stepGoal} onChange={(v) => setProfile({ stepGoal: Math.max(1000, +v || 0) })} />
            <Field label="Calories" value={profile.calorieGoal} onChange={(v) => setProfile({ calorieGoal: Math.max(1200, +v || 0) })} />
            <Field label="Sleep (hours)" value={profile.sleepGoalHours} onChange={(v) => setProfile({ sleepGoalHours: Math.max(4, Math.min(12, +v || 8)) })} />
          </Section>
        </div>

        <Section title="Account">
          <button
            onClick={() => setShowLogout(true)}
            className="flex w-full items-center gap-3 rounded-2xl bg-muted/50 px-3 py-3 transition active:scale-[0.98]"
          >
            <Settings className="h-4 w-4 text-muted-foreground" />
            <span className="flex-1 text-left text-sm font-medium">Settings</span>
            <span className="text-xs text-muted-foreground">Log out</span>
          </button>
        </Section>
      </motion.div>

      <div className="flex items-center gap-3 rounded-3xl gradient-peach p-4 shadow-soft">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/40 backdrop-blur">
          <Flame className="h-6 w-6 text-foreground" />
        </div>
        <div className="flex-1">
          <p className="text-[10px] font-medium uppercase tracking-wider text-foreground/70">Current streak</p>
          <p className="font-display text-2xl font-semibold">{streak} {streak === 1 ? "day" : "days"}</p>
        </div>
        <Award className="h-5 w-5 text-foreground/60" />
      </div>

      <div className="flex items-center gap-3 rounded-3xl glass p-4">
        <img src={logo} alt="MamaFit AI" className="h-14 w-14 rounded-2xl object-cover shadow-soft" />
        <div>
          <p className="font-display text-base font-semibold">MamaFit AI</p>
          <p className="text-xs text-muted-foreground">Your pregnancy wellness companion</p>
        </div>
      </div>

      <div className="rounded-3xl gradient-rose p-5 text-primary-foreground shadow-glow">
        <p className="font-display text-lg font-semibold">You're doing beautifully 🌸</p>
        <p className="mt-1 text-sm opacity-90">Every gentle step is a gift to baby.</p>
      </div>

      <motion.button
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setShowLogout(true)}
        className="flex w-full items-center justify-center gap-2 rounded-3xl bg-destructive py-4 font-semibold text-destructive-foreground shadow-soft"
      >
        <LogOut className="h-5 w-5" />
        Log Out
      </motion.button>

      <AlertDialog open={showLogout} onOpenChange={setShowLogout}>
        <AlertDialogContent className="rounded-3xl border-none bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-xl">Log Out</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to logout? This will clear all your saved data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-row">
            <AlertDialogCancel className="rounded-full border-none bg-muted px-6 py-3 text-sm font-medium text-foreground hover:bg-muted/80">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                logout();
                navigate({ to: "/home" });
              }}
              className="rounded-full bg-destructive px-6 py-3 text-sm font-semibold text-destructive-foreground hover:bg-destructive/90"
            >
              Logout
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: number; onChange: (v: string) => void }) {
  return (
    <label className="flex items-center justify-between rounded-2xl bg-muted/50 px-3 py-2.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <input type="number" value={value} onChange={(e) => onChange(e.target.value)} className="w-24 bg-transparent text-right text-sm font-semibold outline-none" />
    </label>
  );
}

function TextField({ label, value, onChange, type = "text", placeholder }: { label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string }) {
  return (
    <label className="flex items-center justify-between gap-3 rounded-2xl bg-muted/50 px-3 py-2.5">
      <span className="shrink-0 text-xs text-muted-foreground">{label}</span>
      <input type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className="min-w-0 flex-1 bg-transparent text-right text-sm font-medium outline-none placeholder:text-muted-foreground/60" />
    </label>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{title}</p>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

