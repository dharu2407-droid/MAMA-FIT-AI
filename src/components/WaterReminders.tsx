import { useEffect, useRef, useState } from "react";
import { Bell, BellOff, Plus, Trash2, Droplets, X, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp, type Reminder } from "@/lib/store";

export function useReminderScheduler() {
  const reminders = useApp((s) => s.reminders);
  const firedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) return;

    const tick = () => {
      if (Notification.permission !== "granted") return;
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");
      const current = `${hh}:${mm}`;
      const dayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;

      // Reset fired set when day changes
      const todayPrefix = `${dayKey}|`;
      for (const k of Array.from(firedRef.current)) {
        if (!k.startsWith(todayPrefix)) firedRef.current.delete(k);
      }

      reminders.forEach((r: Reminder) => {
        if (!r.enabled) return;
        if (r.time !== current) return;
        const key = `${dayKey}|${r.id}|${r.time}`;
        if (firedRef.current.has(key)) return;
        firedRef.current.add(key);
        try {
          new Notification("Time to drink water 💧", {
            body: r.label || "Take a gentle sip for you and baby.",
            icon: "/favicon.ico",
            tag: `mamafit-water-${r.id}-${dayKey}`,
          });
        } catch { /* ignore */ }
      });
    };

    // Align first tick to next minute boundary, then run every minute.
    tick();
    const msToNextMinute = 60000 - (Date.now() % 60000);
    let intervalId: number | undefined;
    const timeoutId = window.setTimeout(() => {
      tick();
      intervalId = window.setInterval(tick, 60000);
    }, msToNextMinute);

    // Also tick when tab becomes visible (catches missed minutes)
    const onVis = () => { if (document.visibilityState === "visible") tick(); };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      window.clearTimeout(timeoutId);
      if (intervalId) window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [reminders]);
}

export default function WaterReminders() {
  const reminders = useApp((s) => s.reminders);
  const addReminder = useApp((s) => s.addReminder);
  const updateReminder = useApp((s) => s.updateReminder);
  const removeReminder = useApp((s) => s.removeReminder);

  const [permission, setPermission] = useState<NotificationPermission | "unsupported">("default");
  const [showPermissionPopup, setShowPermissionPopup] = useState(false);
  const [showAddPopup, setShowAddPopup] = useState(false);
  const [draftTime, setDraftTime] = useState("09:00");
  const [draftLabel, setDraftLabel] = useState("");

  useReminderScheduler();

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setPermission("unsupported");
      return;
    }
    setPermission(Notification.permission);
  }, []);

  const requestPermission = async () => {
    if (!("Notification" in window)) return;
    try {
      const res = await Notification.requestPermission();
      setPermission(res);
      if (res === "granted") {
        try { new Notification("Reminders on 💧", { body: "We'll gently nudge you to sip water." }); } catch { /* ignore */ }
        setShowPermissionPopup(false);
      }
    } catch {
      /* ignore */
    }
  };

  const openAdd = () => {
    setDraftTime("09:00");
    setDraftLabel("");
    setShowAddPopup(true);
  };

  const saveReminder = () => {
    addReminder(draftTime, draftLabel.trim() || undefined);
    setShowAddPopup(false);
    if (permission === "default") setShowPermissionPopup(true);
  };

  return (
    <div className="glass rounded-3xl p-5">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-primary" />
          <h2 className="font-display text-lg font-semibold">Water reminders</h2>
        </div>
        {permission === "granted" ? (
          <span className="rounded-full bg-mint/30 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-foreground/70">On</span>
        ) : permission === "unsupported" ? (
          <span className="text-[10px] uppercase text-muted-foreground">Not supported</span>
        ) : (
          <button
            onClick={() => setShowPermissionPopup(true)}
            className="rounded-full gradient-rose px-3 py-1 text-[11px] font-semibold text-primary-foreground shadow-soft"
          >
            Turn on
          </button>
        )}
      </div>

      <div className="space-y-2">
        {reminders.length === 0 && (
          <p className="rounded-2xl bg-muted/50 p-3 text-center text-xs text-muted-foreground">No reminders yet — tap the button below to add one.</p>
        )}
        {reminders.map((r) => (
          <div key={r.id} className="flex items-center gap-2 rounded-2xl bg-muted/50 p-2.5">
            <Droplets className={`h-4 w-4 ${r.enabled ? "text-primary" : "text-muted-foreground"}`} />
            <input
              type="time"
              value={r.time}
              onChange={(e) => updateReminder(r.id, { time: e.target.value })}
              className="bg-transparent font-display text-base font-semibold outline-none"
            />
            <input
              value={r.label || ""}
              onChange={(e) => updateReminder(r.id, { label: e.target.value })}
              placeholder="Note"
              className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground/60"
            />
            <button
              onClick={() => updateReminder(r.id, { enabled: !r.enabled })}
              aria-label={r.enabled ? "Turn off" : "Turn on"}
              className={`grid h-8 w-8 place-items-center rounded-xl transition ${r.enabled ? "gradient-rose text-primary-foreground" : "bg-background text-muted-foreground"}`}
            >
              {r.enabled ? <Bell className="h-3.5 w-3.5" /> : <BellOff className="h-3.5 w-3.5" />}
            </button>
            <button
              onClick={() => removeReminder(r.id)}
              aria-label="Delete"
              className="grid h-8 w-8 place-items-center rounded-xl bg-background text-muted-foreground transition hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      <button
        onClick={openAdd}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl gradient-rose py-3 text-sm font-semibold text-primary-foreground shadow-soft active:scale-[0.98]"
      >
        <Plus className="h-4 w-4" /> Add reminder
      </button>

      <p className="mt-3 text-[10px] text-muted-foreground">
        For best results on Android, tap your browser menu and choose "Install app" or "Add to Home screen".
      </p>

      {/* Add Reminder Popup */}
      <AnimatePresence>
        {showAddPopup && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setShowAddPopup(false)}
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 40, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 40, opacity: 0, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 240, damping: 24 }}
              className="w-full max-w-sm overflow-hidden rounded-3xl bg-background shadow-2xl"
            >
              <div className="gradient-sky p-5 text-center">
                <div className="mx-auto mb-2 grid h-12 w-12 place-items-center rounded-2xl bg-white/40 backdrop-blur">
                  <Droplets className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-display text-xl font-semibold">New water reminder</h3>
                <p className="mt-1 text-xs text-foreground/70">Pick a time and we'll nudge you to sip.</p>
              </div>
              <div className="space-y-4 p-5">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Time</label>
                  <input
                    type="time"
                    value={draftTime}
                    onChange={(e) => setDraftTime(e.target.value)}
                    className="w-full rounded-2xl bg-muted/60 px-4 py-3 text-center font-display text-2xl font-semibold outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Note (optional)</label>
                  <input
                    value={draftLabel}
                    onChange={(e) => setDraftLabel(e.target.value)}
                    placeholder="Morning glass 💧"
                    className="w-full rounded-2xl bg-muted/60 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => setShowAddPopup(false)}
                    className="flex-1 rounded-2xl border border-border bg-background py-3 text-sm font-semibold text-foreground/80 active:scale-[0.98]"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={saveReminder}
                    className="flex-[1.4] rounded-2xl gradient-rose py-3 text-sm font-semibold text-primary-foreground shadow-soft active:scale-[0.98]"
                  >
                    Set Reminder
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Permission Popup */}
      <AnimatePresence>
        {showPermissionPopup && permission !== "granted" && permission !== "unsupported" && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setShowPermissionPopup(false)}
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 40, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 40, opacity: 0, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 240, damping: 24 }}
              className="relative w-full max-w-sm overflow-hidden rounded-3xl bg-background shadow-2xl"
            >
              <button
                onClick={() => setShowPermissionPopup(false)}
                aria-label="Close"
                className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full bg-background/80 text-muted-foreground backdrop-blur transition hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="gradient-rose p-6 text-center text-primary-foreground">
                <motion.div
                  initial={{ scale: 0.6, rotate: -10 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 200, damping: 12 }}
                  className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-3xl bg-white/25 backdrop-blur"
                >
                  <Bell className="h-8 w-8" />
                </motion.div>
                <h3 className="font-display text-2xl font-semibold">Stay hydrated, mama</h3>
                <p className="mt-1 px-2 text-sm text-primary-foreground/90">
                  Let us send a gentle nudge so you never forget your sip of water.
                </p>
              </div>
              <div className="space-y-3 p-5">
                <div className="flex items-start gap-3 rounded-2xl bg-muted/50 p-3">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <p className="text-xs text-foreground/80">Soft alerts at the times you choose — no spam, ever.</p>
                </div>
                {permission === "denied" ? (
                  <div className="space-y-3">
                    <div className="rounded-2xl bg-destructive/10 p-3 text-xs text-destructive">
                      Notifications are blocked. To turn them on:
                      <ol className="mt-2 list-decimal space-y-1 pl-4 text-foreground/80">
                        <li>Tap the lock icon next to the address bar.</li>
                        <li>Open <span className="font-semibold">Site settings</span> or <span className="font-semibold">Permissions</span>.</li>
                        <li>Set <span className="font-semibold">Notifications</span> to <span className="font-semibold">Allow</span>.</li>
                        <li>Reload the page.</li>
                      </ol>
                    </div>
                    <button
                      onClick={() => setShowPermissionPopup(false)}
                      className="w-full rounded-2xl border border-border bg-background py-3 text-sm font-semibold"
                    >
                      Got it
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={requestPermission}
                    className="w-full rounded-2xl gradient-rose py-3.5 text-sm font-semibold text-primary-foreground shadow-soft active:scale-[0.98]"
                  >
                    Enable Notifications
                  </button>
                )}
                <button
                  onClick={() => setShowPermissionPopup(false)}
                  className="w-full rounded-2xl py-2 text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  Maybe later
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
