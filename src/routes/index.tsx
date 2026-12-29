import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Sparkles, Heart, ChevronRight } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MamaFit AI — Pregnancy Wellness Companion" },
      { name: "description", content: "Bloom into motherhood with MamaFit AI. Track hydration, nutrition, activity, and get gentle AI-powered pregnancy guidance." },
      { property: "og:title", content: "MamaFit AI — Pregnancy Wellness Companion" },
      { property: "og:description", content: "Bloom into motherhood with MamaFit AI. Track hydration, nutrition, activity, and get gentle AI-powered pregnancy guidance." },
      { property: "og:url", content: "https://radiant-mama-ai.lovable.app/" },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* floating decor */}
      <motion.div
        className="pointer-events-none absolute -top-20 -left-20 h-72 w-72 rounded-full gradient-rose opacity-60 blur-3xl"
        animate={{ y: [0, 20, 0] }}
        transition={{ duration: 8, repeat: Infinity }}
      />
      <motion.div
        className="pointer-events-none absolute top-40 -right-24 h-80 w-80 rounded-full gradient-lav opacity-60 blur-3xl"
        animate={{ y: [0, -20, 0] }}
        transition={{ duration: 9, repeat: Infinity }}
      />
      <motion.div
        className="pointer-events-none absolute bottom-0 left-1/4 h-72 w-72 rounded-full gradient-peach opacity-50 blur-3xl"
        animate={{ x: [0, 20, 0] }}
        transition={{ duration: 10, repeat: Infinity }}
      />

      <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-between px-6 py-10 sm:max-w-lg">
        <motion.header
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex w-full items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-2xl gradient-rose shadow-glow">
              <Heart className="h-4 w-4 text-primary-foreground" fill="currentColor" />
            </div>
            <span className="font-display text-xl font-semibold tracking-tight">MamaFit AI</span>
          </div>
          <Link to="/home" className="text-sm text-muted-foreground hover:text-foreground">Skip</Link>
        </motion.header>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.6 }}
          className="relative flex flex-col items-center text-center"
        >
          <motion.div
            className="relative mb-8 grid h-44 w-44 place-items-center rounded-full glass animate-float"
          >
            <div className="absolute inset-3 rounded-full gradient-hero opacity-90" />
            <div className="relative grid h-24 w-24 place-items-center rounded-full glass-strong">
              <Sparkles className="h-10 w-10 text-primary" />
            </div>
          </motion.div>

          <h1 className="font-display text-[2.6rem] font-semibold leading-[1.05] tracking-tight">
            Bloom into <br />
            <span className="bg-gradient-to-r from-[oklch(0.7_0.18_355)] to-[oklch(0.65_0.18_295)] bg-clip-text text-transparent">
              motherhood.
            </span>
          </h1>
          <p className="mt-4 max-w-xs text-balance text-[15px] leading-relaxed text-muted-foreground">
            A luxury wellness companion for every step of your pregnancy — gently guided by AI.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="w-full"
        >
          <Link
            to="/home"
            className="group flex w-full items-center justify-center gap-2 rounded-full gradient-rose py-4 text-base font-semibold text-primary-foreground shadow-glow transition active:scale-[0.98]"
          >
            Begin your journey
            <ChevronRight className="h-5 w-5 transition group-hover:translate-x-0.5" />
          </Link>
          <p className="mt-4 text-center text-xs text-muted-foreground">
            Designed for every trimester · Pregnancy-safe
          </p>
        </motion.div>
      </div>
    </main>
  );
}
