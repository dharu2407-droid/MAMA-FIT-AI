import { Link, Outlet, useLocation } from "@tanstack/react-router";
import { Home, Apple, Footprints, Dumbbell, Sparkles, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect } from "react";
import { useApp } from "@/lib/store";
import Onboarding from "./Onboarding";

const tabs = [
  { to: "/", label: "Home", Icon: Home },
  { to: "/nutrition", label: "Food", Icon: Apple },
  { to: "/activity", label: "Activity", Icon: Footprints },
  { to: "/exercise", label: "Move", Icon: Dumbbell },
  { to: "/coach", label: "Mama AI", Icon: Sparkles },
  { to: "/profile", label: "Me", Icon: User },
] as const;

export default function AppLayout() {
  const location = useLocation();
  const ensureToday = useApp((s) => s.ensureToday);
  const theme = useApp((s) => s.profile.theme);

  // Apply theme class
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
  }, [theme]);

  // Daily reset
  useEffect(() => {
    ensureToday();
    const id = setInterval(ensureToday, 60_000);
    return () => clearInterval(id);
  }, [ensureToday]);

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col px-4 pb-28 pt-6 sm:max-w-lg">
      <Onboarding />
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.28, ease: "easeOut" }}
          className="flex-1"
        >
          <Outlet />
        </motion.div>
      </AnimatePresence>

      <nav className="fixed inset-x-0 bottom-3 z-50 mx-auto w-[calc(100%-1.5rem)] max-w-md sm:max-w-lg">
        <div className="glass-strong flex items-center justify-between rounded-full px-2 py-2 shadow-glow">
          {tabs.map(({ to, label, Icon }) => {
            const active = location.pathname === to;
            return (
              <Link key={to} to={to} className="relative flex flex-1 flex-col items-center justify-center py-1.5">
                {active && (
                  <motion.div
                    layoutId="tab-pill"
                    className="absolute inset-1 rounded-full gradient-rose shadow-glow"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <div className="relative z-10 flex flex-col items-center gap-0.5">
                  <Icon className={`h-[18px] w-[18px] transition-colors ${active ? "text-primary-foreground" : "text-muted-foreground"}`} strokeWidth={active ? 2.4 : 2} />
                  <span className={`text-[10px] font-medium transition-colors ${active ? "text-primary-foreground" : "text-muted-foreground"}`}>
                    {label}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
